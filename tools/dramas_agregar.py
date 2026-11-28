"""Agrega microdramas nuevos a dramas.json.
Uso: python3 tools/dramas_agregar.py candidatos.json
candidatos.json = {"Nombre del canal": [{"id":..,"t":..,"d":segundos}, ...], ...}
Solo agrega videos de 12 min o más que no estén ya; limpia el título y pone la categoría."""
import json,re,sys,os
IA={'Mini drama de IA','DRAMAI TV','Corto-IA'}
R=[('Fantasía',r'lobo|alfa|drag[oó]n|princesa|magia|m[aá]gic|bruja|vampir|reencarn|renac|en el tiempo|despert[eéó]|inmortal|diosa|emperad|dinast|hada|sirena|zorro|cultiv|celestial|reino'),
('Acción y mafia',r'mafia|guerra|guerrer|soldad|general|coronel|asesin|mat[oó]n|matones|mata |artes marciales|maestro|secta|clan|sicari|luchador|campe[oó]n|exconvicto|prisi[oó]n|c[aá]rcel'),
('Bebés y familia',r'embaraz|beb[eé]|hij[oa]s?\b|ni[ñn][oa]|trillizos|gemel|mam[aá]|madre|pap[aá]|padre|abuel|suegr'),
('Venganza y traición',r'vengan|vengar|traici|traidor|humill|despreci|arrepent|ex ?espos|ex ?marido|ex ?novi|engañ|infiel|abandon'),
('Millonarios y CEO',r'\bceo\b|millonari|magnate|herede|\bric[oa]s?\b|riqueza|imperio|presidente|director|jef[ae]|multimill|fortuna|mansi[oó]n')]
def limpia(t):
    t=re.sub(r'【[^】]*】|\[[^\]]*\]','',t); t=re.sub(r'\s*[|｜].*$','',t); t=re.sub(r'#\S+','',t)
    t=re.sub(r'(?i)\b(drama completo|película completa|pelicula completa|completo|completa|full movie|en español|doblad[oa] al español|doblaje)\b','',t)
    t=re.sub(r'[\U0001F300-\U0001FAFF☀-➿️]','',t); return re.sub(r'\s{2,}',' ',t).strip(' -–—|:,.')[:140]
def cat(t,o):
    if o in IA: return 'Hechas con IA'
    for n,p in R:
        if re.search(p,t.lower()): return n
    return 'Romance'
base=os.path.join(os.path.dirname(__file__),'..','dramas.json')
D=json.load(open(base)); ya={d['id'] for d in D}; C=json.load(open(sys.argv[1])); n=0
for o,L in C.items():
    for x in L:
        if x['id'] in ya or x.get('d',0)<720: continue
        t=limpia(x['t'])
        if len(t)<8: continue
        D.insert(0,{'id':x['id'],'t':t,'o':o,'c':cat(t,o),'m':round(x.get('d',0)/60)}); ya.add(x['id']); n+=1
json.dump(D,open(base,'w'),ensure_ascii=False,separators=(',',':'))
print('agregados',n,'total',len(D))
