import pg from 'pg'
import nodemailer from 'nodemailer'
import WebSocket from 'ws'
import {createServer} from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import banner from './advent.png'
import {createHash,randomInt} from 'node:crypto'
import {transaction,ingest,claim,action} from './store.mjs'
import {message} from './mail.mjs'
const env=process.env
const site=env.SITE||'https://xmas.karlcloud.de/'
const api=env.API||'https://cyber-report-alerts.miomio.workers.dev'
const pool=new pg.Pool({host:'postgres',user:'notifier',database:'postgres',max:5,connectionTimeoutMillis:5000})
const tx=fn=>transaction(pool,fn)
const smtp=nodemailer.createTransport({host:'smtp.mail.me.com',port:587,secure:false,requireTLS:true,auth:{user:env.SMTP_USER,pass:env.SMTP_PASSWORD},connectionTimeout:10000,socketTimeout:20000,disableFileAccess:true,disableUrlAccess:true})
const warn=(where,e)=>console.error(where,e?.code||e?.name||'failed')
pool.on('error',e=>warn('postgres',e))
async function sync(){
 const r=await fetch(new URL('alerts-feed.json',site),{signal:AbortSignal.timeout(12000),redirect:'error',headers:{'Cache-Control':'no-cache'}})
 if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))throw Error('Missing feed')
 const raw=await r.text(),reports=JSON.parse(raw)
 if(!Array.isArray(reports)||!reports.length||!reports.every(x=>typeof x.id==='string'&&typeof x.name==='string'&&typeof x.summary==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.date)&&new URL(x.url).protocol==='https:'))throw Error('Invalid feed')
 await tx(q=>ingest(q,createHash('sha256').update(raw).digest('hex'),reports))
}
async function send(row){
 let status='sent'
 try{
  await smtp.sendMail(message(row,site,api,banner))
 }catch(e){
  warn('smtp',e)
  const rejected=e.command==='RCPT TO'&&e.responseCode>=550&&e.responseCode<=553
  const retry=e.responseCode>=400&&e.responseCode<500||['CONN','EHLO','STARTTLS','MAIL FROM','RCPT TO'].includes(e.command)
  status=rejected?'rejected':retry&&row.attempts<5?'queued':'review'
 }
 await tx(async q=>{
  if(status==='rejected')await q('UPDATE subscriber SET blocked=true WHERE id=$1',row.owner)
  await q(`UPDATE mail SET state=$2,payload=CASE WHEN $2 IN ('sent','rejected') THEN NULL ELSE payload END,
   due=now()+CASE WHEN $2='queued' THEN power(2,attempts)*(0.75+0.5*random())*interval '1 minute' ELSE interval '0 minutes' END WHERE id=$1`,row.id,status)
 })
}
let nextSend=0,busy=false,lastSync=0,dirty=true
async function tick(){
 if(busy)return
 busy=true
 try{
  await tx(async q=>{
   await q("DELETE FROM token WHERE expires<=now()")
   await q("DELETE FROM throttle WHERE until_at<=now()")
   await q("DELETE FROM subscriber WHERE verified IS NULL AND created<now()-interval '24 hours' AND NOT EXISTS(SELECT 1 FROM token WHERE owner=subscriber.id)")
   await q("UPDATE mail SET state='review' WHERE state='sending' AND due<now()-interval '5 minutes'")
   await q("DELETE FROM mail WHERE created<now()-interval '30 days' AND state IN ('sent','rejected')")
  })
  let failed=false
  if(dirty||Date.now()-lastSync>=3600000){
   dirty=false
   try{await sync();lastSync=Date.now()}catch(e){warn('sync',e);dirty=true;failed=true}
  }
  const deadline=Date.now()+75000
  for(let i=0;i<30&&Date.now()<deadline;i++){
   if(nextSend>Date.now())await wait(nextSend-Date.now())
   const row=await tx(claim)
   if(row===undefined)break
   if(row){await send(row);nextSend=Date.now()+randomInt(2000,5001)}
  }
  if(failed||(await pool.query("SELECT 1 FROM mail WHERE state='review' LIMIT 1")).rowCount)throw Error('Review delivery')
 }finally{busy=false}
}
async function wake(){
 try{
  const res=await fetch('http://n8n.n8n.svc.cluster.local:5678/webhook/cyber-alerts-v1',{method:'POST',headers:{'X-Alerts-Key':env.HOOK},signal:AbortSignal.timeout(5000)})
  if(!res.ok)throw Error('Workflow unavailable')
 }catch(e){warn('n8n',e);return false}
 return true
}
let connected=false
function connect(){
 const ws=new WebSocket(api.replace(/^https:/,'wss:')+'/connect',{headers:{Authorization:'Bearer '+env.RELAY},handshakeTimeout:12000})
 let alive=true
 const timer=setInterval(()=>{if(!alive)return ws.terminate();alive=false;if(connected)ws.send('ping')},30000)
 ws.on('open',()=>{connected=true})
 ws.on('close',()=>{connected=false;clearInterval(timer);setTimeout(connect,4000)})
 ws.on('error',e=>warn('relay',e))
 ws.on('message',async raw=>{
  alive=true
  if(String(raw)==='pong')return
  const {id,action:type,data}=JSON.parse(raw)
  let result
  try{
   if(type==='publish'){
    dirty=true
    // Pages can still serve the previous revision when GitHub signals completion.
    setTimeout(()=>{dirty=true;void wake()},60000)
    result={status:await wake()?202:503}
   }else{
    result=await tx(q=>action(q,type,data))
    if(type==='subscribe')void wake()
   }
  }catch(e){warn('request',e);result={status:e.code==='23505'?409:500}}
  if(ws.readyState===1)ws.send(JSON.stringify({id,...result}))
 })
}
async function main(){
 await pool.query('SELECT 1 FROM publication LIMIT 1')
 connect()
 createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.url==='/health')return res.writeHead(connected?200:503).end()
  if(req.method!=='POST'||req.url!=='/tick'||req.headers['x-alerts-key']!==env.DELIVERY)return res.writeHead(403).end()
  try{await tick();res.end('ok')}catch(e){warn('tick',e);res.writeHead(503).end()}
 }).listen(8080)
}
main().catch(e=>{warn('start',e);process.exit(1)})
