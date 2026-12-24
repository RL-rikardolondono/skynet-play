/* SkyNet Play · Podcasts (RSS propio y Spotify incrustado, sin salir de la app) */
(function(){
const PODS=[
 {id:'torre',t:'Torre Fuerte Hechos 29',a:'Ricardo Londoño',d:'Devocionales diarios y enseñanzas bíblicas.',rss:'https://anchor.fm/s/9adb203c/podcast/rss'},
 {id:'rv60',t:'RV 60 en Audio Latino',a:'Ricardo Londoño',d:'La Biblia Reina-Valera 1960 en audio.',sp:'3m0g3vKchgIDODsIymzbrF'}
];
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CACHE={};
async function leer(p){
 if(CACHE[p.id])return CACHE[p.id];
 const t=await (await fetch(p.rss,{cache:'no-cache'})).text();
 const d=new DOMParser().parseFromString(t,'text/xml');
 const img=(d.querySelector('channel > image > url')||{}).textContent||((d.getElementsByTagName('itunes:image')[0]||{getAttribute:()=>''}).getAttribute('href'));
 const eps=[...d.querySelectorAll('item')].map(i=>{const en=i.querySelector('enclosure');const im=i.getElementsByTagName('itunes:image')[0];const du=(i.getElementsByTagName('itunes:duration')[0]||{}).textContent||'';
  return {t:(i.querySelector('title')||{}).textContent||'',f:(i.querySelector('pubDate')||{}).textContent||'',u:en?en.getAttribute('url'):'',tipo:en?en.getAttribute('type')||'':'',img:im?im.getAttribute('href'):'',du};}).filter(e=>e.u&&e.u.startsWith('https'));
 return CACHE[p.id]={img,eps};
}
function durTxt(s){if(!s)return '';if(s.includes(':'))return s.replace(/^00:/,'');const n=+s;if(!n)return '';const m=Math.round(n/60);return m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min';}
function fecha(f){const d=new Date(f);return isNaN(d)?'':d.toLocaleDateString('es',{day:'numeric',month:'short',year:'numeric'});}
const PORT={};
function tarjeta(p){return `<div class="tarjeta pod" data-pod="${p.id}" tabindex="0"><div class="img podimg" style="${PORT[p.id]?`background-image:url('${esc(PORT[p.id])}')`:''}">${PORT[p.id]?'':'🎙️'}</div><div class="nom">${esc(p.t)}</div><div class="det">Podcast · ${esc(p.a)}</div></div>`;}
window.spPodTarjetas=()=>PODS.map(tarjeta);
window.spPodcasts=()=>`<section class="fila"><h2>🎙️ Podcasts <small>${PODS.length}</small></h2><div class="rejilla">${PODS.map(tarjeta).join('')}</div></section>`;
// portadas
PODS.filter(p=>p.rss).forEach(p=>leer(p).then(r=>{if(r.img){PORT[p.id]=r.img;document.querySelectorAll(`[data-pod="${p.id}"] .podimg`).forEach(e=>{e.style.backgroundImage=`url('${r.img}')`;e.textContent='';});}}).catch(()=>{}));
PODS.filter(p=>p.sp).forEach(p=>fetch('https://open.spotify.com/oembed?url=https://open.spotify.com/show/'+p.sp).then(r=>r.json()).then(j=>{if(j.thumbnail_url){PORT[p.id]=j.thumbnail_url;document.querySelectorAll(`[data-pod="${p.id}"] .podimg`).forEach(e=>{e.style.backgroundImage=`url('${j.thumbnail_url}')`;e.textContent='';});}}).catch(()=>{}));
// estilos
const st=document.createElement('style');st.textContent=`
.podimg{background:#1b1e26 center/cover;display:flex;align-items:center;justify-content:center;font-size:42px;aspect-ratio:1/1!important}
#podFicha{position:fixed;inset:0;z-index:90;background:rgba(5,6,9,.94);overflow:auto;display:none;padding:22px 4vw 120px}
#podFicha.ab{display:block}
#podFicha .pcab{display:flex;gap:22px;align-items:flex-end;flex-wrap:wrap;max-width:1100px;margin:0 auto}
#podFicha .pcov{width:180px;height:180px;border-radius:14px;background:#1b1e26 center/cover;box-shadow:0 10px 40px rgba(0,0,0,.6);flex:none}
#podFicha h3{margin:0 0 6px;font:800 clamp(26px,3.6vw,44px)/1 'Barlow Condensed',sans-serif}
#podFicha .pdes{color:#c9cbd2;margin:0 0 10px}
#podFicha .pcer{position:fixed;top:14px;right:18px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:22px;cursor:pointer;z-index:2}
#podFicha .pbus{width:100%;max-width:420px;padding:10px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:inherit;margin-top:8px}
#podFicha ul{list-style:none;margin:22px auto 0;padding:0;max-width:1100px}
#podFicha li{display:flex;gap:14px;align-items:center;padding:12px 10px;border-bottom:1px solid rgba(255,255,255,.08);cursor:pointer;border-radius:8px}
#podFicha li:hover,#podFicha li:focus{background:rgba(255,255,255,.06);outline:none}
#podFicha li .pl{width:40px;height:40px;border-radius:50%;background:#1866B0;display:flex;align-items:center;justify-content:center;flex:none;font-size:15px}
#podFicha li b{display:block;font-weight:600}
#podFicha li small{color:#8e929c}
#podFicha .pmas{display:block;margin:18px auto;padding:10px 22px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;cursor:pointer}
#podFicha iframe{display:block;width:100%;max-width:1100px;height:520px;margin:22px auto 0;border:0;border-radius:12px}
#podBarra{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:95;width:min(760px,94vw);background:#15171d;border:1px solid rgba(255,77,94,.35);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.6);padding:10px 12px;display:none;gap:12px;align-items:center}
#podBarra.ab{display:flex}
#podBarra .bc{width:48px;height:48px;border-radius:8px;background:#222 center/cover;flex:none}
#podBarra .bt{flex:1;min-width:0}
#podBarra .bt b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#podBarra audio{width:100%;height:34px;margin-top:4px}
#podBarra .bx{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}
#podVideo{position:fixed;inset:0;z-index:96;background:#000;display:none;align-items:center;justify-content:center}
#podVideo.ab{display:flex}#podVideo video{max-width:100%;max-height:100%}
#podVideo button{position:absolute;top:14px;right:18px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:22px;cursor:pointer}
@media(max-width:600px){#podFicha .pcov{width:120px;height:120px}#podBarra{bottom:70px}}`;
document.head.appendChild(st);
const F=document.createElement('div');F.id='podFicha';document.body.appendChild(F);
const B=document.createElement('div');B.id='podBarra';B.innerHTML='<div class="bc"></div><div class="bt"><b></b><audio controls preload="none"></audio></div><button class="bx" aria-label="Cerrar">✕</button>';document.body.appendChild(B);
const V=document.createElement('div');V.id='podVideo';V.innerHTML='<video controls playsinline></video><button aria-label="Cerrar">✕</button>';document.body.appendChild(V);
const AU=B.querySelector('audio');
B.querySelector('.bx').onclick=()=>{AU.pause();B.classList.remove('ab');};
V.querySelector('button').onclick=()=>{const v=V.querySelector('video');v.pause();v.removeAttribute('src');v.load();V.classList.remove('ab');};
function posKey(u){return 'sp_podpos';}
function guardarPos(){try{const m=JSON.parse(localStorage.getItem('sp_podpos')||'{}');if(AU.src&&AU.currentTime>5){m[AU.src]=Math.floor(AU.currentTime);localStorage.setItem('sp_podpos',JSON.stringify(m));}}catch(e){}}
setInterval(()=>{if(!AU.paused)guardarPos();},10000);AU.addEventListener('pause',guardarPos);
function tocar(ep,cov){
 try{document.querySelectorAll('video,audio').forEach(m=>{if(m!==AU&&!m.paused)m.pause();});}catch(e){}
 if(/video/i.test(ep.tipo)){const v=V.querySelector('video');AU.pause();v.src=ep.u;V.classList.add('ab');v.play().catch(()=>{});return;}
 B.querySelector('.bc').style.backgroundImage=`url('${ep.img||cov||''}')`;B.querySelector('b').textContent=ep.t;
 AU.src=ep.u;B.classList.add('ab');
 let pos=0;try{pos=(JSON.parse(localStorage.getItem('sp_podpos')||'{}'))[ep.u]||0;}catch(e){}
 AU.addEventListener('loadedmetadata',function f(){AU.removeEventListener('loadedmetadata',f);if(pos&&pos<AU.duration-10)AU.currentTime=pos;},{once:true});
 AU.play().catch(()=>{});
}
async function abrir(id,obj){
 const p=obj||PODS.find(x=>x.id===id);if(!p)return;if(!obj&&!p.bloq){p.bloq=(k,n)=>!(!!(window.esPlus&&esPlus()))&&k>=Math.max(1,Math.ceil(n*0.1));p.plusTxt='Todos los episodios';}
 F.classList.add('ab');document.body.style.overflow='hidden';
 history.pushState&&history.pushState({pod:1},'');
 if(p.sp){F.innerHTML=`<button class="pcer" aria-label="Cerrar">✕</button><div class="pcab"><div><h3>${esc(p.t)}</h3><p class="pdes">${esc(p.d)} · ${esc(p.a)}</p></div></div><iframe src="https://open.spotify.com/embed/show/${p.sp}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;F.querySelector('.pcer').onclick=cerrar;return;}
 F.innerHTML=`<button class="pcer" aria-label="Cerrar">✕</button><p style="text-align:center;margin-top:30vh;color:#aaa">Cargando episodios…</p>`;F.querySelector('.pcer').onclick=cerrar;
 let r;try{r=p.eps?{img:p.img,eps:p.eps}:(p.cargar?await p.cargar():await leer(p));}catch(e){F.innerHTML=`<button class="pcer">✕</button><p style="text-align:center;margin-top:30vh">No se pudo cargar el podcast. Intente de nuevo.</p>`;F.querySelector('.pcer').onclick=cerrar;return;}
 let n=40,q='';
 const lista=()=>{const L=r.eps.filter(e=>!q||e.t.toLowerCase().includes(q));return L.slice(0,n).map(e=>{const k=r.eps.indexOf(e);return `<li tabindex="0" data-ep="${k}"><span class="pl">${p.bloq&&p.bloq(k,r.eps.length)?'🔒':/video/i.test(e.tipo)?'▶':'🎧'}</span><div><b>${esc(e.t)}</b><small>${fecha(e.f)}${durTxt(e.du)?' · '+durTxt(e.du):''}${/video/i.test(e.tipo)?' · Video':''}</small></div></li>`;}).join('')+(L.length>n?'<button class="pmas">Ver más episodios</button>':'');};
 F.innerHTML=`<button class="pcer" aria-label="Cerrar">✕</button><div class="pcab"><div class="pcov" style="background-image:url('${esc(r.img)}')"></div><div><small style="color:#4A9BE8;font-weight:800;letter-spacing:3px">${esc(p.lab||'PODCAST')}</small><h3>${esc(p.t)}</h3><p class="pdes">${esc(p.d)} · ${r.eps.length} ${esc(p.uni||'episodios')}</p>${p.aviso?`<p class="pdes" style="color:#ffd166">${p.aviso}</p>`:''}<input class="pbus" placeholder="Buscar episodio…"></div></div><ul></ul>`;
 const ul=F.querySelector('ul');const pinta=()=>{ul.innerHTML=lista();const m=ul.querySelector('.pmas');if(m)m.onclick=()=>{n+=40;pinta();};};pinta();
 F.querySelector('.pcer').onclick=cerrar;
 F.querySelector('.pbus').oninput=e=>{q=e.target.value.toLowerCase().trim();n=40;pinta();};
 const ir=k=>{if(p.bloq&&p.bloq(k,r.eps.length)){window.spRequierePlus&&spRequierePlus(p.plusTxt||'Contenido Plus');return;}tocar(r.eps[k],r.img);};
 ul.onclick=e=>{const li=e.target.closest('li');if(li)ir(+li.dataset.ep);};
 ul.onkeydown=e=>{if(e.key==='Enter'){const li=e.target.closest('li');if(li)ir(+li.dataset.ep);}};
}
window.spFichaAudio=(obj)=>abrir(null,obj);
function cerrar(){F.classList.remove('ab');F.innerHTML='';document.body.style.overflow='';}
window.addEventListener('popstate',()=>{if(F.classList.contains('ab'))cerrar();});
document.addEventListener('click',e=>{const t=e.target.closest('[data-pod]');if(t){e.preventDefault();e.stopPropagation();abrir(t.dataset.pod);}},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const t=e.target.closest&&e.target.closest('[data-pod]');if(t)abrir(t.dataset.pod);}if(e.key==='Escape'&&F.classList.contains('ab'))cerrar();});
})();
