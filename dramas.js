/* Microdramas: una tarjeta por novela, por categorías; cada quien escoge cuál ver */
(()=>{
let D=[],CATS=[],vista=null,pag=60;
const ORDEN=['Romance','Millonarios y CEO','Venganza y traición','Bebés y familia','Fantasía','Acción y mafia','Hechas con IA'];
const EMO={'Romance':'💘','Millonarios y CEO':'💼','Venganza y traición':'🔥','Bebés y familia':'👶','Fantasía':'🐉','Acción y mafia':'⚔️','Hechas con IA':'🤖'};
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const plus=()=>!!(window.esPlus&&esPlus());
let LIB=new Set();
function preparar(){CATS=ORDEN.filter(c=>D.some(d=>d.c===c));LIB=new Set();CATS.forEach(c=>{const L=D.map((d,i)=>d.c===c?i:-1).filter(i=>i>=0);L.slice(0,Math.max(1,Math.ceil(L.length*0.1))).forEach(i=>LIB.add(i));});}
const libre=i=>plus()||LIB.has(i);
// mi lista de microdramas (por perfil)
const FAV=()=>{try{const v=JSON.parse(localStorage.getItem('sp_dfav')||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
window.spDramasFav=()=>D.length?FAV().map(id=>D.findIndex(d=>d.id===id)).filter(i=>i>=0).map(i=>tarjeta(i)):[];
// progreso de lo visto (por perfil)
const VIS={get(){try{const v=JSON.parse(localStorage.getItem('sp_dvistos')||'[]');return Array.isArray(v)?v:[]}catch(e){return []}},set(v){try{localStorage.setItem('sp_dvistos',JSON.stringify(v.slice(0,20)))}catch(e){}}};
const guardar=(id,pos,dur)=>{let v=VIS.get().filter(x=>x.id!==id);if(!(dur>0&&pos>dur-90))v.unshift({id,pos:Math.floor(pos),dur:Math.floor(dur),ts:Date.now()});VIS.set(v);};
setInterval(()=>{try{if(typeof ytP==='undefined'||!ytP||!ytP.getVideoData||!ytP.getPlayerState||ytP.getPlayerState()!==1)return;const vid=ytP.getVideoData().video_id;if(!vid||!D.some(d=>d.id===vid))return;const t=ytP.getCurrentTime(),du=ytP.getDuration();if(t>20)guardar(vid,t,du);}catch(e){}},8000);
fetch('dramas.json?v=3').then(r=>r.json()).then(j=>{D=j;window.DRAMAS=D;preparar();try{if(typeof pintar==='function')pintar();}catch(e){}deEnlace();}).catch(()=>{});
const tarjeta=(i,pr)=>{const d=D[i],l=libre(i);return `<div class="tarjeta drama${l?'':' bloq'}" data-drama="${i}"><div class="img foto" style="background-image:url('https://i.ytimg.com/vi/${d.id}/hqdefault.jpg');position:relative"><span class="tag">${EMO[d.c]||'🎬'} ${esc(d.c)}</span>${d.m?`<span class="dmin">${d.m} min</span>`:''}${l?'':'<span class="plusMini">🔒 PLUS</span>'}<button class="dcomp" data-dshare="${i}" aria-label="Compartir" title="Compartir">↗</button><button class="dcomp dfav${FAV().includes(d.id)?' si':''}" data-dfav="${i}" aria-label="Mi lista" title="Mi lista">${FAV().includes(d.id)?'♥':'♡'}</button>${pr?`<span class="dprog"><i style="width:${pr}%"></i></span>`:''}</div><div class="nom">${esc(d.t)}</div><div class="det">${esc(d.o)}</div></div>`;};
const idx=c=>D.map((d,i)=>(!c||d.c===c)?i:-1).filter(i=>i>=0);
const pv=i=>(window.vistas?vistas('drama-'+String(D[i].id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)):0);
const porPV=L=>L.map((i,k)=>[i,pv(i),k]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
const ordenar=L=>[...porPV(L.filter(libre)),...porPV(L.filter(i=>!libre(i)))];
// mezcla del día: cambia cada día, igual para todos
const delDia=n=>{const s=new Date().toISOString().slice(0,10);let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;const L=D.map((_,i)=>i);for(let k=L.length-1;k>0;k--){h=(Math.imul(h,1103515245)+12345)|0;const j=Math.abs(h)%(k+1);[L[k],L[j]]=[L[j],L[k]];}return L.slice(0,n);};
window.spDramasSeguir=()=>{if(!D.length)return [];return VIS.get().map(x=>{const i=D.findIndex(d=>d.id===x.id);return i<0?'':tarjeta(i,Math.max(3,Math.min(97,Math.round(x.pos/(x.dur||1)*100))));}).filter(Boolean).slice(0,10);};
window.spDramasTarjetas=n=>D.length?ordenar(delDia(n||30)).map(tarjeta):[];
window.spDramasBuscar=q=>D.map((d,i)=>d.t.toLowerCase().includes(q)?i:-1).filter(i=>i>=0).slice(0,60).map(tarjeta);
const fila=(tit,items,extra)=>`<section class="fila"><h2>${tit}${extra||''}</h2><div class="carril"><button class="flecha izq" aria-label="Anterior">‹</button><div class="pista">${items.join('')}</div><button class="flecha der" aria-label="Siguiente">›</button></div></section>`;
window.spDramas=()=>{if(!D.length)return '<p class="vacio">Cargando microdramas…</p>';
 const chips=`<div class="chips"><button data-dcat="" class="${vista?'':'on'}">✨ Todas</button>${CATS.map(c=>`<button data-dcat="${esc(c)}" class="${vista===c?'on':''}">${EMO[c]} ${esc(c)} <small>${idx(c).length}</small></button>`).join('')}</div>`;
 const aviso=`<p class="aviso">🎬 <b>Microdramas:</b> ${D.length} novelas cortas completas, cada una en un solo video. Escoja por categoría.${plus()?'':' 🔒 Plan gratis: el 10 % de cada categoría; con <b>Plus</b>, todas.'}</p>`;
 if(vista){const T=ordenar(idx(vista));
  return aviso+chips+`<section class="fila"><h2>${EMO[vista]} ${esc(vista)} <small>${T.length}</small></h2><div class="rejilla">${T.slice(0,pag).map(tarjeta).join('')}</div>${T.length>pag?`<div style="text-align:center;margin:18px"><button class="abtn" data-dmas="1" style="max-width:280px">Mostrar más (${T.length-pag})</button></div>`:''}</section>`;}
 const sg=window.spDramasSeguir();return aviso+chips+(window.spOriginalesFila?spOriginalesFila():'')+(sg.length?fila('▶ Continuar viendo',sg):'')+fila('🌟 Para hoy',window.spDramasTarjetas(24))+CATS.map(c=>{const L=ordenar(idx(c));return fila(`${EMO[c]} ${esc(c)} <small>${L.length}</small>`,L.slice(0,24).map(tarjeta),` <button class="dver" data-dcat="${esc(c)}">Ver todas ›</button>`);}).join('');};
document.addEventListener('click',e=>{
 const ch=e.target.closest('[data-dcat]');if(ch){e.preventDefault();e.stopPropagation();vista=ch.dataset.dcat||null;pag=60;if(typeof seccion!=='undefined'&&seccion!=='Microdramas'&&window.ir)ir('Microdramas');else pintar();scrollTo({top:0,behavior:'smooth'});return;}
 const m=e.target.closest('[data-dmas]');if(m){e.stopPropagation();pag+=60;const y=scrollY;pintar();scrollTo(0,y);return;}
 const fv=e.target.closest('[data-dfav]');if(fv){e.preventDefault();e.stopPropagation();const d=D[+fv.dataset.dfav];if(!d)return;let L=FAV();const si=L.includes(d.id);L=si?L.filter(x=>x!==d.id):[d.id,...L];try{localStorage.setItem('sp_dfav',JSON.stringify(L.slice(0,200)))}catch(x){}document.querySelectorAll(`[data-dfav="${fv.dataset.dfav}"]`).forEach(b=>{b.classList.toggle('si',!si);b.textContent=si?'♡':'♥';});window.toast&&toast(si?'Quitado de Mi lista':'♥ Agregado a Mi lista');if(typeof menu==='function')menu();return;}
 const sh=e.target.closest('[data-dshare]');if(sh){e.preventDefault();e.stopPropagation();compartir(+sh.dataset.dshare);return;}
 const t=e.target.closest('[data-drama]');if(!t)return;e.stopPropagation();abrir(+t.dataset.drama);},true);
function abrir(k){const d=D[k];if(!d)return;try{window.contar&&contar('drama',d.id)}catch(e){}
 if(!libre(k)){window.spRequierePlus&&spRequierePlus('Todos los microdramas');return;}
 let i=CANALES.findIndex(c=>c.dramaId===d.id);
 if(i<0){CANALES.push({n:d.t,ytv:[d.id],ord:1,uno:1,g:'_drama',dramaId:d.id,l:'https://i.ytimg.com/vi/'+d.id+'/hqdefault.jpg'});i=CANALES.length-1;}
 const v=VIS.get().find(x=>x.id===d.id);CANALES[i].ini=v?Math.max(0,v.pos-5):0;
 abrirCanal(i);
 if(v&&v.pos>=60&&window.toast)setTimeout(()=>toast('▶ Continúa donde iba ('+Math.floor(v.pos/60)+' min)'),900);
 const b=document.getElementById('vfav');if(b&&!document.getElementById('vcomp')){const x=document.createElement('button');x.id='vcomp';x.className='rec';x.title='Compartir';x.setAttribute('aria-label','Compartir');x.textContent='↗';b.before(x);}
 const x=document.getElementById('vcomp');if(x){x.style.display='';x.onclick=()=>compartir(k);}}
async function compartir(k){const d=D[k];if(!d)return;
 const url=location.origin+'/?d='+d.id,txt='🎬 Mira «'+d.t+'» en SkyNet Play: '+url;
 if(navigator.share){try{await navigator.share({title:d.t,text:'🎬 Mira «'+d.t+'» en SkyNet Play',url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
 window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');}
// ocultar el botón compartir del visor cuando no es un microdrama
['abrirCanal','abrirRadio','abrirPeli','abrirEpisodio'].forEach(f=>{const o=window[f];if(typeof o!=='function')return;window[f]=function(i){const x=document.getElementById('vcomp');if(x&&!(f==='abrirCanal'&&CANALES[i]&&CANALES[i].g==='_drama'))x.style.display='none';return o.apply(this,arguments);};});
// enlace compartido: ?d=<id> abre ese microdrama
function deEnlace(){const m=/[?&]d=([\w-]{11})/.exec(location.search);if(!m)return;const k=D.findIndex(d=>d.id===m[1]);if(k<0)return;
 try{history.replaceState(null,'',location.pathname);}catch(e){}
 let n=0;const go=()=>{if(window.spCuenta&&spCuenta()){abrir(k);return;}if(++n<600)setTimeout(go,1000);};setTimeout(go,1200);}
const st=document.createElement('style');st.textContent='.tarjeta.drama .nom{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tarjeta.drama .tag{font-size:10px}.dmin{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);color:#fff;font:700 11px "Public Sans";padding:2px 6px;border-radius:5px}.rejilla .tarjeta.drama{content-visibility:auto;contain-intrinsic-size:auto 220px}.chips button.on{background:#e50914;border-color:#e50914;color:#fff}.dcomp{position:absolute;left:8px;bottom:8px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font:700 15px sans-serif;cursor:pointer;z-index:2}.dcomp:hover{background:#14A38B}.dcomp.dfav{left:44px}.dcomp.dfav.si{color:#4A9BE8}.dprog{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.3)}.dprog i{display:block;height:100%;background:#e50914}.tarjeta.drama .dmin,.tarjeta.drama .dcomp{bottom:10px}.dver{margin-left:12px;font-size:14px;color:#ffd166;background:none;border:0;cursor:pointer}';document.head.appendChild(st);
})();
