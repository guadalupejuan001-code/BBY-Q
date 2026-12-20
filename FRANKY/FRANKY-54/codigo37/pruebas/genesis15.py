from ejecutar15 import ejecutar,ev,run,here,generate,json,sha,compact
keys=json.loads(run('node','--input-type=module','-e',"import {programables}from './app/traductor15.mjs';console.log(JSON.stringify(programables))"))
sources=generate(['genesis '+k for k in keys])
assert len(keys)==448 and all('error'not in v for v in sources)
ref=json.loads((here/'pruebas/referencia.json').read_bytes())
bench=[];log=[]
for i,k in enumerate(keys):
    log.append(dict(id=k,pruebas=len(ref[k]),resultado={}))
    for x,(s,y)in ref[k]:
        assert s=='answer'and isinstance(x,list)
        bench.append((i,x,y))
assert len(bench)==14170
errors,totals=ejecutar(sources,bench,log)
print('Genesis',totals,errors[:2])
(ev/'genesis.json').write_text(json.dumps(dict(fichas=len(keys),entradas=len(bench),shaCasos=sha(compact(bench).encode()),totales=totals,errores=errors[:30],detalle=log),ensure_ascii=False,indent=2))
assert not errors
