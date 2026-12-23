// The private service opens this socket outbound. No public connection to n8n.
import {DurableObject} from 'cloudflare:workers'
const origin='https://xmas.karlcloud.de'
const encode=s=>new TextEncoder().encode(s)
async function signed(key,data,signature){
 if(!/^[a-f0-9]{64}$/.test(signature))return false
 const hmac=await crypto.subtle.importKey('raw',encode(key),{name:'HMAC',hash:'SHA-256'},false,['verify'])
 return crypto.subtle.verify('HMAC',hmac,Uint8Array.from(signature.match(/../g),v=>parseInt(v,16)),encode(data))
}
export default {
 async fetch(req,env){
  const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST'}
  const reply=(status,body={})=>Response.json(body,{status,headers})
  const action=new URL(req.url).pathname.slice(1)
  const bridge=env.BRIDGE.getByName('alerts')
  if(action==='connect' && req.headers.get('Upgrade')==='websocket' && env.RELAY && req.headers.get('Authorization')==='Bearer '+env.RELAY)return bridge.fetch(req)
  if(req.method==='OPTIONS')return new Response(null,{headers})
  if(req.method!=='POST'||!req.body)return reply(405)
  const size=Number(req.headers.get('content-length'))
  if(size>5000||size<=0)return reply(413)
  let data={}
  const raw=await req.text()
  if(action==='publish'){
   if(!env.PUBLISH||!/^\d{10}:[a-f0-9]{40}$/.test(raw)||Math.abs(Date.now()/1000-Number(raw.split(':')[0]))>300||!await signed(env.PUBLISH,raw,req.headers.get('X-Signature')))return reply(403)
   data.revision=raw
  }else if(/^unsubscribe\/[a-f0-9]{64}$/.test(action)){
   if(new URLSearchParams(raw).get('List-Unsubscribe')!=='One-Click')return reply(400)
   data.token=action.split('/')[1]
  }else{
   if(!['subscribe','confirm','unsubscribe'].includes(action)||req.headers.get('Origin')!==origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply(403)
   try{data=JSON.parse(raw)}catch{return reply(400)}
   if(!data||typeof data!=='object'||Array.isArray(data))return reply(400)
   const ip=req.headers.get('CF-Connecting-IP')
   if(!(await env.LIMIT.limit({key:ip})).success)return reply(429)
   if(action==='subscribe'){
    if(typeof data.challenge!=='string'||!data.challenge)return reply(403)
    const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.CAPTCHA,response:data.challenge,remoteip:ip})}).then(r=>r.json())
    if(!result.success||result.hostname!==new URL(origin).hostname||result.action!==action)return reply(403)
    delete data.challenge
   }
  }
  try{
   const result=await bridge.request(action.split('/')[0],data)
   return reply(result.status,result.body)
  }catch{return reply(503)}
 }
}
export class Relay extends DurableObject{
 pending=new Map()
 async fetch(){
  for(const old of this.ctx.getWebSockets())old.close(1000,'Reconnected')
  const [client,server]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(server)
  this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
  return new Response(null,{status:101,webSocket:client})
 }
 async request(action,data){
  if(action==='publish'){
   // Deduplicate authenticated retries without retaining a permanent event log.
   const last=await this.ctx.storage.get('signals')||{}
   if(last[data.revision])return {status:409}
   const recent=Object.fromEntries(Object.entries(last).filter(([,at])=>Date.now()-at<610000))
   recent[data.revision]=Date.now()
   await this.ctx.storage.put('signals',recent)
  }
  const socket=this.ctx.getWebSockets()[0]
  if(!socket||this.pending.size>=50)return {status:503}
  const id=crypto.randomUUID()
  return new Promise(resolve=>{
   const timer=setTimeout(()=>{this.pending.delete(id);resolve({status:503})},12000)
   this.pending.set(id,response=>{clearTimeout(timer);this.pending.delete(id);resolve(response)})
   socket.send(JSON.stringify({id,action,data}))
  })
 }
 webSocketMessage(socket,message){
  const {id,status,body}=JSON.parse(message)
  this.pending.get(id)?.({status,body})
 }
}
