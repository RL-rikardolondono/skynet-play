/* SkyNet Play · Plan gratis = 10 % del contenido (por grupo y por capítulos). Plus = todo. */
(()=>{
const plus=()=>!!(window.esPlus&&esPlus());
const cuota=n=>Math.max(1,Math.ceil((n||0)*0.1));
window.spCuota=cuota;
window.spLibreIdx=(k,n)=>plus()||k<cuota(n);
const pedir=t=>{window.spRequierePlus?spRequierePlus(t):null;};

/* --- conjuntos libres, recalculados cuando cambian las listas --- */
let firma='',LC=new Set(),LR=new Set(),LS=new Set(),LP=new Set();
function calc(){
 const f=[CANALES.length,RADIOS.length,SERIES.length,PELIS.length,(DOMINIO||[]).length].join('|');if(f===firma)return;firma=f;
 const porGrupo=(arr,clave,set,val)=>{const G={};arr.forEach((x,i)=>{const k=clave(x);if(k==null)return;(G[k]=G[k]||[]).push(i);});set.clear();Object.values(G).forEach(l=>l.slice(0,cuota(l.length)).forEach(i=>set.add(val?val(arr[i],i):i)));};
 porGrupo(CANALES,c=>c.g==='_drama'?null:(c.p?'P:'+c.p:'G:'+c.g),LC);
 porGrupo(RADIOS,r=>r.c||'x',LR);
 porGrupo(SERIES,s=>s.g,LS);
 LP.clear();PELIS.slice(0,cuota(PELIS.length)).forEach(p=>LP.add(p.id));
 (DOMINIO||[]).forEach(d=>d.items.slice(0,cuota(d.items.length)).forEach(it=>LP.add(it.id)));
}
const libreCanal=i=>{if(plus())return true;calc();const c=CANALES[i];if(c&&c.g==='_drama')return true;return LC.has(i);};
const libreRadio=i=>{if(plus())return true;calc();return LR.has(i);};
const libreSerie=i=>{if(plus())return true;calc();return LS.has(i);};
const librePeli=p=>{if(plus())return true;calc();return !!p&&LP.has(p.id);};
window.spLibre={canal:libreCanal,radio:libreRadio,serie:libreSerie,peli:librePeli};

/* --- candados al abrir --- */
const envolver=(n,f)=>{const o=window[n];if(typeof o!=='function')return;window[n]=f(o);};
envolver('abrirCanal',o=>function(i){if(!libreCanal(i)){pedir('Todos los canales en vivo');return;}return o.apply(this,arguments);});
envolver('abrirRadio',o=>function(i){if(!libreRadio(i)){pedir('Todas las emisoras de radio');return;}return o.apply(this,arguments);});
envolver('abrirFicha',o=>function(i){if(!libreSerie(i)){pedir('Todas las series y novelas');return;}return o.apply(this,arguments);});
envolver('abrirEpisodio',o=>function(si,ti,k){
 if(!plus()){if(!libreSerie(si)){pedir('Todas las series y novelas');return;}
  const s=SERIES[si];const n=caps(s.temps[ti]||s.temps[0]).length;
  if(k>=cuota(n)){try{cerrar();}catch(e){}pedir('Todos los capítulos ('+cuota(n)+' de '+n+' son gratis)');return;}}
 return o.apply(this,arguments);});
envolver('abrirPeli',o=>function(p){if(!librePeli(p)){pedir('Todo el cine y el dominio público');return;}return o.apply(this,arguments);});
envolver('vecinos',o=>function(i){const l=o.apply(this,arguments);return plus()?l:l.filter(k=>k===i||libreCanal(k));});

/* --- marcas visuales --- */
envolver('fichaPintar',o=>function(){const r=o.apply(this,arguments);if(!plus()){try{const s=SERIES[fichaI];const n=caps(s.temps[fichaT]).length,q=cuota(n);
 document.querySelectorAll('#fcaps .cap').forEach(c=>{if(+c.dataset.k>=q){c.classList.add('bloq');if(!c.querySelector('.lk'))c.insertAdjacentHTML('beforeend','<span class="lk">🔒 Plus</span>');}});
 const h=document.getElementById('fcaps');let av=document.getElementById('avCaps');if(h&&!av){h.insertAdjacentHTML('beforebegin','<p id="avCaps" class="plusAviso" style="margin:8px 0"></p>');av=document.getElementById('avCaps');}if(av)av.innerHTML=`🔒 Plan gratis: ${q} de ${n} capítulos. Con <b>Plus</b>, todos.`;}catch(e){}}return r;});
function marcar(){if(plus())return;calc();
 document.querySelectorAll('#contenido [data-tipo][data-i]').forEach(t=>{const i=+t.dataset.i,ti=t.dataset.tipo;let ok=true;
  if(ti==='tv')ok=libreCanal(i);else if(ti==='radio')ok=libreRadio(i);else if(ti==='serie'||ti==='seguir')ok=libreSerie(i);else if(ti==='peli')ok=librePeli(PELIS[i]);else if(ti==='dp'){const it=DOMINIO[i]&&DOMINIO[i].items[+t.dataset.k];ok=librePeli(it);}
  if(!ok&&!t.querySelector('.plusLock')){t.classList.add('bloq');const im=t.querySelector('.img')||t;im.style.position=im.style.position||'relative';im.insertAdjacentHTML('beforeend','<span class="plusLock"><span>🔒</span><b>Solo Plus</b></span>');}});
 const m=document.getElementById('contenido');if(m&&!document.getElementById('avPlan'))m.insertAdjacentHTML('afterbegin','<div id="avPlan" class="plusAviso">🔒 <b>Está en el plan gratis:</b> puede ver todo lo que hay, pero solo abre lo que no tiene candado (cerca del 10 % de cada sección, 2 horas al día). Lo que tiene <b>🔒 Solo Plus</b> se abre con <b>SkyNet Play Plus</b>.'+(/SkyNetPlayApp\/[\d.]+ GooglePlay/.test(navigator.userAgent)?'':' Se paga en la web skynetplaytv.com con Bold; con sus SkyCoins de SkyNet Play tiene 10 % de descuento.')+' <a href="#" onclick="event.preventDefault();window.spVerPlus&&spVerPlus(\'Todo el contenido\')">Ver Plus</a></div>');
}
envolver('pintar',o=>function(){const r=o.apply(this,arguments);try{marcar();}catch(e){}return r;});
const st=document.createElement('style');st.textContent='.bloq .img{filter:saturate(.45) brightness(.55)}.plusLock{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:rgba(5,15,30,.45);color:#fff;font-size:12px;letter-spacing:.5px;pointer-events:none;border-radius:inherit}.plusLock span{font-size:26px;line-height:1}.plusLock b{background:#F2C14E;color:#0B1A2E;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800}.cap.bloq{opacity:.55}.cap .lk{margin-left:auto;font-size:11px;font-weight:800;color:#ffd166}#avPlan a{color:#ffd166;font-weight:800}';document.head.appendChild(st);
try{pintar();}catch(e){}
})();
