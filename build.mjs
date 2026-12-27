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
const card=(t,r)=>`<a class="card" data-cat="${t.cat}" href="${r}${t.id}/"><b>${e(t.name)}</b><span>${e(t.desc)}</span></a>`;
const grid=(list,r)=>`<div class="grid">${list.map(t=>card(t,r)).join('')}</div>`;
const get=ids=>ids.map(i=>{const t=TOOLS.find(x=>x.id===i);if(!t)throw Error('Unknown tool '+i);return t});
const cats=r=>`<div class="grid">${Object.entries(CATS).map(([k,[n,i,d]])=>`<a class="card" href="${r}category/${k}/">${icon(i)}<b>${n}</b><span>${d}</span></a>`).join('')}</div>`;
const faq=list=>list.map(([q,a])=>`<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('');
const searchBox=(id,label)=>`<form class="search" ${id?`id="${id}"`:''} role="search"><div><input type="search" placeholder="Search tools, e.g. compress PDF" aria-label="${label}" autocomplete="off"><button class="primary">Search</button></div><ul hidden></ul></form>`;
function page(route,title,desc,body,crumbs=[]){
 const r=route?'../'.repeat(route.split('/').filter(Boolean).length):'./',url=BASE+route;urls.push(url);
 const ld=crumbs.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Home',''],...crumbs].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:BASE+u}))})}</script>`:'';
 const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CafeTools"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}">
<link rel="icon" href="${r}icon.svg"><link rel="stylesheet" href="${r}style.css">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}</script>
${cfg.adsenseClient?`<meta name="google-adsense-account" content="${cfg.adsenseClient}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.adsenseClient}" crossorigin="anonymous"></script>`:''}
<script type="module" src="${r}app.js"></script>${ld}</head>
<body><header><div class="wrap"><a class="logo" href="${r}">${icon('sparkles')}CafeTools</a>
<nav aria-label="Main"><a href="${r}">Home</a><a href="${r}tools/">All Tools</a><a href="${r}categories/">Categories</a><a href="${r}#popular">Popular Tools</a><a href="${r}about/">About</a></nav>
<button class="icon" id="sbtn" aria-label="Search">${icon('search')}</button><button class="icon" id="theme" aria-label="Change theme">${icon('moon')}</button><button class="icon" id="menu" aria-label="Menu" aria-expanded="false">${icon('menu')}</button>
${searchBox('topsearch','Search all tools')}</div></header>
<main>${body}</main>
<footer><div class="wrap"><p><b>CafeTools</b> · Every Tool You Need. All in One Place.</p><p><a href="${r}about/">About Us</a><a href="${r}contact/">Contact Us</a><a href="${r}privacy/">Privacy Policy</a><a href="${r}terms/">Terms and Conditions</a><a href="${r}disclaimer/">Disclaimer</a></p></div></footer></body></html>`;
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
<h1>${e(t.name)}</h1><p class="muted">${e(t.desc)}</p><button id="fav" type="button">☆ Add to favorites</button>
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
<section class="hero"><div class="wrap"><h1>Your Ultimate Online Tools Collection</h1><p class="muted">Free, fast and easy-to-use tools for PDFs, images, text, calculations and everyday digital tasks.</p>${searchBox('','Search tools')}<div class="chips">${get(['merge-pdf','image-resizer','gst-calculator','wifi-qr','password-generator']).map(t=>`<a href="${t.id}/">${t.name}</a>`).join('')}</div></div></section>
<div class="wrap">${ad()}<h2 id="popular">Most popular tools</h2>${grid(get(POP),'./')}
<h2>Categories</h2>${cats('./')}${ad()}
<h2>Your favorites</h2><div class="grid" id="favs"></div><h2>Recently used</h2><div class="grid" id="recent"></div>
<h2>New in this release</h2>${grid(get(['add-watermark','image-background-color-changer','text-comparison-tool','sip-calculator','contrast-checker']),'./')}
<h2>Recommended for students and job seekers</h2>${grid(get(['jpg-to-pdf','image-resizer','cgpa-calculator','marks-percentage-calculator','character-counter']),'./')}
<h2>Why choose CafeTools?</h2><div class="grid"><div class="card"><b>Private by design</b><span>Files and text are processed in your browser.</span></div><div class="card"><b>No sign up</b><span>Open a tool and start.</span></div><div class="card"><b>Made for phones</b><span>Large buttons and layouts that fit small screens.</span></div></div>
<h2>How it works</h2><ol class="prose" style="padding-left:22px"><li>Search or pick a category.</li><li>Add your file or values.</li><li>Get the result and download or copy it.</li></ol>
<h2>Frequently asked questions</h2>${faq([['Do I need an account?','No.'],['Are my files stored?','No. They are processed in your browser and are gone when you close the page.'],['Is there a file size limit?','Pictures up to 40 MB and PDFs up to 100 MB, and a low memory phone may handle less.']])}</div>`);
const legal=(slug,title,body)=>page(slug+'/',`${title} | CafeTools`,`${title} for CafeTools.`,`<div class="wrap prose"><h1>${title}</h1>${body}</div>`);
legal('about','About Us',`<p>CafeTools brings everyday digital tools into one website. The tools run in your browser, so you can use them without creating an account or sending your files to us.</p>`);
legal('contact','Contact Us',`<p>Report a wrong result, a broken tool or suggest a new one at <a href="mailto:${e(cfg.email)}">${e(cfg.email)}</a>. Please do not email private documents or passwords.</p>`);
legal('privacy','Privacy Policy',`<h2>Your files and text</h2><p>Tools process your input inside your browser. It is not uploaded to us.</p><h2>Storage on your device</h2><p>Your theme, favorite tools and recently used tools are kept in your browser's local storage. QR content is saved only when you press Save or Favorite. Clearing site data removes all of it.</p><h2>Advertising and cookies</h2><p>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this or other websites. You can turn off personalised advertising at <a href="https://adssettings.google.com">adssettings.google.com</a>. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from partner sites</a>.</p><h2>Hosting</h2><p>The hosting provider may record technical data such as IP address for security.</p><h2>Contact</h2><p><a href="mailto:${e(cfg.email)}">${e(cfg.email)}</a></p>`);
legal('terms','Terms and Conditions',`<p>The tools are free and provided as they are. Keep a copy of your original files and check every result before relying on it.</p><p>Use only files you have the right to use. Do not use the tools for unlawful activity or to deceive others.</p>`);
legal('disclaimer','Disclaimer',`<p>Calculator results, including health and financial figures, are estimates and are not professional advice. Verify important numbers with a qualified person or the official source.</p>`);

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
fs.writeFileSync(OUT+'/404.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found | CafeTools</title><h1>Page not found</h1><p><a href="${BASE}">Go to CafeTools</a></p>`);
console.log(TOOLS.length,'tools,',urls.length,'pages');
