// SkyNet Play · Películas y series a la carta de Pluto TV (gratis con anuncios).
// Solo funciona dentro de la app Android (1.4+): el teléfono pide el catálogo de su propio país
// por medio de SkyNetApp.pedir; el video pasa por el intermediario con CORS de los canales.
(function(){
const PX='https://skynetplay-tv.vokkia.workers.dev/?u=';
const APP=!!(window.SkyNetApp&&(typeof SkyNetApp.pedir==='function'||typeof SkyNetApp.pedirP==='function'));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let N=0;const ESP={};
window.__spResp=(id,st,body)=>{const f=ESP[id];if(!f)return;delete ESP[id];f(st,body);};
function pedir(url,auth){if(window.SkyNetApp&&typeof SkyNetApp.pedirP==='function')return SkyNetApp.pedirP(url,auth||'').then(([st,b])=>{if(st>=200&&st<300)return JSON.parse(b);throw new Error('HTTP '+st);});return new Promise((ok,mal)=>{const id=++N;ESP[id]=(st,b)=>{if(st>=200&&st<300){try{ok(JSON.parse(b))}catch(e){mal(e)}}else mal(new Error('HTTP '+st));};setTimeout(()=>{if(ESP[id]){delete ESP[id];mal(new Error('tiempo'))}},25000);SkyNetApp.pedir(id,url,auth||'');});}
let S=null;
function cid(){let c=localStorage.getItem('sp_pcid');if(!c){c=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem('sp_pcid',c);}return c;}
async function sesion(){
 if(S&&S.vence>Date.now())return S;
 try{const g=JSON.parse(sessionStorage.getItem('sp_pses')||'null');if(g&&g.vence>Date.now())return S=g;}catch(e){}
 const c=cid();
 const j=await pedir(`https://boot.pluto.tv/v4/start?appName=web&appVersion=9.0.0&deviceVersion=120.0.0&deviceModel=web&deviceMake=chrome&deviceType=web&clientID=${c}&clientModelNumber=1.0.0&serverSideAds=false`);
 S={tok:j.sessionToken,par:j.stitcherParams,vod:j.servers.vod,st:j.servers.stitcher,vence:Date.now()+Math.min((j.refreshInSec||3600)*1000,6*3600e3)};
 try{sessionStorage.setItem('sp_pses',JSON.stringify(S))}catch(e){}
 return S;}
const api=async p=>{const s=await sesion();return pedir(s.vod+p,'Bearer '+s.tok);};
// Orden: primero películas y series populares.
const PRIO=[/Nuevo en Pluto/i,/Maratonear/i,/Cine Latino/i,/Acci[oó]n/i,/Series Latinas/i,/Telenovelas/i,/Comedia/i,/Dramas Coreanos/i,/Terror/i,/Romance/i,/Familia/i,/Animad/i,/Series Drama/i,/Suspenso/i,/Sci-Fi/i,/Crimen/i,/Anime/i,/Espa[nñ]ol/i,/Cl[aá]sico/i,/Documental/i];
let CATS=null,ITEMS={},CARGANDO=false,LISTO=false;
const anio=i=>{const m=String(i.slug||'').match(/-((?:19|20)\d\d)-/);return m?+m[1]:0;};const porAnio=L=>L.map((x,k)=>[x,k]).sort((a,b)=>(anio(b[0])-anio(a[0]))||(a[1]-b[1])).map(x=>x[0]);
const prio=n=>{const k=PRIO.findIndex(r=>r.test(n));return k<0?99:k;};
async function cargar(max){
 if(CARGANDO)return;CARGANDO=true;
 try{
  if(!CATS){const c=await api('/v4/vod/categories?includeItems=false&offset=1000&page=1');CATS=(c.categories||[]).filter(x=>x.name&&!/Destacad/i.test(x.name)).sort((a,b)=>prio(a.name)-prio(b.name));}
  for(const c of CATS.slice(0,max)){
   if(ITEMS[c._id])continue;
   try{const r=await api('/v4/vod/categories/'+c._id+'/items?offset=40&page=1');ITEMS[c._id]=porAnio((r.items||[]).filter(i=>i.type==='movie'||i.type==='series'));}catch(e){ITEMS[c._id]=[];}
   repintar();
  }
  LISTO=true;
 }catch(e){console.log('[vod]',e.message);}
 CARGANDO=false;}
let rp=0,heroPuesto=false;function repintar(){if(!heroPuesto&&accion().length){heroPuesto=true;try{if(typeof seccion!=='undefined'&&seccion==='Inicio')heroArrancar();}catch(e){}}clearTimeout(rp);rp=setTimeout(()=>{try{if(typeof seccion!=='undefined'&&(seccion==='Inicio'||seccion==='Películas y series')&&typeof pintar==='function'){const y=scrollY;pintar();scrollTo(0,y);}}catch(e){}},400);}
const REG={};let RN=0;
function poster(i){const c=(i.covers||[]).find(x=>x.aspectRatio==='347:500');return c?c.url.replace(/h=1000/,'h=420').replace(/w=694/,'w=292'):(i.featuredImage&&i.featuredImage.path)||'';}
function tarjeta(i){const k=++RN;REG[k]=i;const ser=i.type==='series';
 return `<div class="tarjeta peli" data-vod="${k}"><div class="img poster2" style="background-image:url('${esc(poster(i))}')">${ser?'<span class="tag">SERIE</span>':''}</div><div class="nom">${esc(i.name)}</div><div class="det">${esc([anio(i)||'',i.genre||''].filter(Boolean).join(' · '))}</div></div>`;}
function filas(max){if(!CATS)return '';let h='';for(const c of CATS.slice(0,max)){const L=ITEMS[c._id];if(!L||!L.length)continue;h+=fila('🎬 '+esc(c.name),L.map(tarjeta),'Gratis · Pluto TV');}return h;}
window.spVodFilas=function(){if(!APP)return '';if(!LISTO&&!CARGANDO)cargar(10);return filas(10);};
window.spVodSeccion=function(){if(!APP)return `<div style="padding:40px 4vw;text-align:center;color:#bbb;font-size:18px">Las películas y series a la carta están en la app de SkyNet Play.<br><br><a class="btn rojo" href="/app/">Descargar la app</a></div>`;cargar(40);return filas(40)||'<div style="padding:40px;text-align:center;color:#bbb">Cargando películas y series…</div>';};
window.spVodHay=()=>APP;
function accion(){if(!CATS)return [];const c=CATS.filter(x=>/Acci[oó]n|Adrenalina/i.test(x.name));let L=[];for(const x of c)L=L.concat((ITEMS[x._id]||[]).filter(i=>i.type==='movie'));const vistos=new Set();return porAnio(L.filter(i=>!vistos.has(i._id)&&vistos.add(i._id))).slice(0,15);}
window.spVodHero=function(n){if(!APP)return false;const L=accion();if(!L.length)return false;const i=L[n%L.length];
 try{if(heroHls){heroHls.destroy();heroHls=null;}const v=$('#hv');v.pause();v.removeAttribute('src');}catch(e){}
 const H=$('#hero');H.classList.remove('vivo');H.classList.add('peli');if(!document.getElementById('vodHeroCss')){const st=document.createElement('style');st.id='vodHeroCss';st.textContent='#hero.peli .fondo{inset:0;background-size:cover!important;background-position:center top;filter:none;opacity:.9}#hero.peli .hv,#hero.peli .logo,#hero.peli .envivo,#hero.peli .hlogo,#hero.peli .chip,#hero.peli #hfav{display:none!important}#hero.peli .grad{background:linear-gradient(90deg,rgba(7,8,11,.92) 0%,rgba(7,8,11,.55) 45%,rgba(7,8,11,.1) 75%),linear-gradient(0deg,#07080b 0%,transparent 40%)}';document.head.appendChild(st);}const fondo=(i.featuredImage&&i.featuredImage.path)||((i.covers||[]).find(c=>c.aspectRatio==='16:9')||{}).url||poster(i);
 $('#hero .fondo').style.backgroundImage=`url('${fondo}')`;
 $('#htit').textContent=i.name;$('#hsub').textContent=['Película de acción',anio(i)||'','Gratis'].filter(Boolean).join(' · ');
 $('#hver').onclick=()=>ver(i.name,i._id,poster(i));
 return true;};
// Reproducción
async function ver(nombre,idEp,img){
 try{ultimo=()=>ver(nombre,idEp,img);}catch(e){}
 try{contar('vod',nombre)}catch(e){}
 try{epAct=null;actual=-1;}catch(e){}
 abrirVisor(nombre,false,false);$('#visor').classList.add('vod');identMostrar(nombre,img);
 $('#vmedio').innerHTML='<video id="med" controls autoplay playsinline></video>';const el=$('#med');el.onplaying=identOcultar;
 try{const s=await sesion();
  const u=s.st+'/v2/stitch/hls/episode/'+idEp+'/master.m3u8?'+s.par+'&jwt='+s.tok+'&masterJWTPassthrough=true';
  if(window.Hls&&Hls.isSupported()){hls=new Hls({maxBufferLength:30});hls.loadSource(PX+encodeURIComponent(u));hls.attachMedia(el);
   hls.on(Hls.Events.ERROR,(ev,d)=>{if(d.fatal){if(d.type==='mediaError')hls.recoverMediaError();else malo();}});}
  else el.src=PX+encodeURIComponent(u);
  el.play().catch(()=>{});
 }catch(e){malo();}
 function malo(){$('#inom').textContent=nombre;$('#ident .err').firstChild.textContent='Este título no carga en este momento. Intente con otro.';$('#ident').classList.add('error');$('#ident').classList.remove('fuera');}
}
// Ficha de serie
function cerrarSerie(hist){const o=document.getElementById('vodS');if(!o||!o.classList.contains('ab'))return;o.classList.remove('ab');document.body.style.overflow='';if(hist&&history.state&&history.state.sp==='vods')history.back();}
async function abrirSerie(i){
 let o=document.getElementById('vodS');
 if(!o){o=document.createElement('div');o.id='vodS';document.body.appendChild(o);
  const st=document.createElement('style');st.textContent=`#vodS{position:fixed;inset:0;z-index:45;background:#0b0c10;overflow:auto;display:none;color:#eee}#vodS.ab{display:block}#vodS .vb{position:sticky;top:0;display:flex;gap:10px;padding:12px 4vw;background:rgba(11,12,16,.95);z-index:2}#vodS .vb button{width:48px;height:48px;border-radius:50%;border:1px solid #444;background:#1b1d24;color:#fff;font:700 26px/1 sans-serif}#vodS .ban{height:42vh;background:#000 center/cover no-repeat;position:relative}#vodS .ban:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#0b0c10,transparent 60%)}#vodS h1{font:800 30px 'Barlow Condensed',sans-serif;margin:-40px 4vw 6px;position:relative}#vodS .des{margin:0 4vw 14px;color:#bbb;line-height:1.45;max-width:900px}#vodS .temps{display:flex;gap:8px;flex-wrap:wrap;margin:0 4vw 10px}#vodS .temps button{padding:8px 14px;border-radius:20px;border:1px solid #444;background:#1b1d24;color:#ddd}#vodS .temps button.on{background:#e50914;border-color:#e50914;color:#fff}#vodS .ep{display:flex;gap:12px;margin:0 4vw 12px;padding:10px;border-radius:10px;background:#15171d;cursor:pointer;align-items:center}#vodS .ep .mi{flex:0 0 150px;height:84px;border-radius:8px;background:#000 center/cover}#vodS .ep b{display:block;margin-bottom:4px}#vodS .ep small{color:#999;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#vodS .pie{margin:20px 4vw 120px;color:#777;font-size:13px}`;document.head.appendChild(st);}
 o.innerHTML=`<div class="vb"><button class="va" aria-label="Regresar">‹</button><button class="vi" aria-label="Inicio">⌂</button></div><div class="ban" style="background-image:url('${esc((i.featuredImage&&i.featuredImage.path)||poster(i))}')"></div><h1>${esc(i.name)}</h1><div class="des">${esc(i.summary||i.description||'')}</div><div class="temps"></div><div class="eps"><div style="padding:20px 4vw;color:#999">Cargando capítulos…</div></div><div class="pie">Gratis con anuncios · contenido de Pluto TV</div>`;
 o.classList.add('ab');document.body.style.overflow='hidden';o.scrollTop=0;history.pushState({sp:'vods'},'');
 o.querySelector('.va').onclick=()=>cerrarSerie(true);
 o.querySelector('.vi').onclick=()=>{cerrarSerie(true);setTimeout(()=>{try{ir('Inicio');scrollTo(0,0)}catch(e){}},150);};
 try{const r=await api('/v4/vod/series/'+(i.seriesID&&i.type!=='series'?i.seriesID:i._id)+'/seasons?offset=1000&page=1');
  const T=(r.seasons||[]).filter(s=>(s.episodes||[]).length);
  const pinta=k=>{o.querySelectorAll('.temps button').forEach((b,j)=>b.classList.toggle('on',j===k));
   o.querySelector('.eps').innerHTML=T[k].episodes.map((e,j)=>{const im=((e.covers||[]).find(c=>c.aspectRatio==='16:9')||{}).url||(e.featuredImage&&e.featuredImage.path)||'';const m=Math.round((e.originalContentDuration||e.duration||0)/60000);
    return `<div class="ep" data-e="${j}"><div class="mi" style="background-image:url('${esc(im)}')"></div><div><b>${esc(e.name)}</b><small>${m?m+' min · ':''}${esc(e.description||'')}</small></div></div>`;}).join('');
   o.querySelectorAll('.ep').forEach(d=>d.onclick=()=>{const e=T[k].episodes[+d.dataset.e];ver(i.name+' · '+e.name,e._id,poster(i));});};
  o.querySelector('.temps').innerHTML=T.length>1?T.map((s,k)=>`<button>Temporada ${esc(s.number||k+1)}</button>`).join(''):'';
  o.querySelectorAll('.temps button').forEach((b,k)=>b.onclick=()=>pinta(k));
  if(T.length)pinta(0);else o.querySelector('.eps').innerHTML='<div style="padding:20px 4vw;color:#999">No hay capítulos disponibles.</div>';
 }catch(e){o.querySelector('.eps').innerHTML='<div style="padding:20px 4vw;color:#999">No se pudieron cargar los capítulos. Intente de nuevo.</div>';}
}
addEventListener('popstate',()=>{const o=document.getElementById('vodS');const V=document.getElementById('visor');if(o&&o.classList.contains('ab')&&!(V&&V.classList.contains('abierto')&&!V.classList.contains('mini'))&&!(history.state&&history.state.sp==='vods'))cerrarSerie(false);});
document.addEventListener('click',e=>{const t=e.target.closest('[data-vod]');if(!t)return;if(e.target.closest('.flecha'))return;e.preventDefault();e.stopPropagation();const i=REG[t.dataset.vod];if(!i)return;
 if(i.type==='series')abrirSerie(i);else ver(i.name,i._id,poster(i));},true);
})();
