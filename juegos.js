/* SkyNet Play · Juegos propios (sin salir de la app). Triqui y Memoria gratis; los demás con Plus */
(function(){
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plus=()=>!window.esPlus||esPlus();
const J=[
 {id:'triqui',t:'Triqui',d:'Tres en raya contra la máquina',g:1},
 {id:'memoria',t:'Memoria',d:'Encuentre las parejas',g:1},
 {id:'2048',t:'2048',d:'Una los números hasta llegar a 2048'},
 {id:'culebra',t:'Culebrita',d:'Coma y crezca sin chocar'},
 {id:'sudoku',t:'Sudoku',d:'El clásico de números'},
 {id:'minas',t:'Buscaminas',d:'Descubra el campo sin pisar minas'},
 {id:'ajedrez',t:'Ajedrez',d:'Juegue contra la máquina'},
 {id:'sopa',t:'Sopa de letras',d:'Encuentre las palabras escondidas'}];
const IMG={triqui:'jg-triqui',memoria:'jg-memoria','2048':'jg-2048',culebra:'jg-culebra',sudoku:'jg-sudoku',minas:'jg-minas',ajedrez:'jg-ajedrez',sopa:'jg-sopa'};
function tarjeta(j){const lock=!j.g&&!plus();return `<div class="tarjeta" data-juego="${j.id}" tabindex="0"><div class="img foto gen" style="background-image:url('img/fondo/${IMG[j.id]}.jpg')"><span class="tag">🎮 ${j.g?'GRATIS':'JUEGO'}</span>${lock?'<span class="plusMini">PLUS</span>':''}<div class="gt"><small>${esc(j.d)}</small><b>${esc(j.t)}</b></div></div><div class="nom">${esc(j.t)}</div><div class="det">${j.g?'Gratis para todos':'SkyNet Play Plus'}</div></div>`;}
window.spJuegosTarjetas=()=>J.map(tarjeta);
window.spJuegos=()=>`${!plus()?'<div class="plusAviso">🔒 <b>Triqui y Memoria son gratis.</b> Los demás juegos (2048, Culebrita, Sudoku, Buscaminas, Ajedrez y Sopa de letras) son parte de <b>SkyNet Play Plus</b>.</div>':''}<section class="fila"><h2>🎮 Juegos <small>${J.length} juegos · sin anuncios</small></h2><div class="rejilla">${J.map(tarjeta).join('')}</div></section>`;
// ventana
const O=document.createElement('div');O.id='juegoV';O.innerHTML='<div class="jcab"><b></b><span class="jinfo"></span><button class="jnuevo">↻ Nuevo</button><button class="jx" aria-label="Cerrar">✕</button></div><div class="jarea"></div>';document.body.appendChild(O);
const A=O.querySelector('.jarea'),INFO=O.querySelector('.jinfo');let actual=null,limpiar=null;
function cerrar(){O.classList.remove('on');if(limpiar)limpiar();limpiar=null;A.innerHTML='';document.body.style.overflow='';}
O.querySelector('.jx').onclick=cerrar;O.querySelector('.jnuevo').onclick=()=>abrir(actual);
addEventListener('keydown',e=>{if(e.key==='Escape'&&O.classList.contains('on'))cerrar();});
function abrir(id){const j=J.find(x=>x.id===id);if(!j)return;if(!j.g&&!plus()){window.spRequierePlus&&spRequierePlus('Juego: '+j.t);return;}
 if(limpiar)limpiar();limpiar=null;actual=id;O.querySelector('.jcab b').textContent='🎮 '+j.t;INFO.textContent='';A.innerHTML='';O.classList.add('on');document.body.style.overflow='hidden';
 try{window.toast&&0;}catch(e){}JUEGOS[id]();}
document.addEventListener('click',e=>{const t=e.target.closest('[data-juego]');if(!t)return;e.preventDefault();e.stopPropagation();abrir(t.dataset.juego);},true);
const fin=(txt)=>{INFO.textContent=txt;};
const JUEGOS={
 triqui(){let b=Array(9).fill(''),fin2=false;const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const gana=(x)=>{for(const[a,c,d]of L)if(x[a]&&x[a]===x[c]&&x[a]===x[d])return x[a];return x.every(Boolean)?'E':'';};
  const mm=(x,t)=>{const w=gana(x);if(w==='O')return 10;if(w==='X')return -10;if(w==='E')return 0;let best=t==='O'?-99:99;for(let i=0;i<9;i++)if(!x[i]){x[i]=t;const v=mm(x,t==='O'?'X':'O');x[i]='';best=t==='O'?Math.max(best,v):Math.min(best,v);}return best;};
  const pinta=()=>{A.innerHTML=`<div class="tq">${b.map((v,i)=>`<button data-i="${i}" class="${v}">${v==='X'?'✕':v==='O'?'◯':''}</button>`).join('')}</div>`;};
  const fn=()=>{const w=gana(b);if(w){fin2=true;fin(w==='X'?'¡Usted ganó! 🎉':w==='O'?'Ganó la máquina':'Empate');}return w;};
  A.onclick=e=>{const t=e.target.closest('[data-i]');if(!t||fin2)return;const i=+t.dataset.i;if(b[i])return;b[i]='X';pinta();if(fn())return;
   let bi=-1,bv=-99;for(let k=0;k<9;k++)if(!b[k]){b[k]='O';const v=mm(b,'X')+(Math.random()<.15?-1:0);b[k]='';if(v>bv){bv=v;bi=k;}}b[bi]='O';setTimeout(()=>{pinta();fn();},250);};
  pinta();fin('Usted juega con ✕');},
 memoria(){const E=['🍎','🐶','🚀','🌈','🐱','⚽','🎈','🦋'];let c=[...E,...E].sort(()=>Math.random()-.5),ab=[],ok=new Set(),mov=0;
  const pinta=()=>{A.innerHTML=`<div class="mem">${c.map((v,i)=>`<button data-i="${i}" class="${ok.has(i)||ab.includes(i)?'v':''}">${ok.has(i)||ab.includes(i)?v:'❔'}</button>`).join('')}</div>`;fin('Movimientos: '+mov+(ok.size===16?' · ¡Ganó! 🎉':''));};
  A.onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i;if(ok.has(i)||ab.includes(i)||ab.length===2)return;ab.push(i);pinta();
   if(ab.length===2){mov++;const[a,b2]=ab;if(c[a]===c[b2]){ok.add(a);ok.add(b2);ab=[];pinta();}else setTimeout(()=>{ab=[];pinta();},800);}};pinta();},
 '2048'(){let g=Array(16).fill(0),pts=0;const nuevo=()=>{const v=g.map((x,i)=>x?-1:i).filter(i=>i>=0);if(v.length)g[v[Math.floor(Math.random()*v.length)]]=Math.random()<.9?2:4;};nuevo();nuevo();
  const pinta=()=>{A.innerHTML=`<div class="g48">${g.map(v=>`<div class="c v${v}">${v||''}</div>`).join('')}</div><p class="jayuda">Use las flechas del teclado o deslice el dedo</p>`;fin('Puntos: '+pts);};
  const mover=d=>{let cambio=false;for(let k=0;k<4;k++){let idx=[0,1,2,3].map(j=>d==='l'?k*4+j:d==='r'?k*4+3-j:d==='u'?j*4+k:(3-j)*4+k);let fila=idx.map(i=>g[i]).filter(Boolean);for(let j=0;j<fila.length-1;j++)if(fila[j]===fila[j+1]){fila[j]*=2;pts+=fila[j];fila.splice(j+1,1);}while(fila.length<4)fila.push(0);idx.forEach((i,j)=>{if(g[i]!==fila[j])cambio=true;g[i]=fila[j];});}
   if(cambio){nuevo();pinta();if(g.includes(2048))fin('¡Llegó a 2048! 🎉 Puntos: '+pts);}};
  const k=e=>{const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();mover(m);}};addEventListener('keydown',k);
  let sx,sy;const ts=e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},te=e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;mover(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));};
  A.addEventListener('touchstart',ts,{passive:true});A.addEventListener('touchend',te);limpiar=()=>{removeEventListener('keydown',k);};pinta();},
 culebra(){A.innerHTML='<canvas width="400" height="400" class="cv"></canvas><div class="dpad"><button data-d="u">▲</button><div><button data-d="l">◀</button><button data-d="r">▶</button></div><button data-d="d">▼</button></div>';
  const cv=A.querySelector('canvas'),x=cv.getContext('2d'),N=20,T=20;let s=[[10,10],[9,10],[8,10]],d=[1,0],nd=[1,0],m=[15,10],pts=0,vivo=true;
  const comida=()=>{do{m=[Math.floor(Math.random()*N),Math.floor(Math.random()*N)];}while(s.some(p=>p[0]===m[0]&&p[1]===m[1]));};
  const dir=c=>{const v={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[c];if(v&&!(v[0]===-d[0]&&v[1]===-d[1]))nd=v;};
  const k=e=>{const c={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(c){e.preventDefault();dir(c);}};addEventListener('keydown',k);
  A.querySelector('.dpad').onclick=e=>{const b=e.target.closest('[data-d]');if(b)dir(b.dataset.d);};
  const paso=()=>{if(!vivo)return;d=nd;const h=[s[0][0]+d[0],s[0][1]+d[1]];if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||s.some(p=>p[0]===h[0]&&p[1]===h[1])){vivo=false;fin('Perdió · Puntos: '+pts+' · toque ↻ Nuevo');return;}
   s.unshift(h);if(h[0]===m[0]&&h[1]===m[1]){pts++;comida();}else s.pop();
   x.fillStyle='#0b0e16';x.fillRect(0,0,400,400);x.fillStyle='#ff4d5e';x.beginPath();x.arc(m[0]*T+10,m[1]*T+10,8,0,7);x.fill();
   s.forEach((p,i)=>{x.fillStyle=i?'#22c55e':'#86efac';x.fillRect(p[0]*T+1,p[1]*T+1,T-2,T-2);});fin('Puntos: '+pts);};
  const it=setInterval(paso,130);limpiar=()=>{clearInterval(it);removeEventListener('keydown',k);};},
 sudoku(){const g=Array(81).fill(0);const okp=(g,i,v)=>{const r=Math.floor(i/9),c=i%9;for(let k=0;k<9;k++){if(g[r*9+k]===v||g[k*9+c]===v)return false;}const br=r-r%3,bc=c-c%3;for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(g[(br+a)*9+bc+b]===v)return false;return true;};
  const llenar=i=>{if(i===81)return true;const vs=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);for(const v of vs)if(okp(g,i,v)){g[i]=v;if(llenar(i+1))return true;g[i]=0;}return false;};llenar(0);
  const sol=[...g];const p=[...g];[...Array(81).keys()].sort(()=>Math.random()-.5).slice(0,46).forEach(i=>p[i]=0);const fijo=p.map(Boolean);let sel=-1;
  const pinta=()=>{A.innerHTML=`<div class="sdk">${p.map((v,i)=>`<button data-i="${i}" class="${fijo[i]?'f':''}${sel===i?' s':''}${v&&!fijo[i]&&v!==sol[i]?' mal':''}">${v||''}</button>`).join('')}</div><div class="snum">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
   const faltan=p.filter((v,i)=>v!==sol[i]).length;fin(faltan?'Faltan '+faltan:'¡Resuelto! 🎉');};
  A.onclick=e=>{const c=e.target.closest('[data-i]');if(c&&!fijo[+c.dataset.i]){sel=+c.dataset.i;pinta();return;}const n=e.target.closest('[data-n]');if(n&&sel>=0){p[sel]=+n.dataset.n;pinta();}};pinta();},
 minas(){const W=9,M=10;let mina=new Set(),ver=new Set(),band=new Set(),modo='ver',fin2=false;while(mina.size<M)mina.add(Math.floor(Math.random()*W*W));
  const vec=i=>{const r=Math.floor(i/W),c=i%W,o=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const rr=r+a,cc=c+b;if(rr>=0&&cc>=0&&rr<W&&cc<W)o.push(rr*W+cc);}return o;};
  const n=i=>vec(i).filter(v=>mina.has(v)).length;
  const abre=i=>{if(ver.has(i)||band.has(i))return;ver.add(i);if(!n(i)&&!mina.has(i))vec(i).forEach(abre);};
  const pinta=()=>{A.innerHTML=`<div class="bm">${[...Array(W*W).keys()].map(i=>{const v=ver.has(i);return `<button data-i="${i}" class="${v?'v':''}${v&&mina.has(i)?' b':''}">${v?(mina.has(i)?'💣':(n(i)||'')):(band.has(i)?'🚩':'')}</button>`;}).join('')}</div><div class="snum"><button data-m="ver" class="${modo==='ver'?'on':''}">⛏ Descubrir</button><button data-m="band" class="${modo==='band'?'on':''}">🚩 Bandera</button></div>`;};
  A.onclick=e=>{const m=e.target.closest('[data-m]');if(m){modo=m.dataset.m;pinta();return;}const c=e.target.closest('[data-i]');if(!c||fin2)return;const i=+c.dataset.i;
   if(modo==='band'){band.has(i)?band.delete(i):band.add(i);}else if(mina.has(i)){mina.forEach(x=>ver.add(x));fin2=true;fin('💥 Pisó una mina · toque ↻ Nuevo');}else{abre(i);if(ver.size===W*W-M){fin2=true;fin('¡Ganó! 🎉');}}pinta();};pinta();fin('10 minas escondidas');},
 ajedrez(){A.innerHTML='<p class="jayuda">Cargando ajedrez…</p>';
  const go=()=>{const ch=new Chess();let sel=null;const P={p:'♟',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚'};const V={p:1,n:3,b:3.2,r:5,q:9,k:0};
   const ev=()=>{let s=0;ch.board().forEach(f=>f.forEach(c=>{if(c)s+=(c.color==='b'?1:-1)*V[c.type];}));return s;};
   const mm=(d,a,b,max)=>{if(d===0||ch.game_over())return ch.in_checkmate()?(max?-99:99):ev();const ms=ch.moves();let best=max?-999:999;for(const m of ms){ch.move(m);const v=mm(d-1,a,b,!max);ch.undo();if(max){best=Math.max(best,v);a=Math.max(a,v);}else{best=Math.min(best,v);b=Math.min(b,v);}if(b<=a)break;}return best;};
   const maquina=()=>{const ms=ch.moves().sort(()=>Math.random()-.5);let bm=ms[0],bv=-999;for(const m of ms){ch.move(m);const v=mm(2,-999,999,false);ch.undo();if(v>bv){bv=v;bm=m;}}ch.move(bm);pinta();};
   const pinta=()=>{const B=ch.board();let h='<div class="ajz">';for(let r=0;r<8;r++)for(let c=0;c<8;c++){const sq='abcdefgh'[c]+(8-r);const p=B[r][c];h+=`<button data-sq="${sq}" class="${(r+c)%2?'o':'cl'}${sel===sq?' s':''}">${p?`<span class="${p.color}">${P[p.type]}</span>`:''}</button>`;}A.innerHTML=h+'</div>';
    fin(ch.in_checkmate()?(ch.turn()==='w'?'Jaque mate: ganó la máquina':'¡Jaque mate! Usted ganó 🎉'):ch.in_draw()?'Tablas':ch.in_check()?'¡Jaque!':'Usted juega con blancas');};
   A.onclick=e=>{const t=e.target.closest('[data-sq]');if(!t||ch.turn()!=='w'||ch.game_over())return;const sq=t.dataset.sq;const p=ch.get(sq);
    if(sel&&ch.move({from:sel,to:sq,promotion:'q'})){sel=null;pinta();setTimeout(maquina,200);return;}sel=p&&p.color==='w'?sq:null;pinta();};pinta();};
  if(window.Chess)go();else{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/chess.js@0.13.4/chess.min.js';s.onload=go;s.onerror=()=>{A.innerHTML='<p class="jayuda">No se pudo cargar el ajedrez. Revise su conexión.</p>';};document.head.appendChild(s);}},
 sopa(){const BANCO=['SALSA','CUMBIA','TANGO','RADIO','CINE','SERIE','NOTICIAS','FUTBOL','MUSICA','NOVELA','PELICULA','CANAL','PODCAST','JUEGO','PLAYA','CAFE','MONTAÑA','RIO','SOL','LUNA'];
  const N=11;const W=BANCO.sort(()=>Math.random()-.5).filter(w=>w.length<=N).slice(0,7);const g=Array(N*N).fill('');const pos={};const D=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[1,-1]];
  for(const w of W){for(let t=0;t<200;t++){const[dr,dc]=D[Math.floor(Math.random()*D.length)];const r=Math.floor(Math.random()*N),c=Math.floor(Math.random()*N);const cs=[...w].map((_,k)=>[r+dr*k,c+dc*k]);if(cs.every(([a,b],k)=>a>=0&&b>=0&&a<N&&b<N&&(!g[a*N+b]||g[a*N+b]===w[k]))){cs.forEach(([a,b],k)=>g[a*N+b]=w[k]);pos[w]=cs.map(([a,b])=>a*N+b);break;}}}
  const L='ABCDEFGHIJLMNOPRSTUV';for(let i=0;i<g.length;i++)if(!g[i])g[i]=L[Math.floor(Math.random()*L.length)];
  const hall=new Set(),marc=new Set();let ini=-1;const PW=Object.keys(pos);
  const pinta=()=>{A.innerHTML=`<div class="sopa" style="grid-template-columns:repeat(${N},1fr)">${g.map((ch,i)=>`<button data-i="${i}" class="${marc.has(i)?'h':''}${ini===i?' s':''}">${ch}</button>`).join('')}</div><div class="spal">${PW.map(w=>`<span class="${hall.has(w)?'h':''}">${w}</span>`).join('')}</div>`;fin(hall.size===PW.length?'¡Las encontró todas! 🎉':'Toque la primera y la última letra');};
  A.onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i;if(ini<0){ini=i;pinta();return;}
   for(const w of PW){const p=pos[w];if((p[0]===ini&&p[p.length-1]===i)||(p[0]===i&&p[p.length-1]===ini)){hall.add(w);p.forEach(x=>marc.add(x));}}ini=-1;pinta();};pinta();}
};
const st=document.createElement('style');st.textContent=`#juegoV{position:fixed;inset:0;z-index:95;background:radial-gradient(circle at 50% 0,#1b2140,#07080b 70%);display:none;flex-direction:column;align-items:center;overflow:auto}#juegoV.on{display:flex}
#juegoV .jcab{width:100%;display:flex;align-items:center;gap:12px;padding:12px 18px;background:rgba(0,0,0,.35)}#juegoV .jcab b{font:800 22px 'Barlow Condensed';color:#fff}#juegoV .jinfo{flex:1;color:#ffd166;font-weight:700;font-size:14px}
#juegoV .jcab button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer}#juegoV .jarea{padding:18px;display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;max-width:560px}
.tq,.mem{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:min(90vw,360px)}.mem{grid-template-columns:repeat(4,1fr)}.tq button,.mem button{aspect-ratio:1;border:0;border-radius:14px;background:#1c2235;color:#fff;font-size:44px;cursor:pointer;box-shadow:inset 0 0 0 2px rgba(255,255,255,.08)}.tq .X{color:#ff4d5e}.tq .O{color:#38bdf8}.mem button{font-size:34px}.mem .v{background:#2b3553}
.g48{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#2a2f45;padding:8px;border-radius:12px;width:min(90vw,380px)}.g48 .c{aspect-ratio:1;border-radius:8px;background:#3a4060;display:flex;align-items:center;justify-content:center;font:800 28px 'Barlow Condensed';color:#fff}
.g48 .v2{background:#64748b}.g48 .v4{background:#0ea5e9}.g48 .v8{background:#22c55e}.g48 .v16{background:#eab308}.g48 .v32{background:#f97316}.g48 .v64{background:#ef4444}.g48 .v128,.g48 .v256{background:#a855f7}.g48 .v512,.g48 .v1024{background:#ec4899}.g48 .v2048{background:#ffd166;color:#111}
.cv{width:min(90vw,400px);border-radius:12px;border:2px solid #1f2a44}.dpad{display:flex;flex-direction:column;align-items:center;gap:6px}.dpad div{display:flex;gap:46px}.dpad button{width:56px;height:46px;border:0;border-radius:12px;background:#1c2235;color:#fff;font-size:20px}
.sdk{display:grid;grid-template-columns:repeat(9,1fr);width:min(94vw,450px);background:#556;gap:1px;border:2px solid #889}.sdk button{aspect-ratio:1;border:0;background:#141a2b;color:#7dd3fc;font:700 20px 'Public Sans';cursor:pointer}.sdk .f{color:#fff}.sdk .s{background:#2b3a66}.sdk .mal{color:#ff4d5e}.sdk button:nth-child(9n+3),.sdk button:nth-child(9n+6){margin-right:2px}
.snum{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.snum button{min-width:40px;height:42px;border:0;border-radius:10px;background:#1c2235;color:#fff;font-weight:800;font-size:17px;padding:0 10px;cursor:pointer}.snum .on{background:#ff4d5e}
.bm{display:grid;grid-template-columns:repeat(9,1fr);gap:3px;width:min(92vw,420px)}.bm button{aspect-ratio:1;border:0;border-radius:6px;background:#2b3553;color:#fff;font-weight:800;font-size:17px}.bm .v{background:#0f1422;color:#7dd3fc}.bm .b{background:#7f1d1d}
.ajz{display:grid;grid-template-columns:repeat(8,1fr);width:min(94vw,480px);border:3px solid #4b3a1e;border-radius:6px;overflow:hidden}.ajz button{aspect-ratio:1;border:0;font-size:clamp(26px,7vw,44px);line-height:1;cursor:pointer;padding:0}.ajz .cl{background:#f0d9b5}.ajz .o{background:#b58863}.ajz .s{box-shadow:inset 0 0 0 4px #22c55e}.ajz .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}.ajz .b{color:#111}
.sopa{display:grid;gap:3px;width:min(94vw,460px)}.sopa button{aspect-ratio:1;border:0;border-radius:6px;background:#1c2235;color:#fff;font:700 16px 'Public Sans';cursor:pointer;padding:0}.sopa .h{background:#16a34a}.sopa .s{background:#ff4d5e}.spal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.spal span{background:#1c2235;color:#fff;padding:5px 10px;border-radius:999px;font-weight:700;font-size:13px}.spal .h{background:#16a34a;text-decoration:line-through}
.jayuda{color:#9aa0ab;font-size:13px;text-align:center}`;document.head.appendChild(st);
})();
