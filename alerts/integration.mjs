// Run only against an empty disposable Postgres database.
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import pg from 'pg'
import {transaction,ingest,claim,action} from './store.mjs'
async function test(){
 assert.equal(process.env.PGDATABASE,'alerts_test')
 process.env.HASH_KEY=randomBytes(32).toString('hex')
 const db=new pg.Pool()
 try{
  await db.query(readFileSync('schema.sql','utf8'))
  const tx=fn=>transaction(db,fn)
  const call=(type,data)=>tx(q=>action(q,type,data))
  const email='alerts@example.org'
  const r={id:'tracker/1',date:'2026-12-22',name:'ACME',summary:'Customer information'}
  await tx(q=>ingest(q,'seed',[r]))
  assert.equal((await call('subscribe',{email,company:' '})).status,400)
  const subscribe=async filter=>{
   await db.query('DELETE FROM throttle')
   await call('subscribe',{email,...filter})
   const mail=await tx(claim)
   assert.equal(mail.kind,'confirm')
   assert.equal((await call('confirm',mail.payload)).status,200)
   assert.equal((await call('confirm',mail.payload)).status,410)
  }
  await subscribe({description:'*INFORMATION*'})
  await subscribe({company:'aC*'})
  assert.equal((await db.query('SELECT 1 FROM rule')).rowCount,2)
  assert.equal(await tx(claim),undefined)
  const feed=Array.from({length:8},(_,i)=>({...r,id:'tracker/'+(i+1)}))
  await Promise.all(['v2','v2','v3'].map(key=>tx(q=>ingest(q,key,feed))))
  await tx(q=>ingest(q,'v4',feed.map(x=>({...x,summary:'Updated'}))))
  const mail=await tx(claim)
  assert.equal(mail.kind,'alert')
  assert.deepEqual(mail.payload.map(x=>x.id),feed.slice(1).map(r=>r.id))
  assert.equal(await tx(claim),undefined)
  assert.equal(mail.filters.length,2)
  await call('unsubscribe',{token:mail.stop})
  await call('unsubscribe',{token:mail.stop})
  for(const name of ['subscriber','rule','mail','receipt','token'])assert.equal((await db.query('SELECT 1 FROM '+name)).rowCount,0)
  console.log('PostgreSQL subscription, concurrency, receipt and deletion checks passed')
 }finally{await db.end()}
}
test().catch(e=>{console.error(e.code||e.name);process.exitCode=1})
