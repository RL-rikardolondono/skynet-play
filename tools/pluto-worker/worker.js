// SkyNet Play - intermediario para canales de Pluto TV con CORS.
// Desplegado en Cloudflare (cuenta contacto@skynetgenesis.com) como worker «skynetplay-tv»:
// https://skynetplay-tv.vokkia.workers.dev/?u=<url de la señal>
// Solo reenvía dominios permitidos y reescribe las listas .m3u8 para que todo pase por aquí.
// Seguridad (18 dic 2026): los dominios genéricos de CDN (akamaized.net, cloudfront.net) solo se
// aceptan si la dirección viene firmada por el propio worker (salió de una lista de Pluto);
// así el worker no sirve de intermediario abierto. Las páginas de otros sitios no pueden usarlo.
// La firma usa el secreto FIRMA (variable secreta del worker en Cloudflare; no va en el repositorio).
const DIRECTOS = [/(^|\.)pluto\.tv$/, /(^|\.)plutotv\.net$/, /^jmp2\.uk$/, /(^|\.)archive\.org$/];
const FIRMADOS = [/(^|\.)akamaized\.net$/, /(^|\.)cloudfront\.net$/];
const ORIGENES = ['https://skynetplaytv.com', 'https://www.skynetplaytv.com', 'https://play.skynetgenesis.com'];
const cors = o => ({ 'Access-Control-Allow-Origin': o || '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Vary': 'Origin' });
const enc = new TextEncoder();
let LLAVE = null;
async function firma(env, s) {
  if (!LLAVE) LLAVE = await crypto.subtle.importKey('raw', enc.encode(env.FIRMA || 'sin-firma'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', LLAVE, enc.encode(s)));
  return [...b.slice(0, 12)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export default {
async fetch(req, env) {
const url = new URL(req.url);
const origen = req.headers.get('Origin');
const permitido = !origen || ORIGENES.includes(origen) || origen.startsWith('http://localhost') || origen === 'null';
const o = origen ? (permitido ? origen : 'null') : '*';
if (req.method === 'OPTIONS') return new Response(null, { status: permitido ? 204 : 403, headers: cors(o) });
if (!permitido) return new Response('no permitido', { status: 403, headers: cors(o) });
const u = url.searchParams.get('u');
if (!u) return new Response('SkyNet Play', { headers: cors(o) });
let dest; try { dest = new URL(u); } catch (e) { return new Response('url', { status: 400, headers: cors(o) }); }
if (dest.protocol !== 'https:') return new Response('no permitido', { status: 403, headers: cors(o) });
const h0 = dest.hostname;
if (!DIRECTOS.some(r => r.test(h0))) {
  if (!FIRMADOS.some(r => r.test(h0)) || url.searchParams.get('s') !== await firma(env, dest.toString()))
    return new Response('no permitido', { status: 403, headers: cors(o) });
}
const rh = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36' };
const rg = req.headers.get('Range'); if (rg) rh['Range'] = rg;
const r = await fetch(dest.toString(), { headers: rh, redirect: 'follow' });
const base = r.url || dest.toString();
const tipo = (r.headers.get('content-type') || '').toLowerCase();
const esLista = /mpegurl|m3u8/.test(tipo) || /\.m3u8$/i.test(new URL(base).pathname);
const h = new Headers(cors(o));
if (esLista) {
const txt = await r.text();
const yo = url.origin + url.pathname + '?u=';
const px = async s => { try { const a = new URL(s, base).toString(); return yo + encodeURIComponent(a) + '&s=' + await firma(env, a); } catch (e) { return s; } };
const lineas = txt.split('\n');
const out = [];
for (const l of lineas) {
  const t = l.trim();
  if (!t) { out.push(l); continue; }
  if (t.startsWith('#')) {
    const m = [...l.matchAll(/URI="([^"]+)"/g)];
    let n = l;
    for (const x of m) n = n.replace(x[0], 'URI="' + await px(x[1]) + '"');
    out.push(n);
  } else out.push(await px(t));
}
h.set('Content-Type', 'application/vnd.apple.mpegurl');
h.set('Cache-Control', 'no-store');
return new Response(out.join('\n'), { status: r.status, headers: h });
}
h.set('Content-Type', r.headers.get('content-type') || 'video/mp2t');
for (const k of ['content-length', 'content-range', 'accept-ranges']) { const v = r.headers.get(k); if (v) h.set(k, v); }
h.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
h.set('Cache-Control', /archive\.org$/.test(dest.hostname) ? 'public, max-age=3600' : 'public, max-age=30');
return new Response(r.body, { status: r.status, headers: h });
}
};
