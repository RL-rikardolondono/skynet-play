/* SkyNet Play · cuentas (Neon Auth), plan Plus con Bold y panel del superadministrador */
window.__spCuenta = 1;
import { createClient } from 'https://esm.sh/@neondatabase/neon-js@0.7.0-beta';

const AUTH = 'https://ep-bitter-bonus-bd3gu0pl.neonauth.c-8.us-east-2.aws.neon.tech/neondb/auth';
const DATA = 'https://ep-bitter-bonus-bd3gu0pl.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1';
const ORIGEN = (/skynetplaytv\.com$|skynetgenesis\.com$/.test(location.hostname) ? location.origin : 'https://skynetplaytv.com') + '/';
const WA = 'https://wa.me/573044375758';
const TERMINOS = 'v3-2026-12-20';
const APP_TIENDA = /SkyNetPlayApp/.test(navigator.userAgent); // dentro de la app de tienda no van pagos Bold
const APP_PLAY = /SkyNetPlayApp\/[\d.]+ GooglePlay/.test(navigator.userAgent); // versión de Google Play: sin compras ni enlaces de pago

const N = createClient({ auth: { url: AUTH }, dataApi: { url: DATA } });
window.SPN = N;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dormir = ms => new Promise(r => setTimeout(r, ms));
const aviso = t => (window.toast ? window.toast(t) : 0);
const fecha = d => d ? new Date(d + (String(d).length === 10 ? 'T12:00:00' : '')).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
const LSraw = { get(k) { try { return Storage.prototype.getItem.call(localStorage, k); } catch (e) { return null; } } };

let CU = null, UID = null, PERFILES = [];
window.spCuenta = () => CU;
window.esPlus = () => !!CU && ['plus', 'prueba', 'interna'].includes(CU.estado); // 18 dic 2026: sin cuenta cargada ya no hay Plus
let MON = { saldo: 0, items: [] };
window.spMonedas = () => MON;
window.spGanar = async tipo => { try { if (!CU) return; const r = await N.rpc('ganar_monedas', { p_tipo: tipo }); const g = r.data && r.data.ganadas; if (g > 0) { aviso('🪙 +' + g + ' SkyCoins ' + ({ diario: 'por entrar hoy', trivia: 'por el reto del día' }[tipo] || '')); cargarMonedas(); } } catch (e) {} };
async function invitacionPendiente() { let c = null; try { c = localStorage.getItem('sp_inv'); } catch (e) {} if (!c) return; try { const r = await N.rpc('usar_invitacion', { p_codigo: c }); try { localStorage.removeItem('sp_inv'); } catch (e) {} if (r.data && r.data.ok) { setTimeout(() => aviso('🪙 +5 SkyCoins de bienvenida por venir invitado'), 2500); cargarMonedas(); } } catch (e) {} }
async function cargarMonedas() {
  try { const r = await N.rpc('mis_monedas'); if (!r.error && r.data) { MON = { saldo: +r.data.saldo || 0, items: r.data.items || [] }; document.dispatchEvent(new Event('sp-monedas')); } } catch (e) {}
  return MON;
}
window.spCargarMonedas = cargarMonedas;
window.spGastarMonedas = async item => {
  const r = await N.rpc('gastar_monedas', { p_item: item });
  if (r.error) return { ok: false, error: trad(r.error) };
  await cargarMonedas(); return r.data || { ok: false };
};

function trad(e) {
  const m = String((e && (e.message || e.code)) || e || '');
  if (/invalid email or password|INVALID_EMAIL_OR_PASSWORD|credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
  if (/already exists|USER_ALREADY_EXISTS|already registered/i.test(m)) return 'Ya existe una cuenta con ese correo. Ingrese con su contraseña.';
  if (/password.*(short|least)|PASSWORD_TOO_SHORT/i.test(m)) return 'La contraseña debe tener al menos 8 caracteres.';
  if (/invalid email|INVALID_EMAIL/i.test(m)) return 'Revise el correo: no parece válido.';
  if (/invalid otp|invalid code|otp.*(expired|invalid)|OTP_EXPIRED|INVALID_OTP/i.test(m)) return 'Código incorrecto o vencido. Revise el número o pida uno nuevo.';
  if (/not verified|EMAIL_NOT_VERIFIED/i.test(m)) return 'Su correo aún no está confirmado. Revise su bandeja de entrada.';
  if (/too many|rate/i.test(m)) return 'Demasiados intentos. Espere un minuto y vuelva a intentar.';
  if ((e instanceof TypeError && !navigator.onLine) || /^(Failed to fetch|NetworkError|Load failed)/i.test(m)) return 'No hay conexión con el servidor. Revise su internet.';
  if (/token|expired/i.test(m)) return 'El enlace ya venció. Pida uno nuevo.';
  return m || 'Ocurrió un error. Intente de nuevo.';
}

/* ================= PANTALLA DE ACCESO ================= */
const A = () => $('#acceso');
function marco(html) {
  A().className = 'on';
  A().innerHTML = `<div class="acaja"><div class="amarca"><svg width="40" height="40" viewBox="0 0 64 64"><defs><linearGradient id="ga" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A9BE8"/><stop offset="1" stop-color="#0B508B"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#ga)"/><path d="M25 19 L47 32 L25 45 Z" fill="#fff"/></svg>SKYNET <b>PLAY</b></div>${html}<p class="apie">Un servicio de <b>SkyNet Genesis</b> · <a href="#" data-doc="terminos">Términos</a> · <a href="#" data-doc="privacidad">Privacidad</a> · <a href="${WA}" target="_blank" rel="noopener">Ayuda por WhatsApp</a></p></div>`;
  A().querySelectorAll('[data-doc]').forEach(a => a.onclick = e => { e.preventDefault(); verDoc(a.dataset.doc); });
  A().querySelectorAll('.ojo').forEach(b => b.onclick = () => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? '👁' : '🙈'; });
}
function err(t) { const e = A().querySelector('.aerr'); if (e) { e.textContent = t; e.hidden = !t; } }
function ocupado(b, t) { if (!b) return; b.disabled = !!t; if (t) { b.dataset.t = b.textContent; b.textContent = t; } else if (b.dataset.t) b.textContent = b.dataset.t; }

function pantallaIngreso(correo) {
  marco(`<h1>Ingresar</h1>
  <form id="fIn" autocomplete="on">
   <label>Correo<input id="aCorreo" type="email" autocomplete="username" required value="${esc(correo || '')}"></label>
   <label>Contraseña<span class="aclave"><input id="aClave" type="password" autocomplete="current-password" required minlength="8"><button type="button" class="ojo" aria-label="Ver contraseña">👁</button></span></label>
   <p class="aerr" hidden></p>
   <button class="abtn" type="submit">Ingresar</button>
  </form>
  <button class="alink" id="aOlvido">¿Olvidó su contraseña?</button>
  <button class="alink" id="aTengoCod">📩 Tengo un código de confirmación</button>
  <div class="anuevo">¿Primera vez en SkyNet Play? <button class="alink fuerte" id="aIrReg">Cree su cuenta gratis</button></div>
  <p class="anota">Televisión en vivo, radio, series, conciertos y cine de todo el mundo. Plan gratis con una muestra de cada sección; con <b>Plus</b>, todo el contenido.</p>`);
  $('#aIrReg').onclick = () => pantallaRegistro($('#aCorreo').value);
  $('#aOlvido').onclick = () => pantallaOlvido($('#aCorreo').value);
  $('#aTengoCod').onclick = () => { const c = $('#aCorreo').value.trim().toLowerCase(); if (!c) { err('Escriba primero su correo y su contraseña.'); $('#aCorreo').focus(); return; } pantallaConfirmar(c, $('#aClave').value, false, true); };
  $('#fIn').onsubmit = async e => {
    e.preventDefault(); err(''); const b = e.target.querySelector('button[type=submit]'); ocupado(b, 'Ingresando…');
    try {
      const r = await N.auth.signIn.email({ email: $('#aCorreo').value.trim().toLowerCase(), password: $('#aClave').value });
      if (r && r.error) { if (noVerificado(r.error)) { pantallaConfirmar($('#aCorreo').value.trim().toLowerCase(), $('#aClave').value, true); return; } err(trad(r.error)); ocupado(b); return; }
      await entrar();
    } catch (x) { if (noVerificado(x)) { pantallaConfirmar($('#aCorreo').value.trim().toLowerCase(), $('#aClave').value, true); return; } err(trad(x)); ocupado(b); }
  };
  setTimeout(() => (correo ? $('#aClave') : $('#aCorreo')).focus(), 50);
}

const VOLVER = ORIGEN + '?verificado=1';
const noVerificado = e => /not verified|EMAIL_NOT_VERIFIED|verif/i.test(String((e && (e.message || e.code)) || e || ''));
const DESECHABLES = 'mailinator.com yopmail.com yopmail.fr yopmail.net guerrillamail.com guerrillamail.net guerrillamail.org sharklasers.com grr.la 10minutemail.com 10minutemail.net temp-mail.org tempmail.com tempmail.net tempmail.dev temp-mail.io tempmailo.com tmpmail.org tmpmail.net emailondeck.com getnada.com nada.email dispostable.com trashmail.com trashmail.de mailnesia.com maildrop.cc mintemail.com throwawaymail.com fakeinbox.com mohmal.com mailcatch.com mytemp.email tempinbox.com moakt.com emailfake.com fakemail.net spamgourmet.com mailpoof.com burnermail.io inboxkitten.com tempr.email discard.email mail.tm mail.gw tempmailaddress.com 33mail.com anonaddy.me linshiyouxiang.net minuteinbox.com luxusmail.org emltmp.com cuvox.de armyspy.com dayrep.com einrot.com fleckens.hu gustr.com jourrapide.com rhyta.com superrito.com teleworm.us byom.de spambox.us spam4.me tempail.com 1secmail.com 1secmail.net 1secmail.org esiix.com wwjmp.com xojxe.com yoggm.com txcct.com kzccv.com qiott.com zwoho.com'.split(' ');
function correoNoValido(c) {
  const d = (c.split('@')[1] || '').toLowerCase();
  if (!d) return 'Revise el correo: no parece válido.';
  if (c.split('@')[0].includes('+')) return 'Use su correo normal, sin el signo +.';
  if (DESECHABLES.includes(d) || /temp|trash|throwaway|disposable|10min|fakemail|spam/i.test(d)) return 'Ese tipo de correo temporal no se acepta. Use su correo personal (Gmail, Outlook, Yahoo…).';
  return '';
}
function pantallaConfirmar(correo, clave, desdeIngreso, yaTiene) {
  const enviar = () => N.auth.emailOtp.sendVerificationOtp({ email: correo, type: 'email-verification' });
  marco(`<h1>📩 Confirme su correo</h1><p class="asub">${yaTiene ? 'Escriba aquí el <b>código de 6 números</b> que le llegó a' : (desdeIngreso ? 'Su cuenta todavía no está confirmada. Le enviamos un <b>código de 6 números</b> a' : '¡Ya casi! Su cuenta fue creada. Le enviamos un <b>código de 6 números</b> a')} <b>${esc(correo)}</b>.</p>
  <form id="fCod"><label>Código<input id="aCod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="000000" style="letter-spacing:.4em;font-size:22px;text-align:center"></label>
  <p class="aerr" hidden></p><button class="abtn" type="submit">Confirmar y entrar</button></form>
  <p class="anota">Si no lo ve, revise <b>Spam</b> o <b>Promociones</b>. El código llega de <b>SkyNet Genesis</b>.</p>
  <div class="anuevo"><button class="alink fuerte" id="aReenv">Reenviar el código</button> · <button class="alink" id="aOtro">Usar otro correo</button></div>`);
  $('#aOtro').onclick = () => pantallaRegistro('');
  $('#aReenv').onclick = async e => {
    const b = e.target; b.disabled = true; b.textContent = 'Enviando…';
    try { const r = await enviar(); if (r && r.error) throw r.error; b.textContent = 'Enviado ✓'; setTimeout(() => { b.disabled = false; b.textContent = 'Reenviar el código'; }, 30000); }
    catch (x) { err(trad(x)); b.disabled = false; b.textContent = 'Reenviar el código'; }
  };
  $('#fCod').onsubmit = async e => {
    e.preventDefault(); err(''); const b = e.target.querySelector('button'); ocupado(b, 'Confirmando…');
    try {
      const r = await N.auth.emailOtp.verifyEmail({ email: correo, otp: $('#aCod').value.replace(/\D/g, '') });
      if (r && r.error) { err(/invalid|expired|otp/i.test(r.error.message || '') ? 'Código incorrecto o vencido. Pida uno nuevo.' : trad(r.error)); ocupado(b); return; }
      let s = await N.auth.getSession();
      if (!(s && s.data && s.data.user) && clave) { const r2 = await N.auth.signIn.email({ email: correo, password: clave }); if (r2 && r2.error) throw r2.error; }
      s = await N.auth.getSession();
      if (s && s.data && s.data.user) await entrar(); else pantallaIngreso(correo);
    } catch (x) { err(trad(x)); ocupado(b); }
  };
  if (desdeIngreso) { Promise.resolve().then(enviar).then(r => { if (r && r.error) err(trad(r.error)); }).catch(x => { console.error(x); err(trad(x)); }); }
  setTimeout(() => $('#aCod').focus(), 50);
}

function pantallaRegistro(correo) {
  marco(`<h1>Cree su cuenta</h1><p class="asub">Crear la cuenta es gratis y le da una muestra (10 %) de cada sección. Con <b>SkyNet Play Plus</b> ve todo.</p>
  <form id="fReg" autocomplete="on">
   <label>Nombre<input id="aNom" type="text" autocomplete="name" required maxlength="40"></label>
   <label>Correo<input id="aCorreo" type="email" autocomplete="email" required value="${esc(correo || '')}"></label>
   <label>Contraseña (mínimo 8 caracteres)<span class="aclave"><input id="aClave" type="password" autocomplete="new-password" required minlength="8"><button type="button" class="ojo" aria-label="Ver contraseña">👁</button></span></label>
   <label class="acheck"><input type="checkbox" id="aTerm" required><span>Acepto los <a href="#" data-doc="terminos">Términos de uso</a> y la <a href="#" data-doc="privacidad">Política de privacidad y tratamiento de datos</a> (Ley 1581 de 2012).</span></label>
   <p class="aerr" hidden></p>
   <button class="abtn" type="submit">Crear cuenta gratis</button>
  </form>
  <div class="anuevo">¿Ya tiene cuenta? <button class="alink fuerte" id="aIrIn">Ingrese aquí</button></div>`);
  A().querySelectorAll('[data-doc]').forEach(a => a.onclick = e => { e.preventDefault(); verDoc(a.dataset.doc); });
  $('#aIrIn').onclick = () => pantallaIngreso($('#aCorreo').value);
  $('#fReg').onsubmit = async e => {
    e.preventDefault(); err('');
    if (!$('#aTerm').checked) { err('Debe aceptar los términos y la política de datos.'); return; }
    const b = e.target.querySelector('button[type=submit]'); ocupado(b, 'Creando su cuenta…');
    const nombre = $('#aNom').value.trim();
    try {
      const correo = $('#aCorreo').value.trim().toLowerCase();
      const mal = correoNoValido(correo); if (mal) { err(mal); ocupado(b); return; }
      try { localStorage.setItem('sp_pend', JSON.stringify({ correo, nombre, terminos: TERMINOS + ' ' + new Date().toISOString() })); } catch (e) {}
      const r = await N.auth.signUp.email({ name: nombre, email: correo, password: $('#aClave').value });
      if (r && r.error) { err(trad(r.error)); ocupado(b); return; }
      const s = await N.auth.getSession();
      if (s && s.data && s.data.user && s.data.user.emailVerified) { await entrar(); aviso('¡Bienvenido a SkyNet Play!'); }
      else pantallaConfirmar(correo, $('#aClave').value);
    } catch (x) { err(trad(x)); ocupado(b); }
  };
  setTimeout(() => $('#aNom').focus(), 50);
}

function pantallaOlvido(correo) {
  marco(`<h1>Recuperar contraseña</h1><p class="asub">Le enviaremos un código de 6 números a su correo para crear una contraseña nueva.</p>
  <form id="fOl"><label>Correo<input id="aCorreo" type="email" required value="${esc(correo || '')}"></label><p class="aerr" hidden></p><button class="abtn" type="submit">Enviar código</button></form>
  <div class="anuevo"><button class="alink fuerte" id="aIrIn">Volver a ingresar</button></div>`);
  $('#aIrIn').onclick = () => pantallaIngreso($('#aCorreo').value);
  $('#fOl').onsubmit = async e => {
    e.preventDefault(); err(''); const b = e.target.querySelector('button'); ocupado(b, 'Enviando…');
    const em = $('#aCorreo').value.trim().toLowerCase();
    try {
      const r = await N.auth.emailOtp.sendVerificationOtp({ email: em, type: 'forget-password' });
      if (r && r.error) {
        console.error(r.error);
        if ([400, 422, 429].includes(r.error.status)) { err(trad(r.error)); ocupado(b); return; }
      }
      pantallaCodigoClave(em);
    } catch (x) {
      // 24 dic 2026 (ECC): el correo puede haber salido aunque la respuesta falle; se pasa igual a escribir el código
      console.error(x);
      if (!navigator.onLine) { err(trad(x)); ocupado(b); return; }
      pantallaCodigoClave(em);
    }
  };
}

function pantallaCodigoClave(em) {
  marco(`<h1>Contraseña nueva</h1><p class="asub">Si ${esc(em)} tiene cuenta en SkyNet Play, le llegó un código de 6 números. Revise también spam.</p>
  <form id="fCc"><label>Código<input id="aCod" inputmode="numeric" autocomplete="one-time-code" required maxlength="8"></label>
  <label>Contraseña nueva (mínimo 8 caracteres)<span class="aclave"><input id="aClave" type="password" autocomplete="new-password" required minlength="8"><button type="button" class="ojo">👁</button></span></label>
  <p class="aerr" hidden></p><button class="abtn" type="submit">Guardar contraseña</button></form>
  <div class="anuevo"><button class="alink" id="aReenv">Enviar otro código</button> · <button class="alink fuerte" id="aIrIn">Volver a ingresar</button></div>`);
  $('#aIrIn').onclick = () => pantallaIngreso(em);
  $('#aReenv').onclick = async () => { try { const r = await N.auth.emailOtp.sendVerificationOtp({ email: em, type: 'forget-password' }); if (r && r.error) { console.error(r.error); err(trad(r.error)); return; } aviso('Código reenviado'); } catch (x) { console.error(x); err(trad(x)); } };
  $('#fCc').onsubmit = async e => {
    e.preventDefault(); err(''); const b = e.target.querySelector('button[type=submit]'); ocupado(b, 'Guardando…');
    try {
      const r = await N.auth.emailOtp.resetPassword({ email: em, otp: $('#aCod').value.replace(/\D/g, ''), password: $('#aClave').value });
      if (r && r.error) { err(trad(r.error)); ocupado(b); return; }
      aviso('Contraseña cambiada. Ingrese con la nueva.'); pantallaIngreso(em);
    } catch (x) { err(trad(x)); ocupado(b); }
  };
  setTimeout(() => $('#aCod').focus(), 50);
}

function pantallaNuevaClave(token) {
  marco(`<h1>Contraseña nueva</h1><form id="fNc"><label>Contraseña nueva (mínimo 8 caracteres)<span class="aclave"><input id="aClave" type="password" autocomplete="new-password" required minlength="8"><button type="button" class="ojo">👁</button></span></label><p class="aerr" hidden></p><button class="abtn" type="submit">Guardar contraseña</button></form>`);
  $('#fNc').onsubmit = async e => {
    e.preventDefault(); err(''); const b = e.target.querySelector('button[type=submit]'); ocupado(b, 'Guardando…');
    try {
      const r = await N.auth.resetPassword({ newPassword: $('#aClave').value, token });
      if (r && r.error) { err(trad(r.error)); ocupado(b); return; }
      history.replaceState(null, '', location.pathname);
      aviso('Contraseña cambiada. Ingrese con la nueva.'); pantallaIngreso();
    } catch (x) { err(trad(x)); ocupado(b); }
  };
}

function pantallaBloqueada() {
  marco(`<h1>Cuenta suspendida</h1><p class="asub">${esc(CU.motivo || 'Su cuenta fue suspendida.')}</p><p class="asub">Si cree que es un error, escríbanos.</p><a class="abtn" href="${WA}" target="_blank" rel="noopener">Escribir por WhatsApp</a><button class="alink" id="aSalir">Cerrar sesión</button>`);
  $('#aSalir').onclick = salir;
}

/* documentos legales en ventana dentro de la app */
function verDoc(cual) {
  let d = $('#adoc'); if (!d) { d = document.createElement('div'); d.id = 'adoc'; document.body.appendChild(d); }
  d.innerHTML = `<div class="adcaja"><button class="adx" aria-label="Cerrar">✕</button><iframe src="${cual}.html" title="${cual}"></iframe></div>`;
  d.classList.add('on'); d.querySelector('.adx').onclick = () => d.classList.remove('on');
}

/* ================= SESIÓN ================= */
function miEquipo() {
  try {
    const g = k => Storage.prototype.getItem.call(localStorage, k), p = k => Storage.prototype.setItem.call(localStorage, k, JSON.stringify(D0));
    let D0 = null; try { D0 = JSON.parse(g('sp_disp') || 'null'); } catch (e) {}
    if (!D0) { D0 = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); p('sp_disp'); }
    return String(D0);
  } catch (e) { return null; }
}
async function miCuenta(nombre, terminos) {
  for (let i = 0; i < 7; i++) {
    const r = await N.rpc('mi_cuenta', { p_nombre: nombre || null, p_terminos: terminos || null, p_disp: miEquipo() });
    if (!r.error) return r.data;
    if (!/Sin sesi/.test(r.error.message || '')) throw r.error;
    await dormir(Math.min(700 * (i + 1), 3000));
  }
  throw new Error('No se pudo abrir la sesión');
}

async function entrar(nombre, terminos) {
  const s = await N.auth.getSession(); const u = s && s.data && s.data.user;
  if (!u) { pantallaIngreso(); return; }
  UID = u.id;
  let nuevo = false;
  if (!nombre) { try { const p = JSON.parse(localStorage.getItem('sp_pend') || 'null'); if (p && p.correo === String(u.email || '').toLowerCase()) { nombre = p.nombre; terminos = p.terminos; nuevo = true; } } catch (e) {} }
  CU = await miCuenta(nombre, terminos); CU.uid = UID;
  if (nuevo || CU.nueva) { try { localStorage.removeItem('sp_pend'); } catch (e) {} setTimeout(() => aviso(CU.estado === 'interna' ? '¡Cuenta confirmada! Tiene SkyNet Play Plus completo.' : '¡Cuenta confirmada! Bienvenido a SkyNet Play. Con Plus ve todo el contenido.'), 600); }
  try { localStorage.setItem('sp_ses', '1'); } catch (e) {}
  if (CU.estado === 'bloqueada') { pantallaBloqueada(); return; }
  await cargarPerfiles();
  A().className = ''; A().innerHTML = '';
  document.body.classList.toggle('es-plus', window.esPlus());
  pintarEstado();
  cargarMonedas();
  try { window.menu && menu(); window.pintar && pintar(); } catch (e) {}
  revisarRegresoBold().finally(() => { invitacionPendiente(); setTimeout(() => window.spGanar('diario'), 4000); });
  // aviso único cuando cambian los Términos de uso
  try { const tv = localStorage.getItem('sp_term'); if (tv !== TERMINOS) { localStorage.setItem('sp_term', TERMINOS); if (tv || !(nuevo || CU.nueva)) setTimeout(() => aviso('Actualizamos los Términos de uso (planes y monedas). Puede leerlos en Mi cuenta.'), 6000); } } catch (e) {}
  // elegir perfil como en Netflix (si hay varios)
  let elegido = false; try { elegido = !!sessionStorage.getItem('sp_perfil'); } catch (e) {}
  if (!elegido && PERFILES.length > 1 && window.spPantallaPerfiles) window.spPantallaPerfiles(false);
}

async function salir() {
  await subirDatos();
  try { await N.auth.signOut(); } catch (e) {}
  try { localStorage.removeItem('sp_ses'); sessionStorage.removeItem('sp_perfil'); } catch (e) {}
  location.reload();
}
window.spSalir = salir;

/* ================= PERFILES EN LA NUBE ================= */
const CLAVES = ['sp_hist', 'sp_fav', 'sp_ep', 'sp_vpos', 'sp_gusto', 'sp_mosaico'];
const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;
function rawSet(k, v) { try { Storage.prototype.setItem.call(localStorage, k, v); } catch (e) {} }
function datosLocales(id) { const o = {}; for (const k of CLAVES) { const v = LSraw.get(k + '@' + id); if (v != null) o[k] = v; } return o; }

async function cargarPerfiles() {
  const r = await N.from('perfil').select('id,nombre,avatar,ninos,datos,orden').order('creado');
  if (r.error) return;
  PERFILES = r.data || [];
  // primera vez: los datos que ya tenía este equipo pasan al primer perfil
  const p0 = PERFILES[0];
  if (p0 && (!p0.datos || !Object.keys(p0.datos).length) && LSraw.get('sp_migrado') !== UID) {
    const o = {}; for (const k of CLAVES) { const v = LSraw.get(k); if (v != null) o[k] = v; }
    if (Object.keys(o).length) { p0.datos = o; await N.from('perfil').update({ datos: o }).eq('id', p0.id); }
    rawSet('sp_migrado', UID);
  }
  for (const p of PERFILES) for (const [k, v] of Object.entries(p.datos || {})) rawSet(k + '@' + p.id, v);
  rawSet('sp_perfiles', JSON.stringify(PERFILES.map(p => ({ id: p.id, n: p.nombre, a: p.avatar, ninos: p.ninos }))));
  if (!PERFILES.some(p => p.id === window.SP_PERFIL)) {
    let u = null; try { u = LSraw.get('sp_ultperfil'); } catch (e) {}
    window.SP_PERFIL = (PERFILES.find(p => p.id === u) || PERFILES[0] || { id: 'p0' }).id;
  }
}

let subiendo = false;
async function subirDatos() {
  if (!UID || subiendo) return; subiendo = true;
  try {
    for (const p of PERFILES) {
      const d = datosLocales(p.id);
      if (JSON.stringify(d) !== JSON.stringify(p.datos || {})) { const r = await N.from('perfil').update({ datos: d }).eq('id', p.id); if (!r.error) p.datos = d; }
    }
  } catch (e) {}
  subiendo = false;
}
setInterval(subirDatos, 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) subirDatos(); });
addEventListener('pagehide', subirDatos);

// la pantalla de perfiles (extras.js) avisa cada cambio
window.spPerfilesCambio = async lista => {
  if (!UID) return;
  const ids = new Set(lista.map(p => p.id));
  for (const p of PERFILES.filter(p => !ids.has(p.id))) await N.from('perfil').delete().eq('id', p.id);
  for (const l of lista) {
    if (!uuidRe.test(l.id)) {
      const r = await N.from('perfil').insert({ user_id: UID, nombre: l.n.slice(0, 20), avatar: l.a, ninos: !!l.ninos }).select('id').single();
      if (r.error) { aviso(/Máximo/.test(r.error.message) ? 'Máximo 6 perfiles por cuenta' : 'No se pudo guardar el perfil'); continue; }
      const viejo = l.id; l.id = r.data.id;
      if (window.SP_PERFIL === viejo) window.SP_PERFIL = l.id;
    } else {
      const p = PERFILES.find(x => x.id === l.id);
      if (p && (p.nombre !== l.n || p.avatar !== l.a)) await N.from('perfil').update({ nombre: l.n.slice(0, 20), avatar: l.a }).eq('id', l.id);
    }
  }
  await cargarPerfiles();
  if (window.spPintarBotonPerfil) window.spPintarBotonPerfil();
  if (window.spRefrescarPerfiles) window.spRefrescarPerfiles();
};
window.spCambioPerfil = () => subirDatos();

/* ================= PLAN PLUS ================= */
function diasQuedan(d) { const h = new Date(); h.setHours(0, 0, 0, 0); return Math.max(0, Math.round((new Date(d + 'T00:00:00') - h) / 864e5)); }
function pintarEstado() {
  let b = $('#plusBanda');
  if (!CU || CU.estado === 'plus' || CU.estado === 'interna') { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'plusBanda'; document.body.appendChild(b); }
  if (CU.estado === 'prueba') { const n = diasQuedan(CU.prueba_hasta); b.innerHTML = `⭐ Plus gratis: ${n <= 0 ? 'último día' : `le ${n === 1 ? 'queda 1 día' : `quedan ${n} días`}`} <button>Ver Plus</button><i aria-label="Cerrar">✕</i>`; }
  else b.innerHTML = `Está en el plan gratis. <button>Activar Plus</button><i aria-label="Cerrar">✕</i>`;
  b.querySelector('button').onclick = () => verPlus();
  b.querySelector('i').onclick = () => b.remove();
}

// la llaman las funciones Plus de extras.js: devuelve true si puede usarla
window.spRequierePlus = funcion => { if (window.esPlus()) return true; verPlus(funcion); return false; };

function verPlus(funcion) {
  let o = $('#plusModal'); if (!o) { o = document.createElement('div'); o.id = 'plusModal'; document.body.appendChild(o); }
  const est = !CU ? '' : CU.estado === 'plus' ? `<p class="pmok">✓ Su plan Plus está activo hasta el <b>${fecha(CU.pagado_hasta)}</b>.</p>` : CU.estado === 'interna' ? `<p class="pmok">✓ Cuenta interna de SkyNet Genesis: Plus sin costo.</p>` : CU.estado === 'prueba' ? `<p class="pmok">⭐ Tiene Plus gratis hasta el <b>${fecha(CU.prueba_hasta)}</b>.</p>` : '';
  const pago = APP_PLAY ? `<p class="pmnota">Las compras no están disponibles en esta versión de la app.</p>` : APP_TIENDA ? `<p class="pmnota">Para activar Plus, entre desde el navegador a <b>skynetplaytv.com</b> con esta misma cuenta.</p>`
    : `<div class="pmplanes"><button class="pmplan" data-plan="mensual"><b>Mensual</b><span class="pmpre" data-full="$9.900" data-desc="$8.910">$9.900</span><small>al mes</small></button><button class="pmplan dest" data-plan="anual"><em>Ahorre 2 meses</em><b>Anual</b><span class="pmpre" data-full="$99.000" data-desc="$89.100">$99.000</span><small>al año</small></button></div>${(MON && MON.saldo >= 10) ? `<label class="pmcanje" style="display:flex;align-items:center;gap:8px;margin:10px 0;font-size:.92em;cursor:pointer"><input type="checkbox" id="pmCanje" style="width:18px;height:18px"> 🪙 Usar mis SkyCoins y pagar <b>10% menos</b> <small style="opacity:.7">(tengo ${MON.saldo} · mensual −10, anual −100)</small></label>` : ''}<p class="pmnota">Pago seguro con Bold (PSE, tarjetas, Nequi). No se renueva solo: usted decide cuándo pagar.</p>`;
  o.innerHTML = `<div class="pmcaja"><button class="pmx" aria-label="Cerrar">✕</button><div class="pmtop"><small>SKYNET PLAY</small><h2>Plus ⭐</h2>${funcion ? `<p class="pmfun">«${esc(funcion)}» es parte de Plus.</p>` : ''}</div>${est}
   <ul class="pmlista"><li>📺 <b>TODO el contenido</b>: canales, radios, series, capítulos, microdramas, cine y audiolibros (gratis: 10 %)</li><li>🚫 Sin avisos al abrir los canales</li><li>⏱ Sin límite de horas (gratis: 2 horas al día)</li><li>📺 2 pantallas a la vez (gratis: 1)</li><li>🔔 Alertas de partidos en vivo: inicio y goles</li><li>🎮 Todos los juegos (gratis: Triqui)</li><li>🎧 Audiolibros y Biblia completos (gratis: 10 %)</li><li>📱 Sigue sonando con la pantalla apagada</li><li>⏾ Temporizador para dormir</li><li>▦ Ver 4 canales a la vez</li><li>👥 Hasta 6 perfiles para la familia</li><li>🧸 Modo Niños con clave</li><li>⬇ Descargar películas para ver sin internet</li><li>⧉ Ventana flotante · CC subtítulos en español</li></ul>
   <p class="pmgratis">Plan gratis: 10 % del contenido de cada sección, 1 perfil, hasta 2 horas al día y un aviso corto de SkyNet Genesis al abrir cada canal.</p>${(CU && (CU.estado === 'plus' || CU.estado === 'interna')) ? '' : pago}</div>`;
  o.classList.add('on');
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  o.onclick = e => { if (e.target === o) o.classList.remove('on'); };
  const marcado = () => { const c = o.querySelector('#pmCanje'); return !!(c && c.checked); };
  const pintaPrecios = () => { const on = marcado(); o.querySelectorAll('.pmplan').forEach(b => { const req = b.dataset.plan === 'anual' ? 100 : 10; const pre = b.querySelector('.pmpre'); const puede = on && MON.saldo >= req; if (pre) pre.textContent = puede ? pre.dataset.desc : pre.dataset.full; b.style.opacity = (on && !puede) ? '.55' : '1'; }); };
  { const c = o.querySelector('#pmCanje'); if (c) c.onchange = pintaPrecios; }
  o.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => {
    const plan = b.dataset.plan, req = plan === 'anual' ? 100 : 10;
    const desc = marcado() && MON.saldo >= req;
    if (marcado() && MON.saldo < req) { aviso('Necesita ' + req + ' SkyCoins para el 10% en el plan ' + (plan === 'anual' ? 'anual' : 'mensual') + '.'); return; }
    pagar('skynet-play:' + plan + (desc ? '-d10' : ''), b);
  });
}
window.spVerPlus = verPlus;

/* ================= MONEDAS (solo productos propios: SkyNet Originales) ================= */
function verMonedas(motivo) {
  let o = $('#plusModal'); if (!o) { o = document.createElement('div'); o.id = 'plusModal'; document.body.appendChild(o); }
  const pago = APP_PLAY ? `<p class="pmnota">Las compras no están disponibles en esta versión de la app.</p>` : APP_TIENDA ? `<p class="pmnota">Para comprar monedas, entre desde el navegador a <b>skynetplaytv.com</b> con esta misma cuenta.</p>`
    : `<div class="pmplanes"><button class="pmplan" data-mon="50"><b>50 monedas</b><span>$4.900</span><small>1 Original</small></button><button class="pmplan dest" data-mon="120"><em>Más elegido</em><b>120 monedas</b><span>$9.900</span><small>4 Originales</small></button><button class="pmplan" data-mon="300"><b>300 monedas</b><span>$19.900</span><small>10 Originales</small></button></div><p class="pmnota">Pago seguro con Bold (PSE, tarjetas, Nequi). Las monedas no vencen.</p>`;
  o.innerHTML = `<div class="pmcaja"><button class="pmx" aria-label="Cerrar">✕</button><div class="pmtop"><small>SKYNET PLAY</small><h2>Monedas 🪙</h2>${motivo ? `<p class="pmfun">${esc(motivo)}</p>` : ''}</div>
   <p class="pmok">Su saldo: <b>${MON.saldo} monedas</b></p>
   <ul class="pmlista"><li>⭐ Cada <b>SkyNet Original</b> se desbloquea para siempre con <b>30 monedas</b></li><li>📺 Con Plus ve todos los Originales sin gastar monedas</li></ul>${pago}</div>`;
  o.classList.add('on');
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  o.onclick = e => { if (e.target === o) o.classList.remove('on'); };
  o.querySelectorAll('[data-mon]').forEach(b => b.onclick = () => pagar('skynet-play:monedas' + b.dataset.mon, b));
}
window.spVerMonedas = verMonedas;

async function cargarBold() {
  if (window.BoldCheckout) return;
  await new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://checkout.bold.co/library/boldPaymentButton.js'; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  for (let i = 0; i < 20 && !window.BoldCheckout; i++) await dormir(150);
}
async function pagar(plan, boton, empresa) {
  if (APP_TIENDA) { aviso('Active Plus desde skynetplaytv.com'); return; }
  ocupado(boton, 'Abriendo el pago…');
  try {
    const q = new URLSearchParams({ plan, empresa: empresa || UID, meses: '1', volver: ORIGEN });
    const j = await (await fetch('https://skynetgenesis.com/bold-firma.php?' + q)).json();
    if (!j || !j.ok) throw new Error(j && j.error || 'firma');
    try { localStorage.setItem('sp_bold_orden', j.orderId); localStorage.setItem('sp_bold_plan', plan); } catch (e) {}
    { const r = await N.rpc('registrar_pedido', { p_ref: j.orderId, p_plan: plan }); if (r.error) throw r.error; }
    await cargarBold();
    new window.BoldCheckout({ orderId: j.orderId, currency: j.currency || 'COP', amount: String(j.amount), apiKey: j.apiKey, integritySignature: j.signature || j.integritySignature, description: j.description, redirectionUrl: j.redirectionUrl || ORIGEN }).open();
  } catch (x) { console.error(x); aviso(/insuficientes/i.test(String(x && x.message)) ? 'No tiene suficientes SkyCoins para el descuento.' : 'No se pudo abrir el pago. Intente de nuevo o escríbanos por WhatsApp.'); }
  ocupado(boton);
}
window.spPagar = pagar;

async function revisarRegresoBold() {
  const u = new URL(location.href); let orden = u.searchParams.get('bold-order-id');
  try { orden = orden || localStorage.getItem('sp_bold_orden'); } catch (e) {}
  if (!orden) return;
  const volvioDeBold = u.searchParams.has('bold-order-id'), estadoBold = (u.searchParams.get('bold-tx-status') || '').toLowerCase();
  if (volvioDeBold) history.replaceState(null, '', location.pathname);
  if (/rejected|failed|declined|cancel/.test(estadoBold)) { try { localStorage.removeItem('sp_bold_orden'); } catch (e) {} aviso('El pago no se completó. Puede intentarlo de nuevo cuando quiera.'); return; }
  const antes = CU && CU.pagado_hasta;
  let planOrden = ''; try { planOrden = localStorage.getItem('sp_bold_plan') || ''; } catch (e) {}
  const compraMonedas = /monedas(\d+)/.exec(planOrden), cuantas = compraMonedas ? +compraMonedas[1] : 0;
  let saldoAntes = null;
  try { const r0 = await N.rpc('mis_monedas'); if (!r0.error && r0.data) saldoAntes = +r0.data.saldo || 0; } catch (e) { console.error(e); }
  let pagado = false;
  try { const v = await fetch('https://skynetgenesis.com/bold-verificar.php?ref=' + encodeURIComponent(orden) + '&app=skynet-play'); if (v.ok) { let j = null; try { j = await v.json(); } catch (e) {} pagado = !!(j && j.ok === true); } } catch (e) { console.error(e); }
  // si no hay pago y no viene de Bold, la persona cerró la ventana de pago sin pagar: no se le dice nada
  if (!pagado && !volvioDeBold) { try { localStorage.removeItem('sp_bold_orden'); } catch (e) {} return; }
  aviso('Confirmando su pago…');
  for (let i = 0; i < 24; i++) {
    await dormir(i < 6 ? 5000 : 15000);
    if (cuantas && saldoAntes !== null) { try { const m = await cargarMonedas(); if (m.saldo >= saldoAntes + cuantas) { localStorage.removeItem('sp_bold_orden'); localStorage.removeItem('sp_bold_plan'); aviso('¡Pago recibido! Ahora tiene ' + m.saldo + ' monedas 🪙'); return; } } catch (e) { console.error(e); } }
    try { const c = await miCuenta(); if (!cuantas && c.pagado_hasta !== antes) { CU = Object.assign(c, { uid: UID }); localStorage.removeItem('sp_bold_orden'); localStorage.removeItem('sp_bold_plan'); document.body.classList.add('es-plus'); pintarEstado(); aviso('¡Pago recibido! SkyNet Play Plus está activo hasta el ' + fecha(CU.pagado_hasta)); return; } } catch (e) {}
  }
  try { localStorage.removeItem('sp_bold_orden'); } catch (e) {}
  aviso('Su pago está en revisión. Si en unos minutos no lo ve aplicado, escríbanos por WhatsApp.');
}

/* ================= MI CUENTA ================= */
function verCuenta() {
  let o = $('#miCuenta'); if (!o) { o = document.createElement('div'); o.id = 'miCuenta'; document.body.appendChild(o); }
  const est = { plus: '⭐ Plus activo', prueba: '⭐ Plus gratis (prueba)', interna: '⭐ Plus (cuenta interna)', gratis: 'Plan gratis' }[CU.estado] || CU.estado;
  o.innerHTML = `<div class="mccaja"><button class="pmx" aria-label="Cerrar">✕</button><h2>Mi cuenta</h2>
   <dl><dt>Nombre</dt><dd>${esc(CU.nombre || '—')}</dd><dt>Correo</dt><dd>${esc(CU.correo || '—')}</dd><dt>Plan</dt><dd>${est}${CU.estado === 'plus' ? ` · hasta el ${fecha(CU.pagado_hasta)}` : CU.estado === 'prueba' ? ` · hasta el ${fecha(CU.prueba_hasta)}` : ''}</dd><dt>Monedas</dt><dd>🪙 ${MON.saldo}</dd></dl>
   <div class="mcbots"><button class="abtn" id="mcPlus">${CU.estado === 'plus' ? 'Renovar Plus' : 'Ver Plus'}</button>${APP_PLAY ? '' : '<button class="abtn sec" id="mcMon">🪙 Comprar monedas</button>'}${CU.super ? '<button class="abtn sec" id="mcPanel">Panel del superadministrador</button>' : ''}<button class="abtn sec" id="mcBen">🎓 Tengo un código de beneficio</button><button class="abtn sec" id="mcClave">Cambiar contraseña</button><button class="abtn sec" id="mcSalir">Cerrar sesión</button></div>
   <p class="mcleg"><a href="#" id="mcInv">🎁 Invitar amigos: gane 10 SkyCoins por cada uno</a></p><p class="mcleg"><a href="#" data-doc="terminos">Términos</a> · <a href="#" data-doc="privacidad">Privacidad y datos</a> · <a href="#" id="mcBorrar">Eliminar mi cuenta</a></p></div>`;
  o.classList.add('on');
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  o.querySelectorAll('[data-doc]').forEach(a => a.onclick = e => { e.preventDefault(); verDoc(a.dataset.doc); });
  $('#mcPlus').onclick = () => { o.classList.remove('on'); verPlus(); };
  const mm = $('#mcMon'); if (mm) mm.onclick = () => { o.classList.remove('on'); verMonedas(); };
  $('#mcBorrar').onclick = e => { e.preventDefault(); borrarCuenta(o); };
  $('#mcBen').onclick = e => { e.preventDefault(); pedirCodigo(o); };
  $('#mcInv').onclick = async e => { e.preventDefault(); const r = await N.rpc('mi_codigo'); const link = 'https://skynetplaytv.com/?inv=' + (r.data || '');
    o.querySelector('.mccaja').innerHTML = `<button class="pmx" aria-label="Cerrar">✕</button><h2>Invitar amigos</h2><p class="asub">Comparta este enlace. Cuando un amigo cree su cuenta nueva con él, usted gana <b>10 SkyCoins</b> y su amigo <b>5</b>.</p><p style="word-break:break-all;background:rgba(255,255,255,.06);padding:10px;border-radius:10px"><b>${esc(link)}</b></p><div class="mcbots"><button class="abtn" id="invCop">Copiar enlace</button><a class="abtn sec" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Vea televisión, series y películas gratis en SkyNet Play: ' + link)}">Enviar por WhatsApp</a></div>`;
    o.querySelector('.pmx').onclick = () => o.classList.remove('on');
    $('#invCop').onclick = () => { try { navigator.clipboard.writeText(link); aviso('Enlace copiado'); } catch (x) {} }; };
  $('#mcSalir').onclick = salir;
  $('#mcClave').onclick = () => cambiarClave(o);
  const p = $('#mcPanel'); if (p) p.onclick = () => { o.classList.remove('on'); panel(); };
}
window.spVerCuenta = () => CU && verCuenta();

/* ===== Beneficio de egresados: código que activa Plus al instante ===== */
async function canjear(cod) {
  const r = await N.rpc('canjear_beneficio', { p_codigo: cod });
  if (r.error) throw r.error;
  CU = await miCuenta(); CU.uid = UID;
  document.body.classList.toggle('es-plus', window.esPlus()); pintarEstado();
  try { window.menu && menu(); window.pintar && pintar(); } catch (e) {}
  return r.data;
}
async function canjePendiente() {
  let cod = null; try { cod = localStorage.getItem('sp_benef'); } catch (e) {}
  if (!cod) return;
  // 20 dic 2026: justo después de crear la cuenta la sesión tarda en llegar al servidor; se reintenta varias veces
  let d = null, ultimo = null;
  for (let i = 0; i < 6 && !d; i++) {
    try { d = await canjear(cod); } catch (e) { ultimo = e; if (/no válido|ya fue usado/i.test(String(e.message || e))) break; await dormir(1500 * (i + 1)); }
  }
  try {
    if (!d) throw ultimo || new Error('sin respuesta');
    try { localStorage.removeItem('sp_benef'); } catch (e) {}
    setTimeout(() => aviso(d.ya ? 'Su beneficio ya estaba activo. Plus hasta el ' + fecha(CU.pagado_hasta) + '.' : '¡Listo! Su SkyNet Play Plus quedó activo hasta el ' + fecha(CU.pagado_hasta) + '.'), 800);
  } catch (e) {
    const m = String(e.message || e);
    if (/no válido|ya fue usado/i.test(m)) { try { localStorage.removeItem('sp_benef'); } catch (x) {} }
    setTimeout(() => aviso(/ya fue usado/.test(m) ? 'Ese código ya se usó en otra cuenta.' : /no válido/.test(m) ? 'El código de beneficio no es válido.' : 'No se pudo activar el beneficio. Intente de nuevo.'), 800);
  }
}
function pedirCodigo(o) {
  o.querySelector('.mccaja').innerHTML = `<button class="pmx" aria-label="Cerrar">✕</button><h2>Código de beneficio</h2>
   <form id="fBen" class="mcform"><label>Escriba su código<input id="benTxt" autocomplete="off" placeholder="EG6-…" required></label><p class="aerr" hidden></p><button class="abtn" type="submit">Activar</button></form>`;
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  $('#fBen').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); const p = o.querySelector('.aerr'); p.hidden = true; b.disabled = true;
    try { await canjear($('#benTxt').value); o.classList.remove('on'); aviso('¡Listo! Su SkyNet Play Plus quedó activo hasta el ' + fecha(CU.pagado_hasta) + '.'); }
    catch (x) { const m = String(x.message || x); p.textContent = /ya fue usado/.test(m) ? 'Ese código ya se usó en otra cuenta.' : /no válido/.test(m) ? 'Ese código no es válido. Revíselo.' : trad(x); p.hidden = false; b.disabled = false; }
  };
}

function borrarCuenta(o) {
  o.querySelector('.mccaja').innerHTML = `<button class="pmx" aria-label="Cerrar">✕</button><h2>Eliminar mi cuenta</h2>
   <p class="mcaviso">Se borran para siempre su cuenta, sus perfiles, su historial, Mi lista y sus monedas. Si tiene Plus, se pierde el tiempo que le quede. Esto no se puede deshacer.</p>
   <form id="fBorrar" class="mcform"><label>Para confirmar escriba <b>ELIMINAR</b><input id="bcTxt" autocomplete="off" required></label><p class="aerr" hidden></p><button class="abtn peligro" type="submit">Eliminar mi cuenta para siempre</button></form>`;
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  $('#fBorrar').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); const p = o.querySelector('.aerr');
    if ($('#bcTxt').value.trim().toUpperCase() !== 'ELIMINAR') { p.textContent = 'Escriba ELIMINAR para confirmar.'; p.hidden = false; return; }
    ocupado(b, 'Eliminando…');
    try {
      const r = await N.rpc('eliminar_mi_cuenta');
      if (r.error) { p.textContent = trad(r.error); p.hidden = false; ocupado(b); return; }
      try { await N.auth.signOut(); } catch (x) {}
      try { Object.keys(localStorage).filter(k => /^sp_/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (x) {}
      o.classList.remove('on'); aviso('Su cuenta fue eliminada.'); setTimeout(() => location.reload(), 1500);
    } catch (x) { p.textContent = trad(x); p.hidden = false; ocupado(b); }
  };
}

function cambiarClave(o) {
  o.querySelector('.mccaja').innerHTML = `<button class="pmx" aria-label="Cerrar">✕</button><h2>Cambiar contraseña</h2><form id="fCc" class="mcform"><label>Contraseña actual<input type="password" id="ccA" required autocomplete="current-password"></label><label>Contraseña nueva (mínimo 8)<input type="password" id="ccN" required minlength="8" autocomplete="new-password"></label><p class="aerr" hidden></p><button class="abtn" type="submit">Guardar</button></form>`;
  o.querySelector('.pmx').onclick = () => o.classList.remove('on');
  $('#fCc').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); ocupado(b, 'Guardando…');
    try { const r = await N.auth.changePassword({ currentPassword: $('#ccA').value, newPassword: $('#ccN').value, revokeOtherSessions: false }); if (r && r.error) { const p = o.querySelector('.aerr'); p.textContent = trad(r.error); p.hidden = false; ocupado(b); return; } o.classList.remove('on'); aviso('Contraseña cambiada'); }
    catch (x) { const p = o.querySelector('.aerr'); p.textContent = trad(x); p.hidden = false; ocupado(b); }
  };
}

/* ================= PANEL DEL SUPERADMINISTRADOR ================= */
async function panel(pest) {
  pest = pest || 'cuentas';
  let o = $('#saPanel'); if (!o) { o = document.createElement('div'); o.id = 'saPanel'; document.body.appendChild(o); }
  o.classList.add('on'); document.body.style.overflow = 'hidden';
  o.innerHTML = `<div class="sacab"><b>Panel del superadministrador</b><nav><button data-p="cuentas">Cuentas</button><button data-p="pagos">Pagos</button></nav><button class="pmx" aria-label="Cerrar">✕</button></div><div class="sacuerpo">Cargando…</div>`;
  o.querySelector('.pmx').onclick = () => { o.classList.remove('on'); document.body.style.overflow = ''; };
  o.querySelectorAll('[data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === pest); b.onclick = () => panel(b.dataset.p); });
  const C = o.querySelector('.sacuerpo');
  if (pest === 'cuentas') {
    const r = await N.rpc('sa_cuentas'); if (r.error) { C.textContent = trad(r.error); return; }
    const L = r.data || []; const cuenta = e => L.filter(x => x.estado === e).length;
    C.innerHTML = `<div class="saresumen"><div><b>${L.length}</b>cuentas</div><div><b>${cuenta('plus')}</b>Plus pagando</div><div><b>${cuenta('prueba')}</b>en prueba</div><div><b>${cuenta('gratis')}</b>gratis</div></div>
     <input class="sabus" placeholder="Buscar correo o nombre…"><div class="satabla"><table><thead><tr><th>Correo</th><th>Nombre</th><th>Plan</th><th>Creada</th><th>Último ingreso</th><th>Perfiles</th><th></th></tr></thead><tbody>${L.map(x => `<tr data-q="${esc((x.correo + ' ' + x.nombre).toLowerCase())}"><td>${esc(x.correo)}</td><td>${esc(x.nombre)}</td><td>${esc(x.estado)}${x.estado === 'plus' ? '<br><small>hasta ' + esc(x.pagado_hasta) + '</small>' : ''}</td><td>${esc(String(x.creado).slice(0, 10))}</td><td>${esc(String(x.ultimo || '').slice(0, 16).replace('T', ' '))}</td><td>${x.perfiles}</td><td><button data-u="${esc(x.user_id)}" data-a="${x.bloqueada ? 'desbloquear' : 'bloquear'}">${x.bloqueada ? 'Desbloquear' : 'Bloquear'}</button><button data-u="${esc(x.user_id)}" data-a="${x.interna ? 'externa' : 'interna'}">${x.interna ? 'Quitar interna' : 'Hacer interna'}</button></td></tr>`).join('')}</tbody></table></div>
     <div class="samot" hidden><label>Motivo<input id="saMot" maxlength="200"></label><button class="abtn" id="saOk">Confirmar</button><button class="abtn sec" id="saNo">Cancelar</button></div>`;
    C.querySelector('.sabus').oninput = e => { const q = e.target.value.toLowerCase(); C.querySelectorAll('tbody tr').forEach(t => t.hidden = !t.dataset.q.includes(q)); };
    let accion = null;
    C.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { accion = b.dataset; const m = C.querySelector('.samot'); m.hidden = false; $('#saMot').value = ''; $('#saMot').focus(); m.querySelector('label').firstChild.textContent = 'Motivo para ' + b.textContent.toLowerCase() + ' '; });
    $('#saNo').onclick = () => C.querySelector('.samot').hidden = true;
    $('#saOk').onclick = async () => { const r = await N.rpc('sa_marcar', { p_user: accion.u, p_accion: accion.a, p_motivo: $('#saMot').value }); if (r.error) aviso(trad(r.error)); else { aviso('Hecho'); panel('cuentas'); } };
  } else {
    const r = await N.rpc('sa_pagos'); if (r.error) { C.textContent = trad(r.error); return; }
    const L = r.data || []; const total = L.filter(x => x.plan !== 'skynet-play:prueba').reduce((a, x) => a + Number(x.valor || 0), 0);
    C.innerHTML = `<div class="saresumen"><div><b>${L.length}</b>pagos</div><div><b>$${total.toLocaleString('es-CO')}</b>recibido</div></div>
     <p><button class="abtn" id="saPrueba">Pago de prueba de $1.000</button> <small>Comprueba de punta a punta el cobro con Bold.</small></p>
     <div class="satabla"><table><thead><tr><th>Fecha</th><th>Correo</th><th>Plan</th><th>Valor</th><th>Referencia</th></tr></thead><tbody>${L.map(x => `<tr><td>${esc(String(x.creado).slice(0, 16).replace('T', ' '))}</td><td>${esc(x.correo || x.user_id)}</td><td>${esc(x.plan)}</td><td>$${Number(x.valor || 0).toLocaleString('es-CO')}</td><td>${esc(x.referencia)}</td></tr>`).join('') || '<tr><td colspan="5">Aún no hay pagos.</td></tr>'}</tbody></table></div>`;
    $('#saPrueba').onclick = e => pagar('skynet-play:prueba', e.target, 'plataforma');
  }
}

/* ================= ARRANQUE ================= */
(async () => {
  const u = new URL(location.href);
  const inv = u.searchParams.get('inv');
  if (inv) { try { localStorage.setItem('sp_inv', inv); } catch (e) {} u.searchParams.delete('inv'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  const ben = u.searchParams.get('beneficio');
  // 20 dic 2026 (decisión del señor): el beneficio NO se activa solo; cada egresado escribe su código en Mi cuenta
  try { localStorage.removeItem('sp_benef'); } catch (e) {}
  if (ben) { u.searchParams.delete('beneficio'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  const token = u.searchParams.get('token');
  if (token && u.searchParams.has('nueva-clave')) { pantallaNuevaClave(token); return; }
  const lento = setTimeout(() => { if (A().classList.contains('cargando')) A().querySelector('.aspin') && (A().querySelector('.aspin').dataset.t = 'Conectando…'); }, 4000);
  let s = null;
  try {
    s = await Promise.race([N.auth.getSession(), dormir(15000).then(() => { throw new Error('timeout'); })]);
    clearTimeout(lento);
  } catch (e) {
    clearTimeout(lento); console.error(e);
    // sin conexión con el servidor de cuentas: si ya había ingresado en este equipo, no se le cierra la puerta
    if (LSraw.get('sp_ses') === '1') { A().className = ''; A().innerHTML = ''; }
    else marco(`<h1>Sin conexión</h1><p class="asub">No pudimos conectar con SkyNet Play. Revise su internet.</p><button class="abtn" onclick="location.reload()">Reintentar</button>`);
    return;
  }
  if (!(s && s.data && s.data.user)) { pantallaIngreso(); return; }
  // 24 dic 2026 (ECC): si la sesión existe pero la cuenta tarda (recién creada), no es «Sin conexión»
  const abrirSesion = async () => {
    try { await entrar(); }
    catch (e) {
      console.error(e);
      if (LSraw.get('sp_ses') === '1' && !navigator.onLine) { A().className = ''; A().innerHTML = ''; return; }
      marco(`<h1>Un momento…</h1><p class="asub">No pudimos abrir su sesión todavía. Toque para intentar de nuevo.</p><button class="abtn" id="aRe">Reintentar</button><div class="anuevo"><button class="alink" id="aOtra">Ingresar con otra cuenta</button></div>`);
      $('#aRe').onclick = () => { marco('<p class="asub">Abriendo su sesión…</p>'); abrirSesion(); };
      $('#aOtra').onclick = async () => { try { await N.auth.signOut(); } catch (x) {} try { localStorage.removeItem('sp_ses'); } catch (x) {} pantallaIngreso(); };
    }
  };
  await abrirSesion();
})();
