"""External teachers and qualification. Excluded from the deployed runtime."""
from itertools import product
import sqlite3
from pathlib import Path
import json
import random
import resource
import sys
import time

import decision_i13 as model
import series_i11
import flow_i10
import induction_i9
from bbyq_i5 import Engine
from skill_graph import rights, digest
from continual_graph import checkpoint, inventory, walk, file_digest
from engine import index

SOURCE = rights('BBYQ-decisiones-I13','own-synthetic',True)


def lessons():
    # Instructor's arguments follow the lesson's column order. The learner
    # indexes columns separately and only sees the answers it requested.
    return [
        ('II-09','sesgo','muestra minimo tasa_a tasa_b afectados',
         'Marcar la mayor disparidad absoluta entre tasas con muestra suficiente. Si empatan, revisar la que afecta a más casos.',
         lambda u,v,x,y,z: (abs(x-y),z) if u>=v else None),
        ('II-13','revision','evidencia minimo meta resultado importancia',
         'Priorizar la mayor brecha entre meta y resultado con evidencia suficiente. Desempatar por mayor importancia.',
         lambda u,v,x,y,z: (x-y,z) if u>=v else None),
        ('II-14','metodo','tiempo tope facil dificil memoria',
         'Dentro del tiempo disponible, elegir el método con mejor rendimiento en su peor nivel de dificultad. Preferir menor memoria.',
         lambda u,v,x,y,z: (min(x,y),-z) if u<=v else None),
        ('III-25','repaso','dias intervalo fallos importancia duracion',
         'Entre repasos vencidos, maximizar fallos por importancia. Si empatan, elegir el más corto.',
         lambda u,v,x,y,z: (x*y,-z) if u>=v else None),
        ('III-28','retencion','viejo_despues viejo_antes nuevo_despues nuevo_antes coste',
         'Elegir la mayor mejora en tareas nuevas entre versiones que conservan la puntuación anterior en tareas viejas. Preferir menor coste.',
         lambda u,v,x,y,z: (x-y,-z) if u>=v else None),
        ('V-26','maximin','coste presupuesto pago_a pago_b preferencia',
         'Elegir la estrategia asequible con mayor pago mínimo ante dos respuestas posibles. Desempatar por mayor preferencia.',
         lambda u,v,x,y,z: (min(x,y),z) if u<=v else None),
        ('VI-09','optimizar','obtenido esperado referencia nuevo tamano',
         'Con resultado igual al esperado, maximizar el ahorro de tiempo frente a la referencia. Preferir menor tamaño.',
         lambda u,v,x,y,z: (x-y,-z) if u==v else None),
        ('VI-39','unitarias','real esperado entradas pasos ms',
         'Seleccionar el caso fallido con menor suma de entradas y pasos. Desempatar por menor tiempo en milisegundos.',
         lambda u,v,x,y,z: (-x-y,-z) if u!=v else None),
        ('VII-09','memoria','necesario libre lecturas escrituras latencia',
         'Entre opciones que caben en memoria, minimizar lecturas más escrituras y después latencia.',
         lambda u,v,x,y,z: (-x-y,-z) if u<=v else None),
        ('VII-30','respaldo','comprobados archivos fecha restauracion',
         'Con recuentos de verificación y archivos iguales, elegir la fecha más reciente y después la restauración más rápida.',
         lambda u,v,x,y,z: (x,-z) if u==v else None),
        ('VIII-32','ajuste','ram maximo perdida pasos',
         'Dentro del límite de RAM, minimizar la pérdida de validación y después los pasos de entrenamiento.',
         lambda u,v,x,y,z: (-x,-z) if u<=v else None),
        ('VIII-50','generalizacion','prueba minimo entrenamiento validacion parametros',
         'Con puntuación suficiente en prueba, minimizar la brecha absoluta entre entrenamiento y validación. Preferir menos parámetros.',
         lambda u,v,x,y,z: (-abs(x-y),-z) if u>=v else None),
        ('X-03','experimento','coste tope prediccion_a prediccion_b incertidumbre',
         'Dentro del presupuesto, buscar el experimento que más separe dos predicciones. Desempatar por menor incertidumbre.',
         lambda u,v,x,y,z: (abs(x-y),-z) if u<=v else None),
        ('X-11','control','tratamiento grupo base candidato muestra',
         'Buscar un grupo distinto al tratado con la media inicial más cercana a la de referencia. Preferir mayor muestra.',
         lambda u,v,x,y,z: (-abs(x-y),z) if u!=v else None),
        ('X-23','calibracion','muestras minimo error_a error_b dispersion',
         'Con suficientes muestras, minimizar el peor error de dos referencias y después la dispersión.',
         lambda u,v,x,y,z: (-max(x,y),-z) if u>=v else None),
        ('XII-30','mantenimiento','horas intervalo vibracion ruido antiguedad',
         'Priorizar revisiones vencidas por la mayor señal normalizada de vibración o ruido. Desempatar por mayor antigüedad.',
         lambda u,v,x,y,z: (max(x,y),z) if u>=v else None),
        ('XVI-16','tutoria','requisito nivel dificultad objetivo duracion',
         'Entre ejercicios cuyos requisitos se cumplen, elegir la dificultad más cercana al objetivo. Preferir el más corto.',
         lambda u,v,x,y,z: (-abs(x-y),-z) if u<=v else None),
        ('XIX-05','prioridad','minutos tope urgencia impacto plazo',
         'Dentro del tiempo disponible, maximizar la suma de urgencia e impacto. En empate, preferir el plazo más próximo.',
         lambda u,v,x,y,z: (x+y,-z) if u<=v else None),
        ('XIX-21','recursos','memoria disponible cpu gpu libres',
         'Entre configuraciones que caben en memoria, minimizar el pico de carga de CPU o GPU. Preferir más unidades libres.',
         lambda u,v,x,y,z: (-max(x,y),z) if u<=v else None),
        ('XIX-26','estrategia','riesgo limite beneficio coste certeza',
         'Exigir riesgo estrictamente inferior al límite. Maximizar beneficio menos coste y después certeza.',
         lambda u,v,x,y,z: (x-y,z) if u<v else None),
    ]


def values(task,row):
    seq = [row[k] for k in task[2].split()]
    if len(seq)==4:
        seq.insert(3,0)
    return seq


def oracle(task,case):
    scores = {r['id']:task[4](*values(task,r)) for r in case}
    best = max((v for v in scores.values() if v is not None),default=None)
    return sorted(k for k,v in scores.items() if v is not None and v==best)


def table(task,rows,rng):
    names = task[2].split()
    ids = list(range(len(rows)))
    rng.shuffle(ids)
    data = []
    for i,row in zip(ids,rows,strict=True):
        uid = f'X{i}' if len(ids)<=32 else f'prueba Ω · {i*31}'
        pairs = list(zip(names,row,strict=True))
        rng.shuffle(pairs)
        data.append(dict(id=uid,**dict(pairs)))
    return data


def training(i,task):
    rng = random.Random(130042+i)
    width = len(task[2].split())
    def draw(n,m):
        return table(task,[[rng.randrange(m) for _ in range(width)] for _ in range(n)],rng)
    first = [draw(4,2),draw(6,3)]
    pool = [draw(7+j,2+j%4) for j in range(24)]
    pool.extend(table(task,list(product(pair,repeat=width)),rng)
                for pair in [(0,1),(-2,2),(1,3),(-3,-1)])
    return [[x,oracle(task,x)] for x in first],pool


def challenge(task,n,seed,style):
    rng = random.Random(seed)
    width = len(task[2].split())
    low,high = [(0,10),(-4,5),(-1000000,1000000),(0,100),(111,113)][style%5]
    rows = [[rng.randint(low,high) for _ in range(width)] for _ in range(n)]
    for k,row in enumerate(rows):
        if k%3==0:
            row[0] = row[1]
    # Explicit edge cases. Exercise rejection, exact ties and secondary order.
    if style in (0,1,2,3,4):
        valid = style!=0
        u,v = next((a,b) for a,b in [(0,0),(0,1),(1,0)]
                   if (task[4](a,b,0,0,0) is not None)==valid)
        for k,row in enumerate(rows):
            row[:2] = [u,v]
            if style in (1,2,3):
                row[2:] = [seed%2000]*(width-2)
                if style!=1:
                    row[-1] = k if style==2 else k%3
            if style==4 and k%2:
                row[:2] = next([a,b] for a,b in [(0,0),(0,1),(1,0)]
                               if task[4](a,b,0,0,0) is None)
    if style==5 and n>1:
        rows[0][2:] = [-1000000]*(width-2)
        rows[1][2:] = [1000000]*(width-2)
    return table(task,rows,rng)


def tests(i,task):
    def split(offset,sizes):
        result = []
        for j,n in enumerate(sizes):
            x = challenge(task,n,offset+1000*i+j,j)
            result.append([x,oracle(task,x)])
        return result
    return split(661009,range(33,57)),split(120738,range(66,130,2))


def lesson(i,task):
    first,pool = training(i,task)
    queries = []
    def answer(index):
        y = oracle(task,pool[index])
        queries.append([index,y])
        return y
    product = model.fit(first,pool,answer)
    exam,transfer = tests(i,task)
    return product,exam,transfer,queries


# Independent ranking reference. SQL receives columns in lesson order.
SQL = {
    'sesgo':('u>=v','abs(y-x) DESC,z DESC'),
    'revision':('u>=v','x-y DESC,z DESC'),
    'metodo':('u<=v','min(y,x) DESC,z'),
    'repaso':('u>=v','x*y DESC,z'),
    'retencion':('u>=v','y-x,z'),
    'maximin':('u<=v','min(x,y) DESC,z DESC'),
    'optimizar':('u=v','y-x,z'),
    'unitarias':('u<>v','x+y,z'),
    'memoria':('u<=v','x+y,z'),
    'respaldo':('u=v','x DESC,z'),
    'ajuste':('u<=v','x,z'),
    'generalizacion':('u>=v','abs(x-y),z'),
    'experimento':('u<=v','abs(y-x) DESC,z'),
    'control':('u<>v','abs(y-x),z DESC'),
    'calibracion':('u>=v','max(y,x),z'),
    'mantenimiento':('u>=v','max(x,y) DESC,z DESC'),
    'tutoria':('u<=v','abs(y-x),z'),
    'prioridad':('u<=v','x+y DESC,z'),
    'recursos':('u<=v','max(x,y),z DESC'),
    'estrategia':('u<v','y-x,z DESC')
}


def sql(db,task,rows):
    where,order = SQL[task[1]]
    db.execute('DELETE FROM options')
    db.executemany('INSERT INTO options VALUES (?,?,?,?,?,?)',[(r['id'],*values(task,r)) for r in rows])
    return sorted(r[0] for r in db.execute(
        f'SELECT id FROM (SELECT id,dense_rank() OVER (ORDER BY {order}) AS pos FROM options WHERE {where}) WHERE pos=1'))


def verify(g,restore):
    db = sqlite3.connect(':memory:')
    db.execute('CREATE TABLE options(id TEXT PRIMARY KEY,u,v,x,y,z)')
    checked,extra = 0,0
    for i,task in enumerate(lessons()):
        name = task[1]
        for data,expected in restore[name]:
            assert sql(db,task,data)==expected
            checked += 1
        cases = [challenge(task,n,21214+i*200+j,j+5) for j,n in enumerate((1,2,3,257,1024))]
        actual = model.use(g,name,cases)
        for case,result in zip(cases,actual,strict=True):
            assert sql(db,task,case)==result
            extra += 1
    db.close()
    return dict(checked=checked,extra=extra)


def run(base,destination,folder):
    original = file_digest(base)
    start = time.monotonic()
    snap = checkpoint(base,destination)
    assert snap['skill']==785 and snap['event']==2012
    report = dict(before=snap,decisions=[],operator=model.OP)
    restore = {}
    with Engine(destination) as g:
        report['start'] = flow_i10.progress(g)
        available = {v['code'] for v in flow_i10.progress(g,True)['items'] if v['level']=='exercise_only'}
        for i,task in enumerate(lessons()):
            code,name,keys,domain,_ = task
            assert code in available
            available.remove(code)
            assert not g.has('choice:'+name)
            try:
                model.use(g,name,[{}])
            except ValueError as exc:
                assert 'desconocida' in str(exc)
            else:
                raise AssertionError('Respuesta en frío')
            product,exam,held,queries = lesson(i,task)
            rec = model.publish(g,product,name,domain,SOURCE,[code],exam,held)
            assert rec['training']['largest']<rec['exam']['smallest']<rec['transfer']['smallest']
            assert queries and rec['training']['questions'][-1]['after']==1
            assert rec['exam']['ties'] and rec['transfer']['ties']
            report['decisions'].append(rec)
            restore[name] = exam+held
            print(code,name,rec['program'],len(queries),flush=True)
        assert len({tuple(r['program']) for r in report['decisions']})==20
        report['end'] = flow_i10.progress(g)
    with Engine(base) as old, Engine(destination) as g:
        prev = {(t,k):h for t,k,_,h in walk(old)}
        after = {(t,k):h for t,k,_,h in walk(g)}
        assert prev.items()<=after.items()
        report['kept'] = len(prev)
        report['cold_rejections'] = len(restore)
        for name,cases in restore.items():
            assert model.use(g,name,[x for x,_ in cases])==[y for _,y in cases]
            assert model.command(g,'elegir',[name,'{}'])['status']=='abstain'
        report['reopened'] = sum(map(len,restore.values()))
        report['independent_sql'] = verify(g,restore)
        registry = index(g)
    report['after'] = inventory(destination)
    assert report['after']['skill']==805 and report['after']['event']==2052
    assert report['start']['partial']==127 and report['end']['partial']==147
    assert report['end']['complete']==0 and file_digest(base)==original
    report.update(elapsed_s=time.monotonic()-start,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('decisions-i13',report),('registry-i13',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('DECISIONS_I13_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Mantén activadas las comprobaciones')
    run(*(Path(v).resolve() for v in sys.argv[1:]))
