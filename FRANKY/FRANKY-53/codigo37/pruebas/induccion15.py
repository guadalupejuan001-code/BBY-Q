"""Recupera programas desde ejemplos. El motor no recibe nombres de operaciones."""
import sys
from ejecutar15 import ejecutar,ev,run,here,json,sha,compact
from curriculo15 import concepts
import random,collections
seed=151501 if len(sys.argv)==1 else int(sys.argv[1])
rng=random.Random(seed)
pool=[i for i,(_,terms,_) in enumerate(concepts)if '#'not in terms[0]]
mid=[i for i in pool if i<29]
def design(path,seed):
    r=random.Random(seed)
    seen=set()
    def sample():
        while True:
            x=[r.randint(-9,9)for _ in range(r.randrange(0,13))]
            if tuple(x)in seen:continue
            seen.add(tuple(x));y=x
            for i in path:y=concepts[i][0](y,None)
            if all(abs(v)<10**9 for v in (y if isinstance(y,list)else [y])):return [x,y]
    return dict(ajuste=[sample()for _ in range(9)],prueba=[sample()for _ in range(5)]),[sample()for _ in range(30)]
plans=[[i]for i in pool]
while len(plans)<75:
    size=rng.choice([2,3])
    p=rng.sample(mid,size-1)+[rng.choice(pool)]
    if p in plans:continue
    plans.append(p)
data=[];truth=[]
for j,p in enumerate(plans):
    inp,future=design(p,18000+j+(seed-151501)*1000);data.append(inp);truth.append(future)
script="""
import {aprenderPrograma} from './app/motor15.mjs';
import {emitir} from './app/emitir15.mjs';
import {readFileSync} from 'node:fs';
const queries=JSON.parse(readFileSync(0,'utf8'));
const out=queries.map(rows=>{
  const r=aprenderPrograma(rows);
  if(r.estado!=='validada')return {r};
  const files=Object.fromEntries(['python','js','c'].map(k=>[k,emitir(r.programa,k)]));
  return {r,files};
});
console.log(JSON.stringify(out));
"""
def synth(requests):
    return json.loads(run('node','--input-type=module','-e',script,data=compact(requests)))
pred=synth(data)
original=collections.Counter(i['r']['estado']for i in pred)
asks=[]
for _ in range(10):
    queue=[]
    for j,reply in enumerate(pred):
        r=reply['r']
        if r['estado']!='ambigua':continue
        q=r['consulta'];y=q
        for i in plans[j]:y=concepts[i][0](y,None)
        assert q not in [x for x,v in data[j]['ajuste']+data[j]['prueba']]
        data[j]['ajuste'].append([q,y])
        queue.append(j);asks.append(dict(indice=j,consulta=q,salida=y))
    if not queue:break
    for j,v in zip(queue,synth([data[j]for j in queue]),strict=True):pred[j]=v
# Las consultas adicionales se excluyen de la evaluación posterior.
for j,problem in enumerate(data):
    seen={tuple(x)for x,y in problem['ajuste']+problem['prueba']}
    truth[j]=[(x,y)for x,y in truth[j]if tuple(x)not in seen]
    i=0
    while len(truth[j])<30:
        _,more=design(plans[j],seed+30000+j+i);i+=1000
        for x,y in more:
            if tuple(x)not in seen and x not in [a for a,_ in truth[j]]:
                truth[j].append((x,y));break
logs=[];sources=[];bench=[];deferred=[]
for j,item in enumerate(pred):
    r=item['r']
    if r['estado']!='validada':deferred.append(dict(indice=j,objetivo=plans[j],decision=r));continue
    i=len(sources);sources.append(item['files'])
    logs.append(dict(indice=j,objetivo=plans[j],inferido=r,resultado={}))
    for x,y in truth[j]:bench.append((i,x,y))
errors,totals=ejecutar(sources,bench,logs)
report=dict(semilla=seed,antesDePreguntar=original,consultas=asks,problemas=len(data),ajustePorProblema=9,reservaPorProblema=5,pruebasPosteriores=30,aceptadas=len(sources),decisiones=collections.Counter(i['r']['estado']for i in pred),totales=totals,fallos=errors[:20],sha=sha(compact(data).encode()),resultados=logs,pendientes=deferred)
(ev/({151501:'induccion.json',151504:'induccion-contraste.json'}.get(seed,'induccion-reserva.json'))).write_text(json.dumps(report,indent=2,ensure_ascii=False))
print('Inducción',report['decisiones'],totals,errors[:2])
