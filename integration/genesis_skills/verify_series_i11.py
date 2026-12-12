"""External instructors and held-out evaluations. Excluded from BBYQ.pyz."""
from pathlib import Path
from collections import defaultdict
from itertools import takewhile
import json, random, resource, sys, time
import series_i11 as model
import flow_i10
import induction_i9
from verify_sql_i11 import verify as independent_sql
from bbyq_i5 import Engine
from skill_graph import rights,digest
from continual_graph import checkpoint,inventory,walk,file_digest
from engine import index

SOURCE=rights('BBYQ-series-I11','own-synthetic',True)


def lessons():
    # All references use the complete prefix of original observations in a group.
    # The instructor is given neither the expression grammar nor any native state.
    return [
      ('II-06','evidencia','tema','validas minimo',
       'Detectar si aún faltan observaciones válidas para el mínimo que pide cada tema. 1 indica que faltan.',
       lambda r:int(sum(t['validas']for t in r)<r[-1]['minimo'])),
      ('II-10','objetivo','tarea','avance meta',
       'Calcular cuánto falta para la meta actual. El signo negativo indica cuánto se superó.',
       lambda r:r[-1]['meta']-sum(t['avance']for t in r)),
      ('II-11','aprendizaje','modelo','aciertos',
       'Seguir la ganancia de aciertos respecto a la primera evaluación de cada modelo con exámenes del mismo tamaño.',
       lambda r:r[-1]['aciertos']-r[0]['aciertos']),
      ('II-16','conclusion','hipotesis','favor contra',
       'Revisar si la evidencia acumulada a favor supera la contraria. El empate deja la hipótesis sin apoyo mayoritario.',
       lambda r:int(sum(t['favor']for t in r)>sum(t['contra']for t in r))),
      ('II-17','memoria','proceso','reserva libera capacidad',
       'Estimar la memoria disponible tras reservas y liberaciones por proceso, partiendo de cero ocupado. Usar una misma unidad.',
       lambda r:r[-1]['capacidad']+sum(t['libera'] for t in r)-sum(t['reserva'] for t in r)),
      ('V-11','dispersion','muestra','valor',
       'Medir la amplitud acumulada de cada muestra por la diferencia entre sus extremos.',
       lambda r:max(t['valor']for t in r)-min(t['valor']for t in r)),
      ('V-21','iteraciones','serie','aproximacion',
       'Medir el cambio absoluto entre aproximaciones consecutivas de cada serie. La primera da cero.',
       lambda r:abs(r[-1]['aproximacion']-r[max(0,len(r)-2)]['aproximacion'])),
      ('VI-41','regresion','prueba','pasa',
       'Detectar la transición de éxito (1) a fallo (0) de cada prueba. Una caída repetida solo se señala al inicio.',
       lambda r:int(len(r)>1 and r[-2]['pasa']==1 and r[-1]['pasa']==0)),
      ('VI-42','latencia','operacion','ms',
       'Medir los milisegundos de sobrecoste frente al mejor tiempo observado en la misma operación.',
       lambda r:r[-1]['ms']-min(t['ms']for t in r)),
      ('VII-15','git','archivo','altas bajas',
       'Seguir el saldo acumulado de líneas por archivo a partir de recuentos numéricos de Git, sin resolver renombrados.',
       lambda r:sum(t['altas']for t in r)-sum(t['bajas']for t in r)),
      ('VII-27','pico','equipo','activa cache',
       'Seguir el pico de uso conjunto de memoria activa y caché en cada equipo. Las dos cantidades deben ser disjuntas.',
       lambda r:max(t['activa']+t['cache']for t in r)),
      ('VIII-33','clasificacion','modelo','predicho real',
       'Contar aciertos acumulados de cada clasificador comparando sus etiquetas enteras con las observadas.',
       lambda r:sum(t['real']==t['predicho']for t in r)),
      ('X-12','reproduccion','experimento','resultado',
       'Identificar réplicas cuyo resultado entero difiere de la primera ejecución del mismo experimento.',
       lambda r:int(r[0]['resultado']!=r[-1]['resultado'])),
      ('X-22','error','sensor','lectura referencia',
       'Conservar el peor error absoluto observado entre lectura y referencia por sensor.',
       lambda r:max(abs(t['referencia']-t['lectura'])for t in r)),
      ('XI-01','desplazamiento','movil','velocidad tiempo',
       'Integrar desplazamiento firmado por móvil en intervalos con velocidad constante. Usar unidades compatibles.',
       lambda r:sum(t['tiempo']*t['velocidad']for t in r)),
      ('XIII-20','integridad','copia','original recibido',
       'Contar discrepancias consecutivas al comparar dos secuencias de palabras enteras alineadas. Una coincidencia reinicia la cuenta.',
       lambda r:sum(1 for _ in takewhile(lambda t:t['original']!=t['recibido'],reversed(r)))),
      ('XIV-07','presupuesto','partida','unidades precio limite',
       'Señalar cuándo el coste acumulado supera el límite actual de cada partida. Usar precios y límite en centavos.',
       lambda r:int(sum(t['precio']*t['unidades']for t in r)>r[-1]['limite'])),
      ('XIV-19','entregas','ruta','llegada prevista',
       'Medir la peor desviación de hora por ruta en minutos con un origen común. Si todas se adelantan, el máximo es negativo.',
       lambda r:max(t['llegada']-t['prevista']for t in r)),
      ('XIV-23','calidad','linea','defectos tolerancia',
       'Contar lotes que exceden su tolerancia por línea de producción. La igualdad es aceptable.',
       lambda r:sum(t['defectos']>t['tolerancia']for t in r)),
      ('XIX-22','paralelo','proyecto','rama1 rama2',
       'Estimar tiempo total por proyecto con dos ramas simultáneas por etapa y sincronización entre etapas, sin sobrecoste.',
       lambda r:sum(sorted([t['rama1'],t['rama2']])[-1]for t in r)),
    ]


def bounds(task):
    return {k:([-1000000,1000000]if k in ('aproximacion','valor','velocidad','referencia','lectura','resultado')
                else [0,1]if k=='pasa'else[0,1000000])for k in task[3].split()}


def oracle(task,rows):
    groups=defaultdict(list)
    results=[]
    for row in rows:
        history=groups[row[task[2]]]
        history.append(row)
        results.append(task[5](history))
    return results


def samples(task,seed,stage,widths):
    rng=random.Random(seed)
    _,name,key,fields,_,_=task
    limits=bounds(task)
    large=stage in ('reserva','extra')
    for n,width in enumerate(widths):
        count=1 if stage=='inicio' or stage=='opciones'and n==0 else rng.randint(2,9 if large else 4)
        identifiers=[f'{stage}-{n}-'+('Ω'if large else 'g')+str(i) for i in range(count)]
        rows=[]
        top=rng.randint(60,5000)if large else 9
        for j in range(width):
            who=rng.choice(identifiers)
            if large and n%3==0:who=identifiers[j%len(identifiers)]
            row={key:who}
            for field in fields.split():
                low,high=limits[field]
                row[field]=rng.randint(-top if low<0 else 0,min(top,high))
            if name in ('evidencia','objetivo','memoria','presupuesto'):
                field=fields.split()[-1]
                size=top**2 if name=='presupuesto' else top
                if name=='memoria':
                    row['libera']=rng.randint(0,min(top,row['reserva']+top//2))
                row[field]=rng.randint(0,min(1000000,size*rng.choice([1,2,3,5,8])))
            if name in ('clasificacion','integridad')and rng.random()<.49:
                a,b=fields.split()
                row[b]=row[a]
            if name=='reproduccion'and rows and rng.random()<.4:
                row['resultado']=next((t['resultado']for t in rows if t[key]==who),row['resultado'])
            if large and j%2:row=dict(reversed(list(row.items())))
            rows.append(row)
        yield rows


def training(i,task):
    offset=1009*i
    start=list(samples(task,119060+offset,'inicio',[13,11]))
    options=list(samples(task,490521+offset,'opciones',[9,7,13,10,12,8,15,12,16,8,11,13]))
    return [[x,oracle(task,x)]for x in start],options


def exams(i,task):
    offset=1009*i
    def partition(seed,stage,sizes):
        return [[x,oracle(task,x)]for x in samples(task,seed+offset,stage,sizes)]
    return (partition(260730+offset,'examen',[19+j%12 for j in range(24)]),
            partition(935127+offset,'reserva',[47+j%20 for j in range(30)]+[193,385]))


def lesson(i,task):
    initial,pool=training(i,task)
    observed=[]
    def answer(index):
        y=oracle(task,pool[index])
        observed.append([index,y])
        return y
    fitted=model.fit(initial,pool,answer,bounds(task))
    exam,held=exams(i,task)
    return fitted,exam,held,observed


def run(base,out,folder):
    before=file_digest(base)
    start=time.monotonic()
    snap=checkpoint(base,out)
    assert snap['skill']==745 and snap['event']==1932
    report=dict(before=snap,series=[])
    restore={}
    with Engine(out)as g:
        report['start']=flow_i10.progress(g)
        available={v['code']for v in flow_i10.progress(g,True)['items']if v['level']=='exercise_only'}
        for i,task in enumerate(lessons()):
            code,name,group,fields,domain,teacher=task
            assert code in available
            available.remove(code)
            assert not g.has('series:'+name)
            product,exam,held,observed=lesson(i,task)
            rec=model.publish(g,product,name,domain,SOURCE,[code],exam,held)
            assert rec['training']['longest']<rec['exam']['shortest']<rec['transfer']['shortest']
            assert rec['training']['questions']and rec['program'][0]==1
            report['series'].append(rec)
            restore[name]=exam+held
            print(code,name,len(observed),rec['program'],flush=True)
        assert len({tuple(r['program'])for r in report['series']})==20
        report['end']=flow_i10.progress(g)
    with Engine(base)as old,Engine(out)as g:
        original={(t,k):h for t,k,_,h in walk(old)}
        current={(t,k):h for t,k,_,h in walk(g)}
        assert original.items()<=current.items()
        report['kept']=len(original)
        for name,rows in restore.items():
            assert model.use(g,name,[x for x,y in rows])==[y for x,y in rows]
            assert model.command(g,'serie',[name,'[{}]'])['status']=='abstain'
        report['reopened']=sum(map(len,restore.values()))
        report["independent_sql"]=independent_sql(g)
        registry=index(g)
    report['after']=inventory(out)
    assert report['after']['skill']==765 and report['after']['event']==1972
    assert report['start']['partial']==87 and report['end']['partial']==107
    assert before==file_digest(base) and report['end']['complete']==0
    report.update(operator=model.OP,elapsed_s=time.monotonic()-start,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('series-i11',report),('registry-i11',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('SERIES_I11_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Mantén activadas las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
