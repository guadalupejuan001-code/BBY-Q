"""Generador privado del examen. Python 3. Ejecutar después de fijar el modelo."""
from itertools import product
from pathlib import Path
from collections import Counter
import json, random, hashlib

SEED = 894375106
rng = random.Random(SEED)

# Las funciones de referencia se mantienen fuera del motor y de sus entradas.
familias = {
    "balances lineales": [
        lambda a,b,c: 4*a - b + 2*c - 3,
        lambda a,b,c: 2*b + 5*c,
        lambda a,b,c: 7 - a - 4*b - 2*c,
        lambda a,b,c: 3*(b-c) + 4,
        lambda a,b,c: c - 3*a + 5*b,
        lambda a,b,c: 5*(a+b) - c - 2,
        lambda a,b,c: 2 - 4*c,
        lambda a,b,c: a - b + c + 6
    ],
    "interacciones cuadráticas": [
        lambda a,b,c: a*b + 2*c - 5,
        lambda a,b,c: a*a - b*c,
        lambda a,b,c: b*(a-c) + 4,
        lambda a,b,c: 2*a*c - 3*b,
        lambda a,b,c: c*c + 3*a + 1,
        lambda a,b,c: b*b + c*c - 2,
        lambda a,b,c: a*b + b*c + c*a,
        lambda a,b,c: (a-b)**2 + c,
    ],
    "distancias y extremos": [
        lambda a,b,c: abs(b-c) + a,
        lambda a,b,c: 3*abs(c) - 2*a + 1,
        lambda a,b,c: 2*min(a,b) + c,
        lambda a,b,c: max(c,b) - a - 1,
        lambda a,b,c: max(a,b,c) - min(a,b,c),
        lambda a,b,c: abs(a)+abs(b)+abs(c),
        lambda a,b,c: abs(a+b) - abs(c),
        lambda a,b,c: min(a,c)-max(b,c),
    ],
    "decisiones con umbral": [
        lambda a,b,c: b if a < 0 else c,
        lambda a,b,c: 2*a + (b if c >= 1 else -b),
        lambda a,b,c: max(0,b - 1) + c,
        lambda a,b,c: b-c if a >= 2 else b+c,
        lambda a,b,c: a*b if c < 0 else a+b,
        lambda a,b,c: c + 4*int(b > a) - 1,
        lambda a,b,c: c if b < a else a - c,
        lambda a,b,c: a + (1 if b+c > 0 else -1)
    ],
    "residuos y cocientes discretos": [
        lambda a,b,c: (a+b) % 3 + 2*c,
        lambda a,b,c: (b-c)//2 + a,
        lambda a,b,c: a if b%2 else c,
        lambda a,b,c: (a*b+c) % 5,
        lambda a,b,c: abs(b) % 4 - a,
        lambda a,b,c: (c%3)*(a-b),
        lambda a,b,c: (a+2*b-c)//4,
        lambda a,b,c: (a%2 + b%2 + c%2) * 3 - 2,
    ],
    "reglas compuestas de orden y distancia": [
        lambda a,b,c: sorted((a,b,c))[1],
        lambda a,b,c: max(abs(a-b),abs(b-c)),
        lambda a,b,c: (a-b)*(b-c) + abs(c),
        lambda a,b,c: (a+b)*(a-c)*(b+c),
        lambda a,b,c: min(abs(a),abs(b),abs(c)) - max(a,c),
        lambda a,b,c: max(a,b)*min(b,c) - c,
        lambda a,b,c: abs(a-b) + abs(b-c) - abs(a-c),
        lambda a,b,c: sum(abs(x-y) for x,y in ((a,b),(b,c),(c,a))) + b,
    ]
}

def universo(lo, hi):
    return [x for x in product(range(-hi,hi+1),repeat=3) if max(map(abs,x))>=lo]

def armar():
    funciones = [(grupo,fn) for grupo,lista in familias.items() for fn in lista]
    assert len(familias)==6 and all(len(lista)==8 for lista in familias.values())
    rng.shuffle(funciones)
    usados = set()
    lotes = []
    for etiqueta, cantidad,lo,hi in (("ajuste",14,0,5),("sondas",24,6,9),("examen",40,10,25)):
        universo_actual=universo(lo,hi)
        # Muestrear sin reemplazo incluso entre máquinas diferentes.
        rng.shuffle(universo_actual)
        lotes.append((etiqueta, cantidad, universo_actual,lo,hi))
    ids=rng.sample(range(10**10, 10**11),len(funciones))
    examen=[]
    for num,(grupo,fn) in zip(ids,funciones):
        caso={"id":str(num),"clase":grupo}
        for etiqueta,n,universo_actual,lo,hi in lotes:
            for _ in range(1000):
                xs=rng.sample(universo_actual,n)
                if any(not (min(t)<0<max(t)) for t in zip(*xs)): continue
                if len({fn(*x) for x in xs}) < 3: continue
                # Cada lote por sí solo distingue todas las referencias del examen.
                if len({tuple(f(*x) for x in xs) for _,f in funciones})!=48: continue
                break
            else: raise AssertionError("lote insuficiente")
            assert not usados.intersection(xs) and len(set(xs))==n
            assert all(lo<=max(map(abs,x))<=hi for x in xs)
            usados.update(xs)
            universo_actual[:]=[x for x in universo_actual if x not in usados]
            caso[etiqueta]=[[list(x),fn(*x)] for x in xs]
        examen.append(caso)
    assert len(usados)==48*(14+24+40)
    assert len(set(c["id"] for c in examen))==48
    assert list(Counter(c["clase"] for c in examen).values())==[8]*6
    return examen

if __name__=="__main__":
    path=Path(__file__).resolve().with_name("maquinas.json")
    datos=armar()
    contenido=(json.dumps(datos,ensure_ascii=False,separators=(',',':'))+'\n').encode('utf8')
    path.write_bytes(contenido)
    print("48 x (14 + 24 + 40) disjoint",hashlib.sha256(contenido).hexdigest())
