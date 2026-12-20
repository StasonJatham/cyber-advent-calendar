import './collect.mjs'
const highlights=['Hornbach','YAZIO','DoorDash','Woolworths','Mixpanel','Liberty Mutual','HashiCorp','Australia Post','Latitude.sh','Yotpo','Deloitte','Douglas','Origin Energy','DEUTZ','Trend Micro','American Express','Flaconi','1Password','Booking.com','Shelly Cloud']
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('public/reports.json')).sort((a,b)=>b[0]-a[0])
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const num=d=>String(d).padStart(2,'0')
const last=Math.max(...data.map(r=>r[0]))
const count=d=>data.filter(r=>r[0]===d).length
const repo='https://github.com/StasonJatham/cyber-advent-calendar'
const url='https://xmas.karlcloud.de/'
const title='Cyber Advent Calendar 2026 | December Cyberattacks & Data Breaches'
const desc='Explore '+data.length+' cybersecurity reports from December 1–'+last+', 2026. Browse by reporting date, organization or campaign.'
const alt=data.length+' cyber reports in '+last+' days. December 2026 Cyber Advent Calendar with a pixel-art computer in a Santa hat, a glowing skull and Christmas gifts'
const icon=paths=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>'
const arrow=icon('<path d="m9 6 6 6-6 6"/>')
const snow=icon('<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-4M18 18l-1-4 4-1M6 18l1-4-4-1M21 11l-4-1 1-4"/>')
const moon=icon('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>')
const sun=icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>')
const share=icon('<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>')
const doors=Array.from({length:Math.max(24,last)},(_,i)=>{
 const d=i+1,n=count(d)
 const inner='<b>'+num(d)+'</b><img alt="" src="gift'+(i%8)+'.svg"><strong>'+ escape(highlights[i]||data.find(r=>r[0]===d)?.[1]||'Closed')+'</strong><small>'+(n?n+(n===1?' report ↗':' reports ↗'):'No reports')+'</small>'
 return n?'<a href="#dec-'+d+'" data-date="'+d+'">'+inner+'</a>':'<div>'+inner+'</div>'
}).join('')
const archive=data.map(([d,name,kind,note,refs],i)=>{
 return '<article data-day="'+d+'" data-kind="'+kind+'"'+(data[i-1]?.[0]!==d?' id="dec-'+d+'"':'')+'><time datetime="2026-12-'+num(d)+'">Dec '+num(d)+'</time><div><h3>'+escape(name)+'</h3> <small>'+kind+'</small><p>'+escape(note)+'</p></div><div class="refs">'+(refs.map(([label,href])=>'<a target="_blank" rel="noopener noreferrer" href="'+escape(href)+'">'+escape(label)+' ↗</a>').join('')||'Customer email')+'</div></article>'
}).join('\n')
writeFileSync('public/index.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><link rel="icon" href="/icon.svg" type="image/svg+xml">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:site_name" content="KarlCloud">
<meta property="og:url" content="${url}"><meta property="og:title" content="Cyber Advent Calendar 2026 | Open a day. See what was reported.">
<meta property="og:description" content="December 18 alone had ${count(18)} reports. Explore the interactive calendar, search for a company and follow the sources.">
<meta property="og:image" content="${url}cyber-advent-linkedin.png?v=${data.length}">
<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Cyber Advent Calendar 2026 | Open a day. See what was reported.">
<meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${url}cyber-advent-linkedin.png?v=${data.length}"><meta name="twitter:image:alt" content="${alt}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:'Cyber Advent Calendar 2026',url,description:desc,image:url+'cyber-advent-linkedin.png?v='+data.length,inLanguage:'en',about:['Cyberattacks','Data breaches'],publisher:{'@type':'Organization',name:'KarlCloud'}})}</script>
<link rel="preload" href="/jersey.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/theme.css">
<script>try{document.documentElement.dataset.mode=localStorage.theme||''}catch{}</script>
<script defer src="/calendar.js"></script>
</head><body>
<header><nav><a href="#" class="logo"><img src="/icon.svg" alt="">KarlCloud</a>
<button id="snow" aria-label="Snowfall" title="Toggle snow">${snow}</button><button id="theme" aria-label="Switch theme">${moon}${sun}</button>
<button id="share">${share} Share</button></nav></header>
<main><div class="hero"><div><div class="eyebrow"><i></i> December 2026</div>
<h1>Cyber Advent<br><span>Calendar</span></h1>
<p>Explore cyberattacks and data breaches by the day they were reported.</p>
<div class="actions"><a href="#archive" id="browse">Browse all ${data.length} reports ↓</a><a id="add" href="${repo}#add-a-report">Add a report +</a></div></div>
<div class="art"><canvas aria-hidden="true" hidden></canvas><img src="/terminal.svg" alt="Pixel art computer in a Santa hat" fetchpriority="high"></div></div>
<section id="calendar"><div class="bar"><h2>December 2026</h2><span>${data.length} reports <em>·</em> ${(data.length/last).toFixed(2)} per day</span></div>
<div id="doors">${doors}</div></section>
<section id="archive" tabindex="-1">
<div class="bar"><h2>Report archive</h2><a href="#calendar">Calendar ↑</a></div>
<div class="tools">
<label>${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}<input type="search" aria-label="Search reports" placeholder="Search reports and sources"></label>
<div id="types" role="group" aria-label="Report type">${['All reports','Campaigns','Customer notices'].map((s,i)=>'<button aria-pressed="'+(i===0)+'">'+s+'</button>').join('')}</div>
<div class="dates"><button aria-label="Previous day" id="prev">${arrow}</button><button id="choose" aria-expanded="false" aria-controls="days">All dates</button><button aria-label="Next day" id="next">${arrow}</button><button id="clear" hidden>Clear filters ×</button></div>
<div id="days" hidden><button>All dates</button>${Array.from({length:last},(_,i)=>'<button aria-label="December '+(i+1)+'">'+(i+1)+'</button>').join('')}</div>
</div>
<p id="status" role="status">${data.length} reports</p>
<details><summary>About these reports</summary><p>Coverage runs from December 1 through ${last}, 2026. Dates reflect publication or notification. Several notices may cover one event. Reports include campaigns, customer notices and regulatory filings. Campaigns can target users without compromising the maker.</p></details>
<p class="contribute">Missing a report? <a href="${repo}#add-a-report">Contribute on GitHub ↗</a></p>
${archive}
</section></main>
<dialog id="contribute" aria-labelledby="formtitle">
<div class="bar"><h2 id="formtitle">Add a report</h2><button aria-label="Close form" id="closeForm">✕</button></div>
<p>Use public information only. Check the <a href="#archive" id="find">archive</a> for duplicates first.</p>
<form id="reportForm" method="dialog">
<label>Organization or campaign<input name="name" required maxlength="160" autofocus></label>
<label>Day reported in December 2026<input name="day" type="number" inputmode="numeric" min="1" max="31" required></label>
<label>What happened? <span>Brief summary in English</span><textarea name="summary" rows="3" maxlength="800" required></textarea></label>
<label>Source name<input name="source" required maxlength="100" placeholder="Publisher or organization"></label>
<label>Public source link<input name="url" type="url" required maxlength="2048" placeholder="https://"></label>
<p id="formError" role="alert"></p>
<button type="submit">Prepare GitHub draft →</button>
</form>
<div id="draft" hidden>
<p>Review the file on GitHub. Fork if asked, then choose <strong>Propose changes</strong> and <strong>Create pull request</strong>.</p>
<a id="editor" target="_blank" rel="noopener noreferrer">Open GitHub editor ↗</a>
<p>If the editor opens empty, download this file and add it to <code>reports/</code>.</p>
<a id="download"></a><button id="edit">Edit details</button>
</div>
<p>Prefer a quick tip? <a href="${repo}/issues/new?template=report.yml">Suggest a report on GitHub ↗</a></p>
</dialog>
<a id="up" href="#archive" hidden aria-label="Back to filters">↑</a><div id="toast" role="status"></div>
</body></html>`)
