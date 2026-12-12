"""Independent window-function tests. Nothing here is imported by the runtime."""
import random
import sqlite3
import series_i11 as learner
from skill_graph import digest

# Fixed validation queries and synthetic rows only. No SQL from user input.
WINDOWS={
    'evidencia':'sum(validas) over w < minimo',
    'objetivo':'meta - sum(avance) over w',
    'aprendizaje':'aciertos - first_value(aciertos) over w',
    'conclusion':'sum(favor) over w > sum(contra) over w',
    'memoria':'capacidad - sum(reserva) over w + sum(libera) over w',
    'dispersion':'max(valor) over w - min(valor) over w',
    'iteraciones':'abs(aproximacion - lag(aproximacion,1,aproximacion) over w)',
    'regresion':'pasa=0 and lag(pasa,1,0) over w=1',
    'latencia':'ms - min(ms) over w',
    'git':'sum(altas) over w - sum(bajas) over w',
    'pico':'max(activa+cache) over w',
    'clasificacion':'sum(predicho=real) over w',
    'reproduccion':'resultado<>first_value(resultado) over w',
    'error':'max(abs(lectura-referencia)) over w',
    'desplazamiento':'sum(tiempo*velocidad) over w',
    'integridad':'sum(original<>recibido) over w',
    'presupuesto':'sum(unidades*precio) over w > limite',
    'entregas':'max(llegada-prevista) over w',
    'calidad':'sum(defectos>tolerancia) over w',
    'paralelo':'sum(max(rama1,rama2)) over w',
}


def challenge(name,layout,n,seed):
    rng=random.Random(seed)
    rows=[]
    for j in range(n):
        # A long gap, one continuous series and many one-shot categories.
        key=0 if n==193 else j if n==257 else 1 if j in (0,n-1) else rng.randrange(2,18)
        row={layout['group']:f'ñ-{key:03d}'}
        for field,(lo,hi)in zip(layout['fields'],layout['limits']):
            row[field]=rng.choice((lo,hi,0,1,rng.randint(lo,hi)))
        rows.append(row)
    return rows


def reference(name,layout,table):
    names=layout['fields']
    assert all(s.isascii()and s.isalnum()for s in names)
    cols=','.join('"' + k + '"' for k in names)
    placeholders=','.join('?'for _ in range(len(names)+2))
    window='order by pos rows between unbounded preceding and current row'
    base='data'
    group='category'
    if name=='integridad':
        base='(select *, sum(original=recibido) over (partition by category '+window+') as part from data)'
        group='category,part'
    db=sqlite3.connect(':memory:')
    try:
        db.execute('create table data(pos,category,'+cols+')')
        db.executemany('insert into data values('+placeholders+')',
            [(i,r[layout['group']],*(r[k]for k in names))for i,r in enumerate(table)])
        query='select '+WINDOWS[name]+' from '+base+' window w as (partition by '+group+' '+window+') order by pos'
        return [x for x, in db.execute(query)]
    finally:db.close()


def verify(g):
    results={}
    for i,name in enumerate(WINDOWS):
        layout=learner.get(g,name)['model']['layout']
        xs=[challenge(name,layout,n,831541+i*17+n)for n in (193,257,509)]
        ys=[reference(name,layout,x)for x in xs]
        got=learner.use(g,name,xs)
        assert got==ys,name
        results[name]=dict(rows=sum(map(len,ys)),series=len(xs),digest=digest([xs,ys]),passed=True)
    return results
