import {valid,matches} from './match.mjs'
const $=s=>document.querySelector(s)
const modal=$('#notifications'),form=$('#signup'),status=$('#alert-status'),controls=$('#alert-controls')
const submit=form.querySelector('button[type=submit]')
const archive=Array.from(document.querySelectorAll('article'),r=>({name:r.querySelector('h3').textContent,summary:r.querySelector('p').textContent}))
const rulesFromForm=f=>({company:f.elements.company.value.trim(),description:f.elements.description.value.trim()})
let widget,loader
const say=s=>{status.textContent=s;modal.scrollTop=0}
function screen(title){
 $('#alert-title').textContent=title
 controls.replaceChildren()
 form.hidden=true
 say('')
 if(!modal.open)modal.showModal()
}
async function request(action,data){
 const r=await fetch('https://cyber-report-alerts.miomio.workers.dev/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(16000)})
 if(!r.ok)throw Error(({403:'Please complete the security check again.',409:'You can subscribe to up to 20 filters.',410:'This link has expired or was already used. Submit your filters again if needed.',429:'Too many requests. Please try again later.',400:'Check your email address and filters.'})[r.status]||'Alerts are temporarily unavailable. Please try again.')
 return r.json()
}
function run(button,fn){
 return async e=>{
  e.preventDefault()
  button.disabled=true
  try{await fn()}catch(err){say(err instanceof TypeError?'Connection failed. Please try again.':err.message)}
  finally{button.disabled=false}
 }
}
function button(parent,label,fn,style=''){
 const el=document.createElement('button')
 el.type='button';el.textContent=label;el.className=style
 el.onclick=run(el,fn)
 parent.append(el)
 return el
}
function preview(){
 const filter=rulesFromForm(form)
 const list=valid(filter.company,filter.description)?archive.filter(r=>matches(filter,r)):null
 $('#match-count').textContent=list?list.length+' current matches'+(list.length?' · '+list.slice(0,3).map(r=>r.name).join(', ')+(list.length>3?' and more':''):'')+'. Only new reports will be sent.':''
}
async function signup(){
 screen('Get notified')
 form.hidden=false
 form.elements.email.focus()
 preview()
 if(!loader)loader=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 try{
  await loader
  if(widget!==undefined)turnstile.remove(widget)
  widget=turnstile.render('#challenge',{sitekey:'0x4AAAAAAG9j3V4eZTvFl9lg',action:'subscribe',size:'flexible',appearance:'interaction-only','error-callback':()=>{say('Security check failed. Please try again.');return true}})
 }catch{loader=null;say('Could not load the security check. Reopen this window to retry.')}
}
form.oninput=()=>{status.textContent='';preview()}
form.onsubmit=run(submit,async()=>{
 const filter=rulesFromForm(form)
 if(!valid(filter.company,filter.description)){
  say('Enter at least one filter. Use * for all companies.');form.elements.company.focus();return
 }
 const challenge=widget!==undefined&&turnstile.getResponse(widget)
 if(!challenge)return say('Please wait for the security check to finish.')
 try{
  await request('subscribe',{...filter,email:form.elements.email.value.trim(),challenge})
  screen('Check your inbox')
  say('Open the email and select “Verify my email” within 24 hours to start receiving new matches.')
  form.reset()
  button(controls,'Back',()=>signup())
 }finally{turnstile.reset(widget)}
})
async function fromLink(){
 const m=location.hash.match(/^#(confirm|unsubscribe)=([0-9a-f]{64})$/)
 if(!m)return
 const [,purpose,token]=m
 history.replaceState(null,'',location.pathname)
 if(purpose==='unsubscribe'){
  screen('Unsubscribe')
  const stop=async()=>{await request('unsubscribe',{token});screen('Unsubscribed');say('You will no longer receive alerts.')}
  try{await stop()}catch{say('Could not unsubscribe. Please retry.');button(controls,'Retry',stop)}
  return
 }
 screen('Verifying your email…')
 try{
  await request('confirm',{token})
  screen('You’re subscribed')
  say('We’ll email you when a new report matches.')
 }catch(err){
  screen('Couldn’t verify your email')
  say(err.message)
  button(controls,'Subscribe again',signup)
 }
}
$('#alert-contact').href='mailto:bot@karlcloud.de'
$('#alerts').onclick=()=>signup()
$('#dismiss').onclick=()=>modal.close()
modal.onclose=()=>{form.reset();controls.replaceChildren();if(widget!==undefined){turnstile.remove(widget);widget=undefined}}
window.addEventListener('hashchange',fromLink)
fromLink()
