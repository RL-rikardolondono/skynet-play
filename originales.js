/* SkyNet Originales: microdramas propios (imágenes con movimiento + voces + subtítulos + música) */
(()=>{
let O=[];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const plus=()=>!!(window.esPlus&&esPlus());
const comprado=o=>!!(window.spMonedas&&spMonedas().items.includes('original:'+o.id));
const libre=o=>o.gratis||plus()||comprado(o);
document.addEventListener('sp-monedas',()=>{try{if(typeof pintar==='function')pintar();}catch(e){}});
fetch('originales/originales.json?v='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{O=j;window.ORIGINALES=O;try{if(typeof pintar==='function')pintar();}catch(e){}}).catch(()=>{});
const OFAV=()=>{try{const v=JSON.parse(localStorage.getItem('sp_ofav')||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
const corazon=(o,i,largo)=>{const si=OFAV().includes(o.id);return `<button class="${largo?'ofavL':'dcomp dfav ofav'}${si?' si':''}" data-ofav="${i}" aria-label="Mi lista" title="Mi lista">${largo?(si?'✓ En mi lista':'＋ Mi lista'):(si?'♥':'♡')}</button>`;};
const tarjeta=(o,i)=>`<div class="tarjeta drama orig${libre(o)?'':' bloq'}" data-orig="${i}"><div class="img foto" style="background-image:url('originales/${o.id}/portada-mini.webp');position:relative"><span class="tag">⭐ SkyNet Original</span>${corazon(o,i)}${o.min?`<span class="dmin">${o.min} min</span>`:''}${libre(o)?'':'<span class="plusMini">🔒 30 🪙 o PLUS</span>'}${o.gratis?'<span class="ogratis">GRATIS</span>':''}</div><div class="nom">${esc(o.t)}</div><div class="det">${esc(o.c)}</div></div>`;
window.spOriginalesFav=()=>O.length?OFAV().map(id=>O.findIndex(x=>x.id===id)).filter(i=>i>=0).map(i=>tarjeta(O[i],i)):[];
window.spOriginalesFila=()=>{if(!O.length)return '';return `<section class="fila"><h2>⭐ SkyNet Originales <small>historias propias, solo aquí</small></h2><div class="carril"><button class="flecha izq" aria-label="Anterior">‹</button><div class="pista">${O.map(tarjeta).join('')}</div><button class="flecha der" aria-label="Siguiente">›</button></div></section>`;};
// ---- reproductor ----
let o=null,au=null,raf=0,escAct=-1,capa=0;
function desbloquear(x,i){let d=document.getElementById('odesb');if(!d){d=document.createElement('div');d.id='odesb';document.body.appendChild(d);}
 const m=window.spMonedas?spMonedas():{saldo:0},alc=m.saldo>=30;
 d.innerHTML=`<div class="odcaja"><button class="pmx" aria-label="Cerrar">✕</button><div class="odimg" style="background-image:url('originales/${x.id}/portada-mini.webp')"></div><h2>${esc(x.t)}</h2><p>Desbloquéelo para siempre con <b>30 monedas</b>.<br>Su saldo: <b>🪙 ${m.saldo}</b></p>
 <button class="abtn odsi">${alc?'Desbloquear con 30 🪙':'Comprar monedas'}</button><button class="abtn sec odplus">O vea todos con Plus ⭐</button></div>`;
 d.classList.add('on');const c=()=>d.classList.remove('on');d.querySelector('.pmx').onclick=c;d.onclick=e=>{if(e.target===d)c();};
 d.querySelector('.odplus').onclick=()=>{c();window.spVerPlus&&spVerPlus('Los SkyNet Originales');};
 d.querySelector('.odsi').onclick=async e=>{if(!alc){c();window.spVerMonedas&&spVerMonedas('«'+x.t+'» cuesta 30 monedas.');return;}
  const b=e.target;b.disabled=true;b.textContent='Desbloqueando…';const r=window.spGastarMonedas?await spGastarMonedas('original:'+x.id):{ok:false};
  if(r&&r.ok){c();window.toast&&toast('⭐ ¡Desbloqueado! Ya es suyo.');abrir(i);}else{b.disabled=false;b.textContent='Desbloquear con 30 🪙';window.toast&&toast(r&&r.error==='saldo'?'No le alcanzan las monedas.':'No se pudo desbloquear. Intente de nuevo.');}};}
function abrir(i){o=O[i];if(!o)return;try{window.contar&&contar('orig',o.id)}catch(e){}if(!libre(o)){desbloquear(o,i);return;}
 cerrar(true);const d=document.createElement('div');d.id='orig';d.innerHTML=`<div class="oimg a"></div><div class="oimg b"></div><div class="osomb"></div>
 <div class="otop"><button class="ox" aria-label="Regresar" title="Regresar">‹</button><button class="oinic" aria-label="Ir al Inicio" title="Inicio">⌂</button><b>${esc(o.t)}</b><span>⭐ SkyNet Original</span><button class="ocomp" aria-label="Compartir">↗</button></div>
 <div class="osub"><i></i><p></p></div>
 <div class="ocontrol"><button class="osalto" data-s="-10" aria-label="Regresar 10 segundos">↺10</button><button class="opp" aria-label="Reproducir">❚❚</button><button class="osalto" data-s="10" aria-label="Adelantar 10 segundos">10↻</button><input class="obar" type="range" min="0" max="1000" value="0"><span class="ot">0:00</span></div>
 <div class="oinicio"><h1>${esc(o.t)}</h1><p>${esc(o.sinopsis||'')}</p><div class="obots"><button class="oplay">▶ Ver ahora</button>${corazon(o,i,1)}</div></div>`;
 document.body.appendChild(d);document.body.classList.add('conorig');
 d.querySelector('.oimg.a').style.backgroundImage=`url('originales/${o.id}/portada.webp')`;
 au=new Audio(`originales/${o.id}/audio.mp3`);au.preload='auto';
 const vis=(window.spOrigPos||{})[o.id];
 d.querySelector('.ox').onclick=()=>{cerrar();if(history.state&&history.state.orig){try{history.back()}catch(e){}}};
 d.querySelectorAll('.osalto').forEach(b=>b.onclick=()=>{if(au&&au.duration)au.currentTime=Math.max(0,Math.min(au.duration-0.5,au.currentTime+(+b.dataset.s)));});
 d.querySelector('.oinic').onclick=()=>{d.querySelector('.ox').onclick();setTimeout(()=>{window.ir&&ir('Inicio');scrollTo(0,0);},150);};
 d.querySelector('.ocomp').onclick=()=>compartir(o);
 d.querySelector('.oplay').onclick=()=>{d.querySelector('.oinicio').remove();if(vis)au.currentTime=vis;au.play().catch(()=>{});bucle();};
 d.querySelector('.opp').onclick=()=>{au.paused?au.play():au.pause();};
 au.onplay=()=>d.querySelector('.opp').textContent='❚❚';au.onpause=()=>d.querySelector('.opp').textContent='▶';
 au.onended=()=>{guardar(0);setTimeout(()=>cerrar(),2500);};
 d.querySelector('.obar').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration;};
 history.pushState({orig:1},'');}
function guardar(t){try{const P=JSON.parse(localStorage.getItem('sp_opos')||'{}');if(t>5)P[o.id]=t;else delete P[o.id];localStorage.setItem('sp_opos',JSON.stringify(P));window.spOrigPos=P;}catch(e){}}
try{window.spOrigPos=JSON.parse(localStorage.getItem('sp_opos')||'{}');}catch(e){window.spOrigPos={};}
const fmt=s=>{s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function bucle(){cancelAnimationFrame(raf);const d=document.getElementById('orig');if(!d||!au)return;
 const t=au.currentTime;let k=0;for(let i=0;i<o.escenas.length;i++)if(o.escenas[i].ini<=t)k=i;
 if(k!==escAct){escAct=k;capa^=1;const a=d.querySelectorAll('.oimg')[capa],b=d.querySelectorAll('.oimg')[capa^1];
  a.style.backgroundImage=`url('originales/${o.id}/${String(k).padStart(2,'0')}.webp')`;a.className='oimg '+(capa?'b':'a')+' on z'+(k%4);b.classList.remove('on');
  const n=o.escenas[k+1];if(n){const im=new Image();im.src=`originales/${o.id}/${String(k+1).padStart(2,'0')}.webp`;}}
 const L=o.escenas[k].lineas||[];let ln=null;for(const l of L)if(l[2]<=t&&t<=l[3]+0.4)ln=l;
 const s=d.querySelector('.osub');if(ln){s.classList.add('on');s.querySelector('i').textContent=ln[0]==='Narrador'?'':ln[0];s.querySelector('p').textContent=ln[1];}else s.classList.remove('on');
 if(au.duration){d.querySelector('.obar').value=Math.round(t/au.duration*1000);d.querySelector('.ot').textContent=fmt(t)+' / '+fmt(au.duration);}
 if(Math.floor(t)%5===0)guardar(t);
 raf=requestAnimationFrame(bucle);}
function cerrar(sil){cancelAnimationFrame(raf);if(au){if(!sil&&au.currentTime)guardar(au.ended?0:au.currentTime);au.pause();au=null;}escAct=-1;const d=document.getElementById('orig');if(d)d.remove();document.body.classList.remove('conorig');}
addEventListener('popstate',()=>{if(document.getElementById('orig'))cerrar();});
async function compartir(x){const url=location.origin+'/?o='+x.id,txt='⭐ Mira «'+x.t+'», un SkyNet Original: '+url;
 if(navigator.share){try{await navigator.share({title:x.t,text:'⭐ Mira «'+x.t+'», un SkyNet Original',url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
 window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');}
document.addEventListener('click',e=>{const fv=e.target.closest('[data-ofav]');if(fv){e.preventDefault();e.stopPropagation();const x=O[+fv.dataset.ofav];if(!x)return;let L=OFAV();const si=L.includes(x.id);L=si?L.filter(y=>y!==x.id):[x.id,...L];try{localStorage.setItem('sp_ofav',JSON.stringify(L))}catch(z){}
 document.querySelectorAll(`[data-ofav="${fv.dataset.ofav}"]`).forEach(b=>{b.classList.toggle('si',!si);b.textContent=b.classList.contains('ofavL')?(si?'＋ Mi lista':'✓ En mi lista'):(si?'♡':'♥');});window.toast&&toast(si?'Quitado de Mi lista':'♥ Agregado a Mi lista');if(typeof menu==='function')menu();return;}
 const t=e.target.closest('[data-orig]');if(!t)return;e.stopPropagation();abrir(+t.dataset.orig);},true);
// enlace compartido ?o=<id>
(function(){const m=/[?&]o=([\w-]+)/.exec(location.search);if(!m)return;try{history.replaceState(null,'',location.pathname);}catch(e){}
 let n=0;const go=()=>{const i=O.findIndex(x=>x.id===m[1]);if(i>=0&&window.spCuenta&&spCuenta()){abrir(i);return;}if(++n<600)setTimeout(go,1000);};setTimeout(go,1500);})();
const st=document.createElement('style');st.textContent=`
#orig{position:fixed;inset:0;z-index:90;background:#000;overflow:hidden;color:#fff;font-family:'Public Sans',sans-serif}
#orig .oimg{position:absolute;inset:-4%;background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s ease}
#orig .oimg.on{opacity:1}
#orig .oimg.on.z0{animation:kb0 14s linear forwards}#orig .oimg.on.z1{animation:kb1 14s linear forwards}#orig .oimg.on.z2{animation:kb2 14s linear forwards}#orig .oimg.on.z3{animation:kb3 14s linear forwards}
@keyframes kb0{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-2%,-1%)}}
@keyframes kb1{from{transform:scale(1.12) translate(2%,0)}to{transform:scale(1) translate(0,0)}}
@keyframes kb2{from{transform:scale(1.04) translate(-2%,1%)}to{transform:scale(1.14) translate(2%,-1%)}}
@keyframes kb3{from{transform:scale(1.1) translate(0,2%)}to{transform:scale(1.02) translate(0,-1%)}}
#orig .osomb{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 22%,transparent 55%,rgba(0,0,0,.85))}
#orig .otop{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:12px;padding:14px 16px;z-index:2}
#orig .otop b{font:800 22px 'Barlow Condensed';letter-spacing:.5px;flex:1}#orig .otop span{color:#ffd166;font-size:12px}
#orig .otop button{background:rgba(0,0,0,.5);border:0;color:#fff;width:44px;height:44px;border-radius:50%;font-size:24px;line-height:1;cursor:pointer}
#orig .osub{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);width:min(900px,92%);text-align:center;opacity:0;transition:opacity .3s;z-index:2}
#orig .osub.on{opacity:1}#orig .osub i{display:block;font-style:normal;color:#ffd166;font:700 14px 'Public Sans';letter-spacing:1px;text-transform:uppercase;margin-bottom:4px}
#orig .osub p{margin:0;font:600 clamp(17px,2.6vw,26px)/1.35 'Public Sans';text-shadow:0 2px 8px #000,0 0 2px #000}
#orig .ocontrol{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:12px;padding:16px;z-index:2}
#orig .opp{background:#e50914;border:0;color:#fff;width:44px;height:44px;border-radius:50%;font-size:16px;cursor:pointer}
#orig .osalto{background:rgba(255,255,255,.14);border:0;color:#fff;width:44px;height:44px;border-radius:50%;font:700 13px sans-serif;cursor:pointer}#orig .obar{flex:1;accent-color:#e50914}#orig .ot{font-size:13px;color:#ddd;min-width:90px;text-align:right}
#orig .oinicio{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;justify-content:flex-end;padding:8vh 6vw;background:linear-gradient(0deg,rgba(0,0,0,.92),rgba(0,0,0,.2) 70%)}
#orig .oinicio h1{font:800 clamp(34px,6vw,64px) 'Barlow Condensed';margin:0 0 10px}#orig .oinicio p{max-width:640px;color:#ddd;font-size:17px;line-height:1.5}
#orig .obots{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px}#orig .ofavL{background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:8px;padding:14px 22px;font:800 18px 'Barlow Condensed';cursor:pointer}#orig .ofavL.si{background:#14A38B;border-color:#14A38B}
#orig .oplay{background:#e50914;color:#fff;border:0;border-radius:8px;padding:14px 30px;font:800 20px 'Barlow Condensed';letter-spacing:1px;cursor:pointer}
.ogratis{position:absolute;left:8px;top:34px;background:#14A38B;color:#fff;font:700 10px 'Public Sans';padding:2px 6px;border-radius:4px}
.tarjeta.orig .tag{background:#b8860b!important}
body.conorig{overflow:hidden}
#odesb{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;padding:16px}#odesb.on{display:flex}
#odesb .odcaja{position:relative;background:#141414;color:#fff;border-radius:14px;max-width:380px;width:100%;padding:0 0 18px;overflow:hidden;text-align:center;font-family:'Public Sans',sans-serif}
#odesb .odimg{height:170px;background-size:cover;background-position:center}#odesb h2{font:800 26px 'Barlow Condensed';margin:14px 16px 6px}#odesb p{color:#ccc;margin:0 16px 14px;line-height:1.5}
#odesb .abtn{display:block;width:calc(100% - 32px);margin:8px 16px 0}#odesb .pmx{position:absolute;right:10px;top:10px;z-index:2}`;document.head.appendChild(st);
})();
