import {valid,matches as matchesAlert} from './match.mjs'
const $=s=>document.querySelector(s)
const root=document.documentElement
root.classList.add('js')
const mode=matchMedia('(prefers-color-scheme: dark)')
const dark=()=>root.dataset.mode?root.dataset.mode==='dark':mode.matches
function theme(){ $('#theme').title=$('#theme').ariaLabel='Switch to '+(dark()?'light':'dark')+' mode' }
$('#theme').onclick=()=>{
  root.dataset.mode=dark()?'light':'dark'
  try{localStorage.theme=root.dataset.mode}catch{}
  theme()
}
theme()
mode.onchange=theme
$('#share').onclick=async()=>{
  const url=location.origin+'/'+(day?'#dec-'+day:'')
  try{
    if(navigator.share)return await navigator.share({title:'Cyber Advent Calendar 2026',url})
    await navigator.clipboard.writeText(url)
    $('#toast').textContent='Link copied'
    setTimeout(()=>$('#toast').textContent='',2500)
  }catch(e){if(e.name!=='AbortError')prompt('Copy this link',url)}
}
const snow=$('#snow'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const flakes=Array.from({length:60},()=>[Math.random(),Math.random(),.6+Math.random()*1.7])
let frame,last=0
function fall(t){
  const dt=Math.min(60,t-last);last=t
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle=dark()?'#ffffffcc':'#6d78bb99'
  for(const f of flakes){
    f[1]=(f[1]+dt*f[2]*.019/h)%1
    ctx.fillRect(f[0]*w+12*Math.sin(t/2400+f[0]*90),f[1]*h,f[2]*1.6,f[2]*1.6)
  }
  frame=requestAnimationFrame(fall)
}
canvas.width=500;canvas.height=320
function snowfall(on){
  cancelAnimationFrame(frame)
  snow.ariaPressed=String(on)
  canvas.hidden=!on
  if(on)frame=requestAnimationFrame(fall)
}
snow.onclick=()=>snowfall(canvas.hidden)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
motion.onchange=()=>snowfall(!motion.matches)
snowfall(!motion.matches)

const archive=$('#archive'),query=$('input'),days=$('#days')
const rows=Array.from(document.querySelectorAll('article'),row=>({
  name:row.querySelector('h3').textContent,summary:row.querySelector('p').textContent,
  row,day:+row.dataset.day,kind:row.dataset.kind,text:row.textContent.toLowerCase()
}))
const types=[...$('#types').children],dates=[...days.children]
let day=0,type=0,filters=[]
function expand(on){
  days.hidden=!on
  $('#choose').ariaExpanded=String(on)
}
function update(){
 const term=query.value.trim().toLowerCase()
 let total=0
 for(const item of rows){
   const matches=[true,item.kind==='Customer notice']
   item.row.hidden=!!((day&&day!==item.day)||!matches[type]||!item.text.includes(term)||(filters.length&&!filters.some(f=>matchesAlert(f,item))))
   if(!item.row.hidden)total++
 }
 types.forEach((b,i)=>b.ariaPressed=String(i===type))
 dates.forEach((b,i)=>b.ariaPressed=String(i===day))
 $('#choose').textContent=(day?'Dec '+day:'All dates')+'  ▾'
 $('#prev').disabled=day===1
 $('#next').disabled=day===dates.length-1
 $('#active-alert').hidden=!filters.length
 $('#active-alert').textContent=filters.map(f=>[f.company&&'Company: '+f.company,f.description&&'Description: '+f.description].filter(Boolean).join(' · ')).join(' OR ')
 $('#clear').hidden=!(day||type||query.value||filters.length)
 $('#status').textContent=total?total+' report'+(total===1?'':'s')+(day?' on December '+day:''):'No matches. Try another date or clear filters.'
}
function selectDay(d){
 day=d;expand(false);update()
 if(!filters.length)history.replaceState(null,'',day?'#dec-'+day:'#archive')
}
dates.forEach((b,i)=>b.onclick=()=>{selectDay(i);$('#choose').focus()})
types.forEach((b,i)=>b.onclick=()=>{type=i;update()})
$('#choose').onclick=()=>expand(days.hidden)
$('#prev').onclick=()=>selectDay(day?day-1:dates.length-1)
$('#next').onclick=()=>selectDay(day+1)
query.oninput=update
function reset(){filters=[];query.value='';type=0;selectDay(0)}
$('#clear').onclick=()=>{reset();query.focus({preventScroll:true})}
$('#browse').onclick=()=>{filters=[];type=day=0;query.value='';expand(false);update()}
function openDay(d){
 filters=[]
 query.value='';type=0;selectDay(d)
 archive.focus({preventScroll:true});archive.scrollIntoView()
}
function route(){
 filters=[]
 if(location.hash.startsWith('#matches=')){
  try{
   const pairs=JSON.parse(decodeURIComponent(location.hash.slice(9)))
   if(Array.isArray(pairs)&&pairs.length<=20&&pairs.every(p=>Array.isArray(p)&&p.length===2&&valid(...p)))
    filters=pairs.map(([company,description])=>({company,description}))
  }catch{}
  query.value='';type=day=0;expand(false);update()
  archive.focus({preventScroll:true});archive.scrollIntoView()
  return
 }
 const d=Number(location.hash.split('#dec-')[1])
 if(d>0&&dates[d])openDay(d)
 else if(location.hash==='#archive'){query.value='';type=day=0;update()}
}
for(const door of $('#doors').querySelectorAll('a')){
 door.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  history.pushState(null,'',door.hash)
  openDay(+door.dataset.date)
 }
}
window.onpopstate=route
$('#up').onclick=e=>{e.preventDefault();archive.focus();archive.scrollIntoView()}
window.addEventListener('scroll',()=>$('#up').hidden=archive.getBoundingClientRect().top>-350,{passive:true})
update()
window.addEventListener('load',()=>requestAnimationFrame(route),{once:true})

const dialog=$('#contribute'),form=$('#reportForm'),draft=$('#draft')
function openForm(){
 if(location.hash==='#contribute'&&!dialog.open)dialog.showModal()
}
$('#add').href='#contribute'
window.addEventListener('hashchange',()=>{
 if(location.hash!=='#contribute')dialog.close()
 else openForm()
})
$('#closeForm').onclick=()=>dialog.close()
dialog.onclose=()=>{
 if(location.hash==='#contribute')history.replaceState(null,'',location.pathname+location.search)
}
$('#find').onclick=()=>{dialog.close();$('#browse').click()}
function editing(on){
 form.hidden=!on
 draft.hidden=on
 if(on)form.elements.namedItem('name').focus()
 else $('#editor').focus()
}
$('#edit').onclick=()=>editing(true)
form.onsubmit=e=>{
 e.preventDefault()
 const report=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
 const error=message=>$('#formError').textContent=message
 if(Object.values(report).some(v=>!v||/[<>\x00-\x1f]/.test(v)))return error('Complete each field using plain text on one line.')
 report.day=Number(report.day)
 if(Date.UTC(2026,11,report.day)>Date.now()+3600000)return error('Choose a reporting date that has already arrived.')
 let u
 try{u=new URL(report.url)}catch{return error('Enter a valid HTTPS source URL.')}
 if(u.protocol!=='https:'||!u.hostname.includes('.')||u.username||u.password||u.hostname.endsWith('.example')||/\s/.test(report.url))return error('Enter a public HTTPS source URL.')
 const key=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 if(!key(report.name))return error('Enter the affected organization name.')
 if(rows.some(({row,day})=>key(row.querySelector('h3').textContent)===key(report.name)&&(day===report.day||[...row.querySelectorAll('a')].some(a=>a.href===u.href))))return error('This name already appears on that day or with that source. Check the archive or suggest a correction.')
 const slug=report.name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').slice(0,70).replace(/^-|-$/g,'')||'report'
 const filename=slug+'-'+report.day+'.json'
 const value=JSON.stringify(report,null,2)+'\n'
 $('#editor').href='https://github.com/StasonJatham/cyber-advent-calendar/new/main?'+new URLSearchParams({filename:'reports/'+filename,value})
 $('#download').href='data:application/json;charset=utf-8,'+encodeURIComponent(value)
 $('#download').download=filename
 $('#download').textContent='Download '+filename
 error('')
 editing(false)
}
openForm()
