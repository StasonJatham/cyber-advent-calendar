import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=JSON.parse(readFileSync('archive.json'))
// Archive identities are frozen at adoption. Keep each new report filename on correction.
import {createHash} from 'node:crypto'
assert.equal(createHash('sha256').update(JSON.stringify(rows.map(([d,n,,,r])=>[d,n,r[0][1]]))).digest('hex'),
 '70b54660e417833781736e464b634ce22e111345fd8bbae304a79facaa7b4dc1','Archive identities changed. Preserve existing alert IDs before reordering or replacing rows.')
const ids=rows.map((_,i)=>'advent-2026/archive/'+i)
const adventDay=d=>Number.isInteger(d)&&d>=1&&d<=24
assert(rows.every(([day])=>adventDay(day)),'Archive dates must be December 1–24')
const key=name=>name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const seen=new Set(rows.flatMap(([day,name,,,refs])=>[day,...refs.map(r=>r[1])].map(id=>key(name)+'/'+id)))
for(const file of readdirSync('reports',{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){
 const path='reports/'+file.name
 assert(file.isFile()&&/^[a-z0-9-]+\.json$/.test(file.name),path+' must be a regular lowercase .json file')
 const entry=JSON.parse(readFileSync(path))
 const {day,name,summary,source,url}=entry
 assert.deepEqual(Object.keys(entry).sort(),['day','name','source','summary','url'],path+' has missing or unknown fields')
 assert(adventDay(day)&&Date.UTC(2026,11,day)<=Date.now()+3600000,path+' requires a reporting date from December 1–24, 2026 that has arrived in Berlin')
 for(const [field,max] of Object.entries({name:160,summary:800,source:100,url:2048})){
   const value=entry[field]
   assert(typeof value==='string'&&value.trim()===value&&value.length&&value.length<=max&&!/[\x00-\x1f<>]/.test(value),path+' invalid '+field)
 }
 const u=new URL(url)
 assert(u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password&&!u.hostname.endsWith('.example')&&!/\s/.test(url),path+' requires a public HTTPS source')
 assert(key(name),path+' invalid name')
 for(const id of [day,url]){
   const k=key(name)+'/'+id
   assert(!seen.has(k),path+' repeats an organization on the same day or with the same source URL')
   seen.add(k)
 }
 ids.push("advent-2026/"+file.name.slice(0,-5))
 rows.push([day,name,'Report',summary,[[source,url]]])
}
writeFileSync('public/reports.json',JSON.stringify(rows))
assert.equal(new Set(ids).size,rows.length)
writeFileSync('public/alerts-feed.json',JSON.stringify(rows.map(([day,name,,summary,refs],i)=>({
 id:ids[i],date:'2026-12-'+String(day).padStart(2,'0'),name,summary,source:refs[0][0],url:refs[0][1]
}))))
