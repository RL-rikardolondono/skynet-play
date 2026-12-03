/* SkyNet Play · Cómics: Pimienta y Zanahoria en español (Pepper&Carrot, David Revoy, CC BY 4.0) y clásicos de dominio público (años 40-50, en inglés) desde archive.org */
(function(){
let C=[];const GEN=['En español','Terror y misterio','Ciencia ficción','Romance','Guerra y acción','Crimen','Vaqueros'];const EMO={'En español':'🧙‍♀️','Terror y misterio':'👻','Ciencia ficción':'🚀','Romance':'💕','Guerra y acción':'🪖','Crimen':'🕵️','Vaqueros':'🤠'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plus=()=>!window.esPlus||esPlus();
const pag=(c,n,w)=>c.pc?`https://www.peppercarrot.com/0_sources/${c.pc}/low-res/es_Pepper-and-Carrot_by-David-Revoy_E${c.pc.slice(2,4)}P${String(n).padStart(2,'0')}.jpg`:`https://archive.org/download/${encodeURIComponent(c.id)}/page/n${n}_w${w}.jpg`;
const portada=c=>c.pc?pag(c,1,300):pag(c,0,300);
const sl=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const vis=c=>window.vistas?vistas('comic-'+sl(c.id)):0;
// plan gratis: 10 % de cada género (mínimo 1)
const libre=i=>{if(plus())return true;const c=C[i];if(c.pc)return true;const L=C.map((x,k)=>x.g===c.g?k:-1).filter(k=>k>=0);return L.indexOf(i)<Math.max(1,Math.ceil(L.length*.1));};
fetch('comics.json?v=3').then(r=>r.json()).then(j=>{C=j;if(typeof seccion!=='undefined'&&seccion==='Cómics'&&window.pintar)pintar();}).catch(()=>{});
const POS={get(){try{return JSON.parse(localStorage.getItem('sp_cpos')||'{}')}catch(e){return {}}},set(o){try{localStorage.setItem('sp_cpos',JSON.stringify(o))}catch(e){}}};
const tarjeta=i=>{const c=C[i],l=libre(i);return `<div class="tarjeta peli comic${l?'':' bloq'}" data-comic="${i}"><div class="img poster2" style="background-image:url('${portada(c)}')">${l?'':'<span class="plusMini">PLUS</span>'}</div><div class="nom">${esc(c.t)}</div><div class="det">${c.pc?'Pimienta y Zanahoria':esc(c.g)}${c.y?' · '+c.y:''}</div></div>`;};
const fila=(t,items)=>`<section class="fila"><h2>${t}</h2><div class="carril"><button class="flecha izq" aria-label="Anterior">‹</button><div class="pista">${items.join('')}</div><button class="flecha der" aria-label="Siguiente">›</button></div></section>`;
const orden=L=>(L.length&&C[L[0]].pc)?L:L.map((i,k)=>[i,vis(C[i]),k]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
window.spComicsTarjetas=()=>{if(!C.length)return [];const es=C.map((c,i)=>c.pc?i:-1).filter(i=>i>=0).slice(0,8);const en=orden(C.map((c,i)=>c.pc?-1:i).filter(i=>i>=0)).slice(0,14);return [...es,...en].map(tarjeta);};
window.spComics=()=>{if(!C.length)return '<p class="vacio">Cargando cómics…</p>';
 const nes=C.filter(c=>c.pc).length;const aviso=`<p class="aviso">📚 <b>Cómics:</b> ${nes} episodios en español de <b>Pimienta y Zanahoria</b> (gratis) y ${C.length-nes} revistas clásicas de los años 40 y 50, en inglés y de dominio público. Toque uno para leerlo página por página.${plus()?'':' 🔒 Clásicos en plan gratis: el 10 % de cada género; con <b>Plus</b>, todos.'}</p>`;const credito='<p class="aviso" style="opacity:.75;font-size:13px">Pimienta y Zanahoria (Pepper&amp;Carrot) es obra de David Revoy, www.peppercarrot.com, licencia CC BY 4.0. Traducción al español de la comunidad Pepper&amp;Carrot.</p>';
 const P=POS.get();const sg=C.map((c,i)=>P[c.id]?i:-1).filter(i=>i>=0);
 return aviso+credito+(sg.length?fila('▶ Seguir leyendo',sg.map(tarjeta)):'')+GEN.map(g=>{const L=orden(C.map((c,i)=>c.g===g?i:-1).filter(i=>i>=0));return L.length?fila(`${EMO[g]} ${g} <small>${L.length}</small>`,L.map(tarjeta)):'';}).join('');};
// lector
let act=null,n=0,maxN=9999;
const V=document.createElement('div');V.id='comicV';V.innerHTML='<div class="cbar"><button class="cat2" data-c="atras" aria-label="Regresar" title="Regresar">‹</button><button class="cat2" data-c="inicio" aria-label="Ir al Inicio" title="Inicio">⌂</button><b></b><span class="cpag"></span></div><div class="carea"><img alt=""><div class="cmsg"></div></div><button class="cnav ant" aria-label="Página anterior">‹</button><button class="cnav sig" aria-label="Página siguiente">›</button>';document.body.appendChild(V);
const img=V.querySelector('img'),msg=V.querySelector('.cmsg');
function mostrar(){const c=C[act];V.querySelector('.cpag').textContent='Página '+(n+1)+(maxN<9999?' de '+maxN:'');msg.textContent='Cargando…';img.style.opacity=.3;img.src=pag(c,n,1000);const pre=new Image();if(n+1<maxN)pre.src=pag(c,n+1,1000);const P=POS.get();if(n>0)P[c.id]=n;else delete P[c.id];POS.set(P);}
img.onload=()=>{img.style.opacity=1;msg.textContent='';};
img.onerror=()=>{if(n>0){maxN=n;n--;msg.textContent='Fin de la revista';mostrar();}else msg.textContent='Esta revista no carga en este momento.';};
function abrir(i){if(!libre(i)){window.spRequierePlus&&spRequierePlus('Cómics');return;}const c=C[i];if(!c)return;try{window.contar&&contar('comic',c.id)}catch(e){}act=i;maxN=c.n||9999;n=POS.get()[c.id]||0;V.querySelector('.cbar b').textContent=(c.pc?'Pimienta y Zanahoria · ':'')+c.t;V.classList.add('on');document.body.style.overflow='hidden';mostrar();try{history.pushState({sp:'comic'},'')}catch(e){}}
function cerrar(hist){if(!V.classList.contains('on'))return;V.classList.remove('on');img.removeAttribute('src');document.body.style.overflow='';if(!hist&&history.state&&history.state.sp==='comic'){try{history.back()}catch(e){}}if(window.pintar&&typeof seccion!=='undefined'&&seccion==='Cómics')pintar();}
const mover=d=>{const k=n+d;if(k<0||k>=maxN)return;n=k;mostrar();};
V.querySelector('.ant').onclick=()=>mover(-1);V.querySelector('.sig').onclick=()=>mover(1);
V.querySelector('[data-c="atras"]').onclick=()=>cerrar();V.querySelector('[data-c="inicio"]').onclick=()=>{cerrar();setTimeout(()=>{window.ir&&ir('Inicio');scrollTo(0,0)},150);};
V.querySelector('.carea').addEventListener('click',e=>{const r=V.getBoundingClientRect();mover(e.clientX<r.width/2?-1:1);});
let tx=null;V.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});V.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)mover(d<0?1:-1);tx=null;});
addEventListener('keydown',e=>{if(!V.classList.contains('on'))return;if(e.key==='ArrowRight')mover(1);else if(e.key==='ArrowLeft')mover(-1);else if(e.key==='Escape')cerrar();});
addEventListener('popstate',()=>{if(V.classList.contains('on'))cerrar(true);});
document.addEventListener('click',e=>{const t=e.target.closest('[data-comic]');if(!t)return;e.stopPropagation();abrir(+t.dataset.comic);},true);
const st=document.createElement('style');st.textContent=`#comicV{position:fixed;inset:0;z-index:90;background:#0b0c10;display:none;flex-direction:column}#comicV.on{display:flex}
#comicV .cbar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#14161c}#comicV .cbar b{flex:1;color:#fff;font:700 17px 'Public Sans',sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#comicV .cpag{color:#aab;font-size:13px}
#comicV .cat2{background:rgba(255,255,255,.12);border:0;color:#fff;width:42px;height:42px;border-radius:50%;font-size:22px;cursor:pointer}
#comicV .carea{flex:1;display:flex;align-items:center;justify-content:center;overflow:auto;position:relative}#comicV img{max-width:100%;max-height:100%;object-fit:contain;transition:opacity .2s}
#comicV .cmsg{position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#ccd;font-size:14px}
#comicV .cnav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(0,0,0,.45);border:0;color:#fff;width:46px;height:46px;border-radius:50%;font-size:26px;cursor:pointer}#comicV .ant{left:10px}#comicV .sig{right:10px}`;document.head.appendChild(st);
})();
