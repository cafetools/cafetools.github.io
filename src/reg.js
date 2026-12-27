export const TOOLS=[];
export const CATS={pdf:['PDF Tools','file-text','Merge, split, convert and edit PDF files on your device.'],image:['Image Tools','image','Compress, resize, crop and convert pictures.'],text:['Text Tools','type','Count, clean, convert and compare text.'],calc:['Calculator Tools','calculator','Everyday, money, study and health calculators.'],qr:['QR Code Tools','qr-code','Make QR codes for links, Wi-Fi, contacts and more.'],convert:['Converter Tools','repeat','Numbers, bases, time zones and currency.'],dev:['Developer Tools','code','Format, encode, test and preview code.'],date:['Date and Time Tools','calendar','Ages, date gaps and time sums.'],color:['Color Tools','palette','Convert, mix and check colours.'],seo:['SEO Tools','search','Preview snippets and build SEO files.'],security:['Security and Password Tools','shield','Passwords, tokens and hashes made on your device.'],unit:['Unit Conversion Tools','ruler','Length, weight, temperature, data and speed.']};
export const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function T(cat,name,desc,o){TOOLS.push({cat,name,desc,id:slug(name),f:[],...o})}
export const F=(id,label,type='number',def='',opt)=>({id,label,type,def,opt});
export const n=(v,name='Value')=>{const x=Number(v);if(String(v).trim()===''||!Number.isFinite(x))throw Error(name+' must be a number.');return x};
export const pos=(v,name)=>{const x=n(v,name);if(x<=0)throw Error(name+' must be more than 0.');return x};
export const nn=(v,name)=>{const x=n(v,name);if(x<0)throw Error(name+' cannot be negative.');return x};
export const fmt=(x,d=4)=>{if(!Number.isFinite(x))throw Error('The result is too large or undefined.');return Number(x.toFixed(d)).toLocaleString('en-IN',{maximumFractionDigits:d})};
export const rows=(...r)=>({rows:r});
export const rand=max=>{const a=new Uint32Array(1),lim=Math.floor(4294967296/max)*max;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%max};
const loaded={};
export const lib=file=>loaded[file]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL('vendor/'+file,import.meta.url);s.onload=ok;s.onerror=()=>no(Error('Could not load a required file.'));document.head.append(s)});
