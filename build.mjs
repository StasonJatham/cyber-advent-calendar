import './collect.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('public/reports.json')).sort((a,b)=>b[0]-a[0])
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const num=d=>String(d).padStart(2,'0')
const last=Math.max(...data.map(r=>r[0]))
const count=d=>data.filter(r=>r[0]===d).length
const repo='https://github.com/StasonJatham/cyber-advent-calendar'
const url='https://xmas.karlcloud.de/'
const title='Cyber Advent Calendar 2026 | December Cyberattacks & Data Breaches'
const desc='Explore '+data.length+' cybersecurity reports from December 1–'+last+', 2026. Browse by reporting date, organization or source.'
const alt=data.length+' cyber reports in '+last+' days. December 2026 Cyber Advent Calendar with a pixel-art computer in a Santa hat, a glowing skull and Christmas gifts'
const icon=paths=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>'
const arrow=icon('<path d="m9 6 6 6-6 6"/>')
const snow=icon('<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-1-1-4M18 18l-1-4 4-1M6 18l1-4-4-1M21 11l-4-1 1-4"/>')
const moon=icon('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>')
const sun=icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>')
const share=icon('<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>')
const doors=Array.from({length:24},(_,i)=>{
 const d=i+1,n=count(d)
 const inner='<b>'+num(d)+'</b><img alt="" src="gift'+(i%8)+'.svg"><strong>'+ escape(data.find(r=>r[0]===d)?.[1]||'Closed')+'</strong><small>'+(n?n+(n===1?' report ↗':' reports ↗'):'No reports')+'</small>'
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
<meta property="og:description" content="December 18 alone had ${count(18)} reports. Explore the interactive calendar, search for an organization and follow the sources.">
<meta property="og:image" content="${url}cyber-advent-linkedin.png?v=${data.length}">
<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Cyber Advent Calendar 2026 | Open a day. See what was reported.">
<meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${url}cyber-advent-linkedin.png?v=${data.length}"><meta name="twitter:image:alt" content="${alt}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:'Cyber Advent Calendar 2026',url,description:desc,image:url+'cyber-advent-linkedin.png?v='+data.length,inLanguage:'en',about:['Cyberattacks','Data breaches'],publisher:{'@type':'Organization',name:'KarlCloud'}})}</script>
<link rel="preload" href="/jersey.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/theme.css">
<script>try{document.documentElement.dataset.mode=localStorage.theme||''}catch{}</script>
<script type="module" src="/calendar.js"></script>
<script type="module" src="/alerts.mjs"></script>
</head><body>
<header><nav><a href="#" class="logo"><img src="/icon.svg" alt="">KarlCloud</a>
<button id="alerts" aria-label="Get notified" title="Get notified" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9 1h2v2h3v2h2v6h2v4H2v-4h2V5h2V3h3zM6 7v5H5v1h10v-1h-1V7h-2V5H8v2zM8 16h4v2H8z" fill-rule="evenodd"/></svg><span>Get notified</span></button>
<button id="snow" aria-label="Snowfall" title="Toggle snow">${snow}</button><button id="theme" aria-label="Switch theme">${moon}${sun}</button>
<button aria-label="Share" id="share">${share} <span>Share</span></button></nav></header>
<main><div class="hero"><div><div class="eyebrow"><i></i> December 2026</div>
<h1>Cyber Advent<br><span>Calendar</span></h1>
<p>Explore cyberattacks and data breaches by the day they were reported.</p>
<div class="actions"><a href="#archive" id="browse">Browse all ${data.length} reports ↓</a><a id="add" href="${repo}#add-a-report">Add a report +</a></div></div>
<div class="art"><canvas aria-hidden="true" hidden></canvas><img src="/terminal.svg" alt="Pixel art computer in a Santa hat" fetchpriority="high"></div></div>
<section id="calendar"><div class="bar"><h2>December 1–24, 2026</h2><span>${data.length} reports <em>·</em> ${(data.length/last).toFixed(2)} per day</span></div>
<div id="doors">${doors}</div></section>
<section id="archive" tabindex="-1">
<div class="bar"><h2>Report archive</h2><a href="#calendar">Calendar ↑</a></div>
<div class="tools">
<label>${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}<input type="search" aria-label="Search reports" placeholder="Search reports and sources"></label>
<div id="types" role="group" aria-label="Report type">${['All reports','Customer notices'].map((s,i)=>'<button aria-pressed="'+(i===0)+'">'+s+'</button>').join('')}</div>
<div class="dates"><button aria-label="Previous day" id="prev">${arrow}</button><button id="choose" aria-expanded="false" aria-controls="days">All dates</button><button aria-label="Next day" id="next">${arrow}</button><button id="clear" hidden>Clear filters ×</button></div>
<div id="days" hidden><button>All dates</button>${Array.from({length:last},(_,i)=>'<button aria-label="December '+(i+1)+'">'+(i+1)+'</button>').join('')}</div>
</div>
<p id="active-alert" hidden style="overflow-wrap:anywhere"></p>
<p id="status" role="status">${data.length} reports</p>
<details><summary>About these reports</summary><p>Coverage runs from December 1 through ${last}, 2026. Dates reflect publication or notification. Several notices may cover one event. Each report names an organization affected by unauthorized access or data exposure. <a href="${repo}/blob/main/CONTRIBUTING.md#what-qualifies">What qualifies for new reports?</a></p></details>
<p class="contribute">Missing a report? <a href="${repo}#add-a-report">Contribute on GitHub ↗</a></p>
${archive}
</section></main>
<footer>
<span>Built with <svg role="img" aria-label="love" width="17" height="15" viewBox="0 0 11 9" shape-rendering="crispEdges"><path fill="#ef476f" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#ffd7df" d="M1 1h2v1H2v1H1z"/></svg> by <strong>Karl Machleidt</strong></span>
<div>
<a href="https://www.linkedin.com/in/karl-machleidt/" aria-label="LinkedIn" title="LinkedIn">${icon('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 11v6m4-6v6m0-3.5a3 3 0 0 1 6 0V17M7.5 7.3v.2" stroke-width="2.3"/>')}</a>
<a href="https://github.com/StasonJatham" aria-label="GitHub" title="GitHub">${icon('<path d="M9 22v-3c-3.8 1.2-4.1-1.6-5.8-2.1M15 22v-3.9a3.3 3.3 0 0 0-1-2.5c3.4-.4 7-1.7 7-7 0-1.5-.5-2.7-1.5-3.7.2-.8.3-2-.2-3.1-1.4 0-3.2 1-4 1.6a13 13 0 0 0-6.6 0c-.8-.6-2.6-1.6-4-1.6-.5 1.1-.4 2.3-.2 3.1A5.2 5.2 0 0 0 3 8.6c0 5.3 3.6 6.6 7 7a3.3 3.3 0 0 0-1 2.5V19"/>')}</a>
<a href="https://tea.karlcloud.de/explore/repos" aria-label="Gitea" title="Gitea">${icon('<path d="M5 6h17l-2 11a3 3 0 0 1-3 2H10a3 3 0 0 1-3-2L5 6Zm0 0C0 5 0 13 6 13"/><path d="M14 6v4l-3 2 4 4 3-3-4-3" stroke-width="1.5"/>')}</a>
<a href="https://karl.fail/" aria-label="karl.fail" title="karl.fail">${icon('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>')}</a>
</div>
</footer>
<dialog id="notifications" aria-labelledby="alert-title">
<div class="bar"><h2 id="alert-title">Get notified</h2><button aria-label="Close alerts" id="dismiss">✕</button></div>
<p id="alert-status" role="status"></p>
<form id="signup">
<p id="alert-intro">Get an email when a new report matches your filters. Enter a company, a description, or both.</p>
<label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label>
<div id="conditions">
<label>Company name<input name="company" maxlength="120" placeholder="*Bank*" autocapitalize="off"></label>
<label>Report description<input name="description" maxlength="120" placeholder="*ransomware*" autocapitalize="off"></label>
<p>Use * for any text. Without * the whole field must match. Capitalization doesn’t matter. When you fill in both fields, both must match.</p>
<div id="match-count" aria-live="polite"></div>
</div>
<div id="challenge"></div>
<button type="submit">Send verification email</button>
<p id="privacy">KarlCloud uses your email and filters to send alerts after you verify your email. Unconfirmed requests expire after 24 hours. Unsubscribe in one click to delete all alerts. Cloudflare Turnstile checks for abuse. <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare privacy</a> · <a id="alert-contact" href="https://karl.fail/">Contact</a></p>
</form>
<div id="alert-controls"></div>
</dialog>
<dialog id="contribute" aria-labelledby="formtitle">
<div class="bar"><h2 id="formtitle">Add a report</h2><button aria-label="Close form" id="closeForm">✕</button></div>
<p>Name an organization with confirmed unauthorized access or data exposure. No phishing campaigns. <a href="${repo}/blob/main/CONTRIBUTING.md#what-qualifies">Full criteria</a>. Check the <a href="#archive" id="find">archive</a> for duplicates first.</p>
<form id="reportForm" method="dialog">
<label>Affected organization<input name="name" required maxlength="160" autofocus></label>
<label>Day reported (December 1–24, 2026)<input name="day" type="number" inputmode="numeric" min="1" max="24" required></label>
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
