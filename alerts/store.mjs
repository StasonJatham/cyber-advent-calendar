import {createHmac,randomBytes,randomUUID} from 'node:crypto'
import {matches,valid} from '../public/match.mjs'
const secret=()=>randomBytes(32).toString('hex')
const hash=value=>createHmac('sha256',process.env.HASH_KEY).update(value).digest('hex')
const bad={status:400},ok={status:200}
export async function transaction(pool,fn){
 const client=await pool.connect()
 try{
  await client.query('BEGIN')
  // Serialize rule changes and publication snapshots, never network calls.
  await client.query('SELECT pg_advisory_xact_lock(924102)')
  const result=await fn(async(sql,...params)=>(await client.query(sql,params)).rows)
  await client.query('COMMIT')
  return result
 }catch(e){await client.query('ROLLBACK');throw e}
 finally{client.release()}
}
async function issue(q,owner,purpose,minutes,payload=null){
 const token=secret()
 await q("INSERT INTO token VALUES($1,$2,$3,$4,now()+$5*interval '1 minute')",hash(token),owner,purpose,payload,minutes)
 return token
}
const queue=(q,user,kind,payload,id=randomUUID())=>q('INSERT INTO mail(id,owner,kind,payload) VALUES($1,$2,$3,$4)',id,user,kind,JSON.stringify(payload))
export async function action(q,type,data){
 const clean=v=>typeof v==='string'?v.trim():''
 const company=clean(data.company),description=clean(data.description)
 if(type==='subscribe'&&!valid(company,description))return bad
 if(type==='subscribe'){
  const email=clean(data.email).toLowerCase()
  if(email.length>254||!/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email))return bad
  const allowed=await q("INSERT INTO throttle VALUES($1,now()+interval '60 seconds') ON CONFLICT(key) DO UPDATE SET until_at=excluded.until_at WHERE throttle.until_at<=now() RETURNING key",hash(type+':'+email))
  if(!allowed.length)return ok
  const [user]=await q('SELECT * FROM subscriber WHERE email=$1',email)
  if(user?.blocked)return ok
  const id=user?.id||randomUUID()
  if(!user)await q('INSERT INTO subscriber(id,email,stop) VALUES($1,$2,$3)',id,email,hash(hash(id)))
  if((await q("SELECT id FROM mail WHERE owner=$1 AND kind!='alert' AND created>now()-interval '24 hours'",id)).length>=6)return ok
  const token=await issue(q,id,'confirm',1440,{company,description})
  await queue(q,id,'confirm',{company,description,token})
  return ok
 }
 if(!/^[a-f0-9]{64}$/.test(data.token||''))return bad
 const key=hash(data.token)
 if(type==='unsubscribe'){
  await q('DELETE FROM subscriber WHERE stop=$1',key)
  return ok
 }
 if(type!=='confirm')return bad
 const [t]=await q("DELETE FROM token WHERE hash=$1 AND expires>now() AND purpose='confirm' RETURNING owner,payload",key)
 if(!t)return {status:410}
 const id=t.owner
 if((await q('SELECT id FROM rule WHERE owner=$1',id)).length>=20)return {status:409}
 await q('UPDATE subscriber SET verified=coalesce(verified,now()) WHERE id=$1',id)
 await q('INSERT INTO rule(owner,company,description) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',id,t.payload.company,t.payload.description)
 return ok
}
export async function ingest(q,revision,reports){
 if((await q('SELECT 1 FROM publication WHERE revision=$1',revision)).length)return
 const existing=new Set((await q('SELECT id FROM report')).map(r=>r.id))
 const fresh=reports.filter(r=>!existing.has(r.id))
 await q("INSERT INTO report SELECT item->>'id',item FROM jsonb_array_elements($1::jsonb) item ON CONFLICT(id) DO UPDATE SET details=excluded.details WHERE report.details IS DISTINCT FROM excluded.details",JSON.stringify(reports))
 await q('INSERT INTO publication(revision) VALUES($1)',revision)
 if(!existing.size||!fresh.length)return
 const groups=new Map()
 for(const r of await q('SELECT rule.* FROM rule JOIN subscriber ON subscriber.id=owner WHERE active AND verified IS NOT NULL AND NOT blocked')){
  if(!groups.has(r.owner))groups.set(r.owner,[])
  groups.get(r.owner).push(r)
 }
 for(const [owner,rules] of groups){
  const found=fresh.filter(r=>rules.some(rule=>matches(rule,r)))
  if(found.length){
   const batch=randomUUID(),part=found.sort((a,b)=>b.date.localeCompare(a.date))
   const saved=await q('INSERT INTO receipt SELECT $1,id,$2 FROM unnest($3::text[]) id ON CONFLICT DO NOTHING RETURNING report_id',owner,batch,part.map(r=>r.id))
   if(saved.length)await queue(q,owner,'alert',part.filter(r=>saved.some(s=>s.report_id===r.id)),batch)
  }
 }
}
export async function claim(q){
 const [row]=await q(`SELECT m.*,s.email FROM mail m JOIN subscriber s ON s.id=owner WHERE NOT blocked AND state='queued' AND due<=now()
 AND (SELECT count(*) FROM mail WHERE state IN ('sent','sending','review') AND due>now()-interval '24 hours')<400
 ORDER BY (kind='alert'),created LIMIT 1 FOR UPDATE OF m`)
 if(!row)return
 if(row.kind==='alert'){
  const rules=await q('SELECT * FROM rule WHERE owner=$1 AND active',row.owner)
  row.payload=row.payload.filter(r=>rules.some(rule=>matches(rule,r)))
  row.filters=rules.filter(rule=>row.payload.some(r=>matches(rule,r))).map(r=>[r.company,r.description])
  if(!row.payload.length){await q('DELETE FROM mail WHERE id=$1',row.id);return false}
 }else if(!(await q('SELECT 1 FROM token WHERE hash=$1 AND expires>now()',hash(row.payload.token))).length){
  await q('DELETE FROM mail WHERE id=$1',row.id);return false
 }
 await q("UPDATE mail SET state='sending',attempts=attempts+1,due=now() WHERE id=$1",row.id)
 return {...row,stop:hash(row.owner)}
}
