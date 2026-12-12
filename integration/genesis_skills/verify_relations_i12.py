"""Independent reference queries and graph fixtures. Only for evaluation."""
import random
import sqlite3
from contextlib import closing
import links_i12 as model
from skill_graph import digest

# m = anchor. A and B follow the literal relations indicated in each query.
PREFIX = """
WITH RECURSIVE
  src(n) AS (VALUES(:m)),
  lo(v) AS (SELECT y FROM a WHERE x=:m UNION SELECT a.y FROM a JOIN lo ON lo.v=a.x),
  hi(v) AS (SELECT x FROM a WHERE y=:m UNION SELECT a.x FROM a JOIN hi ON hi.v=a.y),
  sup(v) AS (SELECT y FROM a WHERE x=:m UNION SELECT b.y FROM b JOIN sup ON sup.v=b.x)
"""

QUERIES = {
 'analogia': ('rasgo conocido','SELECT t.x FROM a t JOIN a u USING(y) WHERE u.x=:m EXCEPT SELECT y FROM b WHERE x=:m'),
 'previas': ('aplica retirada','SELECT x FROM a WHERE y=:m EXCEPT SELECT y FROM b WHERE x=:m'),
 'simbolos': ('significa','SELECT k.y FROM a j JOIN a k ON j.y=k.x WHERE j.x=:m'),
 'diferencia': ('antes ahora','SELECT y FROM (SELECT 1 z,y FROM a WHERE x=:m UNION SELECT 2,y FROM b WHERE x=:m) GROUP BY y HAVING count(*)=1'),
 'reciprocidad': ('llama','SELECT y FROM a WHERE x=:m INTERSECT SELECT x FROM a WHERE y=:m'),
 'pruebas': ('usa cubre','SELECT x FROM b WHERE y=:m OR y IN hi'),
 'impacto': ('importa','SELECT v FROM hi'),
 'dependencias': ('requiere','SELECT v FROM lo'),
 'integracion': ('necesita hecho','SELECT v FROM lo EXCEPT SELECT y FROM b WHERE x=:m'),
 'herencia': ('implica propiedad','SELECT y FROM b WHERE x=:m OR x IN lo'),
 'fuentes': ('consulta documenta','SELECT b.x FROM b JOIN a USING(y) WHERE a.x=:m'),
 'bibliografia': ('cita leido','SELECT j.y FROM a k JOIN a j ON k.y=j.x WHERE k.x=:m EXCEPT SELECT y FROM b WHERE x=:m'),
 'documentos': ('tema','SELECT other.x FROM a seed JOIN a other USING(y) WHERE seed.x=:m'),
 'responsables': ('encargo responsable','SELECT b.y FROM a JOIN b ON a.y=b.x WHERE a.x=:m'),
 'clases': ('es subclase','SELECT v FROM sup'),
 'avisos': ('coordina notifica','SELECT x FROM a WHERE y=:m UNION SELECT y FROM b WHERE x=:m'),
 'escala': ('paso','SELECT y FROM a WHERE x IN (SELECT y FROM a WHERE x=:m) EXCEPT SELECT y FROM a WHERE x=:m'),
 'herramientas': ('admite disponible','SELECT x FROM a WHERE y=:m INTERSECT SELECT y FROM b WHERE x=:m'),
 'alternativas': ('opcion incompatible','SELECT y FROM a WHERE x=:m EXCEPT SELECT x FROM b WHERE y=:m'),
 'bloqueos': ('requiere terminado','SELECT v FROM hi EXCEPT SELECT y FROM b WHERE x=:m')
}


def reference(name,x):
    keys,q = QUERIES[name]
    with closing(sqlite3.connect(':memory:')) as db:
        db.execute('CREATE TABLE a(x TEXT, y TEXT)')
        db.execute('CREATE TABLE b(x TEXT, y TEXT)')
        for table,key in zip(['a','b'],keys.split()):
            db.executemany('INSERT INTO '+table+' VALUES (?,?)',x[key])
        stmt = PREFIX+',answer(v) AS ('+q+') SELECT DISTINCT v FROM answer WHERE v<>:m ORDER BY v'
        return [row[0] for row in db.execute(stmt,{'m':x['inicio']})]


def challenge(name,seed):
    rng = random.Random(seed)
    fields = QUERIES[name][0].split()
    result = []
    for n in (1,7,73,157,256):
        names = ['punto '+str(j)+' α' for j in range(n)]
        x = dict(inicio=names[0])
        for j,k in enumerate(fields):
            edges = []
            if n==7:
                edges = [[names[a],names[b]] for a,b in [(0,1),(1,0),(0,0),(3,4),(5,4),(1,2),(0,1)]]
            elif n==73:
                edges = [[names[i],names[i-1]] for i in range(1,n)]
            elif n==157:
                edges = [[names[i-1],names[i]] for i in range(n-1,0,-1)]
            elif n==256:
                edges = [[names[i],names[(i+1)%n]] for i in range(n)]
                edges += [[rng.choice(names),rng.choice(names)] for _ in range(3*n)]
            if j:
                edges = [[b,a] for a,b in reversed(edges)]
            x[k] = edges
        result.append(x)
    return result


def verify(g):
    results = {}
    for i,name in enumerate(QUERIES):
        rows = challenge(name,80235+i)
        predicted = model.use(g,name,rows)
        expected = [reference(name,x) for x in rows]
        assert predicted == expected, name
        results[name] = dict(cases=len(rows),matched_nodes=sum(map(len,expected)),digest=digest(expected),passed=True)
    return results
