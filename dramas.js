/* Microdramas: una tarjeta por novela, por categorías; cada quien escoge cuál ver */
(()=>{
let D=[],CATS=[],vista=null,pag=60;
const ORDEN=['Romance','Millonarios y CEO','Venganza y traición','Bebés y familia','Fantasía','Acción y mafia','Hechas con IA'];
const EMO={'Romance':'💘','Millonarios y CEO':'💼','Venganza y traición':'🔥','Bebés y familia':'👶','Fantasía':'🐉','Acción y mafia':'⚔️','Hechas con IA':'🤖'};
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const plus=()=>!window.esPlus||esPlus();
let LIB=new Set();
function preparar(){CATS=ORDEN.filter(c=>D.some(d=>d.c===c));LIB=new Set();CATS.forEach(c=>{const L=D.map((d,i)=>d.c===c?i:-1).filter(i=>i>=0);L.slice(0,Math.max(1,Math.ceil(L.length*0.1))).forEach(i=>LIB.add(i));});}
const libre=i=>plus()||LIB.has(i);
fetch('dramas.json?v=2').then(r=>r.json()).then(j=>{D=j;window.DRAMAS=D;preparar();try{if(typeof pintar==='function')pintar();}catch(e){}}).catch(()=>{});
const tarjeta=i=>{const d=D[i],l=libre(i);return `<div class="tarjeta drama${l?'':' bloq'}" data-drama="${i}"><div class="img foto" style="background-image:url('https://i.ytimg.com/vi/${d.id}/hqdefault.jpg');position:relative"><span class="tag">${EMO[d.c]||'🎬'} ${esc(d.c)}</span>${d.m?`<span class="dmin">${d.m} min</span>`:''}${l?'':'<span class="plusMini">🔒 PLUS</span>'}</div><div class="nom">${esc(d.t)}</div><div class="det">${esc(d.o)}</div></div>`;};
const idx=c=>D.map((d,i)=>(!c||d.c===c)?i:-1).filter(i=>i>=0);
const ordenar=L=>[...L.filter(libre),...L.filter(i=>!libre(i))];
// mezcla del día: cambia cada día, igual para todos
const delDia=n=>{const s=new Date().toISOString().slice(0,10);let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;const L=D.map((_,i)=>i);for(let k=L.length-1;k>0;k--){h=(Math.imul(h,1103515245)+12345)|0;const j=Math.abs(h)%(k+1);[L[k],L[j]]=[L[j],L[k]];}return L.slice(0,n);};
window.spDramasTarjetas=n=>D.length?ordenar(delDia(n||30)).map(tarjeta):[];
window.spDramasBuscar=q=>D.map((d,i)=>d.t.toLowerCase().includes(q)?i:-1).filter(i=>i>=0).slice(0,60).map(tarjeta);
const fila=(tit,items,extra)=>`<section class="fila"><h2>${tit}${extra||''}</h2><div class="carril"><button class="flecha izq" aria-label="Anterior">‹</button><div class="pista">${items.join('')}</div><button class="flecha der" aria-label="Siguiente">›</button></div></section>`;
window.spDramas=()=>{if(!D.length)return '<p class="vacio">Cargando microdramas…</p>';
 const chips=`<div class="chips"><button data-dcat="" class="${vista?'':'on'}">✨ Todas</button>${CATS.map(c=>`<button data-dcat="${esc(c)}" class="${vista===c?'on':''}">${EMO[c]} ${esc(c)} <small>${idx(c).length}</small></button>`).join('')}</div>`;
 const aviso=`<p class="aviso">🎬 <b>Microdramas:</b> ${D.length} novelas cortas completas, cada una en un solo video. Escoja por categoría.${plus()?'':' 🔒 Plan gratis: el 10 % de cada categoría; con <b>Plus</b>, todas.'}</p>`;
 if(vista){const T=ordenar(idx(vista));
  return aviso+chips+`<section class="fila"><h2>${EMO[vista]} ${esc(vista)} <small>${T.length}</small></h2><div class="rejilla">${T.slice(0,pag).map(tarjeta).join('')}</div>${T.length>pag?`<div style="text-align:center;margin:18px"><button class="abtn" data-dmas="1" style="max-width:280px">Mostrar más (${T.length-pag})</button></div>`:''}</section>`;}
 return aviso+chips+fila('🌟 Para hoy',window.spDramasTarjetas(24))+CATS.map(c=>{const L=ordenar(idx(c));return fila(`${EMO[c]} ${esc(c)} <small>${L.length}</small>`,L.slice(0,24).map(tarjeta),` <button class="dver" data-dcat="${esc(c)}">Ver todas ›</button>`);}).join('');};
document.addEventListener('click',e=>{
 const ch=e.target.closest('[data-dcat]');if(ch){e.preventDefault();e.stopPropagation();vista=ch.dataset.dcat||null;pag=60;if(typeof seccion!=='undefined'&&seccion!=='Microdramas'&&window.ir)ir('Microdramas');else pintar();scrollTo({top:0,behavior:'smooth'});return;}
 const m=e.target.closest('[data-dmas]');if(m){e.stopPropagation();pag+=60;const y=scrollY;pintar();scrollTo(0,y);return;}
 const t=e.target.closest('[data-drama]');if(!t)return;e.stopPropagation();const k=+t.dataset.drama,d=D[k];if(!d)return;
 if(!libre(k)){window.spRequierePlus&&spRequierePlus('Todos los microdramas');return;}
 let i=CANALES.findIndex(c=>c.dramaId===d.id);
 if(i<0){CANALES.push({n:d.t,ytv:[d.id],ord:1,uno:1,g:'_drama',dramaId:d.id,l:'https://i.ytimg.com/vi/'+d.id+'/hqdefault.jpg'});i=CANALES.length-1;}
 abrirCanal(i);},true);
const st=document.createElement('style');st.textContent='.tarjeta.drama .nom{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tarjeta.drama .tag{font-size:10px}.dmin{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);color:#fff;font:700 11px "Public Sans";padding:2px 6px;border-radius:5px}.rejilla .tarjeta.drama{content-visibility:auto;contain-intrinsic-size:auto 220px}.chips button.on{background:#e50914;border-color:#e50914;color:#fff}.dver{margin-left:12px;font-size:14px;color:#ffd166;background:none;border:0;cursor:pointer}';document.head.appendChild(st);
})();
