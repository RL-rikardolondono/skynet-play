#!/usr/bin/env python3
"""Genera las páginas públicas para buscadores (Google, Bing) de SkyNet Play,
más sitemap.xml y robots.txt. Uso: python3 tools/seo_paginas.py"""
import json, html, os, datetime
from collections import Counter, defaultdict

DOM = 'https://skynetplaytv.com'
HOY = datetime.date.today().isoformat()
C = json.load(open('canales.json'))
S = json.load(open('series.json'))
R = json.load(open('radios.json'))
try: D = json.load(open('dramas.json'))
except Exception: D = []
try: O = json.load(open('originales/originales.json'))
except Exception: O = []
esc = html.escape

paises = Counter(c['p'] for c in C if c.get('p'))
grupos = defaultdict(list)
for c in C:
    if c.get('g') != 'Países': grupos[c['g']].append(c['n'])

CSS = """*{box-sizing:border-box}body{margin:0;background:#07080B;color:#eee;font:17px/1.6 'Public Sans',system-ui,sans-serif}
a{color:#FF4D5E}header,main,footer{max-width:960px;margin:auto;padding:20px}
header{display:flex;justify-content:space-between;align-items:center}header b{font:800 26px 'Barlow Condensed',sans-serif;letter-spacing:1px;color:#fff}
header b span{color:#D7263D}nav a{margin-left:14px;color:#ccc;text-decoration:none}
h1{font:800 clamp(32px,6vw,54px)/1.05 'Barlow Condensed',sans-serif;margin:30px 0 10px}h2{font:700 30px 'Barlow Condensed',sans-serif;margin-top:34px}
.cta{display:inline-block;background:#D7263D;color:#fff;padding:14px 26px;border-radius:8px;font-weight:700;text-decoration:none;margin:14px 0}
ul.cols{columns:2;padding-left:18px}@media(min-width:700px){ul.cols{columns:3}}footer{color:#888;font-size:14px;border-top:1px solid #222;margin-top:40px}"""

def pagina(ruta, titulo, desc, h1, cuerpo, ld=None):
    os.makedirs(ruta.strip('/') or '.', exist_ok=True)
    url = f'{DOM}/{ruta.strip("/")}/' if ruta.strip('/') else DOM + '/'
    ldj = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>' if ld else ''
    doc = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(titulo)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}"><meta name="theme-color" content="#07080B">
<meta property="og:type" content="website"><meta property="og:site_name" content="SkyNet Play">
<meta property="og:title" content="{esc(titulo)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{DOM}/img/compartir.jpg">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/icon-192.png">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Public+Sans:wght@400;700&display=swap" rel="stylesheet">
<style>{CSS}</style>{ldj}</head><body>
<header><a href="/" style="text-decoration:none"><b>SKYNET <span>PLAY</span></b></a>
<nav><a href="/television-en-vivo/">TV</a><a href="/radio-en-vivo/">Radio</a><a href="/podcasts/">Podcasts</a><a href="/series-y-peliculas/">Series</a><a href="/microdramas/">Microdramas</a><a href="/app/">App</a></nav></header>
<main><h1>{esc(h1)}</h1>{cuerpo}
<p><a class="cta" href="/">▶ Entrar a SkyNet Play</a></p></main>
<footer>SkyNet Play es un servicio de SkyNet Genesis · contacto@skynetgenesis.com · <a href="/terminos.html">Términos</a> · <a href="/privacidad.html">Privacidad</a></footer>
</body></html>"""
    open(os.path.join(ruta.strip('/'), 'index.html') if ruta.strip('/') else 'inicio-seo.html', 'w').write(doc)
    return url

urls = []
lista_p = ''.join(f'<li>{esc(p)} ({n} canales)</li>' for p, n in sorted(paises.items()))
lista_g = ''.join(f'<h2>{esc(g)}</h2><ul class="cols">' + ''.join(f'<li>{esc(n)}</li>' for n in sorted(set(v))[:40]) + '</ul>' for g, v in sorted(grupos.items(), key=lambda x: -len(x[1])))
urls.append(pagina('television-en-vivo', 'Televisión en vivo gratis por internet · SkyNet Play',
  f'Mire {len(C)} canales de televisión en vivo de {len(paises)} países: noticias, deportes, música, películas, niños y más. Gratis en su celular, computador o Smart TV.',
  'Televisión en vivo por internet',
  f'<p>SkyNet Play reúne <b>{len(C)} canales de televisión en vivo</b> de {len(paises)} países en una sola plataforma de streaming: noticias, deportes, música, cine, series, canales para niños, documentales, fe, cocina, motores y videojuegos. Funciona en el celular, el computador, la tablet y el televisor, sin antena ni cable.</p><h2>Canales por país</h2><ul class="cols">{lista_p}</ul>{lista_g}',
  {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Televisión en vivo", "url": f"{DOM}/television-en-vivo/", "isPartOf": {"@type": "WebSite", "name": "SkyNet Play", "url": DOM + "/"}}))
urls.append(pagina('radio-en-vivo', 'Radio en vivo por internet: emisoras de todo el mundo · SkyNet Play',
  f'Escuche {len(R)} emisoras de radio en vivo de América, Europa y el mundo: noticias, música, deportes y fe. Gratis y sin descargar nada.',
  'Radio en vivo por internet',
  f'<p>Escuche <b>{len(R)} emisoras de radio en vivo</b> organizadas por continente y país: radios nacionales, musicales, de noticias, deportivas y cristianas. Siga oyendo con la pantalla apagada y use el temporizador para dormir.</p><h2>¿Qué puede escuchar?</h2><ul><li>Radios públicas y nacionales</li><li>Música: salsa, vallenato, pop, rock, baladas, clásica, jazz</li><li>Noticias y deportes en vivo</li><li>Radios cristianas y de fe</li><li>Emisoras de Italia, España, Latinoamérica, Estados Unidos y más</li></ul>',
  {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Radio en vivo", "url": f"{DOM}/radio-en-vivo/"}))
urls.append(pagina('podcasts', 'Podcasts en español gratis · SkyNet Play',
  'Escuche podcasts en español en SkyNet Play: fe, liderazgo, historias y más, con reproductor propio. Pronto: publique su propio podcast con nosotros.',
  'Podcasts en español',
  '<p>En SkyNet Play puede escuchar podcasts en español con nuestro propio reproductor, en el celular, el computador o el televisor, y retomar cada episodio donde lo dejó.</p><h2>Además</h2><ul><li>Audiolibros clásicos en español</li><li>La Biblia en audio (Reina-Valera)</li><li>Radios en vivo de todo el mundo</li></ul>',
  {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Podcasts", "url": f"{DOM}/podcasts/"}))
ls = ''.join(f'<li>{esc(x["t"])}</li>' for x in S[:120])
urls.append(pagina('series-y-peliculas', 'Series, novelas y películas gratis en español · SkyNet Play',
  f'Más de {len(S)} series y novelas, cine clásico y películas libres en español, con capítulos ordenados y «seguir viendo».',
  'Series, novelas y películas',
  f'<p>Novelas latinas, series infantiles, documentales, clásicos de la televisión y cine en español, con temporadas, capítulos y la opción de seguir viendo donde se quedó.</p><h2>Algunas series y novelas</h2><ul class="cols">{ls}</ul>',
  {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Series y películas", "url": f"{DOM}/series-y-peliculas/"}))
lo = ''.join(f'<li><b>{esc(o["t"])}</b>: {esc(o.get("sinopsis",""))}</li>' for o in O)
urls.append(pagina('microdramas', 'Microdramas y novelas cortas en español · SkyNet Play',
  f'Más de {len(D) or 1900} microdramas y novelas cortas en español: romance, millonarios, venganza, familia. Además, SkyNet Originales.',
  'Microdramas y novelas cortas',
  f'<p>Historias completas en capítulos de pocos minutos, por categorías: romance, millonarios y CEO, venganza, bebés y familia, fantasía y acción.</p><h2>SkyNet Originales</h2><ul>{lo}</ul>',
  {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Microdramas", "url": f"{DOM}/microdramas/"}))

sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u in [DOM + '/'] + urls + [DOM + '/app/', DOM + '/terminos.html', DOM + '/privacidad.html']:
    sm += f'  <url><loc>{u}</loc><lastmod>{HOY}</lastmod></url>\n'
open('sitemap.xml', 'w').write(sm + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\nDisallow: /tools/\nDisallow: /db/\nDisallow: /android/\nSitemap: {DOM}/sitemap.xml\n')
print('\n'.join(urls))
