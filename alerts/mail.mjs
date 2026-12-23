const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function message({kind,payload,stop,id,email,filters},site,api,banner){
 const cancel=site+'#unsubscribe='+stop
 const footer='Unsubscribe from all alerts'
 const mint='color:#67f3ca'
 const muted='color:#d1cbed;font-size:14px'
 let subject,heading,body,action,url,note
 const lines=[]
 if(kind==='confirm'){
  subject='Verify your email for Cyber Advent Calendar'
  heading='Get new reports by email'
  const {company,description}=payload
  const intro='We’ll email you when a new report matches your selection.'
  const selected=[]
  if(company)selected.push(company==='*'?'All companies':'Company: '+company)
  if(description)selected.push(description==='*'?'Any description':'Description: '+description)
  lines.push(intro,selected.join('\n'))
  body=`<p>${intro}</p><p style="border-left:3px solid #67f3ca;padding-left:14px">${selected.map(escape).join('<br>')}</p>`
  action='Verify my email'
  url=site+'#confirm='+payload.token
  note='This link expires in 24 hours. Didn’t request this? Ignore this email.'
 }else if(kind==='alert'){
  const n=payload.length
  subject=heading=n+(n===1?' new report matches':' new reports match')+' your filters'
  body=''
  if(n>5){
   const count='Showing 5 of '+n
   lines.push(count)
   body=`<p style="${muted}">${count}</p>`
   action='View all matching reports'
   url=site+'#matches='+encodeURIComponent(JSON.stringify(filters))
  }
  for(const r of payload.slice(0,5)){
   const source=r.source||new URL(r.url).hostname
   lines.push([r.name,r.date,r.summary,source+' — '+r.url].join('\n'))
   body+=`<div style="border-top:1px solid #494669;padding:16px 0">
   <span style="${muted}">${escape(r.date)}</span>
   <h2 style="margin:2px 0 6px;font-size:20px;line-height:1.25">${escape(r.name)}</h2>
   <p style="margin:0 0 8px">${escape(r.summary)}</p>
   <a style="${mint}" href="${escape(r.url)}">${escape(source)} ↗</a></div>`
  }
 }else throw Error('Unsupported mail type')
 const text=[subject,...lines,action&&action+'\n'+url,note,footer+'\n'+cancel].filter(Boolean).join('\n\n')
 const html=`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
 <body style="margin:0;background:#101124">
 <table role="presentation" width="100%" align="center" cellspacing="0" cellpadding="0" style="max-width:560px;margin:auto;background:#1d1f39;color:#fff8ed;font:16px/1.5 Arial,sans-serif">
 ${banner?'<tr><td><img width="560" style="display:block;width:100%;height:auto" alt="Cyber Advent Calendar" src="cid:advent@karlcloud.de"></td></tr>':''}
 <tr><td style="padding:24px;overflow-wrap:anywhere;word-break:break-word">
 <h1 style="font-size:24px;line-height:1.25;margin:0 0 14px">${heading}</h1>
 ${body}
 ${action?`<p style="margin:22px 0"><a href="${escape(url)}" style="display:inline-block;background:#67f3ca;color:#101124;padding:12px 20px;font-weight:bold;text-decoration:none;box-shadow:4px 4px #8170cb">${action}</a></p>`:''}
 ${note?`<p style="${muted}">${note}</p>`:''}
 <div style="border-top:1px solid #494669;padding-top:12px"><a style="${muted};display:inline-block;padding:10px 0" href="${escape(cancel)}">${footer}</a></div>
 </td></tr></table></body></html>`
 return {from:'KarlCloud Alerts <bot@karlcloud.de>',to:email,messageId:'<'+id+'@karlcloud.de>',subject,text,html,
  attachments:banner?[{filename:'advent.png',content:Buffer.from(banner),contentType:'image/png',cid:'advent@karlcloud.de',contentDisposition:'inline'}]:[],
  headers:{'List-Unsubscribe':'<'+api+'/unsubscribe/'+stop+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}}
}
