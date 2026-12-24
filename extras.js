/* SkyNet Play · extras: perfiles, para usted, mosaico, subtítulos, voz, PiP, está sonando, descargas, modo TV */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const lsg=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const lss=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const TV=window.SP_TV;

/* ================= PERFILES ================= */
const AV=Array.from({length:52},(_,k)=>'img/av-'+k+'.jpg');
const AVG=[['Familia',[6,7,8,9,10,11,12,13],['Niña','Niño','Chica adolescente','Chico adolescente','Mujer','Hombre','Abuela','Abuelo']],['Personalidad',[14,15,16,17,18,19,20,21],['Gamer','Deportista','Cinéfila','Músico','Chef','Lectora','Aventurero','Romántica']],['Superhéroes',[22,23,24,25,26,27],['Capa roja','Rayo','Armadura dorada','Esmeralda','Cósmica','Mini héroe']],['Figuras de acción',[28,29,30,31,32,33],['Comando','Ninja','Piloto','Astronauta','Caballero','Vaquero']],['Anime',[34,35,36,37,38,39,40,41],['Sakura','Guerrera','Aoi','Hechicera','Gamer neko','Piloto','Espadachín','Rubio']],['Fantasía',[42,43,44,45],['Elfa','Mago','Vampiro','Pirata']],['Robots y galaxia',[46,47,48],['Robotín','Androide','Alien']],['Animales',[49,50,51],['León rey','Zorrito','Panda gamer']],['Divertidos',[0,1,2,3,4,5],['Palomitas','Música','Cohete','Guitarra','Osito','Cine']]];
function perfiles(){return window.SP_PERFILES();}
function guardarPerfiles(l){lss('sp_perfiles',l);if(window.spPerfilesCambio)spPerfilesCambio(l);}
function perfilActual(){return perfiles().find(p=>p.id===window.SP_PERFIL)||perfiles()[0];}
function pintarBotonPerfil(){const p=perfilActual();const b=$('#bperfil');if(b)b.innerHTML=`<img src="${AV[p.a%AV.length]}" alt=""><span>${esc(p.n)}</span>`;}
function elegirPerfil(id){if(window.spCambioPerfil)spCambioPerfil();window.SP_PERFIL=id;try{sessionStorage.setItem('sp_perfil',id);localStorage.setItem('sp_ultperfil',id)}catch(e){}
 const o=$('#perfiles');o&&o.classList.remove('on');pintarBotonPerfil();menu();pintar();}
function pantallaPerfiles(editar){let o=$('#perfiles');if(!o){o=document.createElement('div');o.id='perfiles';document.body.appendChild(o);}
 const L=perfiles();
 o.innerHTML=`<div class="pcaja"><div class="marca">SKYNET <b>PLAY</b></div><h2>${editar?'Administrar perfiles':'¿Quién está viendo?'}</h2>
 <div class="plista">${L.map(p=>`<button class="pf" data-id="${p.id}"><img src="${AV[p.a%AV.length]}" alt=""><span>${esc(p.n)}</span>${editar?'<i>✎</i>':''}</button>`).join('')}
 ${L.length<6?`<button class="pf nuevo" data-nuevo="1"><b>＋</b><span>Agregar perfil</span></button>`:''}</div>
 <div class="pbots"><button class="pbtn" id="peditar">${editar?'Listo':'Administrar perfiles'}</button>${window.spVerCuenta?'<button class="pbtn" id="pcuenta">Mi cuenta</button>':''}</div>
 <p class="pnota">Cada perfil guarda su propia lista, lo que va viendo y sus recomendaciones en este equipo.</p></div>`;
 o.classList.add('on');
 o.querySelectorAll('.pf').forEach(b=>b.onclick=()=>{
  if(b.dataset.nuevo){if(perfiles().length>=1&&(!window.spRequierePlus||!spRequierePlus('Perfiles para la familia')))return;const n=(prompt('Nombre del nuevo perfil')||'').trim().slice(0,16);if(!n)return;const l=perfiles();const id='p'+Date.now().toString(36);l.push({id,n,a:6+(l.length%8)});guardarPerfiles(l);editarPerfil(id,!editar);return;}
  const id=b.dataset.id;if(!editar){elegirPerfil(id);return;}editarPerfil(id);});
 $('#peditar').onclick=()=>pantallaPerfiles(!editar);const pc=$('#pcuenta');if(pc)pc.onclick=()=>{o.classList.remove('on');spVerCuenta();};}
window.spPantallaPerfiles=pantallaPerfiles;window.spPintarBotonPerfil=pintarBotonPerfil;window.spRefrescarPerfiles=()=>{const o=$('#perfiles');if(o&&o.classList.contains('on'))pantallaPerfiles(!!o.querySelector('.pf i'));};
function editarPerfil(id,entrar){const l=perfiles();const p=l.find(x=>x.id===id);if(!p)return;
 const o=$('#perfiles');o.innerHTML=`<div class="pcaja"><h2>${entrar?'Escoja su imagen':'Editar perfil'}</h2><img class="pgr" src="${AV[p.a%AV.length]}" alt="">
 <input id="pnom" maxlength="16" value="${esc(p.n)}">${AVG.map(([g,ids,nn])=>`<h4 class="pgt">${g}</h4><div class="pavs">${ids.map((k,j)=>`<figure><img src="${AV[k]}" data-a="${k}" class="${k===p.a?'si':''}" alt="${nn[j]}" tabindex="0"><figcaption>${nn[j]}</figcaption></figure>`).join('')}</div>`).join('')}
 <div class="pbots"><button class="pbtn rojo" id="pguardar">Guardar</button>${l.length>1?'<button class="pbtn" id="pborrar">Eliminar perfil</button>':''}<button class="pbtn" id="pvolver">Cancelar</button></div></div>`;
 let a=p.a;o.querySelectorAll('.pavs img').forEach(im=>im.onclick=im.onkeydown=e=>{if(e.type==='keydown'&&e.key!=='Enter')return;a=+im.dataset.a;o.querySelectorAll('.pavs img').forEach(x=>x.classList.toggle('si',x===im));o.querySelector('.pgr').src=AV[a];});
 $('#pguardar').onclick=()=>{p.n=($('#pnom').value.trim()||p.n).slice(0,16);p.a=a;guardarPerfiles(l);pintarBotonPerfil();if(entrar)elegirPerfil(id);else pantallaPerfiles(true);};
 $('#pvolver').onclick=()=>pantallaPerfiles(true);
 const bb=$('#pborrar');if(bb)bb.onclick=()=>{if(!confirm('¿Eliminar el perfil «'+p.n+'» y su lista en este equipo?'))return;
  for(const k of window.SP_PERK){try{localStorage.removeItem(k+'@'+id)}catch(e){}}
  guardarPerfiles(l.filter(x=>x.id!==id));if(window.SP_PERFIL===id)window.SP_PERFIL=perfiles()[0].id;pintarBotonPerfil();pantallaPerfiles(true);};}
// botón en la cabecera
(function(){const b=document.createElement('button');b.id='bperfil';b.title='Cambiar de perfil';b.onclick=()=>pantallaPerfiles(false);$('#bninos').before(b);pintarBotonPerfil();
})();

/* ================= GUSTOS Y "PARA USTED" ================= */
function gusto(k,w){if(!k)return;const g=lsg('sp_gusto',{});g[k]=(g[k]||0)+(w||1);lss('sp_gusto',g);}
const _abrirCanal=abrirCanal;window.abrirCanal=abrirCanal=function(i){const c=CANALES[i];if(c){gusto(c.p?'p:'+c.p:'g:'+c.g);}return _abrirCanal.apply(this,arguments);};
const _abrirEpisodio=abrirEpisodio;window.abrirEpisodio=abrirEpisodio=function(si){const s=SERIES[si];if(s&&(!epAct||epAct.si!==si))gusto('s:'+s.g,2);return _abrirEpisodio.apply(this,arguments);};
const _abrirPeli=abrirPeli;window.abrirPeli=abrirPeli=function(p){gusto(p&&/ · /.test(p.t)?'dp':'cine');return _abrirPeli.apply(this,arguments);};
const _abrirRadio=abrirRadio;window.abrirRadio=abrirRadio=function(i){gusto('radio');return _abrirRadio.apply(this,arguments);};
function semilla(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296;};}
function paraUsted(){const g=lsg('sp_gusto',{});const top=Object.entries(g).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);if(!top.length)return [];
 const hist=new Set(LS.get('sp_hist')),P=PROG.get(),r=semilla(new Date().toDateString()+window.SP_PERFIL),out=[];
 const mezcla=a=>a.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 for(const k of top){const [t,v]=[k.slice(0,k.indexOf(':')>0?k.indexOf(':'):k.length),k.slice(k.indexOf(':')+1)];let c=[];
  if(t==='g'||t==='p')c=mezcla(CANALES.map((x,i)=>(t==='g'?x.g===v:x.p===v)&&!hist.has(x.n)&&!CAIDOS.es(x)?i:-1).filter(i=>i>=0)).slice(0,5).map(i=>tarjetaCanal(CANALES[i],i));
  else if(t==='s')c=mezcla(SERIES.map((s,i)=>s.g===v&&!P[s.t]?i:-1).filter(i=>i>=0)).slice(0,5).map(i=>tarjetaSerie(SERIES[i],i));
  else if(t==='cine'&&PELIS.length)c=mezcla(PELIS.map((p,i)=>i)).slice(0,4).map(i=>tarjetaPeli(PELIS[i],i));
  else if(t==='dp'&&DOMINIO.length)c=mezcla(DOMINIO.flatMap((d,gi)=>d.items.map((x,k)=>[gi,k]))).slice(0,4).map(([gi,k])=>tarjetaDP(gi,k));
  else if(t==='radio')c=mezcla(RADIOS.map((x,i)=>i)).slice(0,3).map(i=>tarjetaRadio(RADIOS[i],i));
  out.push(...c.filter(Boolean));}
 return mezcla(out).slice(0,18);}


/* ================= "PORQUE VIO..." ================= */
const _abrirEp2=abrirEpisodio;window.abrirEpisodio=abrirEpisodio=function(si){const s=SERIES[si];if(s){const l=lsg('sp_ultser',[]);lss('sp_ultser',[s.t,...l.filter(x=>x!==s.t)].slice(0,5));}return _abrirEp2.apply(this,arguments);};
function porqueVio(){const out=[],P=PROG.get(),r=semilla(new Date().toDateString()+window.SP_PERFIL+'pv');const mezcla=a=>a.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 for(const t of lsg('sp_ultser',[]).slice(0,2)){const s=SERIES.find(x=>x.t===t);if(!s)continue;const own=(s.o||'').replace(/\s*\(.*$/,'');
  const L=SERIES.map((x,i)=>x.t!==t&&!P[x.t]&&(x.g===s.g||(own&&(x.o||'').startsWith(own)))?i:-1).filter(i=>i>=0);
  const pri=L.filter(i=>SERIES[i].g===s.g),res=L.filter(i=>SERIES[i].g!==s.g);
  const c=[...mezcla(pri),...mezcla(res)].slice(0,12).map(i=>tarjetaSerie(SERIES[i],i));if(c.length>=3)out.push(fila('Porque vio «'+esc(s.t)+'»',c,'Le pueden gustar'));}
 const hn=(LS.get('sp_hist')||[])[0];const ci=CANALES.findIndex(x=>x.n===hn);if(ci>=0){const c=CANALES[ci];
  const L=mezcla(CANALES.map((x,i)=>i!==ci&&(c.p?x.p===c.p:x.g===c.g)&&!CAIDOS.es(x)?i:-1).filter(i=>i>=0)).slice(0,12).map(i=>tarjetaCanal(CANALES[i],i));
  if(L.length>=3)out.push(fila('Porque vio «'+esc(c.n)+'»',L,c.p?'Más canales de '+esc(c.p):'Más de '+esc(c.g)));}
 return out;}


/* ================= AVISOS DE NOVEDADES ================= */
(function(){let NOV=[];const visto=()=>{try{return localStorage.getItem('sp_nov_visto')||''}catch(e){return ''}};
 const b=document.createElement('button');b.id='bnov';b.title='Novedades';b.innerHTML='🔔<i></i>';b.style.cssText='position:relative;background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:4px 6px';
 const st=document.createElement('style');st.textContent='#bnov i{position:absolute;top:0;right:0;min-width:16px;height:16px;border-radius:8px;background:#1866B0;color:#fff;font:700 11px/16px sans-serif;font-style:normal;display:none}#bnov.hay i{display:block}#novP{position:fixed;top:64px;right:12px;width:min(92vw,360px);max-height:70vh;overflow:auto;background:#15171e;border:1px solid #2a2d36;border-radius:12px;box-shadow:0 12px 40px #000a;z-index:60;padding:12px;display:none}#novP.on{display:block}#novP h3{margin:0 0 8px;font:800 20px "Barlow Condensed",sans-serif}#novP .nv{padding:10px;border-radius:8px;background:#1d2029;margin:8px 0;cursor:pointer}#novP .nv small{opacity:.6}#novP .nact{width:100%;padding:10px;border-radius:8px;border:0;background:#1866B0;color:#fff;font-weight:700;cursor:pointer;margin-top:6px}';document.head.appendChild(st);
 const P=document.createElement('div');P.id='novP';document.body.appendChild(P);
 const pintaP=()=>{const perm='Notification' in window?Notification.permission:'x';P.innerHTML='<h3>🔔 Novedades</h3>'+(NOV.length?NOV.map(n=>`<div class="nv" data-nir="${esc(n.ir||'')}"><b>${esc(n.t)}</b><br>${esc(n.m)}<br><small>${esc(n.f||'')}</small></div>`).join(''):'<p>Todavía no hay novedades.</p>')+(perm==='default'?'<button class="nact">Activar avisos en este equipo</button>':'')+(/SkyNetPlayApp/.test(navigator.userAgent)?'':'<p style="opacity:.6;font-size:13px;margin:8px 0 0">Con la app instalada en el celular le llegan los avisos aunque no la tenga abierta.</p>');};
 b.onclick=e=>{e.stopPropagation();pintaP();P.classList.toggle('on');if(NOV[0]){try{localStorage.setItem('sp_nov_visto',NOV[0].id)}catch(e){}b.classList.remove('hay');}};
 P.onclick=e=>{e.stopPropagation();const a=e.target.closest('.nact');if(a){Notification.requestPermission().then(pintaP);return;}const n=e.target.closest('[data-nir]');if(n&&n.dataset.nir&&window.ir){P.classList.remove('on');ir(n.dataset.nir);scrollTo(0,0);}};
 document.addEventListener('click',()=>P.classList.remove('on'));
 const ref=document.getElementById('bperfil')||document.getElementById('bninos');if(ref)ref.before(b);
 fetch('novedades.json?v='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(d=>{NOV=d.items||[];if(!NOV.length)return;const v=visto();
  if(NOV[0].id!==v){const k=v?NOV.findIndex(x=>x.id===v):1;b.querySelector('i').textContent=k<0?NOV.length:Math.max(k,1);b.classList.add('hay');
   if(v){toast('🔔 '+NOV[0].m);try{if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification(NOV[0].t,{body:NOV[0].m,icon:'icon-192.png',tag:'sp-nov'}));}catch(e){}}}}).catch(()=>{});
})();


/* ================= VENTANA PEQUEÑA (PiP) EN LA APP ANDROID ================= */
(function(){const v=document.getElementById('visor');if(!v||!window.SkyNetApp||!SkyNetApp.viendo)return;let ult=null;
 const av=()=>{const o=v.classList.contains('abierto');if(o!==ult){ult=o;try{SkyNetApp.viendo(o)}catch(e){}}};new MutationObserver(av).observe(v,{attributes:true,attributeFilter:['class']});av();
 const st=document.createElement('style');st.textContent='html.enpip body>*:not(#visor){display:none!important}html.enpip #visor{display:block!important;inset:0!important;width:100vw!important;height:100vh!important;border-radius:0!important}html.enpip #visor>*:not(#vmedio){display:none!important}html.enpip #vmedio,html.enpip #vmedio>*{position:absolute!important;inset:0!important;width:100%!important;height:100%!important}html.enpip #juntosP{display:none!important}';document.head.appendChild(st);
})();

/* ================= DESCARGAS (dominio público, para ver sin internet) ================= */
const DESC={get(){return lsg('sp_desc',[])},set(v){lss('sp_desc',v)}};
const DC='sp-descargas';const dkey=id=>new URL('descarga/'+encodeURIComponent(id),location.href.split('?')[0].replace(/[^/]*$/,'')).href;
let bajando=null;
function tarjetaDesc(d){return `<div class="tarjeta peli" data-tipo="desc" data-id="${esc(d.id)}"><div class="img" style="background-image:url('https://wsrv.nl/?w=400&url=archive.org/services/img/${esc(d.id)}')"><span class="tag">⬇ SIN INTERNET</span><button class="dborrar" data-borrar="${esc(d.id)}" aria-label="Borrar descarga">✕</button></div><div class="nom">${esc(d.t)}</div><div class="det">Descargada</div></div>`;}
async function descargar(){if((!window.spRequierePlus||!spRequierePlus('Descargar para ver sin internet')))return;const t=$('#vtitulo').textContent;const u=ultSrc;const m=u.match(/archive\.org\/download\/([^/]+)\//);if(!m){toast('Solo se pueden descargar películas de dominio público');return;}
 const id=decodeURIComponent(m[1]);if(DESC.get().some(d=>d.id===id)){toast('Esta película ya está descargada');return;}
 if(bajando){toast('Espere a que termine la descarga en curso');return;}
 if(!('caches' in window)){toast('Este navegador no permite descargas');return;}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
 const barra=document.createElement('div');barra.id='dbarra';barra.innerHTML=`<b>⬇ Descargando</b> <span>${esc(t)}</span><i><u style="width:0"></u></i><em>0:00</em><button aria-label="Cancelar">✕</button>`;document.body.appendChild(barra);
 const ac=new AbortController();bajando=ac;barra.querySelector('button').onclick=()=>ac.abort();
 let tic=0;try{let n=0;const t0=Date.now();tic=setInterval(()=>{const sg=Math.round((Date.now()-t0)/1000);barra.querySelector('em').textContent=Math.floor(sg/60)+':'+String(sg%60).padStart(2,'0');barra.querySelector('u').style.width=((sg*3)%100)+'%';},1000);
  let r;try{r=await fetch(u,{signal:ac.signal});}catch(x){r=await fetch(u,{signal:ac.signal,mode:'no-cors'});}finally{}
  const c=await caches.open(DC);
  if(r.type==='opaque'){await c.put(dkey(id),r);}
  else{if(!r.ok)throw 0;await c.put(dkey(id),new Response(r.body,{headers:{'Content-Type':'video/mp4'}}));}
  clearInterval(tic);
  const l=DESC.get();l.unshift({id,t,b:n,ts:Date.now()});DESC.set(l);toast('Lista para ver sin internet: '+t);if(seccion==='Inicio')pintar();
 }catch(e){try{(await caches.open(DC)).delete(dkey(id));}catch(x){}toast(ac.signal.aborted?'Descarga cancelada':'No se pudo descargar. Revise el espacio o la conexión.');}
 clearInterval(tic);bajando=null;barra.remove();}
async function borrarDesc(id){const d=DESC.get().find(x=>x.id===id);if(!d||!confirm('¿Borrar «'+d.t+'» de este equipo?'))return;try{(await caches.open(DC)).delete(dkey(id));}catch(e){}DESC.set(DESC.get().filter(x=>x.id!==id));pintar();}
function abrirDescarga(id){const d=DESC.get().find(x=>x.id===id);if(!d)return;actual=-1;epAct=null;abrirVisor(d.t,false,false);$('#visor').classList.add('vod');identMostrar(d.t,'https://wsrv.nl/?w=400&url=archive.org/services/img/'+d.id);
 $('#vmedio').innerHTML='<video id="med" controls autoplay playsinline></video>';const el=$('#med');el.onplaying=identOcultar;el.onerror=identError;
 el.src=dkey(id);ultSrc='';el.play().catch(()=>{});}
window.extraAbrir=t=>{if(t.dataset.tipo==='desc')abrirDescarga(t.dataset.id);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-borrar]');if(b){e.stopPropagation();e.preventDefault();borrarDesc(b.dataset.borrar);}},true);

/* ================= INICIO: filas nuevas ================= */
function engancharCarril(sec){const c=sec.querySelector('.carril');if(!c)return;const p=c.querySelector('.pista');c.querySelector('.izq').onclick=()=>p.scrollBy({left:-p.clientWidth*.85,behavior:'smooth'});c.querySelector('.der').onclick=()=>p.scrollBy({left:p.clientWidth*.85,behavior:'smooth'});}
function insertar(html,despuesDe){if(!html)return;const m=$('#contenido');const t=document.createElement('div');t.innerHTML=html;const sec=t.firstElementChild;
 const ref=despuesDe?[...m.querySelectorAll('.fila h2')].find(h=>h.textContent.startsWith(despuesDe)):null;
 if(ref)ref.closest('section').after(sec);else m.prepend(sec);engancharCarril(sec);}
const _pintar=pintar;window.pintar=pintar=function(){_pintar.apply(this,arguments);
 const q=$('#q').value.trim();
 if(!NINOS&&!q&&seccion==='Inicio'){
  insertar(fila('Descargadas para ver sin internet',DESC.get().map(tarjetaDesc)),'Seguir viendo');
  if(!!(window.esPlus&&esPlus()))insertar(fila('Para usted',paraUsted(),'Según lo que ve '+esc(perfilActual().n)),'Seguir viendo');
   for(const h of porqueVio().reverse())insertar(h,$('#contenido .fila h2')&&[...document.querySelectorAll('#contenido .fila h2')].some(x=>x.textContent.startsWith('Para usted'))?'Para usted':'Seguir viendo');
  insertar(`<section class="fila"><div class="mosbanner" data-mos="1" tabindex="0"><div><small>NUEVO</small><h3>▦ Vea 4 canales a la vez</h3><p>Noticias, deportes o lo que quiera, en una sola pantalla. Toque un recuadro para oír su sonido.</p></div><span class="btn rojo">Abrir mosaico</span></div></section>`,'Top 10');
 }
 if(seccion==='Mi lista'&&DESC.get().length){const m=$('#contenido');const t=document.createElement('div');t.innerHTML=rejilla('Descargadas',DESC.get().map(tarjetaDesc),'pelis');m.append(t.firstElementChild);}
 if(TV)tvPreparar();};
window.SECCIONES_EXTRA=true;SECCIONES.splice(SECCIONES.indexOf('Mi lista'),0,'Mosaico');
const _ir=ir;window.ir=ir=function(s){if(s==='Mosaico'){mosaico();menu();return;}return _ir.apply(this,arguments);};
document.addEventListener('click',e=>{if(e.target.closest('[data-mos]'))mosaico();});

/* ================= MOSAICO 4 CANALES ================= */
let MOS=null;
function canalesMos(){return CANALES.map((c,i)=>c.u&&!c.tw&&!c.yt&&!c.ytv&&!CAIDOS.es(c)?i:-1).filter(i=>i>=0);}
function mosaico(primero){if((!window.spRequierePlus||!spRequierePlus('Ver 4 canales a la vez')))return;const L=canalesMos();if(!L.length)return;
 let sel=lsg('sp_mosaico',[]).map(n=>CANALES.findIndex(c=>c.n===n)).filter(i=>L.includes(i));
 const noti=L.filter(i=>CANALES[i].g==='Noticias');for(const i of [...noti,...L]){if(sel.length>=4)break;if(!sel.includes(i))sel.push(i);}
 if(primero!=null&&L.includes(primero)){sel=sel.filter(i=>i!==primero);sel.unshift(primero);sel=sel.slice(0,4);}
 if($('#visor').classList.contains('abierto'))cerrar();heroParar();
 let o=$('#mosaico');if(!o){o=document.createElement('div');o.id='mosaico';document.body.appendChild(o);}
 o.innerHTML=`<div class="mtop"><b>▦ 4 canales a la vez</b><small>Toque un recuadro para oír su sonido · doble toque para verlo en grande</small><button id="mcerrar" aria-label="Cerrar">✕</button></div><div class="mgrid">${[0,1,2,3].map(k=>`<div class="mcel" data-k="${k}" tabindex="0"><video muted playsinline autoplay></video><div class="mlab"><span></span><button class="mcamb" aria-label="Cambiar canal">⇄ Cambiar</button><button class="mgrande" aria-label="Ver en grande">⤢</button></div><div class="mson">🔊</div><div class="mest">Cargando…</div></div>`).join('')}</div>`;
 o.classList.add('on');document.body.style.overflow='hidden';try{history.pushState({sp:'mosaico'},'')}catch(e){}
 MOS={sel,hls:[],son:0};sel.forEach((ci,k)=>mosCargar(k,ci));mosSonido(0);
 $('#mcerrar').onclick=()=>mosCerrar();
 o.querySelectorAll('.mcel').forEach(c=>{const k=+c.dataset.k;c.onclick=e=>{if(e.target.closest('button'))return;mosSonido(k);};c.ondblclick=()=>mosGrande(k);c.onkeydown=e=>{if(e.key==='Enter'){mosSonido(k);}};
  c.querySelector('.mcamb').onclick=()=>mosElegir(k);c.querySelector('.mgrande').onclick=()=>mosGrande(k);});
 if(TV)setTimeout(()=>o.querySelector('.mcel').focus(),100);}
function mosCargar(k,ci){const c=CANALES[ci];const cel=$$('#mosaico .mcel')[k];if(!cel)return;MOS.sel[k]=ci;lss('sp_mosaico',MOS.sel.map(i=>CANALES[i].n));
 if(MOS.hls[k]){MOS.hls[k].destroy();MOS.hls[k]=null;}
 const v=cel.querySelector('video');cel.querySelector('.mlab span').textContent=c.n;const est=cel.querySelector('.mest');est.textContent='Cargando '+c.n+'…';est.style.display='';
 v.muted=MOS.son!==k;v.onplaying=()=>est.style.display='none';
 const falla=()=>{est.textContent=c.n+' sin señal ahora. Toque «⇄ Cambiar».';est.style.display='';};
 if(window.Hls&&Hls.isSupported()){const h=new Hls({maxBufferLength:12,capLevelToPlayerSize:true,startLevel:-1});MOS.hls[k]=h;h.loadSource(c.u);h.attachMedia(v);h.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal){if(d.type==='mediaError')h.recoverMediaError();else falla();}});}
 else v.src=c.u;v.play().catch(()=>{});
 setTimeout(()=>{if(MOS&&MOS.sel[k]===ci&&!(v.currentTime>0))falla();},20000);}
function mosSonido(k){if(!MOS)return;MOS.son=k;$$('#mosaico .mcel').forEach((c,j)=>{const v=c.querySelector('video');v.muted=j!==k;c.classList.toggle('activo',j===k);if(j===k)v.play().catch(()=>{});});}
function mosGrande(k){const ci=MOS.sel[k];mosCerrar(true);abrirCanal(ci);}
function mosElegir(k){const L=canalesMos();const grupos={};for(const i of L){const c=CANALES[i];const g=c.p||c.g;(grupos[g]=grupos[g]||[]).push(i);}
 const d=document.createElement('div');d.id='melegir';d.innerHTML=`<div class="mecaja"><div class="metop"><b>Elija el canal para el recuadro ${k+1}</b><input placeholder="Buscar…" id="mebus"><button aria-label="Cerrar">✕</button></div><div class="melista">${Object.entries(grupos).map(([g,l])=>`<h4>${esc(g)}</h4><div class="megr">${l.map(i=>`<button data-ci="${i}" tabindex="0"><img src="${esc(CANALES[i].l||'')}" alt="" onerror="this.style.visibility='hidden'">${esc(CANALES[i].n)}</button>`).join('')}</div>`).join('')}</div></div>`;
 $('#mosaico').appendChild(d);d.querySelector('.metop button').onclick=()=>d.remove();
 d.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{d.remove();mosCargar(k,+b.dataset.ci);mosSonido(k);});
 const bus=d.querySelector('#mebus');bus.oninput=()=>{const q=bus.value.toLowerCase();d.querySelectorAll('[data-ci]').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?'':'none');};if(!TV)bus.focus();else d.querySelector('[data-ci]').focus();}
function mosCerrar(sinHist){const o=$('#mosaico');if(!o||!o.classList.contains('on'))return;if(MOS){MOS.hls.forEach(h=>h&&h.destroy());}o.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');});o.classList.remove('on');o.innerHTML='';MOS=null;document.body.style.overflow='';if(seccion==='Inicio')heroArrancar();}
addEventListener('popstate',()=>{if(MOS)mosCerrar(true);});
// botón ▦ en el reproductor
(function(){const b=document.createElement('button');b.className='rec';b.id='vmos';b.title='Ver 4 canales a la vez';b.setAttribute('aria-label','Ver 4 canales a la vez');b.textContent='▦';$('#vcast').before(b);
 b.onclick=()=>{const a=actual;if(a>=0&&CANALES[a].u&&!CANALES[a].yt&&!CANALES[a].ytv)mosaico(a);else mosaico();};})();

/* ================= VENTANA FLOTANTE (Picture in Picture) ================= */
(function(){const b=document.createElement('button');b.className='rec';b.id='vpip';b.title='Ventana flotante';b.setAttribute('aria-label','Ventana flotante');b.textContent='⧉';$('#vcast').before(b);
 b.onclick=async()=>{if((!window.spRequierePlus||!spRequierePlus('Ventana flotante')))return;const m=$('#vmedio video#med');
  if(m&&document.pictureInPictureEnabled){try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else{await m.requestPictureInPicture();toast('El video sigue en una ventana flotante, encima de cualquier programa');}}catch(e){minimizar();}return;}
  minimizar();toast('El video sigue en la esquina mientras busca otra cosa');};})();

/* ================= YOUTUBE: subtítulos en español y "Está sonando" ================= */
let ccPref=(()=>{try{return localStorage.getItem('sp_cc')||'auto'}catch(e){return 'auto'}})();
(function(){const b=document.createElement('button');b.id='ytcc';b.setAttribute('aria-label','Subtítulos en español');b.title='Subtítulos en español';b.textContent='CC';$('#ytmute').before(b);
 b.onclick=()=>{if(!b.classList.contains('on')&&(!window.spRequierePlus||!spRequierePlus('Subtítulos en español')))return;const on=b.classList.contains('on');ccPref=on?'off':'on';try{localStorage.setItem('sp_cc',ccPref)}catch(e){}ccAplicar(true);toast(ccPref==='on'?'Subtítulos en español activados':'Subtítulos desactivados');despertar();};
 const s=document.createElement('div');s.id='sonando';$('#visor').appendChild(s);})();
let ccVid='',sonVid='';const ccTry={};
function ingles(t){t=' '+String(t||'').toLowerCase()+' ';if(/[ñáéíóú¿¡]/.test(t))return false;const en=(t.match(/ (the|and|of|you|your|has|have|how|what|with|for|this|is|are|in|to|my|we|live|official|episode|full)(?= )/g)||[]).length,es=(t.match(/ (de|la|el|los|las|y|en|con|para|que|una|un|del|por|capítulo)(?= )/g)||[]).length;return en>es;}
function ccAplicar(forzar){if(!ytP||!ytP.getVideoData)return;const vd=ytP.getVideoData()||{};const vid=vd.video_id||'';if(!vid)return;if(!forzar&&ccVid===vid)return;ccVid=vid;
 const en=ingles(vd.title),b=$('#ytcc');
 const quiere=(!!(window.esPlus&&esPlus()))&&(ccPref==='on'||(ccPref==='auto'&&!!epAct&&en));
 try{if(quiere){ytP.loadModule('captions');ytP.setOption('captions','track',en?{languageCode:'en',translationLanguage:{languageCode:'es',languageName:'Español'}}:{languageCode:'es'});b.classList.add('on');}
  else{if(forzar||b.classList.contains('on')){ytP.setOption('captions','track',{});try{ytP.unloadModule('captions')}catch(e){}}b.classList.remove('on');}}catch(e){}}
setInterval(()=>{const V=$('#visor');if(!V.classList.contains('abierto')||!V.classList.contains('yt')||!ytP||!ytP.getPlayerState)return;let st=-1;try{st=ytP.getPlayerState()}catch(e){return}if(st!==1)return;
 ccAplicar(false);
 const c=actual>=0?CANALES[actual]:null;const vd=ytP.getVideoData()||{};
 if(c&&(c.yt||c.ytv)&&vd.video_id&&vd.video_id!==sonVid){sonVid=vd.video_id;const t=(vd.title||'').replace(/\s*[\(\[](official|oficial|video|audio|lyric|letra|hd|4k|remaster)[^\)\]]*[\)\]]/ig,'').trim();
  if(t){const s=$('#sonando');s.innerHTML=`<small>♪ ESTÁ SONANDO EN ${esc(c.n.toUpperCase())}</small><b>${esc(t)}</b>`;s.classList.add('on');clearTimeout(s._t);s._t=setTimeout(()=>s.classList.remove('on'),7000);
   $('#vtitulo').textContent=c.n+' · '+t;medSesion(t,c.n,c.l);}}},1200);

/* controles del sistema (pantalla de bloqueo, audífonos) */
function medSesion(t,a,img){if(!('mediaSession' in navigator))return;try{navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:a||'SkyNet Play',album:'SkyNet Play',artwork:img?[{src:img,sizes:'512x512'}]:[{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]});
 navigator.mediaSession.setActionHandler('nexttrack',()=>{if(epAct)zapEp(1);else if(ytP&&ytP.nextVideo&&$('#visor').classList.contains('yt'))ytP.nextVideo();else zap(1);});
 navigator.mediaSession.setActionHandler('previoustrack',()=>{if(epAct)zapEp(-1);else if(ytP&&ytP.previousVideo&&$('#visor').classList.contains('yt'))ytP.previousVideo();else zap(-1);});}catch(e){}}
/* cortinilla de sonido propia al entrar a un canal o video */
let actx=null;
function cortinilla(){try{if(localStorage.getItem('sp_cortinilla')==='0')return;}catch(e){}
 try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();}catch(e){return;}
 const A=actx,t=A.currentTime+0.02;
 const comp=A.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.connect(A.destination);
 const master=A.createGain();master.gain.value=0.9;master.connect(comp);
 // eco suave (sensación de sala de cine)
 const eco=A.createDelay();eco.delayTime.value=0.19;const fb=A.createGain();fb.gain.value=0.32;const ecoF=A.createBiquadFilter();ecoF.type='lowpass';ecoF.frequency.value=2500;
 eco.connect(ecoF);ecoF.connect(fb);fb.connect(eco);const ecoG=A.createGain();ecoG.gain.value=0.35;ecoF.connect(ecoG);ecoG.connect(master);
 // 1) golpe grave
 const b=A.createOscillator();b.type='sine';b.frequency.setValueAtTime(95,t);b.frequency.exponentialRampToValueAtTime(38,t+0.5);
 const bg=A.createGain();bg.gain.setValueAtTime(0.0001,t);bg.gain.exponentialRampToValueAtTime(1,t+0.012);bg.gain.exponentialRampToValueAtTime(0.0001,t+1.3);b.connect(bg);bg.connect(master);b.start(t);b.stop(t+1.4);
 // 2) impacto de aire (ruido filtrado)
 const n=A.createBuffer(1,A.sampleRate*0.6,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 const ns=A.createBufferSource();ns.buffer=n;const nf=A.createBiquadFilter();nf.type='bandpass';nf.frequency.setValueAtTime(1800,t);nf.frequency.exponentialRampToValueAtTime(300,t+0.5);nf.Q.value=0.8;
 const ng=A.createGain();ng.gain.value=0.35;ns.connect(nf);nf.connect(ng);ng.connect(master);ng.connect(eco);ns.start(t);
 // 3) acorde que se abre (Re mayor con novena), con filtro que barre hacia arriba
 const notas=[73.42,146.83,220,293.66,369.99,440,659.25];const flt=A.createBiquadFilter();flt.type='lowpass';flt.Q.value=4;
 flt.frequency.setValueAtTime(260,t+0.08);flt.frequency.exponentialRampToValueAtTime(5200,t+0.9);flt.frequency.exponentialRampToValueAtTime(1400,t+2.4);
 const cg=A.createGain();cg.gain.setValueAtTime(0.0001,t+0.08);cg.gain.exponentialRampToValueAtTime(0.5,t+0.55);cg.gain.exponentialRampToValueAtTime(0.0001,t+2.6);
 flt.connect(cg);cg.connect(master);cg.connect(eco);
 notas.forEach((f,k)=>{for(const det of [-7,7]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=det+(k%2?3:-3);const g=A.createGain();g.gain.value=0.11/(1+k*0.15);o.connect(g);g.connect(flt);o.start(t+0.08);o.stop(t+2.7);}});
 // 4) brillo final
 [1174.66,1760].forEach((f,k)=>{const o=A.createOscillator();o.type='sine';o.frequency.value=f;const g=A.createGain();const t1=t+0.42+k*0.09;g.gain.setValueAtTime(0.0001,t1);g.gain.exponentialRampToValueAtTime(0.12,t1+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t1+1.4);o.connect(g);g.connect(master);g.connect(eco);o.start(t1);o.stop(t1+1.5);});
}
window.cortinilla=cortinilla;
/* sonido espectacular de entrada a la app */
function sala(A,seg){const r=A.sampleRate,L=Math.floor(r*seg),b=A.createBuffer(2,L,r);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6);}const cv=A.createConvolver();cv.buffer=b;return cv;}
function sonidoEntrada(A){const t=A.currentTime+0.03,H=t+1.0;
 const lim=A.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.001;lim.connect(A.destination);const comp=A.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=8;comp.connect(lim);
 const master=A.createGain();master.gain.value=0.7;master.connect(comp);
 const rev=sala(A,3.2),revG=A.createGain();revG.gain.value=0.55;rev.connect(revG);revG.connect(master);
 const env=(g,pts)=>{g.gain.setValueAtTime(0.0001,pts[0][0]);pts.slice(1).forEach(([tt,v])=>g.gain.exponentialRampToValueAtTime(v,tt));};
 // 1) subida (riser)
 const n=A.createBuffer(1,A.sampleRate*1.2,A.sampleRate),nd=n.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const ns=A.createBufferSource();ns.buffer=n;const bp=A.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(220,t);bp.frequency.exponentialRampToValueAtTime(7000,H);
 const ng=A.createGain();env(ng,[[t,0],[H-0.05,0.38],[H,0.0001]]);ns.connect(bp);bp.connect(ng);ng.connect(master);ng.connect(rev);ns.start(t);ns.stop(H+0.05);
 const so=A.createOscillator();so.type='sawtooth';so.frequency.setValueAtTime(110,t);so.frequency.exponentialRampToValueAtTime(880,H);const sf=A.createBiquadFilter();sf.type='lowpass';sf.frequency.value=1800;
 const sg=A.createGain();env(sg,[[t,0],[H-0.04,0.09],[H,0.0001]]);so.connect(sf);sf.connect(sg);sg.connect(master);sg.connect(rev);so.start(t);so.stop(H+0.05);
 // 2) impacto: sub grave + golpe de aire
 const b=A.createOscillator();b.type='sine';b.frequency.setValueAtTime(70,H);b.frequency.exponentialRampToValueAtTime(28,H+1.6);const bg=A.createGain();env(bg,[[H,0],[H+0.015,1],[H+2.4,0.0001]]);b.connect(bg);bg.connect(master);b.start(H);b.stop(H+2.5);
 const k=A.createBuffer(1,A.sampleRate*0.8,A.sampleRate),kd=k.getChannelData(0);for(let i=0;i<kd.length;i++)kd[i]=(Math.random()*2-1)*Math.pow(1-i/kd.length,4);
 const ks=A.createBufferSource();ks.buffer=k;const kf=A.createBiquadFilter();kf.type='lowpass';kf.frequency.setValueAtTime(5000,H);kf.frequency.exponentialRampToValueAtTime(200,H+0.7);const kg=A.createGain();kg.gain.value=0.55;ks.connect(kf);kf.connect(kg);kg.connect(master);kg.connect(rev);ks.start(H);
 // 3) gran acorde de cine (Re mayor abierto en varias octavas)
 const fl=A.createBiquadFilter();fl.type='lowpass';fl.Q.value=3;fl.frequency.setValueAtTime(350,H);fl.frequency.exponentialRampToValueAtTime(3800,H+0.6);fl.frequency.exponentialRampToValueAtTime(700,H+3.6);
 const cg=A.createGain();env(cg,[[H,0],[H+0.08,0.55],[H+1.2,0.3],[H+4.2,0.0001]]);fl.connect(cg);cg.connect(master);cg.connect(rev);
 [36.71,73.42,110,146.83,185,220,293.66,440].forEach((f,i)=>{for(const d of [-11,0,11]){const o=A.createOscillator();o.type=i<2?'sawtooth':(d?'sawtooth':'square');o.frequency.value=f;o.detune.value=d;const g=A.createGain();g.gain.value=(i<2?0.16:0.07)/(d?1.3:1);o.connect(g);g.connect(fl);o.start(H);o.stop(H+4.3);}});
 // 4) destellos (arpegio brillante)
 [587.33,739.99,880,1174.66,1479.98,1760].forEach((f,i)=>{const o=A.createOscillator();o.type='triangle';o.frequency.value=f;const g=A.createGain();const ti=H+0.12+i*0.075;env(g,[[ti,0],[ti+0.01,0.09],[ti+1.6,0.0001]]);o.connect(g);g.connect(master);g.connect(rev);o.start(ti);o.stop(ti+1.7);});
 return H;}
window.sonidoEntrada=sonidoEntrada;
/* sonido de entrada automático: suena solo si el equipo lo permite; si no, en el primer toque de los primeros segundos. Nunca bloquea la entrada */
(function(){if(!document.getElementById('intro'))return;try{if(localStorage.getItem('sp_cortinilla')==='0')return;}catch(e){}
 const t0=Date.now();let hecho=false;const sonar=()=>{if(hecho)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const go=()=>{if(hecho||actx.state!=='running')return;hecho=true;quitar();sonidoEntrada(actx);};
  if(actx.state==='running')go();else actx.resume().then(go).catch(()=>{});};
 const tocar=()=>{if(Date.now()-t0<9000)sonar();else quitar();};
 const quitar=()=>{['pointerdown','keydown','touchstart'].forEach(e=>removeEventListener(e,tocar,true));};
 ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,tocar,{capture:true,passive:true}));
 sonar();setTimeout(quitar,9000);})();
const _abrirVisor=abrirVisor;window.abrirVisor=abrirVisor=function(t){{const V=$('#visor');if(!V.classList.contains('abierto')||V.classList.contains('mini'))cortinilla();}sonVid='';ccVid='';const s=$('#sonando');s&&s.classList.remove('on');medSesion(t);return _abrirVisor.apply(this,arguments);};
// botón de descarga en películas
(function(){const b=document.createElement('button');b.className='rec';b.id='vdesc';b.title='Descargar para ver sin internet';b.setAttribute('aria-label','Descargar para ver sin internet');b.textContent='⬇';$('#vcast').before(b);b.onclick=descargar;})();

/* ================= BÚSQUEDA POR VOZ ================= */
(function(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;const b=document.createElement('button');b.id='bvoz';b.title='Buscar hablando';b.setAttribute('aria-label','Buscar hablando');b.textContent='🎤';$('.buscar').appendChild(b);
 let rec=null;b.onclick=()=>{if(rec){rec.stop();return;}rec=new SR();rec.lang='es-CO';rec.interimResults=true;rec.maxAlternatives=1;b.classList.add('on');$('#q').placeholder='Hable ahora…';
  rec.onresult=e=>{const t=[...e.results].map(r=>r[0].transcript).join('').replace(/[.¿?¡!]/g,'').trim();$('#q').value=t;$('#q').dispatchEvent(new Event('input'));};
  rec.onerror=e=>{if(e.error==='not-allowed')toast('Permita el micrófono para buscar hablando');else if(e.error==='no-speech')toast('No se oyó nada. Intente de nuevo');};
  rec.onend=()=>{b.classList.remove('on');rec=null;$('#q').placeholder='Buscar canal, emisora o película…';};try{rec.start();}catch(e){rec=null;b.classList.remove('on');}};})();

/* ================= MODO TV (control remoto) ================= */
function tvPreparar(){$$('.tarjeta,.cat,.t10,.mosbanner,.cap,#ftemps button').forEach(e=>{if(!e.hasAttribute('tabindex'))e.tabIndex=0;});}
function visible(e){const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';}
function candidatos(){const cap=$('#melegir')||($('#mosaico.on'))||($('#perfiles.on'))||($('#ficha.abierta'));
 const sel=cap?'button,[tabindex="0"],input':'#cab button,#cab input,.tarjeta,.cat,.t10,.mosbanner,#hero .btn,#tabbar button';
 return [...(cap||document).querySelectorAll(sel)].filter(visible);}
function mover(dir){const L=candidatos();if(!L.length)return;let a=document.activeElement;if(!L.includes(a)){L[0].focus();return;}
 const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bd=1e9;
 for(const e of L){if(e===a)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,dx=x-cx,dy=y-cy;
  const ok=dir==='ArrowRight'?dx>8:dir==='ArrowLeft'?dx<-8:dir==='ArrowDown'?dy>8:dy<-8;if(!ok)continue;
  const prim=(dir==='ArrowRight'||dir==='ArrowLeft')?Math.abs(dx):Math.abs(dy),sec=(dir==='ArrowRight'||dir==='ArrowLeft')?Math.abs(dy):Math.abs(dx);
  const d=prim+sec*(dir==='ArrowUp'||dir==='ArrowDown'?0.6:3);if(d<bd){bd=d;best=e;}}
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});}}
if(TV){document.body.classList.add('tv');
 document.addEventListener('keydown',e=>{const V=$('#visor');const enVisor=V.classList.contains('abierto')&&!V.classList.contains('mini');
  if(e.key==='Enter'&&enVisor){if(V.classList.contains('quieto')){despertar();return;}if(V.classList.contains('yt')&&ytP&&ytP.getPlayerState){ytP.getPlayerState()===1?ytP.pauseVideo():ytP.playVideo();}else{const m=$('#med');if(m)m.paused?m.play():m.pause();}despertar();return;}
  if(enVisor)return;
  if(document.activeElement&&document.activeElement.tagName==='INPUT'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();mover(e.key);}
  else if(e.key==='Enter'){const a=document.activeElement;if(a&&a!==document.body&&a.tagName!=='INPUT'&&a.tagName!=='BUTTON'){e.preventDefault();a.click();}}},true);
 setTimeout(()=>{tvPreparar();const h=$('#hver');(h&&visible(h)?h:candidatos()[0])?.focus();},3000);}

})();

/* Seguir sonando con la pantalla apagada (canales de TV HLS): al ocultarse la página
   el sonido pasa a un reproductor de solo audio; al volver, regresa el video. */
(function(){
 let ah=null,au=null;
 function parar(){try{ah&&ah.destroy();}catch(e){}ah=null;if(au){try{au.pause();au.removeAttribute('src');au.load();}catch(e){}au.remove();au=null;}}
 function aSegundoPlano(){
  try{
   const v=document.getElementById('med');if(!v||v.tagName!=='VIDEO'||!(v.currentTime>0)||v.dataset.pausaUsuario==='1'||!document.getElementById('visor').classList.contains('abierto'))return;
   if(typeof actual==='undefined'||actual<0)return;if(!(window.esPlus&&esPlus()))return;const c=CANALES[actual];if(!c||!c.u)return;
   au=document.createElement('audio');au.id='bgaud';au.setAttribute('playsinline','');au.style.display='none';document.body.appendChild(au);
   if(/\.m3u8/i.test(c.u)&&window.Hls&&Hls.isSupported()){ah=new Hls({maxBufferLength:20});ah.loadSource(c.u);ah.attachMedia(au);}else au.src=c.u;
   au.volume=v.muted?1:v.volume;
   const p=au.play();if(p&&p.then)p.then(()=>{try{v.pause();}catch(e){}}).catch(()=>parar());
   if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:c.n,artist:'SkyNet Play · En vivo',artwork:c.l?[{src:c.l,sizes:'512x512'}]:[]});navigator.mediaSession.setActionHandler('pause',()=>au&&au.pause());navigator.mediaSession.setActionHandler('play',()=>au&&au.play());}catch(e){}}
  }catch(e){parar();}
 }
 function alVolver(){
  if(!au)return;parar();
  try{const v=document.getElementById('med');if(v&&v.tagName==='VIDEO'){if(typeof hls!=='undefined'&&hls&&hls.liveSyncPosition)v.currentTime=hls.liveSyncPosition;v.play().catch(()=>{});}}catch(e){}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)aSegundoPlano();else alVolver();});
 window.addEventListener('pagehide',aSegundoPlano);
 document.addEventListener('pause',e=>{if(e.target&&e.target.id==='med'&&!document.hidden)e.target.dataset.pausaUsuario='1';},true);
 document.addEventListener('play',e=>{if(e.target&&e.target.id==='med')e.target.dataset.pausaUsuario='0';},true);
})();

/* Títulos reales de las películas de «Cine libre» (lista de YouTube + oEmbed), con caché */
(function(){
 const K='sp_titulos2';let C={};try{C=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
 const guardar=()=>{try{localStorage.setItem(K,JSON.stringify(C))}catch(e){}};
 function pintar(l){const L=C[l];if(!L)return;document.querySelectorAll('#fcaps .cap').forEach(d=>{const k=+d.dataset.k,t=L[k];if(t){d.innerHTML=`<b>${k+1}</b>${t.replace(/[<>&]/g,'')}`;d.title=t;}});}
 async function ids(l){return new Promise(res=>{ytAPI().then(()=>{const h=document.createElement('div');h.style.cssText='position:fixed;width:1px;height:1px;left:-9px;top:-9px;opacity:0';const d=document.createElement('div');h.appendChild(d);document.body.appendChild(h);let fin=false;const p=new YT.Player(d,{host:'https://www.youtube-nocookie.com',width:1,height:1,playerVars:{listType:'playlist',list:l,autoplay:0,mute:1},events:{onReady:()=>{let n=0;const t=setInterval(()=>{const L=p.getPlaylist&&p.getPlaylist();if((L&&L.length)||++n>20){clearInterval(t);fin=true;try{p.destroy()}catch(e){}h.remove();res(L||[]);}},400);}}});setTimeout(()=>{if(!fin){try{p.destroy()}catch(e){}h.remove();res([]);}},12000);});});}
 window.spTitulos=async(s,tp)=>{
  if(!s||s.g!=='Cine libre'||!tp)return;const l=tp.l;if(C[l]&&C[l].length){pintar(l);return;}
  const V=await ids(l);if(!V.length)return;const T=new Array(V.length).fill('');
  let i=0;const w=async()=>{while(i<V.length){const k=i++;try{const j=await (await fetch('https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v='+V[k])).json();T[k]=String(j.title||'').split(' | ')[0].replace(/\s*[-–]?\s*(Película Completa|Pelicula Completa|Película completa en español).*$/i,'').replace(/\s*[-–(]?\s*by\s*film.*$/i,'').replace(/\s+I\s+(HD|Thriller|Drama|Dramático|Comedia|Romántico|Western|Acción|Aventura|Histórico|Guerra|Crimen)\b.*$/i,'').trim().slice(0,70);}catch(e){}if(k%8===0){C[l]=T;pintar(l);}}};
  await Promise.all([w(),w(),w(),w()]);C[l]=T;guardar();pintar(l);
 };
})();

/* ¿está viendo/oyendo algo de verdad? (no cuenta la portada ni las vistas previas) */
window.spSonando=function(){
 const v=document.getElementById('visor'),ab=v&&v.classList.contains('abierto');
 try{if(ab&&typeof ytP!=='undefined'&&ytP&&ytP.getPlayerState&&ytP.getPlayerState()===1)return true;}catch(e){}
 return [...document.querySelectorAll('#visor video,#visor audio,#mosaico video,#bgaud,#podBarra audio,#podVideo video')].some(m=>!m.paused&&!m.ended&&(m.id==='bgaud'||m.closest('#mosaico')||m.closest('#pod'+'Barra')||m.closest('#podVideo')||ab));
};
/* ================= PLAN GRATIS vs PLUS: 2 horas al día, aviso SkyNet Genesis, temporizador ================= */
(function(){
 const LIM=7200,K='sp_uso';
 const libre=()=>!!(window.esPlus&&esPlus());
 const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
 const leer=()=>{try{const o=JSON.parse(Storage.prototype.getItem.call(localStorage,K)||'{}');return o.d===hoy()?o.s||0:0;}catch(e){return 0;}};
 const guardar=s=>{try{Storage.prototype.setItem.call(localStorage,K,JSON.stringify({d:hoy(),s}));}catch(e){}};
 function sonando(){
  return window.spSonando();
 }
 function pararTodo(){
  try{window.mosCerrar&&mosCerrar(true);}catch(e){}
  try{cerrar();}catch(e){}
  document.querySelectorAll('video,audio').forEach(m=>{try{m.pause();}catch(e){}});
  try{const f=document.querySelector('#podSpot iframe,iframe[src*="spotify"]');if(f)f.src=f.src;}catch(e){}
 }
 function limite(){window.spVerPlus&&spVerPlus('Ver más de 2 horas al día');setTimeout(()=>{const p=document.querySelector('#plusModal .pmfun');if(p)p.innerHTML='Hoy ya usó sus <b>2 horas gratis</b>. Vuelva mañana o active Plus para ver sin límite.';},0);}
 window.spLimiteHoy=()=>!libre()&&leer()>=LIM;
 let avisado=false;
 setInterval(()=>{
  if(libre()||!sonando())return;
  const s=leer()+15;guardar(s);
  if(!avisado&&s>=LIM-600&&s<LIM){avisado=true;window.toast&&toast('Plan gratis: le quedan 10 minutos de hoy');}
  if(s>=LIM){pararTodo();limite();}
 },15000);
 // bloquear al abrir si ya se acabó el tiempo de hoy, y aviso corto de SkyNet Genesis
 const orig=window.abrirVisor;
 if(orig)window.abrirVisor=function(){
  if(window.spLimiteHoy()){limite();throw new Error('limite');}
  const r=orig.apply(this,arguments);
  if(!libre())avisoSG();
  return r;
 };
 function avisoSG(){
  const v=document.getElementById('visor');if(!v)return;let a=document.getElementById('sgAviso');
  if(!a){a=document.createElement('div');a.id='sgAviso';v.appendChild(a);}
  let n=5;const pint=()=>{a.innerHTML=`<div><small>SKYNET PLAY es un servicio de</small><b>SkyNet Genesis</b><span>Software con inteligencia artificial para empresas · skynetgenesis.com</span><em>Su canal empieza en ${n} s · Con Plus, sin avisos</em></div>`;};
  pint();a.classList.add('on');clearInterval(a._t);
  a._t=setInterval(()=>{n--;if(n<=0){clearInterval(a._t);a.classList.remove('on');}else pint();},1000);
 }
 const st=document.createElement('style');st.textContent=`#sgAviso{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(5,6,9,.88);text-align:center;padding:20px}#sgAviso.on{display:flex}#sgAviso div{max-width:420px}#sgAviso small{display:block;letter-spacing:.12em;color:#9aa0ab;font-size:11px}#sgAviso b{display:block;font-size:30px;margin:6px 0;color:#fff}#sgAviso span{display:block;color:#d7d9de;font-size:14px}#sgAviso em{display:block;margin-top:14px;font-style:normal;color:#4A9BE8;font-size:13px;font-weight:700}#vdormir.on{background:var(--rojo);color:#fff}`;
 document.head.appendChild(st);
 // temporizador para dormir (Plus)
 let tDorm=null,fin=0;const b=document.createElement('button');b.className='rec';b.id='vdormir';b.title='Temporizador para dormir';b.setAttribute('aria-label','Temporizador para dormir');b.textContent='⏾';
 const vc=document.getElementById('vcast');if(vc)vc.before(b);
 b.onclick=()=>{
  if((!window.spRequierePlus||!spRequierePlus('Temporizador para dormir')))return;
  if(tDorm){clearTimeout(tDorm);tDorm=null;b.classList.remove('on');toast('Temporizador apagado');return;}
  const m=prompt('Temporizador para dormir: ¿en cuántos minutos apago? (15, 30, 60 o 90)','30');const n=parseInt(m,10);
  if(!n||n<1||n>480){if(m!==null)toast('Escriba los minutos, por ejemplo 30');return;}
  fin=Date.now()+n*60000;b.classList.add('on');toast('Se apagará en '+n+' minutos');
  tDorm=setTimeout(()=>{tDorm=null;b.classList.remove('on');pararTodo();toast('Buenas noches: se apagó con el temporizador');},n*60000);
 };
})();

/* ================= PANTALLAS A LA VEZ (gratis 1, Plus 2; lo controla el servidor) ================= */
(function(){
 const R={get:k=>{try{return Storage.prototype.getItem.call(localStorage,k)}catch(e){return null}},set:(k,v)=>{try{Storage.prototype.setItem.call(localStorage,k,v)}catch(e){}}};
 let D=R.get('sp_disp');if(!D){D=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());R.set('sp_disp',D);}
 const equipo=()=>{const u=navigator.userAgent;return /Android/i.test(u)?(/SkyNetPlayApp/.test(u)?'App Android':'Android'):/iPhone|iPad/i.test(u)?'iPhone/iPad':/Windows/i.test(u)?'Windows':/Mac/i.test(u)?'Mac':'Otro';};
 let activo=false,ult=0;
 const sonando=()=>window.spSonando();
 function parar(){try{window.mosCerrar&&mosCerrar(true);}catch(e){}try{cerrar();}catch(e){}document.querySelectorAll('video,audio').forEach(m=>{try{m.pause()}catch(e){}});}
 function mostrar(r){
  let o=document.getElementById('pantMod');if(!o){o=document.createElement('div');o.id='pantMod';document.body.appendChild(o);}
  const gratis=r.limite<2;
  o.innerHTML=`<div class="pmcaja"><button class="pmx" aria-label="Cerrar">✕</button><div class="pmtop"><small>SKYNET PLAY</small><h2>📺 Pantallas a la vez</h2></div><p class="pmfun">Su cuenta ya se está viendo en ${r.limite===1?'otra pantalla':r.limite+' pantallas'}.</p><p class="pmgratis">${gratis?'El plan gratis permite <b>1 pantalla</b> a la vez. Con Plus pueden ver <b>2 pantallas</b> al mismo tiempo.':'Su plan permite '+r.limite+' pantallas a la vez. Cierre el video en otro equipo y vuelva a intentarlo.'}</p>${gratis?'<button class="abtn" id="pantPlus">Ver Plus</button>':''}</div>`;
  o.classList.add('on');o.querySelector('.pmx').onclick=()=>o.classList.remove('on');o.onclick=e=>{if(e.target===o)o.classList.remove('on')};
  const b=o.querySelector('#pantPlus');if(b)b.onclick=()=>{o.classList.remove('on');window.spVerPlus&&spVerPlus('2 pantallas a la vez');};
 }
 async function latido(){
  if(!window.SPN||!window.spCuenta||!spCuenta())return;ult=Date.now();
  try{const r=await SPN.rpc('pantalla_latido',{p_disp:D,p_nombre:equipo()});if(r.error||!r.data)return;activo=true;
   if(!r.data.ok){parar();fin();mostrar(r.data);}}catch(e){}
 }
 async function fin(){if(!activo||!window.SPN)return;activo=false;try{await SPN.rpc('pantalla_fin',{p_disp:D});}catch(e){}}
 window.spPantallaLatido=()=>setTimeout(latido,1500);
 setInterval(()=>{if(sonando()){if(Date.now()-ult>=118000)latido();}else if(activo&&Date.now()-ult>60000)fin();},10000);
 addEventListener('pagehide',fin);
 const st=document.createElement('style');st.textContent='#pantMod{position:fixed;inset:0;z-index:93;background:rgba(0,0,0,.78);display:none;align-items:center;justify-content:center;padding:16px}#pantMod.on{display:flex}#pantMod .abtn{margin-top:12px}';document.head.appendChild(st);
 const ov=window.abrirVisor;if(ov)window.abrirVisor=function(){const r=ov.apply(this,arguments);latido();return r;};
})();

/* ================= PARTIDOS EN VIVO (ESPN) + ALERTAS (Plus) ================= */
(function(){
 const LIGAS={'col.1':'Liga colombiana','esp.1':'LaLiga','eng.1':'Premier League','ita.1':'Serie A','ger.1':'Bundesliga','fra.1':'Ligue 1','uefa.champions':'Champions League','uefa.europa':'Europa League','conmebol.libertadores':'Libertadores','conmebol.sudamericana':'Sudamericana','mex.1':'Liga MX','arg.1':'Liga argentina','bra.1':'Brasileirão','chi.1':'Liga chilena','per.1':'Liga peruana','ecu.1':'Liga ecuatoriana','uru.1':'Liga uruguaya','usa.1':'MLS','por.1':'Liga Portugal','ned.1':'Eredivisie'};
 const R={get:k=>{try{return JSON.parse(Storage.prototype.getItem.call(localStorage,k)||'null')}catch(e){return null}},set:(k,v)=>{try{Storage.prototype.setItem.call(localStorage,k,JSON.stringify(v))}catch(e){}}};
 let CACHE=null,T0=0,cargando=null;
 const url=l=>'https://site.api.espn.com/apis/site/v2/sports/soccer/'+l+'/scoreboard';
 function leer(l,j){return (j.events||[]).map(e=>{const c=(e.competitions||[])[0]||{};const L=c.competitors||[];const h=L.find(x=>x.homeAway==='home')||L[0]||{},a=L.find(x=>x.homeAway==='away')||L[1]||{};const s=(e.status||{}).type||{};
  return {id:e.id,l,liga:LIGAS[l],f:e.date,est:s.state,det:s.shortDetail||'',h:{n:(h.team||{}).shortDisplayName||'',g:(h.team||{}).logo||'',s:h.score},a:{n:(a.team||{}).shortDisplayName||'',g:(a.team||{}).logo||'',s:a.score}};});}
 async function datos(forzar){
  if(!forzar&&CACHE&&Date.now()-T0<120000)return CACHE;if(cargando)return cargando;
  cargando=Promise.all(Object.keys(LIGAS).map(l=>fetch(url(l)).then(r=>r.json()).then(j=>leer(l,j)).catch(()=>[]))).then(x=>{
   const ahora=Date.now();const ev=x.flat().filter(e=>{const t=new Date(e.f).getTime();return e.est==='in'||(t>ahora-6*3600e3&&t<ahora+40*3600e3);});
   const o={in:0,pre:1,post:2};ev.sort((p,q)=>(o[p.est]-o[q.est])||(new Date(p.f)-new Date(q.f)));CACHE=ev;T0=Date.now();cargando=null;return ev;});
  return cargando;
 }
 const al=()=>R.get('sp_alertas')||{};
 function hora(f){const d=new Date(f),h=new Date();const hh=d.toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});const m=new Date(h);m.setDate(h.getDate()+1);return d.toDateString()===h.toDateString()?'Hoy '+hh:d.toDateString()===m.toDateString()?'Mañana '+hh:d.toLocaleDateString('es-CO',{weekday:'short',day:'numeric'})+' '+hh;}
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function tarjeta(p,ir){const A=al();const vivo=p.est==='in',fin=p.est==='post';
  const eq=t=>`<div class="peq"><span class="plg" style="background-image:url('${e(t.g)}')"></span><b>${e(t.n)}</b>${p.est!=='pre'?`<em>${e(t.s)}</em>`:''}</div>`;
  return `<div class="partido${vivo?' vivo':''}" ${ir?'data-ir="Deportes"':''}><div class="pcab"><small>${e(p.liga)}</small>${p.est==='pre'?`<button class="pcamp${A[p.id]?' on':''}" data-alerta="${e(p.id)}" data-l="${e(p.l)}" aria-label="Avisarme">🔔</button>`:''}</div>${eq(p.h)}${eq(p.a)}<div class="pest">${vivo?'<i>● EN VIVO</i> '+e(p.det):fin?'Final':e(hora(p.f))}</div></div>`;}
 async function llenar(sec,ir){const ev=await datos();const pi=sec.querySelector('.pista');if(!pi)return;if(!ev.length){sec.remove();return;}pi.innerHTML=ev.slice(0,40).map(p=>tarjeta(p,ir)).join('');}
 const _p=window.pintar;window.pintar=pintar=function(){_p.apply(this,arguments);
  try{const q=document.getElementById('q').value.trim();if(NINOS||q||(seccion!=='Inicio'&&seccion!=='Deportes'))return;
   const ir=seccion==='Inicio';
   const insertar=(html,desp)=>{const m=document.getElementById('contenido');const t=document.createElement('div');t.innerHTML=html;const sec=t.firstElementChild;const ref=desp?[...m.querySelectorAll('.fila h2')].find(h=>h.textContent.startsWith(desp)):null;if(ref)ref.closest('section').after(sec);else m.prepend(sec);const c=sec.querySelector('.carril'),p=c.querySelector('.pista');c.querySelector('.izq').onclick=()=>p.scrollBy({left:-p.clientWidth*.85,behavior:'smooth'});c.querySelector('.der').onclick=()=>p.scrollBy({left:p.clientWidth*.85,behavior:'smooth'});};
   insertar(`<section class="fila" id="filaPartidos"><h2>⚽ Partidos de hoy <small>Resultados en vivo · toque 🔔 para que le avise</small></h2><div class="carril"><button class="flecha izq" aria-label="Anterior">‹</button><div class="pista"><div class="partido cargando">Cargando partidos…</div></div><button class="flecha der" aria-label="Siguiente">›</button></div></section>`,ir?'Top 10':null);
   const s=document.getElementById('filaPartidos');if(s)llenar(s,ir);}catch(x){}
 };
 document.addEventListener('click',ev=>{const b=ev.target.closest('[data-alerta]');if(!b)return;ev.stopPropagation();ev.preventDefault();
  if((!window.spRequierePlus||!spRequierePlus('Alertas de partidos en vivo')))return;
  const A=al(),id=b.dataset.alerta;if(A[id]){delete A[id];b.classList.remove('on');toast('Alerta quitada');}
  else{const p=(CACHE||[]).find(x=>x.id===id);A[id]={l:b.dataset.l,n:p?p.h.n+' vs '+p.a.n:'Partido',f:p&&p.f,est:'pre',m:''};b.classList.add('on');toast('Le avisaremos cuando empiece y en cada gol');
   if('Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});}
  R.set('sp_alertas',A);},true);
 function avisar(t,c){toast(t);try{if('Notification' in window&&Notification.permission==='granted'){const o={body:c||'',icon:'icon-192.png',tag:'sp-'+t};if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.ready.then(r=>r.showNotification(t,o));else new Notification(t,o);}}catch(e){}}
 async function revisar(){
  const A=al(),ids=Object.keys(A);if(!ids.length)return;
  const ligas=[...new Set(ids.map(i=>A[i].l))];const ev=(await Promise.all(ligas.map(l=>fetch(url(l)).then(r=>r.json()).then(j=>leer(l,j)).catch(()=>[])))).flat();
  for(const id of ids){const a=A[id],p=ev.find(x=>x.id===id);
   if(!p){if(a.f&&Date.now()-new Date(a.f)>8*3600e3)delete A[id];continue;}
   const mar=p.h.s+'-'+p.a.s,txt=p.h.n+' '+p.h.s+' - '+p.a.s+' '+p.a.n;
   if(p.est==='pre'&&!a.pre10&&new Date(p.f)-Date.now()<10*60e3){a.pre10=1;avisar('⏰ En 10 minutos: '+p.h.n+' vs '+p.a.n,p.liga);}
   if(p.est==='in'&&a.est==='pre'){avisar('⚽ ¡Empezó! '+p.h.n+' vs '+p.a.n,p.liga+' · Vea los canales de deportes en SkyNet Play');}
   else if(p.est==='in'&&a.m&&a.m!==mar){avisar('⚽ ¡GOL! '+txt,p.liga+' · '+p.det);}
   if(p.est==='post'&&a.est!=='post'){avisar('🏁 Final: '+txt,p.liga);a.est='post';delete A[id];continue;}
   a.est=p.est;if(p.est==='in')a.m=mar;}
  R.set('sp_alertas',A);
  if(CACHE&&(seccion==='Inicio'||seccion==='Deportes')){CACHE=null;const s=document.getElementById('filaPartidos');if(s)llenar(s,seccion==='Inicio');}
 }
 setInterval(()=>{if(!!(window.esPlus&&esPlus()))revisar();},60000);setTimeout(revisar,8000);
 const st=document.createElement('style');st.textContent=`.partido{flex:none;width:250px;background:#14161d;border:1px solid #262a35;border-radius:10px;padding:10px 12px;cursor:pointer;scroll-snap-align:start}.partido.vivo{border-color:rgba(255,77,94,.7)}.partido.cargando{color:#9aa0ab;display:flex;align-items:center;justify-content:center;height:120px}.pcab{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.pcab small{color:#9aa0ab;font-size:11px;text-transform:uppercase;letter-spacing:.05em}.pcamp{background:none;border:1px solid #3a3f4c;border-radius:999px;padding:2px 8px;cursor:pointer;filter:grayscale(1);opacity:.7}.pcamp.on{filter:none;opacity:1;border-color:#4A9BE8;background:rgba(255,77,94,.15)}.peq{display:flex;align-items:center;gap:8px;padding:3px 0}.peq b{flex:1;font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.peq em{font-style:normal;font-weight:800;font-size:17px}.plg{width:22px;height:22px;flex:none;background:center/contain no-repeat}.pest{margin-top:6px;font-size:12px;color:#c9ccd3}.pest i{font-style:normal;color:#4A9BE8;font-weight:800}`;document.head.appendChild(st);
})();
document.addEventListener('click',e=>{const p=e.target.closest('.partido[data-ir]');if(p&&!e.target.closest('[data-alerta]'))ir('Deportes');});
