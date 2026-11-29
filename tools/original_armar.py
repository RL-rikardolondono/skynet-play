#!/usr/bin/env python3
"""Arma un SkyNet Original: corta las grabaciones por personaje, une las frases en orden,
agrega música de fondo y deja audio.mp3 + la entrada en originales/originales.json.

Uso: python3 tools/original_armar.py <id> <carpeta_wav>
En <carpeta_wav> debe haber, por cada voz, un archivo <voz>.wav con TODAS sus frases en orden
(separadas por pausas largas), o bien archivos sueltos <id>_<escena>_<linea>.wav.
"""
import json, sys, os, subprocess, wave
import numpy as np

RATE = 24000

def leer_wav(p):
    with wave.open(p) as w:
        sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    if sr != RATE:
        x = np.interp(np.arange(0, len(x), sr / RATE), np.arange(len(x)), x).astype(np.float32)
    return x

def recortar(x, umbral=0.012):
    a = np.where(np.abs(x) > umbral)[0]
    if not len(a): return x[:0]
    return x[max(0, a[0] - int(.05 * RATE)): a[-1] + int(.12 * RATE)]

def partir(x, n, min_sil=0.75):
    """Parte una grabación en n frases usando los silencios más largos."""
    win = int(0.02 * RATE)
    e = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same'))
    calla = e < 0.01
    # tramos de silencio
    tramos, i = [], 0
    while i < len(calla):
        if calla[i]:
            j = i
            while j < len(calla) and calla[j]: j += 1
            tramos.append((i, j)); i = j
        else: i += 1
    voz_ini = next((k for k in range(len(calla)) if not calla[k]), 0)
    voz_fin = len(calla) - next((k for k in range(len(calla)) if not calla[::-1][k]), 0)
    internos = [(a, b) for a, b in tramos if a > voz_ini and b < voz_fin]
    internos.sort(key=lambda t: t[1] - t[0], reverse=True)
    cortes = sorted(internos[:n - 1])
    if len(cortes) < n - 1 or (cortes and min(b - a for a, b in cortes) < min_sil * RATE * 0.5):
        raise SystemExit(f'No se pudo partir en {n} frases (pausas: {[round((b-a)/RATE,2) for a,b in internos[:n+2]]})')
    piezas, ini = [], voz_ini
    for a, b in cortes:
        piezas.append(recortar(x[ini:a + int(.1 * RATE)])); ini = b - int(.05 * RATE)
    piezas.append(recortar(x[ini:voz_fin]))
    return piezas

def partir_texto(x, textos):
    """Parte usando los silencios Y la longitud de cada frase (programación dinámica)."""
    n = len(textos)
    if n == 1: return [recortar(x)]
    win = int(0.02 * RATE)
    e = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, 'same'))
    calla = e < 0.01
    tramos, i = [], 0
    while i < len(calla):
        if calla[i]:
            j = i
            while j < len(calla) and calla[j]: j += 1
            tramos.append((i, j)); i = j
        else: i += 1
    voz_ini = next((k for k in range(len(calla)) if not calla[k]), 0)
    voz_fin = len(calla) - next((k for k in range(len(calla)) if not calla[::-1][k]), 0)
    cand = [(a, b) for a, b in tramos if a > voz_ini and b < voz_fin and (b - a) > 0.3 * RATE]
    import re
    from scipy.signal import find_peaks
    chars = [max(2, len(re.findall(r'[aeiouáéíóúü]+', t.lower()))) for t in textos]  # sílabas
    hop = int(0.01 * RATE)
    e2 = np.sqrt(np.convolve(x ** 2, np.ones(int(.03 * RATE)) / int(.03 * RATE), 'same'))[::hop]
    pk, _ = find_peaks(e2, height=0.02, distance=8, prominence=0.01)
    acum = np.concatenate([[0], np.cumsum(np.bincount(pk, minlength=len(e2)))])
    def picos(a, b): return acum[min(len(acum) - 1, b // hop)] - acum[min(len(acum) - 1, a // hop)]
    ritmo = max(1, picos(voz_ini, voz_fin)) / sum(chars)
    m = len(cand)
    INF = float('inf')
    def costo_seg(ini, fin, c):
        esp = c * ritmo
        return ((picos(ini, fin) - esp) / (esp + 2)) ** 2 * 4
    dp = [[INF] * m for _ in range(n - 1)]
    pr = [[-1] * m for _ in range(n - 1)]
    for j, (a, b) in enumerate(cand):
        dp[0][j] = costo_seg(voz_ini, a, chars[0]) - 0.8 * (b - a) / RATE
    for k in range(1, n - 1):
        for j, (a, b) in enumerate(cand):
            bono = - 0.8 * (b - a) / RATE
            for i2 in range(j):
                if dp[k - 1][i2] == INF: continue
                c = dp[k - 1][i2] + costo_seg(cand[i2][1], a, chars[k]) + bono
                if c < dp[k][j]: dp[k][j] = c; pr[k][j] = i2
    mejor, jb = INF, -1
    for j, (a, b) in enumerate(cand):
        if dp[n - 2][j] == INF: continue
        c = dp[n - 2][j] + costo_seg(b, voz_fin, chars[n - 1])
        if c < mejor: mejor, jb = c, j
    if jb < 0: raise SystemExit('No se pudo partir')
    cortes = []
    k, j = n - 2, jb
    while k >= 0: cortes.append(cand[j]); j = pr[k][j]; k -= 1
    cortes.reverse()
    piezas, ini = [], voz_ini
    for a, b in cortes:
        piezas.append(recortar(x[ini:a + int(.1 * RATE)])); ini = b - int(.05 * RATE)
    piezas.append(recortar(x[ini:voz_fin]))
    return piezas

def musica(seg, tono=0):
    """Fondo suave y original: acordes lentos con filtro, sin derechos de terceros."""
    t = np.arange(int(seg * RATE)) / RATE
    prog = [[146.83, 220, 293.66, 369.99], [123.47, 185, 246.94, 293.66], [98, 146.83, 196, 246.94], [110, 164.81, 220, 277.18]]
    out = np.zeros_like(t)
    dur = 8.0
    for k in range(int(seg / dur) + 1):
        ac = prog[k % 4]
        a, b = int(k * dur * RATE), int(min(seg, (k + 1) * dur + 2) * RATE)
        tt = t[a:b] - k * dur
        env = np.minimum(1, tt / 2.5) * np.minimum(1, np.maximum(0, (dur + 2 - tt) / 2.5))
        for f in ac:
            f *= 2 ** (tono / 12)
            out[a:b] += env * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt)) / len(ac)
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.05 * t)
    return (out * lfo * 0.06).astype(np.float32)

def main():
    oid, carpeta = sys.argv[1], sys.argv[2]
    base = f'originales/{oid}'
    g = json.load(open(f'{base}/guion.json'))
    V = g['voces']
    # frases por voz en orden de aparición
    orden = {}
    for si, s in enumerate(g['escenas']):
        for li, (p, _) in enumerate(s['lineas']):
            orden.setdefault(V[p], []).append((si, li, _))
    clips = {}
    for voz, lst in orden.items():
        f = os.path.join(carpeta, f'{voz}.wav')
        if os.path.exists(f):
            piezas = partir_texto(leer_wav(f), [t for _, _, t in lst])
            for (si, li, _), x in zip(lst, piezas): clips[(si, li)] = x
        else:
            for si, li, _ in lst:
                clips[(si, li)] = recortar(leer_wav(os.path.join(carpeta, f'{oid}_{si:02d}_{li}.wav')))
    # montaje
    pos = 1.2
    partes = [np.zeros(int(pos * RATE), np.float32)]
    escenas = []
    for si, s in enumerate(g['escenas']):
        e = {'ini': round(pos - (0.6 if si else 1.2), 2), 'lineas': []}
        for li, (p, txt) in enumerate(s['lineas']):
            x = clips[(si, li)]
            e['lineas'].append([p, txt, round(pos, 2), round(pos + len(x) / RATE, 2)])
            partes.append(x); pos += len(x) / RATE
            gap = 0.45
            partes.append(np.zeros(int(gap * RATE), np.float32)); pos += gap
        partes.append(np.zeros(int(0.9 * RATE), np.float32)); pos += 0.9
        escenas.append(e)
    voz = np.concatenate(partes)
    total = len(voz) / RATE + 2.5
    fondo = musica(total)
    mezcla = fondo.copy(); mezcla[:len(voz)] += voz * 0.95
    mezcla = np.clip(mezcla / max(1e-6, np.abs(mezcla).max()) * 0.92, -1, 1)
    tmp = f'/tmp/{oid}_mix.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((mezcla * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5', '-ac', '1', '-b:a', '64k', f'{base}/audio.mp3'], check=True)
    ent = {'id': oid, 't': g['t'], 'c': g['c'], 'sinopsis': g['sinopsis'], 'min': max(1, round(total / 60)),
           'gratis': g.get('gratis', False), 'escenas': escenas}
    pf = 'originales/originales.json'
    L = json.load(open(pf)) if os.path.exists(pf) else []
    L = [x for x in L if x['id'] != oid] + [ent]
    json.dump(L, open(pf, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{oid}: {total/60:.1f} min, {len(escenas)} escenas')

if __name__ == '__main__':
    main()
