import {T,F,n,lib} from './reg.js';
const esc=s=>s.replace(/([\\;,:"])/g,'\\$1'),vc=s=>s.replace(/([\\;,])/g,'\\$1');
const opts=[F('fg','Foreground','color','#111827'),F('bg','Background','color','#ffffff'),F('size','Size (px)','select','512',['256','512','1024']),F('ec','Error correction','select','M',['L','M','Q','H']),F('logo','Logo (optional, use H)','file','')];
export async function makeQR(text,v){
 await lib('qrcode.js');qrcode.stringToBytes=s=>[...new TextEncoder().encode(s)];
 const q=qrcode(0,v.ec);q.addData(text,'Byte');try{q.make()}catch{throw Error('Too much text for one QR code.')}
 const m=q.getModuleCount(),S=+v.size,cell=S/(m+8),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle=v.bg;g.fillRect(0,0,S,S);g.fillStyle=v.fg;let path='';
 for(let y=0;y<m;y++)for(let x=0;x<m;x++)if(q.isDark(y,x)){path+=`M${x+4} ${y+4}h1v1h-1z`;const a=Math.round((x+4)*cell),b=Math.round((y+4)*cell);g.fillRect(a,b,Math.round((x+5)*cell)-a,Math.round((y+5)*cell)-b)}
 let logo='';if(v.logo){const i=await createImageBitmap(v.logo).catch(()=>{throw Error('The logo could not be read.')}),w=S*.18,k=w/Math.max(i.width,i.height),p=(S-w)/2;g.fillStyle=v.bg;g.fillRect(p-6,p-6,w+12,w+12);g.drawImage(i,(S-i.width*k)/2,(S-i.height*k)/2,i.width*k,i.height*k);const t=document.createElement('canvas');t.width=t.height=256;const s=256/Math.max(i.width,i.height);t.getContext('2d').drawImage(i,(256-i.width*s)/2,(256-i.height*s)/2,i.width*s,i.height*s);const u=(m+8)*.18,o=(m+8-u)/2;logo=`<rect x="${o-.3}" y="${o-.3}" width="${u+.6}" height="${u+.6}" fill="${v.bg}"/><image href="${t.toDataURL()}" x="${o}" y="${o}" width="${u}" height="${u}"/>`}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${m+8} ${m+8}"><rect width="100%" height="100%" fill="${v.bg}"/><path fill="${v.fg}" d="${path}"/>${logo}</svg>`;
 return {qr:{png:c.toDataURL('image/png'),svg,text}}}
const q=(name,desc,f,make,keys='')=>T('qr',name,desc,{keys:'qr code generator '+keys,f:[...f,...opts],live:true,run:v=>makeQR(make(v),v),formula:'The code is static: it holds your data directly and does not expire. Always scan it once before printing.'});
const need=(s,m)=>{if(!s.trim())throw Error(m);return s.trim()};
q('QR Code Generator','Make a QR code from any text or link.',[F('t','Text or link','textarea','https://example.com')],v=>need(v.t,'Enter some text.'));
q('URL to QR','Turn a web address into a QR code.',[F('t','URL','text','https://example.com')],v=>need(v.t,'Enter a URL.'));
q('Text to QR','Put plain text into a QR code.',[F('t','Text','textarea','Hello from CafeTools')],v=>need(v.t,'Enter some text.'));
q('WiFi QR','Share Wi-Fi without typing the password.',[F('s','Network name','text','MyWiFi'),F('p','Password','text','password123'),F('k','Security','select','WPA',['WPA','WEP','nopass'])],v=>`WIFI:T:${v.k};S:${esc(need(v.s,'Enter the network name.'))};${v.k==='nopass'?'':`P:${esc(v.p)};`};`,'wi-fi');
q('Email QR','Open a ready email when scanned.',[F('e','Email','text','hello@example.com'),F('s','Subject','text','Hello'),F('b','Message','textarea','')],v=>`mailto:${need(v.e,'Enter an email.')}?subject=${encodeURIComponent(v.s)}&body=${encodeURIComponent(v.b)}`);
q('Phone QR','Call a number by scanning.',[F('p','Phone number','text','+911234567890')],v=>'tel:'+need(v.p,'Enter a number.'));
q('SMS QR','Open a ready SMS.',[F('p','Phone number','text','+911234567890'),F('m','Message','textarea','Hello')],v=>`SMSTO:${need(v.p,'Enter a number.')}:${v.m}`);
q('Contact QR','Share a contact card.',[F('n','Name','text','Asha Kumari'),F('p','Phone','text','+911234567890'),F('e','Email','text','asha@example.com'),F('o','Company','text','')],v=>`BEGIN:VCARD\nVERSION:3.0\nN:${vc(need(v.n,'Enter a name.'))}\nFN:${vc(v.n)}\nTEL:${v.p}\nEMAIL:${v.e}\nORG:${vc(v.o)}\nEND:VCARD`,'vcard');
q('Location QR','Open a map point.',[F('a','Latitude','number',25.5941),F('b','Longitude','number',85.1376)],v=>{const a=n(v.a,'Latitude'),b=n(v.b,'Longitude');if(Math.abs(a)>90||Math.abs(b)>180)throw Error('Those coordinates are out of range.');return `geo:${a},${b}`},'map');
