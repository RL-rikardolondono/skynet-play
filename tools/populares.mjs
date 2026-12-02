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
J('comics.json').forEach(c=>keys.add('comic-'+slug(c.id)));
(fs.readFileSync('juegos.js','utf8').match(/\{id:'([a-z0-9]+)'/g)||[]).forEach(m=>keys.add('juego-'+slug(m.slice(5,-1))));
['Inicio','Podcasts','Juegos','Microdramas','Audiolibros','Series y novelas','Países','Películas','Series','Niños','Documentales','Música','Deportes','Radio','Conciertos','Cine clásico','Dominio público','Cómics','Mi lista','Noticias','Cocina'].forEach(s=>keys.add('sec-'+slug(s)));
const L=[...keys],out={};let i=0;
async function w(){while(i<L.length){const k=L[i++];try{const r=await fetch('https://abacus.jasoncameron.dev/get/skynetplay/'+k);if(r.ok){const j=await r.json();if(j.value>0)out[k]=j.value;}}catch(e){}}}
await Promise.all(Array.from({length:8},w));
fs.writeFileSync('populares.json',JSON.stringify({fecha:new Date().toISOString(),v:out}));
console.log('claves',L.length,'con visitas',Object.keys(out).length);
