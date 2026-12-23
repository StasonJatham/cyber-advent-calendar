import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const data=JSON.parse(readFileSync('public/reports.json'))
const days=new Set(data.map(r=>r[0]))
assert.equal(data.length,JSON.parse(readFileSync('archive.json')).length+readdirSync('reports').length)
const filings=data.flatMap(r=>r[4].map(([,url])=>url)).filter(url=>url.startsWith('https://breachtally.com/notice/'))
assert.equal(new Set(filings).size,filings.length,'Duplicate regulatory filing')
assert(days.size>=20)
for(const [d,name,kind,note,refs] of data){
  assert(d>=1&&d<=24&&name&&kind&&note)
  assert(['Report','Customer notice'].includes(kind))
  assert(refs.length)
  for(const [,url] of refs)assert.equal(new URL(url).protocol,'https:')
}
const html=readFileSync('public/index.html','utf8')
assert.deepEqual([...html.matchAll(/<b>(\d+)<\/b><img alt="" src="gift/g)].map(m=>Number(m[1])),Array.from({length:24},(_,i)=>i+1))
assert.match(html, /name="day"[^>]*max="24"/)
assert.equal(html.match(/<article /g).length,data.length)
assert.equal(html.match(/data-date=/g).length,days.size)
assert(html.includes(data.length+' cyber reports in '+Math.max(...days)+' days'))
assert(html.includes('github.com/StasonJatham/cyber-advent-calendar#add-a-report'))
assert(!html.includes("data-kind=\"US filing\"") && !html.includes("US filings") && !html.includes("${data.length}"))
for(const d of days){
 const door=html.split('data-date="'+d+'"')[1]?.split('</a>')[0]
 const n=data.filter(r=>r[0]===d).length
 assert(door?.includes('<small>'+n+' report'),'Wrong count on December '+d)
}
assert(!html.includes('<select'))
assert(html.includes('"inLanguage":"en"'))
assert.doesNotMatch(html,/lang="de"|notes are in German|\b(?:Betroffene|Meldung|Zugriff|Einreichung|Datenarten|Schreiben)\b/)
assert(html.includes('https://xmas.karlcloud.de/cyber-advent-linkedin.png'))
const card=readFileSync('public/cyber-advent-linkedin.png')
assert.equal(card.readUInt32BE(16),1200)
assert.equal(card.readUInt32BE(20),627)
if(process.argv[2])for(const file of ['index.html','calendar.js','alerts.mjs','match.mjs','alerts-feed.json','theme.css','terminal.svg','reports.json','cyber-advent-linkedin.png','robots.txt','sitemap.xml','jersey.ttf']){
 const response=await fetch(new URL(file==='index.html'?'/':file,process.argv[2]))
 assert.equal(response.status,200,file)
 if(file!=='index.html'){
   assert.deepEqual(Buffer.from(await response.arrayBuffer()).compare(readFileSync('public/'+file)),0,file)
   continue
 }
 const expected=readFileSync('public/'+file,'utf8')
 // Cloudflare adds a hidden bot detection link at variable positions.
 const actual=(await response.text()).replace(/<a href="https:\/\/xmas\.karlcloud\.de\/cdn-cgi\/content\?id=[^"]+"[^>]*>[^<]*<\/a>/g,'')
 assert.ok(actual===expected,file)
}
assert(html.includes('id="contribute"'))
for(const field of ['day','name','summary','source','url']){
 assert(new RegExp('<(input|textarea) name="'+field+'"[^>]*required').test(html),field)
}
assert(html.includes('/issues/new?template=report.yml'))
const feed=JSON.parse(readFileSync('public/alerts-feed.json'))
assert.equal(new Set(feed.map(r=>r.id)).size,data.length)
assert.deepEqual(feed.map(({name,summary,url})=>[name,summary,url]),data.map(r=>[r[1],r[3],r[4][0][1]]))
assert(html.includes('id="alerts"')&&html.includes('id="signup"'))
