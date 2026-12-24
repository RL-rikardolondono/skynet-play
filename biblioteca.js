/* SkyNet Play · Audiolibros (LibriVox en español, dominio público) y Biblia en audio (Reina-Valera 1909) */
(function(){
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plus=()=>!!(window.esPlus&&esPlus());
const hashN=t=>{let h=0;for(const ch of String(t))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h);};
const S='https://archive.org/advancedsearch.php?q=';
const LIBROS=[],BIBLIA=[];let listo=false;
const NO=/constituci|instituciones oratorias|herodoto|her[oó]doto|poetry collection|ley |c[oó]digo/i;
const CANON=['g[eé]nesis','[eé]xodo','lev[ií]tico','n[uú]meros','deuteronomio','josu[eé]','jueces','ruth|rut\\b','primer libro de samuel|1 samuel','segundo libro de samuel|2 samuel','primer libro de los reyes|1 reyes','segundo libro de los reyes|2 reyes','1 cr[oó]nicas|primer libro de las cr[oó]nicas','2 cr[oó]nicas|segundo libro de las cr[oó]nicas','esdras','nehem[ií]as','ester','job','salmos','proverbios','eclesiast[eé]s','cantar','isa[ií]as','jerem[ií]as','lamentaciones','ezequiel','daniel','profetas menores|oseas','jon[aá]s','mateo','marcos','lucas','juan\\b|san juan','hechos','romanos','1 corintios|primera.*corintios','2 corintios|segunda.*corintios','g[aá]latas','efesios','filipenses','colosenses','tesalonicenses','timoteo','tito','filem[oó]n','hebreos','santiago|jacobo','pedro','juan\\b.*(1|i)|1, 2, 3 j','judas','apocalipsis'];
function ordenBib(t){const n=t.toLowerCase().normalize('NFC');const nt=/\bnt\b/i.test(t);for(let i=0;i<CANON.length;i++){if(new RegExp(CANON[i]).test(n)){if(nt&&i<29)continue;return i;}}return 99;}
function nombreBib(t){return t.replace(/bible\s*\([^)]*\)\s*/i,'').replace(/^(nt\s*)?[\d\-\s]+:\s*/i,'').replace(/\(versi[oó]n.*$/i,'').trim()||t;}
async function cargar(){
 if(listo)return;
 let c=null;try{c=JSON.parse(localStorage.getItem('sp_biblio2')||'null');}catch(e){}
 if(c&&Date.now()-c.f<864e5){LIBROS.push(...c.l);BIBLIA.push(...c.b);listo=true;return;}
 const q1='collection:(librivoxaudio) AND language:(Spanish OR spa)';
 const j=await (await fetch(S+encodeURIComponent(q1)+'&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=downloads&sort[]=downloads+desc&rows=600&output=json')).json();
 const vistos=new Set();
 for(const d of j.response.docs){const cr=[].concat(d.creator||'').join(', ');const t=String(d.title||'');
  if(/reina valera|rva\b/i.test(cr+' '+t)){const o=ordenBib(t);const n=nombreBib(t);const k=o+'|'+n.toLowerCase().slice(0,12);if(o<99&&!vistos.has('b'+o)){vistos.add('b'+o);BIBLIA.push({id:d.identifier,t:n,o});}continue;}
  if(NO.test(t+' '+cr))continue;const k=t.toLowerCase().replace(/\(.*?\)|version \d|vol.*$/g,'').trim();if(vistos.has(k))continue;vistos.add(k);
  LIBROS.push({id:d.identifier,t:t.replace(/&aacute;/g,'á').replace(/&ntilde;/g,'ñ'),a:cr.replace(/&[a-z]+;/g,'').split(';')[0].slice(0,60)});}
 BIBLIA.sort((a,b)=>a.o-b.o);
 try{localStorage.setItem('sp_biblio2',JSON.stringify({f:Date.now(),l:LIBROS,b:BIBLIA}));}catch(e){}
 listo=true;
}
async function capitulos(id){
 const j=await (await fetch(AR('https://archive.org/metadata/'+id))).json();
 let F=j.files.filter(f=>f.format==='VBR MP3');if(!F.length)F=j.files.filter(f=>/mp3$/i.test(f.name));
 F.sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));
 return F.map((f,k)=>({t:(f.title||f.name.replace(/\.mp3$/i,'').replace(/_/g,' ')).replace(/^\d+\s*-\s*/,''),u:AR('https://archive.org/download/'+id+'/'+encodeURIComponent(f.name)),du:f.length||'',tipo:'audio/mpeg',f:''}));
}
const fondoL=t=>'img/fondo/lib'+(1+hashN(t)%4)+'.jpg';
const fondoB=t=>['img/fondo/bib1.jpg','img/fondo/bib2.jpg','img/fondo/fe1.jpg'][hashN(t)%3];
const cu=n=>Math.max(1,Math.ceil((n||0)*0.1));
const libreLibro=(tipo,id)=>{if(plus())return true;const L=tipo==='b'?BIBLIA:LIBROS;const i=L.findIndex(y=>y.id===id);return i>=0&&i<cu(L.length);};
function tarjeta(x,tipo){const bg=tipo==='b'?fondoB(x.t):fondoL(x.t);const lock=!libreLibro(tipo,x.id);
 return `<div class="tarjeta peli" data-libro="${tipo}:${esc(x.id)}" tabindex="0"><div class="img gen poster" style="background-image:url('${bg}')"><span class="tag">${tipo==='b'?'📖 BIBLIA':'🎧 AUDIOLIBRO'}</span>${lock?'<span class="plusMini">PLUS</span>':''}<div class="gt"><small>${esc(tipo==='b'?'Reina-Valera 1909':x.a)}</small><b>${esc(x.t)}</b></div></div><div class="nom">${esc(x.t)}</div><div class="det">${esc(tipo==='b'?'Biblia en audio':x.a)}</div></div>`;}
window.spBibliaFila=()=>BIBLIA.length?`<section class="fila"><h2>📖 Biblia en audio <small>Reina-Valera 1909</small></h2><div class="carril"><button class="flecha izq">‹</button><div class="pista">${BIBLIA.map(b=>tarjeta(b,'b')).join('')}</div><button class="flecha der">›</button></div></section>`:'';
window.spAudiolibros=()=>{if(!listo)return '<p style="padding:40px;color:#aaa">Cargando audiolibros…</p>';
 return `${!plus()?'<div class="plusAviso">🔒 <b>Plan gratis:</b> el 10 % de los audiolibros y de los libros de la Biblia, y el 10 % de los capítulos de cada uno. Con <b>Plus</b>, todo.</div>':''}${spBibliaFila()}<section class="fila"><h2>🎧 Audiolibros <small>${LIBROS.length} clásicos en español · dominio público</small></h2><div class="rejilla pelis">${LIBROS.map(l=>tarjeta(l,'l')).join('')}</div></section>`;};
window.spAudioTarjetas=()=>LIBROS.slice(0,24).map(l=>tarjeta(l,'l'));
document.addEventListener('click',e=>{const t=e.target.closest('[data-libro]');if(!t)return;e.preventDefault();e.stopPropagation();
 const [tipo,id]=t.dataset.libro.split(':');const x=(tipo==='b'?BIBLIA:LIBROS).find(y=>y.id===id);if(!x)return;
 const lib=tipo==='l';if(!libreLibro(tipo,id)){window.spRequierePlus&&spRequierePlus(lib?'Todos los audiolibros':'Toda la Biblia en audio');return;}
 window.spFichaAudio&&spFichaAudio({t:x.t,d:lib?x.a:'Reina-Valera 1909',lab:lib?'AUDIOLIBRO':'BIBLIA EN AUDIO',uni:'capítulos',img:lib?fondoL(x.t):fondoB(x.t),cargar:async()=>({img:lib?fondoL(x.t):fondoB(x.t),eps:await capitulos(id)}),
  bloq:(k,n)=>!plus()&&k>=cu(n),plusTxt:lib?'Audiolibros completos':'Biblia completa',aviso:!plus()?'🔒 Plan gratis: el 10 % de los capítulos. Con Plus, completo.':''});},true);
cargar().then(()=>{try{if(['Audiolibros','Fe','Inicio'].includes(seccion))pintar();}catch(e){}}).catch(()=>{});
const st=document.createElement('style');st.textContent=`.plusMini{position:absolute;top:8px;right:8px;z-index:2;background:#ffd166;color:#1a1a1a;font:800 10px 'Public Sans';padding:3px 7px;border-radius:6px;letter-spacing:.05em}
.plusAviso{margin:18px 4% 0;padding:12px 16px;border:1px solid rgba(255,209,102,.5);background:rgba(255,209,102,.08);border-radius:10px;color:#f3e3b5;font-size:14px}`;document.head.appendChild(st);
})();
