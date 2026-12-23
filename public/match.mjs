const fold=s=>s.normalize('NFKC').toLowerCase()
export function valid(company,description){
 return [company,description].every(s=>typeof s==='string'&&s.length<=120&&!/[\x00-\x1f]/.test(s))&&!!(company.trim()||description.trim())
}
// Only * is special. Advance monotonically, even for long sequences of wildcards.
export function match(pattern,text){
 const p=fold(pattern.trim()),s=fold(text)
 if(!p)return true
 if(!p.includes('*'))return p===s
 const parts=p.split('*'),start=parts.shift(),end=parts.pop()
 if(!s.startsWith(start)||!s.endsWith(end))return false
 let at=start.length
 for(const part of parts){
  if(!part)continue
  const i=s.indexOf(part,at)
  if(i<0)return false
  at=i+part.length
 }
 return at+end.length<=s.length
}
export function matches(rule,report){
 return valid(rule.company,rule.description)&&match(rule.company,report.name)&&match(rule.description,report.summary)
}
