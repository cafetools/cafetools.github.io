import fs from 'node:fs';
import path from 'node:path';
import {TOOLS,CATS} from './src/tools.js';
const cfg=JSON.parse(fs.readFileSync('config.json','utf8'));
const BASE=(process.env.SITE_URL||cfg.url).replace(/\/?$/,'/');
const OUT='dist';
const e=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const icon=n=>fs.readFileSync(`node_modules/lucide-static/icons/${n}.svg`,'utf8').replace(/<!--.*?-->/s,'').replace(/\s+/g,' ').trim();
const ad=()=>cfg.adsenseClient&&cfg.adSlot?`<aside class="ad"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${cfg.adsenseClient}" data-ad-slot="${cfg.adSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></aside>`:'';
const urls=[];
const VER=Date.now().toString(36);
const ICONS=[[/merge/,'combine'],[/split|extract/,'scissors'],[/compress|minif/,'minimize-2'],[/delete/,'trash-2'],[/rotat/,'rotate-cw'],[/flip/,'flip-horizontal'],[/crop/,'crop'],[/resiz|dimension/,'scaling'],[/watermark/,'stamp'],[/metadata/,'info'],[/wi-fi|wifi/,'wifi'],[/email/,'mail'],[/phone/,'phone'],[/sms/,'message-square'],[/contact/,'contact'],[/location/,'map-pin'],[/password|token/,'key-round'],[/hash|uuid/,'fingerprint'],[/age|date|timestamp/,'calendar-days'],[/time/,'clock'],[/emi|loan|salary|gst|saving|sip|interest|currency|discount/,'indian-rupee'],[/bmi|bmr|calorie|weight-calc/,'heart-pulse'],[/gpa|grade|marks/,'graduation-cap'],[/percentage|ratio/,'percent'],[/celsius|fahrenheit/,'thermometer'],[/kg|pound/,'weight'],[/speed/,'gauge'],[/json/,'braces'],[/compar/,'git-compare'],[/sort/,'arrow-down-a-z'],[/counter|count/,'hash'],[/color|gradient|palette|contrast/,'palette'],[/pdf/,'file-text'],[/jpg|png|webp|image/,'image']];
const toolIcon=t=>{const hit=ICONS.find(([re])=>re.test(t.id));return icon(hit&&fs.existsSync(`node_modules/lucide-static/icons/${hit[1]}.svg`)?hit[1]:CATS[t.cat][1])};
const card=(t,r)=>`<a class="card tool c-${t.cat}" data-cat="${t.cat}" href="${r}${t.id}/"><i class="ic">${toolIcon(t)}</i><b>${e(t.name)}</b><span>${e(t.desc)}</span></a>`;
const ART=`<svg class="art" viewBox="0 0 420 320" role="img" aria-label="Illustration of files, pictures and calculator tools"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6366f1"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><circle cx="215" cy="160" r="148" fill="url(#g)" opacity=".1"/><g class="f1"><rect x="62" y="52" width="140" height="180" rx="16" fill="#fff" stroke="#c7d2fe"/><rect x="80" y="74" width="60" height="18" rx="6" fill="#ef4444"/><path d="M82 112h100M82 132h100M82 152h70M82 172h90" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/></g><g class="f2"><rect x="196" y="36" width="168" height="124" rx="16" fill="#fff" stroke="#c7d2fe"/><circle cx="232" cy="72" r="15" fill="#f59e0b"/><path d="M210 142l48-54 30 32 22-22 40 44z" fill="#10b981"/></g><g class="f3"><rect x="220" y="176" width="124" height="118" rx="16" fill="url(#g)"/><rect x="236" y="190" width="92" height="28" rx="7" fill="#fff" opacity=".9"/><g fill="#fff"><circle cx="248" cy="240" r="10"/><circle cx="282" cy="240" r="10"/><circle cx="316" cy="240" r="10"/><circle cx="248" cy="270" r="10"/><circle cx="282" cy="270" r="10"/><circle cx="316" cy="270" r="10"/></g></g></svg>`;
const grid=(list,r)=>`<div class="grid">${list.map(t=>card(t,r)).join('')}</div>`;
const get=ids=>ids.map(i=>{const t=TOOLS.find(x=>x.id===i);if(!t)throw Error('Unknown tool '+i);return t});
const cats=r=>`<div class="grid">${Object.entries(CATS).map(([k,[n,i,d]])=>`<a class="card tool c-${k}" href="${r}category/${k}/"><i class="ic">${icon(i)}</i><b>${n}</b><span>${d}</span></a>`).join('')}</div>`;
const faq=list=>list.map(([q,a])=>`<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('');
const searchBox=(id,label)=>`<form class="search" ${id?`id="${id}"`:''} role="search"><div><input type="search" placeholder="Search tools, e.g. compress PDF" aria-label="${label}" autocomplete="off"><button class="primary">Search</button></div><ul hidden></ul></form>`;
function page(route,title,desc,body,crumbs=[]){
 const r=route?'../'.repeat(route.split('/').filter(Boolean).length):'./',url=BASE+route;urls.push(url);
 const ld=crumbs.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home',''],...crumbs].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:BASE+u}))})}</script>`:'';
 const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CafeTools"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}">
<link rel="icon" href="${r}icon.svg"><link rel="stylesheet" href="${r}style.css?v=${VER}">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}</script>
${cfg.adsenseClient?`<meta name="google-adsense-account" content="${cfg.adsenseClient}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.adsenseClient}" crossorigin="anonymous"></script>`:''}
<script type="module" src="${r}app.js?v=${VER}"></script>${ld}</head>
<body><header><div class="wrap"><a class="logo" href="${r}">${icon('sparkles')}CafeTools</a>
<nav aria-label="Main"><a href="${r}">Home</a><a href="${r}tools/">All Tools</a><a href="${r}categories/">Categories</a><a href="${r}#popular">Popular Tools</a><a href="${r}about/">About</a></nav>
<button class="icon" id="sbtn" aria-label="Search">${icon('search')}</button><button class="icon" id="theme" aria-label="Change theme">${icon('moon')}</button><button class="icon" id="menu" aria-label="Menu" aria-expanded="false">${icon('menu')}</button>
${searchBox('topsearch','Search all tools')}</div></header>
<main>${body}</main>
<footer><div class="wrap fgrid">
<div class="fbrand"><a class="logo" href="${r}">${icon('sparkles')}CafeTools</a><p>Every Tool You Need. All in One Place. Free tools that run in your browser.</p><p><a class="fmail" href="mailto:${e(cfg.email)}">${icon('mail')}${e(cfg.email)}</a></p></div>
<nav class="fcol" aria-label="Popular tools"><h4>Popular Tools</h4><a href="${r}merge-pdf/">Merge PDF</a><a href="${r}image-compressor/">Image Compressor</a><a href="${r}qr-code-generator/">QR Code Generator</a><a href="${r}age-calculator/">Age Calculator</a><a href="${r}emi-calculator/">EMI Calculator</a></nav>
<nav class="fcol" aria-label="Categories"><h4>Categories</h4><a href="${r}category/pdf/">PDF Tools</a><a href="${r}category/image/">Image Tools</a><a href="${r}category/text/">Text Tools</a><a href="${r}category/calc/">Calculators</a><a href="${r}categories/">All categories</a></nav>
<nav class="fcol" aria-label="Company"><h4>Company</h4><a href="${r}about/">About Us</a><a href="${r}contact/">Contact Us</a><a href="${r}privacy/">Privacy Policy</a><a href="${r}terms/">Terms and Conditions</a><a href="${r}disclaimer/">Disclaimer</a></nav>
</div><div class="wrap fbottom"><span>© ${new Date().getFullYear()} CafeTools. All rights reserved.</span><a href="${r}tools/">All tools A to Z</a></div></footer></body></html>`;
 const file=path.join(OUT,route,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html)}

const HOW={pdf:['Choose or drop your PDF or pictures.','Set the options shown.','Press Process and wait for it to finish.','Download the new file and open it to check.'],image:['Choose or drop your pictures.','Set size, format or quality.','Run the tool.','Compare the preview and download.'],text:['Type or paste your text.','Choose any option shown.','Read the result as it updates.','Copy it or download it as a text file.'],qr:['Enter the details.','Pick colours, size and error correction.','Check the preview and scan it with your phone.','Download PNG or SVG.']};
const PRIV='Your input is processed inside your browser. The tool does not upload it. Ads, if shown, are served by Google under its own policies.';
const example=t=>{if(!t.formula||!['calc','unit','convert','date'].includes(t.cat)||t.f.some(f=>typeof f.def==='function'))return '';
 const v=Object.fromEntries(t.f.map(f=>[f.id,f.type==='number'?String(f.def):f.def]));if(Object.values(v).includes(''))return '';
 let r;try{r=t.run(v)}catch{return ''}if(!r?.rows)return '';
 return `<p>With ${t.f.map(f=>`${e(f.label)} = <b>${e(f.def).replace(/\n/g,', ')}</b>`).join('; ')}:</p><table>${r.rows.map(([a,b])=>`<tr><th>${e(a)}</th><td>${e(b)}</td></tr>`).join('')}</table>`};
for(const t of TOOLS){
 const [cn]=CATS[t.cat],r='../',how=HOW[t.cat]||['Enter your values in the boxes.','Choose any option shown.','Read the result, or press the button to create it.','Copy the result if you need it.'];
 const related=TOOLS.filter(x=>x.cat===t.cat&&x!==t),at=TOOLS.filter(x=>x.cat===t.cat).indexOf(t),rel=[...related.slice(at),...related.slice(0,at)].slice(0,6);
 const ex=example(t)||`<p>The workspace above opens with sample values where that is possible. Press <b>Reset</b> at any time to bring them back.</p>`;
 page(t.id+'/',`${t.name} - Free Online | CafeTools`,`${t.name}: ${t.desc} Free, no account needed, works on mobile.`,`<div class="wrap">
<p class="crumbs"><a href="${r}">Home</a> › <a href="${r}category/${t.cat}/">${cn}</a> › ${e(t.name)}</p>
<h1 class="title c-${t.cat}"><i class="ic">${toolIcon(t)}</i>${e(t.name)}</h1><p class="muted">${e(t.desc)}</p><button id="fav" type="button">☆ Add to favorites</button>
<div class="panel" id="work" data-tool="${t.id}"><p>Loading the tool… If this stays, turn on JavaScript or update your browser.</p></div>
${t.note?`<p class="note">${e(t.note)}</p>`:''}
<div class="layout${ad()?' side':''}"><div class="prose"><h2>Instructions</h2><p>${e(t.desc)} ${PRIV}</p><h2>How to use it</h2><ol>${how.map(x=>`<li>${x}</li>`).join('')}</ol>
${t.formula?`<h2>How it works</h2><p>${e(t.formula)}</p>`:''}<h2>Example</h2>${ex}
<h2>Frequently asked questions</h2>${faq([['Is this tool free?','Yes. You can use it without an account.'],['Is my data uploaded?','No. The work happens in your browser.'],['Does it work on a phone?','Yes, in a current mobile browser. Very large files need more memory and may be slow.']])}</div>${ad()?`<div>${ad()}</div>`:''}</div>
<h2>Related tools</h2>${grid(rel,r)}${ad()}</div>`,[[cn,`category/${t.cat}/`],[t.name,t.id+'/']])}

const EXTRA={seo:['word-counter','keyword-density-checker'],security:['uuid-generator','hash-generator'],color:[],date:[],unit:['time-zone-converter']};
for(const [k,[n,,d]] of Object.entries(CATS))page(`category/${k}/`,`${n} - Free Online | CafeTools`,`${d} Free ${n.toLowerCase()} on CafeTools.`,`<div class="wrap"><p class="crumbs"><a href="../../">Home</a> › <a href="../../categories/">Categories</a> › ${n}</p><h1>${n}</h1><p class="muted">${d}</p>${grid([...TOOLS.filter(t=>t.cat===k),...get((EXTRA[k]||[]))],'../../')}</div>`,[[n,`category/${k}/`]]);
page('categories/','Tool Categories | CafeTools','Browse every CafeTools category.',`<div class="wrap"><h1>Categories</h1>${cats('../')}</div>`);
const sorted=[...TOOLS].sort((a,b)=>a.name.localeCompare(b.name)),letters=[...new Set(sorted.map(t=>t.name[0].toUpperCase()))];
page('tools/','All Tools A to Z | CafeTools',`Alphabetical list of all ${TOOLS.length} free tools.`,`<div class="wrap"><h1>All tools (${TOOLS.length})</h1><div class="form panel"><label><span>Filter</span><input id="filter" type="search" placeholder="Type a name"></label><label><span>Category</span><select id="fcat"><option value="">All categories</option>${Object.entries(CATS).map(([k,[n]])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div><p id="nores" hidden>No tool matches.</p>${letters.map(l=>`<section class="letter"><h2>${l}</h2>${grid(sorted.filter(t=>t.name[0].toUpperCase()===l),'../')}</section>`).join('')}</div>`);
const POP=['compress-pdf','image-compressor','word-counter','qr-code-generator','age-calculator','emi-calculator','jpg-to-png','percentage-calculator','json-formatter','unit-converter'];
page('','CafeTools - Free Online Tools for PDF, Image, Text and More','Every tool you need in one place: free PDF, image, text, calculator, QR, converter and developer tools.',`
<section class="hero"><div class="wrap split"><div><p class="pill">${TOOLS.length} free tools · No sign up</p><h1>Your Ultimate <em>Online Tools</em> Collection</h1><p class="muted">Free, fast and easy-to-use tools for PDFs, images, text, calculations and everyday digital tasks.</p>${searchBox('','Search tools')}<div class="chips">${get(['merge-pdf','image-resizer','gst-calculator','wifi-qr','password-generator']).map(t=>`<a href="${t.id}/">${t.name}</a>`).join('')}</div></div>${ART}</div></section>
<div class="wrap">${ad()}<h2 id="popular">Most popular tools</h2>${grid(get(POP),'./')}
<h2>Categories</h2>${cats('./')}${ad()}
<h2>Your favorites</h2><div class="grid" id="favs"></div><h2>Recently used</h2><div class="grid" id="recent"></div>
<h2>New in this release</h2>${grid(get(['add-watermark','image-background-color-changer','text-comparison-tool','sip-calculator','contrast-checker']),'./')}
<h2>Recommended for students and job seekers</h2>${grid(get(['jpg-to-pdf','image-resizer','cgpa-calculator','marks-percentage-calculator','character-counter']),'./')}
<h2>Why choose CafeTools?</h2><div class="grid"><div class="card tool c-security"><i class="ic">${icon('shield-check')}</i><b>Private by design</b><span>Files and text are processed in your browser.</span></div><div class="card tool c-calc"><i class="ic">${icon('zap')}</i><b>No sign up</b><span>Open a tool and start.</span></div><div class="card tool c-image"><i class="ic">${icon('smartphone')}</i><b>Made for phones</b><span>Large buttons and layouts that fit small screens.</span></div></div>
<h2>How it works</h2><ol class="prose" style="padding-left:22px"><li>Search or pick a category.</li><li>Add your file or values.</li><li>Get the result and download or copy it.</li></ol>
<h2>Frequently asked questions</h2>${faq([['Do I need an account?','No.'],['Are my files stored?','No. They are processed in your browser and are gone when you close the page.'],['Is there a file size limit?','Pictures up to 40 MB and PDFs up to 100 MB, and a low memory phone may handle less.']])}</div>`);
const mail=`<a href="mailto:${e(cfg.email)}">${e(cfg.email)}</a>`;
const legal=(slug,title,ic,intro,parts)=>page(slug+'/',`${title} | CafeTools`,intro,`<section class="lhead"><div class="wrap"><i class="ic">${icon(ic)}</i><h1>${title}</h1><p>${intro}</p><small>Last updated: 27 December 2026</small></div></section><div class="wrap narrow">${parts.map(([h,b],k)=>`<section class="panel prose"><h2><span class="num">${k+1}</span>${h}</h2>${b}</section>`).join('')}</div>`,[[title,slug+'/']]);
legal('about','About Us','info','What CafeTools is, why it exists and how it works.',[
['What CafeTools is',`<p>CafeTools is a free collection of ${TOOLS.length} online tools for everyday digital work. You can merge a PDF before sending it, shrink a photo for a form, count the words in an essay, work out an EMI, make a Wi-Fi QR code or tidy a block of code, all on one website.</p><p>There is no account to create and nothing to install.</p>`],
['Why it exists',`<p>Small jobs often need a different website each time, and many ask you to upload private files or sign up first. CafeTools puts these jobs in one place with one simple layout, so that a student, a job applicant, a shop owner or an office worker can finish quickly, even on a phone.</p>`],
['How the tools work',`<p>The tools run inside your web browser. When you choose a PDF or a picture, your own device reads and processes it. The file is not sent to us. This keeps documents private, and it also means that very large files depend on the memory of your device.</p>`],
['What you will find',`<ul>${Object.values(CATS).map(([n,,d])=>`<li><b>${n}:</b> ${d}</li>`).join('')}</ul>`],
['What we try to do',`<ul><li>Give accurate results and show the formula where it helps.</li><li>Say clearly what a tool cannot do.</li><li>Keep advertisements away from the buttons you need.</li><li>Fix mistakes when users report them.</li></ul><p>Questions and ideas are welcome at ${mail}.</p>`]]);
legal('contact','Contact Us','mail','Report a problem, send a correction or suggest a tool.',[
['Email us',`<p>Write to ${mail}.</p><p><a class="btn" href="mailto:${e(cfg.email)}?subject=CafeTools%20feedback">Send an email</a></p>`],
['Reporting a broken tool',`<p>To help us find the problem, please include:</p><ul><li>The name of the tool or the page address.</li><li>Your phone or computer and the browser you used.</li><li>What you did, what you expected and what happened.</li><li>A screenshot, if it does not show private information.</li></ul>`],
['Suggestions and corrections',`<p>Tell us which tool you wish existed, or which calculation or sentence looks wrong. For a calculation, send the numbers you entered and the answer you expected.</p>`],
['Please do not send',`<p>Do not email passwords, identity documents, bank details or private files. We do not need them to help you.</p>`],
['Replies',`<p>We read messages and reply when we can. CafeTools cannot give personal legal, medical, tax or financial advice.</p>`]]);
legal('privacy','Privacy Policy','shield-check','What happens to your files and data when you use CafeTools.',[
['Files and text you enter',`<p>PDFs, pictures, text, passwords and calculator values are processed by your browser on your device. CafeTools has no upload server for them and does not receive them.</p>`],
['Data saved on your device',`<p>Your browser's local storage keeps your theme, your favorite tools and your recently used tools. QR code content, which can include a Wi-Fi password or contact details, is saved only when you press Save to history or Favorite.</p><p>You can remove all of it by clearing this site's data in your browser settings. On a shared computer, do not save sensitive QR codes.</p>`],
['Advertising and cookies',`<p>CafeTools uses Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this and other websites. Google and its partners may collect information such as your IP address, device and browser details and the pages you view.</p><p>You can turn off personalised advertising at <a href="https://adssettings.google.com">adssettings.google.com</a> or learn about other vendors at <a href="https://www.aboutads.info/choices/">aboutads.info</a>. Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites that use its services</a>.</p>`],
['Hosting and logs',`<p>The website is hosted on GitHub Pages. GitHub may record technical information, including visitor IP addresses, for security. See the GitHub Privacy Statement for details.</p>`],
['Emails you send',`<p>If you email us, we receive your address and your message and use them to reply and to fix the problem. We do not sell them.</p>`],
['Children',`<p>CafeTools is a general purpose website. We do not ask children for personal information and do not offer accounts.</p>`],
['Changes and questions',`<p>If this policy changes, the new text and date appear on this page. You may ask what we hold from your emails, or ask us to delete it, by writing to ${mail}.</p>`]]);
legal('terms','Terms and Conditions','scroll-text','The rules for using CafeTools.',[
['Acceptance',`<p>By using CafeTools you agree to these terms. If you do not agree, please do not use the website.</p>`],
['The service',`<p>The tools are free and provided as they are. We may add, change or remove a tool at any time, and the website may sometimes be unavailable.</p>`],
['Your files and responsibility',`<p>Keep a copy of every original file. Open and check each result before you submit, send or print it. Some actions, such as PDF compression, can remove selectable text and links.</p>`],
['Acceptable use',`<ul><li>Use only files and information that you have the right to use.</li><li>Do not forge documents or signatures, or create QR codes that mislead or harm people.</li><li>Do not attempt to disrupt or damage the website.</li></ul>`],
['Third-party services',`<p>Advertisements and external links are run by other companies under their own terms. We are not responsible for their content or products.</p>`],
['Limitation of liability',`<p>To the extent the law allows, CafeTools is not liable for loss or damage arising from use of the website, including lost files, wrong results or missed deadlines.</p>`],
['Changes and contact',`<p>These terms may be updated on this page. Questions can be sent to ${mail}.</p>`]]);
legal('disclaimer','Disclaimer','triangle-alert','Limits of the results shown by CafeTools.',[
['General information',`<p>Everything on CafeTools is for general help. We try to keep tools correct but do not guarantee that every result is complete or free from error.</p>`],
['Money calculators',`<p>EMI, loan, interest, GST, salary, savings and SIP results are estimates. Banks, lenders, tax rules and markets differ, and investment returns are not guaranteed. This is not financial or tax advice.</p>`],
['Health calculators',`<p>BMI, BMR, calorie and ideal weight results are general estimates for adults. They are not a diagnosis. Speak to a doctor or dietitian before making health decisions.</p>`],
['Study calculators',`<p>Universities and boards use different grading rules. Use the official rule of your institution for any application.</p>`],
['Security tools',`<p>A strength rating cannot prove that a password is safe. Use a different password for each account and turn on two-step verification where available.</p>`],
['No affiliation',`<p>CafeTools is independent and is not connected with any government body, exam board, bank or the companies whose file formats are mentioned.</p>`]]);
for(const f of fs.readdirSync('src'))fs.copyFileSync('src/'+f,`${OUT}/${f}`);
const V=OUT+'/vendor';fs.mkdirSync(V,{recursive:true});
for(const f of ['pdf-lib/dist/pdf-lib.min.js','pdfjs-dist/legacy/build/pdf.min.mjs','pdfjs-dist/legacy/build/pdf.worker.min.mjs','qrcode-generator/qrcode.js','js-beautify/js/lib/beautify.js','js-beautify/js/lib/beautify-css.js','js-beautify/js/lib/beautify-html.js','marked/lib/marked.umd.js','dompurify/dist/purify.min.js'])fs.copyFileSync('node_modules/'+f,V+'/'+path.basename(f));
fs.copyFileSync('node_modules/exifr/dist/lite.umd.js',V+'/exifr.js');
for(const d of ['cmaps','standard_fonts','wasm'])fs.cpSync('node_modules/pdfjs-dist/'+d,V+'/'+d,{recursive:true});
fs.writeFileSync(OUT+'/icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#4f46e5"/><path d="M24 9l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#fff"/></svg>');
fs.writeFileSync(OUT+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>`<url><loc>${u}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync(OUT+'/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
if(cfg.adsenseClient)fs.writeFileSync(OUT+'/ads.txt',`google.com, ${cfg.adsenseClient.replace('ca-','')}, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync(OUT+'/.nojekyll','');
fs.writeFileSync(OUT+'/google16553e4a750d932e.html','google-site-verification: google16553e4a750d932e.html');
fs.writeFileSync(OUT+'/404.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found | CafeTools</title><h1>Page not found</h1><p><a href="${BASE}">Go to CafeTools</a></p>`);
console.log(TOOLS.length,'tools,',urls.length,'pages');
