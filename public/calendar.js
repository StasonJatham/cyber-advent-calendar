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
  row,day:+row.dataset.day,kind:row.dataset.kind,text:row.textContent.toLowerCase()
}))
const types=[...$('#types').children],dates=[...days.children]
let day=0,type=0
function expand(on){
  days.hidden=!on
  $('#choose').ariaExpanded=String(on)
}
function update(){
 const term=query.value.trim().toLowerCase()
 let total=0
 for(const item of rows){
   const matches=[true,item.kind!=='US filing',item.kind==='Campaign',item.kind==='Customer notice',item.kind==='US filing']
   item.row.hidden=!!((day&&day!==item.day)||!matches[type]||!item.text.includes(term))
   if(!item.row.hidden)total++
 }
 types.forEach((b,i)=>b.ariaPressed=String(i===type))
 dates.forEach((b,i)=>b.ariaPressed=String(i===day))
 $('#choose').textContent=(day?'Dec '+day:'All dates')+'  ▾'
 $('#prev').disabled=day===1
 $('#next').disabled=day===dates.length-1
 $('#clear').hidden=!(day||type||query.value)
 $('#status').textContent=total?total+' record'+(total===1?'':'s')+(day?' on December '+day:''):'No matches. Try another date or clear filters.'
}
function selectDay(d){
 day=d;expand(false);update()
 history.replaceState(null,'',day?'#dec-'+day:'#archive')
}
dates.forEach((b,i)=>b.onclick=()=>{selectDay(i);$('#choose').focus()})
types.forEach((b,i)=>b.onclick=()=>{type=i;update()})
$('#choose').onclick=()=>expand(days.hidden)
$('#prev').onclick=()=>selectDay(day?day-1:dates.length-1)
$('#next').onclick=()=>selectDay(day+1)
query.oninput=update
function reset(){query.value='';type=0;selectDay(0)}
$('#clear').onclick=()=>{reset();query.focus({preventScroll:true})}
$('#browse').onclick=()=>{type=day=0;query.value='';expand(false);update()}
function openDay(d){
 query.value='';type=1;selectDay(d)
 archive.focus({preventScroll:true});archive.scrollIntoView()
}
function route(){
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
