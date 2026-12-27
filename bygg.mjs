// Räknar om filer.json efter ändringar direkt i det här förrådet: node bygg.mjs
// Utan det märker paddorna inte att det finns en ny version. Stämpeln i index.html får dagens tid.
import fs from 'node:fs';import crypto from 'node:crypto';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name.startsWith('.')?[]:e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const nar=new Date().toLocaleString('sv-SE',{timeZone:'Europe/Stockholm',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).replace('.','').replace(/\s+/g,' ');
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(/(name="blockrally-version" content=")[^"]*/,'$1'+nar));
const f={};for(const p of['index.html','app.webmanifest',...walk('js'),...walk('vendor'),...walk('assets')]){const b=fs.readFileSync(p);f[p]=[crypto.createHash('sha256').update(b).digest('hex').slice(0,16),b.length]}
const v=crypto.createHash('sha256').update(JSON.stringify(f)).digest('hex').slice(0,12);fs.writeFileSync('filer.json',JSON.stringify({v,f}));console.log(Object.keys(f).length+' filer, version '+v);
