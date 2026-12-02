// SkyNet Play - intermediario para señales FAST (Pluto TV) con CORS.
// Solo reenvia dominios permitidos; reescribe las listas .m3u8 para que todo pase por aqui.
const PERMITIDOS = [/(^|\.)pluto\.tv$/, /(^|\.)plutotv\.net$/, /^jmp2\.uk$/, /(^|\.)pluto\.tv\.akamaized\.net$/, /(^|\.)siloh\.pluto\.tv$/, /(^|\.)cloudfront\.net$/, /(^|\.)akamaized\.net$/];
const ORIGENES = ['https://skynetplaytv.com', 'https://www.skynetplaytv.com', 'https://play.skynetgenesis.com'];
const cors = o => ({ 'Access-Control-Allow-Origin': o || '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Vary': 'Origin' });
const ok = h => PERMITIDOS.some(r => r.test(h));
export default {
  async fetch(req) {
    const url = new URL(req.url);
    const origen = req.headers.get('Origin');
    const o = origen && (ORIGENES.includes(origen) || origen.startsWith('http://localhost')) ? origen : (origen ? 'null' : '*');
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(o) });
    const u = url.searchParams.get('u');
    if (!u) return new Response('SkyNet Play', { headers: cors(o) });
    let dest; try { dest = new URL(u); } catch (e) { return new Response('url', { status: 400, headers: cors(o) }); }
    if (dest.protocol !== 'https:' || !ok(dest.hostname)) return new Response('no permitido', { status: 403, headers: cors(o) });
    const r = await fetch(dest.toString(), { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36' }, redirect: 'follow', cf: { cacheTtl: 2 } });
    const base = r.url || dest.toString();
    const tipo = (r.headers.get('content-type') || '').toLowerCase();
    const esLista = /mpegurl|m3u8/.test(tipo) || /\.m3u8(\?|$)/i.test(new URL(base).pathname + (new URL(base).search ? '?' : ''));
    const h = new Headers(cors(o));
    if (esLista) {
      const txt = await r.text();
      const yo = url.origin + url.pathname + '?u=';
      const px = s => { try { return yo + encodeURIComponent(new URL(s, base).toString()); } catch (e) { return s; } };
      const out = txt.split('\n').map(l => {
        const t = l.trim();
        if (!t) return l;
        if (t.startsWith('#')) return l.replace(/URI="([^"]+)"/g, (m, s) => 'URI="' + px(s) + '"');
        return px(t);
      }).join('\n');
      h.set('Content-Type', 'application/vnd.apple.mpegurl');
      h.set('Cache-Control', 'no-store');
      return new Response(out, { status: r.status, headers: h });
    }
    h.set('Content-Type', r.headers.get('content-type') || 'video/mp2t');
    h.set('Cache-Control', 'public, max-age=30');
    return new Response(r.body, { status: r.status, headers: h });
  }
};
