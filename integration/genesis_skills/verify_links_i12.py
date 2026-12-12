"""External course for relational induction. Not installed in the runtime."""
from pathlib import Path
import json
import random
import resource
import sys
import time

import links_i12 as model
import series_i11
import flow_i10
import induction_i9
from bbyq_i5 import Engine
from skill_graph import rights, digest
from continual_graph import checkpoint, inventory, walk, file_digest
from engine import index

SOURCE = rights('BBYQ-mapas-I12','own-synthetic',True)


def out(r,n):
    return {y for x,y in r if x==n}


def inc(r,n):
    return {x for x,y in r if y==n}


def all_from(r,start,reverse=False):
    # Course oracle uses a stack and a visited set.
    pending = [start]
    seen = set()
    while pending:
        v = pending.pop()
        for nxt in (inc if reverse else out)(r,v):
            if nxt not in seen:
                seen.add(nxt)
                pending.append(nxt)
    return seen


def lessons():
    # The instructor's argument order is the order in the lesson, independent
    # of the runtime's normalization of the relation names.
    return [
        ('III-13','analogia','rasgo conocido',
         'Buscar ejemplos que compartan algún rasgo con el actual y excluir los ya conocidos.',
         lambda s,a,b: {v for v,t in a if t in out(a,s)} - out(b,s)),
        ('III-26','previas','aplica retirada',
         'Recuperar habilidades que se aplican a la tarea, salvo las retiradas para ella.',
         lambda s,a,b: inc(a,s) - out(b,s)),
        ('IV-37','simbolos','significa',
         'Interpretar un símbolo a través de dos equivalencias dirigidas, del signo al alias y al significado.',
         lambda s,a,b: {v for t,v in a if t in out(a,s)}),
        ('V-15','diferencia','antes ahora',
         'Indicar miembros añadidos o retirados entre dos versiones de un conjunto.',
         lambda s,a,b: out(a,s)^out(b,s)),
        ('VI-04','reciprocidad','llama',
         'Identificar funciones que llaman directamente a la función inicial y reciben una llamada directa de ella.',
         lambda s,a,b: out(a,s)&inc(a,s)),
        ('VI-40','pruebas','usa cubre',
         'Seleccionar pruebas que cubren el módulo cambiado o cualquier consumidor directo o indirecto.',
         lambda s,a,b: {t for t,v in b if v in (all_from(a,s,True)|{s})}),
        ('VI-44','impacto','importa',
         'Encontrar los módulos que importan al modificado de forma directa o transitiva.',
         lambda s,a,b: all_from(a,s,True)),
        ('VI-46','dependencias','requiere',
         'Enumerar todos los requisitos directos e indirectos del componente inicial.',
         lambda s,a,b: all_from(a,s)),
        ('VII-18','integracion','necesita hecho',
         'Localizar los requisitos transitivos de un paso de integración sin constancia de finalización en ese paso.',
         lambda s,a,b: all_from(a,s)-out(b,s)),
        ('VIII-24','herencia','implica propiedad',
         'Inferir propiedades del concepto inicial y de los conceptos que implica directa o indirectamente.',
         lambda s,a,b: {v for t,v in b if t in (all_from(a,s)|{s})}),
        ('VIII-43','fuentes','consulta documenta',
         'Recuperar las fuentes que documentan algún concepto de la consulta.',
         lambda s,a,b: {v for v,t in b if t in out(a,s)}),
        ('X-14','bibliografia','cita leido',
         'Buscar las referencias de las obras citadas y excluir las ya leídas para esta revisión.',
         lambda s,a,b: {v for t,v in a if t in out(a,s)}-out(b,s)),
        ('X-15','documentos','tema',
         'Encontrar otros documentos con al menos un tema en común con el documento inicial.',
         lambda s,a,b: {v for v,t in a if t in out(a,s)}),
        ('XIV-16','responsables','encargo responsable',
         'Identificar a los responsables asignados a las tareas de un proyecto.',
         lambda s,a,b: {v for t,v in b if t in out(a,s)}),
        ('XV-03','clases','es subclase',
         'Obtener las clases de una entidad y sus superclases en una taxonomía explícita.',
         lambda s,a,b: out(a,s)|{v for t in out(a,s) for v in all_from(b,t)}),
        ('XVI-07','avisos','coordina notifica',
         'Reunir sin duplicados a quienes coordinan un equipo y a los destinatarios de sus avisos. Solo calcula la lista.',
         lambda s,a,b: inc(a,s)|out(b,s)),
        ('XVIII-01','escala','paso',
         'Identificar destinos cuya distancia mínima es de dos tramos en un mapa dirigido sin pesos.',
         lambda s,a,b: {v for t,v in a if t in out(a,s)}-out(a,s)),
        ('XIX-06','herramientas','admite disponible',
         'Elegir herramientas que admiten la tarea y figuran como disponibles para ella.',
         lambda s,a,b: inc(a,s)&out(b,s)),
        ('XIX-14','alternativas','opcion incompatible',
         'Revisar opciones de un plan y retirar las que se declaran incompatibles con él.',
         lambda s,a,b: out(a,s)-inc(b,s)),
        ('XIX-20','bloqueos','requiere terminado',
         'Encontrar las tareas que dependen de un requisito bloqueado, excepto las registradas como terminadas.',
         lambda s,a,b: all_from(a,s,True)-out(b,s)),
    ]


def oracle(task,case):
    rels = [case[k] for k in task[2].split()]
    s = case['inicio']
    return sorted(task[4](s,rels[0],rels[1] if len(rels)>1 else [])-{s})


def case(task,seed,n,style):
    r = random.Random(seed)
    ids = [f'n{i}' if n<28 else f'grupo {seed%97} · Ω-{i*31}' for i in range(n)]
    r.shuffle(ids)
    # Generate relations without consulting the expected answer.
    keys = task[2].split()
    start = ids[r.randrange(n)] if style%5 else ids[0]
    sample = {'inicio':start,**{k:[] for k in keys}}
    for i in range(1,n):
        j = i-1 if style%5==0 else r.randrange(i)
        key = keys[0] if style%5==0 else r.choice(keys)
        u,v = ids[j],ids[i]
        if style%5 and r.getrandbits(1): u,v=v,u
        sample[key].append([u,v])
    for k in keys:
        if style%5==0:
            if k!=keys[0]:
                sample[k].extend([[ids[i],ids[(i+2)%n]] for i in range(0,n,3)])
        else:
            count = (1, n//2, n, n*2, max(2,n//4))[style%5]
            for j in range(count):
                sample[k].append([r.choice(ids),r.choice(ids)])
        if n>=28 and style%3==0:
            sample[k].extend([[ids[0],ids[1]],[ids[1],ids[0]],[ids[0],ids[1]]])
        r.shuffle(sample[k])
    if style%2: sample = dict(reversed(list(sample.items())))
    return sample


def training(i,task):
    start = case(task,1358+i,3,0)
    pool = [case(task,971234+1000*i+j,4+j%9,j+1) for j in range(24)]
    return [[start,oracle(task,start)]],pool


def tests(i,task):
    def split(offset,sizes):
        result = []
        for j,n in enumerate(sizes):
            x = case(task,offset+1000*i+j,n,j)
            result.append([x,oracle(task,x)])
        return result
    return split(298634,[14+j%12 for j in range(24)]),split(621389,[32+2*j for j in range(32)])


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


def run(base,destination,folder):
    original = file_digest(base)
    start = time.monotonic()
    snap = checkpoint(base,destination)
    assert snap['skill']==765 and snap['event']==1972
    report = dict(before=snap,paths=[],operator=model.OP)
    restore = {}
    with Engine(destination) as g:
        report['start'] = flow_i10.progress(g)
        available = {v['code'] for v in flow_i10.progress(g,True)['items'] if v['level']=='exercise_only'}
        for i,task in enumerate(lessons()):
            code,name,keys,domain,_ = task
            assert code in available
            available.remove(code)
            assert not g.has('paths:'+name)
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
            assert rec['exam']['matched_nodes'] and rec['transfer']['matched_nodes']
            report['paths'].append(rec)
            restore[name] = exam+held
            print(code,name,rec['program'],len(queries),flush=True)
        assert len({tuple(r['program']) for r in report['paths']})==20
        report['end'] = flow_i10.progress(g)
    with Engine(base) as old, Engine(destination) as g:
        prev = {(t,k):h for t,k,_,h in walk(old)}
        after = {(t,k):h for t,k,_,h in walk(g)}
        assert prev.items()<=after.items()
        report['kept'] = len(prev)
        report['cold_rejections'] = len(restore)
        for name,cases in restore.items():
            assert model.use(g,name,[x for x,_ in cases])==[y for _,y in cases]
            assert model.command(g,'mapa',[name,'{}'])['status']=='abstain'
        report['reopened'] = sum(map(len,restore.values()))
        from verify_relations_i12 import verify
        report['independent_sql'] = verify(g)
        registry = index(g)
    report['after'] = inventory(destination)
    assert report['after']['skill']==785 and report['after']['event']==2012
    assert report['start']['partial']==107 and report['end']['partial']==127
    assert report['end']['complete']==0 and file_digest(base)==original
    report.update(elapsed_s=time.monotonic()-start,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('links-i12',report),('registry-i12',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('LINKS_I12_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Mantén activadas las comprobaciones')
    run(*(Path(v).resolve() for v in sys.argv[1:]))
