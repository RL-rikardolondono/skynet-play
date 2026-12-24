/* SkyNet Play · Ver juntos: sala sincronizada (PeerJS, sin servidor propio) */
(function () {
  const $ = s => document.querySelector(s);
  const PRE = 'skynetplay-sala-';
  let peer = null, host = false, conns = [], hostConn = null, sala = '', aplicando = false, latido = null, act = null;
  const yo = () => { try { const p = SP_PERFILES().find(x => x.id === window.SP_PERFIL); return (p && p.n && p.n !== 'Principal' ? p.n : '') || (window.spUsuario && spUsuario.nombre) || 'Invitado'; } catch (e) { return 'Invitado'; } };
  const avisar = t => { try { toast(t); } catch (e) {} };

  /* ---- qué se está viendo ---- */
  const w = (nombre, fn) => { const o = window[nombre]; if (typeof o !== 'function') return; window[nombre] = function () { const r = o.apply(this, arguments); try { if (!aplicando) { act = fn.apply(this, arguments); difundir({ k: 'abrir', a: act }); } } catch (e) {} return r; }; };
  function envolver() {
    if (window.__juntosEnv) return; window.__juntosEnv = 1;
    w('abrirCanal', i => ({ f: 'canal', n: CANALES[i] && CANALES[i].n }));
    w('abrirEpisodio', (si, ti, k) => ({ f: 'ep', t: SERIES[si] && SERIES[si].t, ti: ti || 0, k: k || 0 }));
    w('abrirPeli', p => ({ f: 'peli', p: { id: p.id, t: p.t, y: p.y, yt: p.yt } }));
  }
  function abrirAct(a) {
    if (!a) return; aplicando = true;
    try {
      if (a.f === 'canal') { const i = CANALES.findIndex(c => c.n === a.n); if (i >= 0) abrirCanal(i); }
      else if (a.f === 'ep') { const si = SERIES.findIndex(s => s.t === a.t); if (si >= 0) abrirEpisodio(si, a.ti, a.k); }
      else if (a.f === 'peli') { let L = []; try { L = PELIS; } catch (e) {} const p = L.find(x => x.id === (a.p && a.p.id)); if (p) abrirPeli(p); }
      act = a;
    } catch (e) {}
    setTimeout(() => aplicando = false, 1500);
  }

  /* ---- tiempo y pausa ---- */
  const esYT = () => { try { return !!($('#visor') && $('#visor').classList.contains('yt') && ytP && ytP.getCurrentTime); } catch (e) { return false; } };
  function estado() {
    try {
      if (esYT()) return { t: ytP.getCurrentTime(), p: ytP.getPlayerState() === 1 };
      const m = $('#med'); if (m) return { t: m.currentTime, p: !m.paused };
    } catch (e) {}
    return null;
  }
  function aplicar(e) {
    if (!e) return; aplicando = true;
    try {
      if (esYT()) { if (Math.abs(ytP.getCurrentTime() - e.t) > 2.5) ytP.seekTo(e.t, true); e.p ? ytP.playVideo() : ytP.pauseVideo(); }
      else { const m = $('#med'); if (m && isFinite(m.duration)) { if (Math.abs(m.currentTime - e.t) > 2.5) m.currentTime = e.t; e.p ? m.play().catch(() => {}) : m.pause(); } }
    } catch (x) {}
    setTimeout(() => aplicando = false, 800);
  }
  let ult = null;
  let enganchado = null;
  function enganchar() {
    const ahora = () => { if (aplicando) return; const e = estado(); if (!e) return; ult = e; if (host) difundir({ k: 'est', e }); else if (hostConn) hostConn.send({ k: 'pide', e }); };
    try { if (esYT() && enganchado !== ytP) { enganchado = ytP; ytP.addEventListener('onStateChange', ev => { if (ev.data === 1 || ev.data === 2) setTimeout(ahora, 300); }); } } catch (e) {}
    const m = $('#med'); if (m && enganchado !== m) { enganchado = m; ['play', 'pause', 'seeked'].forEach(t => m.addEventListener(t, () => setTimeout(ahora, 200))); }
  }
  function vigilar() {
    clearInterval(latido);
    latido = setInterval(() => {
      enganchar(); const e = estado(); if (!e) return;
      const cambio = !ult || ult.p !== e.p || Math.abs(e.t - ult.t) > 6;
      if (host) { if (cambio || Date.now() % 9000 < 3000) difundir({ k: 'est', e }); }
      else if (cambio && !aplicando && ult && hostConn) hostConn.send({ k: 'pide', e });
      ult = e;
    }, 3000);
  }

  /* ---- red ---- */
  function difundir(m) { if (host) conns.forEach(c => { try { c.open && c.send(m); } catch (e) {} }); else if (hostConn && m.k === 'chat') hostConn.send(m); }
  function recibir(m, de) {
    if (m.k === 'abrir' && !host) abrirAct(m.a);
    else if (m.k === 'est' && !host) aplicar(m.e);
    else if (m.k === 'pide' && host) { aplicar(m.e); difundir({ k: 'est', e: m.e }); }
    else if (m.k === 'chat') { pintarMsg(m); if (host) conns.forEach(c => { if (c !== de) try { c.send(m); } catch (e) {} }); }
    else if (m.k === 'hola' && host) { pintarMsg({ k: 'chat', n: '', x: m.n + ' entró a la sala' }); difundir({ k: 'chat', n: '', x: m.n + ' entró a la sala' }); if (act) de.send({ k: 'abrir', a: act }); const e = estado(); if (e) setTimeout(() => de.send({ k: 'est', e }), 2500); }
    else if (m.k === 'fin') { avisar('El anfitrión cerró la sala'); salir(true); }
  }
  function cargarLib() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  const codigo = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  async function crear() {
    if (!act) { avisar('Abra primero un canal, una serie o una película'); return; }
    await cargarLib(); sala = codigo(); host = true;
    peer = new Peer(PRE + sala);
    peer.on('open', () => { panel(); vigilar(); });
    peer.on('connection', c => { conns.push(c); c.on('data', m => recibir(m, c)); c.on('close', () => { conns = conns.filter(x => x !== c); }); });
    peer.on('error', e => { if (e.type === 'unavailable-id') { peer.destroy(); crear(); } else avisar('Ver juntos: ' + (e.type === 'network' ? 'sin conexión' : 'error ' + e.type)); });
  }
  async function unirse(cod) {
    cod = String(cod || '').toUpperCase(); if (!/^[A-Z0-9]{4,10}$/.test(cod)) { avisar('Código de sala no válido'); return; }
    await cargarLib(); sala = cod; host = false;
    peer = new Peer();
    peer.on('open', () => {
      hostConn = peer.connect(PRE + sala, { reliable: true });
      hostConn.on('open', () => { hostConn.send({ k: 'hola', n: yo() }); panel(); vigilar(); avisar('Entró a la sala ' + sala); });
      hostConn.on('data', m => recibir(m, hostConn));
      hostConn.on('close', () => { if (sala) { avisar('Se cerró la sala'); salir(true); } });
    });
    peer.on('error', e => { avisar(e.type === 'peer-unavailable' ? 'Esa sala no existe o ya se cerró' : 'Ver juntos: error ' + e.type); salir(true); });
  }
  function salir(silencio) {
    if (host) difundir({ k: 'fin' });
    clearInterval(latido); try { peer && peer.destroy(); } catch (e) {}
    peer = null; conns = []; hostConn = null; sala = ''; host = false; ult = null;
    const p = $('#juntosP'); if (p) p.remove(); const b = $('#vjuntos'); if (b) b.classList.remove('on');
    if (!silencio) avisar('Salió de la sala');
  }

  /* ---- interfaz ---- */
  const css = document.createElement('style');
  css.textContent = '#juntosP{position:fixed;left:12px;bottom:calc(120px + env(safe-area-inset-bottom));width:min(86vw,320px);background:#15171ef2;border:1px solid #2a2d36;border-radius:12px;z-index:9999;color:#fff;font:14px "Public Sans",sans-serif;box-shadow:0 10px 30px #000a}#juntosP .jh{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #2a2d36}#juntosP .jh b{flex:1}#juntosP .jh button{background:none;border:0;color:#fff;font-size:16px;cursor:pointer}#juntosP .jc{padding:8px 10px}#juntosP .cod{font:800 26px "Barlow Condensed",sans-serif;letter-spacing:3px;color:#4A9BE8}#juntosP .jm{max-height:150px;overflow:auto;padding:6px 10px;font-size:13px}#juntosP .jm p{margin:3px 0}#juntosP .jm i{opacity:.6}#juntosP form{display:flex;gap:6px;padding:8px 10px;border-top:1px solid #2a2d36}#juntosP input{flex:1;background:#0b0c10;border:1px solid #2a2d36;border-radius:8px;color:#fff;padding:8px}#juntosP .bt{background:#1866B0;border:0;color:#fff;border-radius:8px;padding:8px 10px;cursor:pointer;font-weight:700}#juntosP.min .jc,#juntosP.min .jm,#juntosP.min form{display:none}#vjuntos.on{color:#22c55e}';
  document.head.appendChild(css);
  function panel() {
    let p = $('#juntosP'); if (p) p.remove();
    p = document.createElement('div'); p.id = 'juntosP';
    const link = location.origin + '/?sala=' + sala;
    p.innerHTML = `<div class="jh"><span>👥</span><b>Ver juntos · ${host ? 'usted es el anfitrión' : 'sala ' + sala}</b><button class="jmin" title="Minimizar">–</button><button class="jsal" title="Salir de la sala">✕</button></div>
      <div class="jc">${host ? `Código de la sala: <div class="cod">${sala}</div><button class="bt jcomp">📤 Invitar por WhatsApp</button> <button class="bt jcop" style="background:#2a2d36">Copiar enlace</button>` : 'Lo que pause o adelante se mueve para todos.'}</div>
      <div class="jm"></div><form><input placeholder="Escriba un mensaje…" maxlength="200"><button class="bt">➤</button></form>`;
    document.body.appendChild(p);
    p.querySelector('.jsal').onclick = () => salir();
    p.querySelector('.jmin').onclick = () => p.classList.toggle('min');
    const cp = p.querySelector('.jcop'); if (cp) cp.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(link); avisar('Enlace copiado'); };
    const cm = p.querySelector('.jcomp'); if (cm) cm.onclick = () => { const t = 'Veamos juntos en SkyNet Play 🍿 Entre aquí: ' + link; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
    p.querySelector('form').onsubmit = e => { e.preventDefault(); const i = p.querySelector('input'); const x = i.value.trim(); if (!x) return; const m = { k: 'chat', n: yo(), x }; pintarMsg(m); if (host) difundir(m); else hostConn && hostConn.send(m); i.value = ''; };
    const b = $('#vjuntos'); if (b) b.classList.add('on');
  }
  function pintarMsg(m) { const c = document.querySelector('#juntosP .jm'); if (!c) return; const d = document.createElement('p'); d.innerHTML = m.n ? `<b>${esc(m.n)}:</b> ${esc(m.x)}` : `<i>${esc(m.x)}</i>`; c.appendChild(d); c.scrollTop = 1e6; }

  /* ---- botón en el reproductor ---- */
  function boton() {
    if ($('#vjuntos')) return; const ref = $('#vcast'); if (!ref) return;
    const b = document.createElement('button'); b.className = 'rec'; b.id = 'vjuntos'; b.title = 'Ver juntos'; b.setAttribute('aria-label', 'Ver juntos'); b.textContent = '👥';
    b.onclick = () => { if (sala) { const p = $('#juntosP'); p && p.classList.remove('min'); return; } if ((!window.spRequierePlus||!spRequierePlus('Ver juntos'))) return; crear(); };
    ref.before(b);
  }
  function iniciar() {
    envolver(); boton();
    const cod = new URLSearchParams(location.search).get('sala');
    if (cod) { history.replaceState(null, '', location.pathname); const go = () => { let ok = false; try { ok = CANALES.length > 0 && SERIES.length > 0; } catch (e) {} if (ok) unirse(cod); else setTimeout(go, 800); }; setTimeout(go, 3500); }
  }
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar);
  window.spJuntos = { crear, unirse, salir, dbg: () => ({ host, sala, conns: conns.length, ult }) };
})();
