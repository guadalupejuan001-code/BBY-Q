"""Comparar tomografía con operadores conocidos. Todos los tiros se simulan."""
import os,sys,subprocess,tempfile,json,math,statistics,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'Genesis/Genesis/integration/genesis_skills'))
import verify_tomography_cases_i23 as t
from collections import Counter
rows=[(phase,k,*t.data(i,phase,k)) for phase in range(3)for k in ('estado','par','proceso')for i in range(1420,1430)]
scores={}
sha=hashlib.sha256()
with tempfile.TemporaryDirectory()as home:
    env={**os.environ,'HOME':home}
    subprocess.run(['bash',root/'REVERSE-33.sh','--aqui','--ayuda'],env=env,check=True,capture_output=True)
    for j in range(0,len(rows),15):
        chunk=rows[j:j+15];arg=json.dumps([x for _,_,x,y in chunk],separators=(',',':'))
        sha.update(arg.encode())
        res=subprocess.run(['bash',Path(home)/'REVERSE/iniciar','--tomografia',arg],env=env,text=True,capture_output=True,check=True)
        for (p,k,x,y),r in zip(chunk,json.loads(res.stdout),strict=True):
            item=scores.setdefault(str(p)+'-'+k,{'respuestas':Counter(),'distancias':[]})
            item['respuestas'][r['status']]+=1
            if r['status']=='answer':
                assert abs(r['traza']-1)<1e-8 and min(r['autovalores'])>=-1e-8 and r.get('error_traza_parcial',0)<1e-8
                a=r.get('choi_normalizada',r.get('densidad'))
                dist=math.dist([v for line in a for z in line for v in z],[v for line in y['rho']for z in line for v in z])
                item['distancias'].append(dist)
for v in scores.values():
    ds=v.pop('distancias')
    if ds:v.update(media=statistics.mean(ds),maxima=max(ds))
print(json.dumps(dict(simulados=len(rows),metrica='Distancia de Frobenius a la matriz conocida. Lotes 0 redondeo, 1 ruido de muestreo, 2 muestreo y calibración parcial.',sha256=sha.hexdigest(),lotes=scores),indent=2,ensure_ascii=False))
