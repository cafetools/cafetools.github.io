import {TOOLS,CATS} from './tools.js';
const $=(s,r=document)=>r.querySelector(s),root=new URL('.',import.meta.url);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const store={get(k,d=[]){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const href=t=>new URL(t.id+'/',root).href;
const card=t=>el('a',{className:'card tool c-'+t.cat,href:href(t)},el('i',{className:'ic dot',textContent:t.name[0]}),el('b',{textContent:t.name}),el('span',{textContent:t.desc}));
const size=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
const ALIAS={'pdf-merger':'merge-pdf','kb':'compress','umar':'age','byaj':'interest'};

$('#theme').onclick=()=>{const d=document.documentElement,v=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=v;try{localStorage.setItem('theme',v)}catch{}};
$('#menu').onclick=()=>{const o=$('header nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)};

export const search=q=>{const words=q.toLowerCase().split(/\s+/).filter(w=>w&&!['to','the','a','how','online','free','my'].includes(w)).map(w=>ALIAS[w]||w);if(!q.trim())return [];
 return TOOLS.map(t=>{const name=t.name.toLowerCase(),all=[name,t.id,CATS[t.cat][0],t.keys||'',t.desc].join(' ').toLowerCase();let s=words.every(w=>all.includes(w))?1:0;if(s){if(name.includes(q.toLowerCase()))s+=10;s+=words.filter(w=>name.includes(w)).length*2}if(name===q.toLowerCase())s+=50;return [s,t]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])};
for(const box of document.querySelectorAll('.search')){const i=$('input',box),list=$('ul',box);let at=-1,found=[];
 const show=()=>{found=search(i.value).slice(0,8);at=-1;list.replaceChildren(...found.map(t=>el('li',{},el('a',{href:href(t),textContent:t.name}))));if(i.value.trim()&&!found.length)list.append(el('li',{className:'none',textContent:'No tool found.'}));list.hidden=!i.value.trim()};
 i.oninput=show;i.onfocus=show;
 i.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!found.length)return;at=(at+(e.key==='ArrowDown'?1:-1)+found.length)%found.length;[...list.children].forEach((c,k)=>c.classList.toggle('on',k===at))}else if(e.key==='Escape')list.hidden=true};
 box.onsubmit=e=>{e.preventDefault();const t=found[at<0?0:at];if(t)location.href=href(t)};
 document.addEventListener('click',e=>{if(!box.contains(e.target))list.hidden=true})}
$('#sbtn').onclick=()=>{const b=$('#topsearch');b.classList.toggle('open');if(b.classList.contains('open'))$('input',b).focus()};

const byIds=ids=>ids.map(i=>TOOLS.find(t=>t.id===i)).filter(Boolean);
for(const [sel,key,empty] of [['#recent','recent','Tools you open will show up here.'],['#favs','favs','Tap “Add to favorites” on any tool.']]){const box=$(sel);if(!box)continue;const list=byIds(store.get(key));box.replaceChildren(...(list.length?list.map(card):[el('p',{className:'muted',textContent:empty})]))}
const filter=$('#filter');
if(filter){const apply=()=>{const q=filter.value.toLowerCase(),c=$('#fcat').value;for(const a of document.querySelectorAll('[data-cat]'))a.hidden=!((!c||a.dataset.cat===c)&&a.textContent.toLowerCase().includes(q));for(const s of document.querySelectorAll('.letter'))s.hidden=!$('[data-cat]:not([hidden])',s);$('#nores').hidden=!!$('[data-cat]:not([hidden])')};filter.oninput=apply;$('#fcat').onchange=apply}

const work=$('#work');
if(work){const t=TOOLS.find(x=>x.id===work.dataset.tool);
 store.set('recent',[t.id,...store.get('recent').filter(x=>x!==t.id)].slice(0,8));
 const fav=$('#fav'),favLabel=()=>fav.textContent=store.get('favs').includes(t.id)?'★ In favorites':'☆ Add to favorites';favLabel();
 fav.onclick=()=>{const f=store.get('favs');store.set('favs',f.includes(t.id)?f.filter(x=>x!==t.id):[t.id,...f]);favLabel()};
 const form=el('form',{className:'form',noValidate:true}),status=el('p',{className:'status'}),result=el('div',{className:'result'}),inputs={},picked={};
 status.setAttribute('role','status');
 let urls=[],seq=0,timer;
 const link=b=>{const u=URL.createObjectURL(b);urls.push(u);return u};
 const clearResult=()=>{urls.forEach(URL.revokeObjectURL);urls=[];result.replaceChildren();status.textContent='';status.classList.remove('err')};
 const def=f=>typeof f.def==='function'?f.def():f.def;
 function fileField(f){const multi=f.type==='files',i=el('input',{type:'file',id:f.id,multiple:multi,accept:f.opt||(t.cat==='pdf'?'':'image/*')}),list=el('ul',{className:'files'}),drop=el('label',{className:'drop',htmlFor:f.id},el('b',{textContent:f.label}),el('span',{textContent:'Drag and drop here, or tap to choose'}),i);picked[f.id]=[];
  const draw=()=>{list.replaceChildren(...picked[f.id].map((file,k)=>{const li=el('li');if(file.type.startsWith('image/')){const u=URL.createObjectURL(file);li.append(el('img',{src:u,alt:'',onload:()=>URL.revokeObjectURL(u)}))}li.append(el('span',{textContent:`${file.name} (${size(file.size)})`}));const btn=(text,label,fn)=>{const b=el('button',{type:'button',textContent:text,onclick:()=>{fn();draw();clearResult()}});b.setAttribute('aria-label',label);li.append(b)},a=picked[f.id];if(t.order&&k)btn('↑','Move up',()=>[a[k-1],a[k]]=[a[k],a[k-1]]);btn('✕','Remove',()=>a.splice(k,1));return li}))};
  const add=files=>{picked[f.id]=multi?[...picked[f.id],...files]:[...files].slice(0,1);draw();clearResult()};
  i.onchange=()=>{add(i.files);i.value=''};
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add(e.dataTransfer.files)};
  inputs[f.id]={get value(){return picked[f.id]},reset(){picked[f.id]=[];draw()}};
  return el('div',{className:'wide'},drop,list)}
 for(const f of t.f){
  if(f.type==='file'||f.type==='files'){const node=fileField(f);if(f.id==='logo'){const v=inputs.logo;inputs.logo={get value(){return picked.logo[0]||''},reset:v.reset}}form.append(node);continue}
  const i=f.type==='textarea'?el('textarea',{rows:8,spellcheck:false}):f.type==='select'?el('select',{},...f.opt.map(o=>el('option',{textContent:o}))):el('input',{type:f.type});
  i.id=f.id;if(f.type==='number'){i.step='any';i.inputMode='decimal'}if(f.type==='range'){const [a,b]=f.opt||[1,100];i.min=a;i.max=b}
  const reset=()=>{if(f.type==='checkbox')i.checked=!!def(f);else i.value=def(f)};reset();
  const out=f.type==='range'?el('output',{textContent:i.value}):'';if(out)i.addEventListener('input',()=>out.textContent=i.value);
  inputs[f.id]={get value(){return f.type==='checkbox'?i.checked:i.value},reset(){reset();if(out)out.textContent=i.value},el:i};
  form.append(el('label',{className:f.type==='textarea'?'wide':f.type},el('span',{textContent:f.label+' '},out),i))}
 const values=()=>Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));
 const copy=(text)=>el('button',{type:'button',textContent:'Copy result',onclick:async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent='Copied ✓'}catch{e.target.textContent='Copy is blocked. Select and copy.'}}});
 const down=(blob,name,label)=>el('a',{className:'btn',href:link(blob),download:name,textContent:label||'Download '+name});
 function show(r,v){
  if(r.rows){result.append(el('table',{},...r.rows.map(([a,b])=>el('tr',{},el('th',{textContent:a}),el('td',{textContent:b})))),copy(r.rows.map(x=>x.join(': ')).join('\n')))}
  else if(typeof r==='string'||(r.text!==undefined&&!r.node)){const text=typeof r==='string'?r:r.text,o=el('textarea',{readOnly:true,rows:8,value:text});o.setAttribute('aria-label','Result');result.append(o,el('div',{className:'actions'},copy(text),down(new Blob([text],{type:'text/plain'}),r.file||'result.txt')))}
  else if(r.node){result.append(r.node);if(r.text)result.append(copy(r.text))}
  else if(r.blobs){if(r.before&&r.blobs.length&&r.blobs[0][1].type.startsWith('image/'))result.append(el('figure',{},el('figcaption',{textContent:'Before: '+size(r.before.size)}),el('img',{src:link(r.before),alt:'Original'})));
   for(const [name,b] of r.blobs){const box=el('figure',{},el('figcaption',{textContent:`${name} · ${size(b.size)}`}));if(b.type.startsWith('image/'))box.append(el('img',{src:link(b),alt:'Result preview'}));box.append(down(b,name,'Download'));result.append(box)}}
  else if(r.qr)showQR(r.qr,v)}
 function showQR({png,svg,text},v){const img=el('img',{src:png,alt:'QR code preview',className:'qr'}),save=list=>{const a=store.get(list).filter(x=>x.text!==text);store.set(list,[{text,tool:t.name},...a].slice(0,10));drawSaved()},saved=el('div');
  const drawSaved=()=>{saved.replaceChildren();for(const [key,title] of [['qrfav','Favorite QR codes'],['qrhist','Saved history']]){const a=store.get(key);if(!a.length)continue;saved.append(el('h3',{textContent:title}),...a.map(x=>el('button',{type:'button',className:'saved',textContent:x.text.slice(0,48),onclick:async()=>{const m=await import('./t-qr.js'),q=await m.makeQR(x.text,v);img.src=q.qr.png;result.querySelectorAll('.cur').forEach(n=>n.remove())}})),el('button',{type:'button',textContent:'Clear',onclick:()=>{store.set(key,[]);drawSaved()}}))}};
  const actions=el('div',{className:'actions cur'},el('a',{className:'btn',href:png,download:'qr.png',textContent:'PNG'}),down(new Blob([svg],{type:'image/svg+xml'}),'qr.svg','SVG'),el('button',{type:'button',textContent:'Print',onclick:()=>print()}),el('button',{type:'button',textContent:'Save to history',onclick:()=>save('qrhist')}),el('button',{type:'button',textContent:'Favorite',onclick:()=>save('qrfav')}));
  drawSaved();result.append(img,actions,el('p',{className:'muted',textContent:'Saving keeps the content, including any Wi-Fi password, in this browser.'}),saved)}
 async function go(){const me=++seq,v=values();status.classList.remove('err');status.textContent='Working…';work.classList.add('busy');
  try{const r=await t.run(v);if(me!==seq)return;clearResult();show(r,v);status.textContent=r.blobs?'Done. Your file is ready.':''}
  catch(e){if(me!==seq)return;clearResult();status.textContent=e.message||'Something went wrong.';status.classList.add('err')}
  finally{if(me===seq)work.classList.remove('busy')}}
 form.onsubmit=e=>{e.preventDefault();go()};
 if(t.live)form.addEventListener('input',e=>{if(e.target.type!=='file'){clearTimeout(timer);timer=setTimeout(go,250)}});
 const actions=el('div',{className:'actions wide'});
 if(!t.live)actions.append(el('button',{type:'submit',className:'primary',textContent:t.cat==='pdf'||t.cat==='image'?'Process':'Generate'}));
 const texts=t.f.filter(f=>f.type==='textarea'||f.type==='text');
 if(texts.length)actions.append(el('button',{type:'button',textContent:'Clear',onclick:()=>{for(const f of texts){const i=inputs[f.id].el;i.focus();i.select();if(!document.execCommand('delete'))i.value=''}clearResult()}}));
 actions.append(el('button',{type:'button',textContent:'Reset',onclick:()=>{seq++;clearTimeout(timer);work.classList.remove('busy');Object.values(inputs).forEach(i=>i.reset());clearResult();if(t.live)go()}}));
 form.append(actions);work.replaceChildren(form,status,result);
 if(t.live)go()}
