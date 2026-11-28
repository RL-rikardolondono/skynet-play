/* Microdramas: una tarjeta por novela, cada quien escoge cuál ver */
(()=>{
let D=[];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cargar=fetch('dramas.json?v=1').then(r=>r.json()).then(j=>{D=j;window.DRAMAS=D;try{if(typeof pintar==='function')pintar();}catch(e){}}).catch(()=>{});
const plus=()=>!window.esPlus||esPlus();
const libre=i=>{if(plus())return true;const o=D[i].o;const L=D.map((x,k)=>x.o===o?k:-1).filter(k=>k>=0);return L.indexOf(i)<Math.max(1,Math.ceil(L.length*0.1));};
const tarjeta=(d,i)=>`<div class="tarjeta drama${libre(i)?'':' bloq'}" data-drama="${i}"><div class="img foto" style="background-image:url('https://i.ytimg.com/vi/${d.id}/hqdefault.jpg');position:relative"><span class="tag">NOVELA COMPLETA</span>${libre(i)?'':'<span class="plusMini">🔒 PLUS</span>'}</div><div class="nom">${esc(d.t)}</div><div class="det">${esc(d.o)}</div></div>`;
window.spDramasTarjetas=(n)=>D.slice(0,n||D.length).map(tarjeta);
window.spDramasBuscar=q=>D.map((d,i)=>d.t.toLowerCase().includes(q)?tarjeta(d,i):'').filter(Boolean);
window.spDramas=()=>{if(!D.length)return '<p class="vacio">Cargando microdramas…</p>';
 const ps=[...new Set(D.map(d=>d.o))];
 return `<p class="aviso">🎬 <b>Microdramas:</b> novelas cortas completas, cada una en un solo video. Escoja la que quiera ver.${plus()?'':' 🔒 Plan gratis: el 10 % de las novelas; con <b>Plus</b>, todas.'}</p>`+ps.map(p=>`<section class="fila"><h2>${esc(p)} <small>${D.filter(d=>d.o===p).length}</small></h2><div class="rejilla">${D.map((d,i)=>d.o===p?tarjeta(d,i):'').filter(Boolean).join('')}</div></section>`).join('');};
document.addEventListener('click',e=>{const t=e.target.closest('[data-drama]');if(!t)return;e.stopPropagation();const d=D[+t.dataset.drama];if(!d)return;if(!libre(+t.dataset.drama)){window.spRequierePlus&&spRequierePlus('Todos los microdramas');return;}
 let i=CANALES.findIndex(c=>c.dramaId===d.id);
 if(i<0){CANALES.push({n:d.t,ytv:[d.id],ord:1,uno:1,g:'_drama',dramaId:d.id,l:'https://i.ytimg.com/vi/'+d.id+'/hqdefault.jpg'});i=CANALES.length-1;}
 abrirCanal(i);},true);
})();
