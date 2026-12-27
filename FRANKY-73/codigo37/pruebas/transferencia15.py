"""Evalúa el código generado con entradas que no se muestran al sintetizador."""
from pathlib import Path
import sys,json,random,tempfile,subprocess as sp,hashlib,csv,collections
here=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(here))
from curriculo15 import concepts
ev=here.parent/'Evidencia15'
def run(*args,data='',cwd=here,timeout=90):
    r=sp.run(args,cwd=cwd,input=data,text=True,capture_output=True,timeout=timeout)
    if r.returncode:raise RuntimeError(str(args)[:180]+' '+r.stderr[:1200])
    return r.stdout
def sha(b):return hashlib.sha256(b).hexdigest()
def compact(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def generate(prompts):
    return json.loads(run('node','pruebas/generar15.mjs',data=compact(prompts)))
def opnames():
    return json.loads(run('node','--input-type=module','-e',"import {operaciones}from './app/motor15.mjs';console.log(JSON.stringify(Object.keys(operaciones)))"))
names=opnames()
def parse(phrases):
    out=generate([v['texto']for v in phrases])
    log=[]
    for v,a in zip(phrases,out,strict=True):
        expected=names[v['clase']]
        status='acierto'if len(a.get('ops',[]))==1 and a['ops'][0]['op']==expected else ('abstención'if 'error'in a else 'error')
        log.append(dict(pedido=v['texto'],esperado=expected,clasificacion=status,observado=a.get('ops')))
    return dict(total=len(log),conteo=collections.Counter(z['clasificacion']for z in log),detalle=log)
phrases=json.loads((here/'pruebas/frases15.json').read_bytes())
phraseResult=parse(phrases)
(ev/'frases.json').write_text(json.dumps(phraseResult,ensure_ascii=False,indent=2))
print('Frases de desarrollo',phraseResult['conteo'],flush=True)
rng=random.Random(151214)
def fmt(path):
    return ', '.join(concepts[i][1][0].replace('#',str(k))for i,k in path)
targets=[[(i,7)]for i in range(len(concepts))]
nred=names.index('suma')
assert names[nred:]==['suma','cuenta','min','max','primero','ultimo','rango','racha','mcd']
while len(targets)<150:
    size=rng.randint(2,5)
    ops=rng.sample(range(nred),size-1)+[rng.randrange(len(names))]
    chosen=[(i,rng.choice([2,3,4,6,7,9]))for i in ops]
    if fmt(chosen) in [fmt(t)for t in targets]:continue
    targets.append(chosen)
def ref(path,x):
    for i,k in path:
        x=concepts[i][0](x,k)
        if any(abs(n)>10**9 for n in (x if isinstance(x,list)else [x])):return None
    return x
compiled=generate(list(map(fmt,targets)))
log=[];bench=[];sources=[]
for i,(d,r) in enumerate(zip(targets,compiled,strict=True)):
    if 'error'in r:
        print('ABSTENCIÓN',i,fmt(d),r['error']);continue
    match=[s['op'] for s in r['ops']]==[names[k]for k,n in d]
    if not match:print('DESVÍO',i,fmt(d),r['ops'])
    data=[];seen=set()
    def usable(v):
        y=ref(d,v)
        if y is not None and tuple(v)not in seen:
            seen.add(tuple(v));data.append((len(sources),v,y))
    for v in [[],[0],[-1],[1],[7,-7,7,-7,0,0],[18,12,-24,6],[2,2,-4,-4,-4,3,3],[9]*9,[-13,-8,-5,-3,-2,-1],list(range(-19,19))]:usable(v)
    while len(data)<36:usable([rng.randrange(-28,29)for _ in range(rng.randint(1,28))])
    bench+=data
    sources.append(r)
    log.append(dict(id=i,peticion=fmt(d),esperado=[names[k]for k,n in d],observado=r['ops'],estructura=match,pruebas=len(data),resultado={}))
print('Generadas',len(sources),'funciones por lenguaje',flush=True)
from ejecutar15 import ejecutar
errs,totals=ejecutar(sources,bench,log)
report=dict(semilla=151214,solicitudes=len(targets),generadas=len(sources),correctasEnEstructura=sum(r['estructura']for r in log),conVariasOperaciones=sum(len(r['esperado'])>1 for r in log),shaCasos=sha(compact(bench).encode()),totales=totals,fallos=errs[:20],detalle=log)
(ev/'transferencia.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(totals,'fallos',len(errs),flush=True)
assert not errs and len(sources)==len(targets) and all(r['estructura']for r in log)
