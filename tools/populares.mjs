// Cuenta cuántas veces se abrió cada cosa (contadores abacus) y escribe populares.json.
// Lo corre GitHub Actions una vez al día.
import fs from 'fs';
const slug=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const J=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return []}};
const keys=new Set();
J('canales.json').forEach(c=>keys.add('tv-'+slug(c.n)));
J('series.json').forEach(s=>keys.add('serie-'+slug(s.t)));
J('dramas.json').forEach(d=>keys.add('drama-'+slug(d.id)));
J('peliculas.json').forEach(id=>keys.add('cine-'+slug(id)));
J('dominio.json').forEach(d=>(d.items||[]).forEach(x=>keys.add('cine-'+slug(x.id))));
keys.add('visitas-total');
for(let k=0;k<35;k++){const d=new Date(Date.now()-k*864e5).toLocaleDateString('sv',{timeZone:'America/Bogota'});keys.add('dia-'+d);}
J('comics.json').forEach(c=>keys.add('comic-'+slug(c.id)));
(fs.readFileSync('juegos.js','utf8').match(/\{id:'([a-z0-9]+)'/g)||[]).forEach(m=>keys.add('juego-'+slug(m.slice(5,-1))));
['Inicio','Podcasts','Juegos','Microdramas','Audiolibros','Series y novelas','Países','Películas','Series','Niños','Documentales','Música','Deportes','Radio','Conciertos','Cine clásico','Dominio público','Cómics','Mi lista','Noticias','Cocina'].forEach(s=>keys.add('sec-'+slug(s)));
const prev=(()=>{try{return JSON.parse(fs.readFileSync('populares.json','utf8')).v||{}}catch(e){return {}}})();
const L=[...keys],out={};let i=0;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let fallos=0;
async function una(k){for(let t=0;t<3;t++){try{const r=await fetch('https://abacus.jasoncameron.dev/get/skynetplay/'+k,{signal:AbortSignal.timeout(45000)});if(r.ok){const j=await r.json();if(j.value>0)out[k]=j.value;return;}if(r.status===404)return;}catch(e){}await espera(1500*(t+1));}fallos++;if(prev[k])out[k]=prev[k];}
async function w(){while(i<L.length){await una(L[i++]);}}
await Promise.all(Array.from({length:40},w));
fs.writeFileSync('populares.json',JSON.stringify({fecha:new Date().toISOString(),v:out}));
console.log('fallos',fallos,'claves',L.length,'con visitas',Object.keys(out).length);
