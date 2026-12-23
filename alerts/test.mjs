import test from 'node:test'
import assert from 'node:assert/strict'
import {match,matches,valid} from '../public/match.mjs'
import {message} from './mail.mjs'
const r={name:'ACME [1]',summary:'New Data leak',url:'https://example.org/',date:'2026-12-22'}
test('both fields optional individually, all entered filters must match',()=>{
 assert(!valid(' ',''))
 assert(!matches({company:'',description:''},r))
 assert(matches({company:'',description:'*dAta*'},r))
 assert(matches({company:' ac* [1] ',description:''},r))
 assert(!matches({company:'*',description:'data'},r))
 assert(!matches({company:'other*',description:'*leak'},r))
 assert(match('a**c*e','ACmE'))
 assert(!match('aaa*aa','aaa'))
 assert(!match('[a]','a'))
 assert(match('*',''))
 assert(!match('.*','x'))
 assert(match('Ｃafé','café'))
})
test('mail escapes report text and includes an unsubscribe link and POST headers',()=>{
 const mail=message({kind:'alert',id:'test',email:'test@example.com',stop:'a'.repeat(64),payload:[{...r,name:'<img>',summary:'<script>'}]},'https://example.org/','https://alerts.example.org')
 assert(!mail.html.includes('<img>')&&!mail.html.includes('<script>'))
 assert(mail.html.includes('#unsubscribe=')&&mail.text.includes('#unsubscribe='))
 assert.equal(mail.headers['List-Unsubscribe-Post'],'List-Unsubscribe=One-Click')
 assert(mail.headers['List-Unsubscribe'].startsWith('<https://alerts.example.org/unsubscribe/'))
})
test('verification shows only supplied filters and a single verification action',()=>{
 const mail=message({kind:'confirm',payload:{company:'*',description:'',token:'abc'},stop:'xyz'},'https://example.org/','https://alerts.example.org',new Uint8Array([1]))
 assert(mail.html.includes('cid:'+mail.attachments[0].cid))
 for(const body of [mail.html,mail.text]){
  assert(body.includes('All companies')&&!body.includes('Description:'))
  assert(body.includes('Verify my email')&&body.includes('#confirm=abc'))
  assert(body.includes('24 hours')&&body.includes('#unsubscribe=xyz'))
  assert.doesNotMatch(body,/sign.in|confirm alert|manage/i)
 }
})
test('digest caps both formats at five and links to the matching filters only on overflow',()=>{
 const filters=[['Acme *','*R&D*'],['','*<test>*']]
 for(const n of [1,5,7]){
  const payload=Array.from({length:n},(_,i)=>({...r,name:'Company '+(i+1),source:'News',url:r.url+(i+1)}))
  const mail=message({kind:'alert',payload,filters,stop:'xyz'},'https://example.org/','https://alerts.example.org')
  for(const body of [mail.html,mail.text]){
   assert.equal(body.match(/Company \d/g).length,Math.min(n,5))
   assert(body.includes('News')&&body.includes(r.summary)&&body.includes(r.url+'1'))
   assert(!body.includes('Company 6'))
   assert.equal(body.includes('#matches='+encodeURIComponent(JSON.stringify(filters))),n>5)
  }
 }
})
