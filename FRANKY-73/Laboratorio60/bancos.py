"""Cotejo independiente del intérprete de dos bancos históricos de FRANKY."""
import argparse,base64,gzip,hashlib,itertools,json,random,subprocess,time
from pathlib import Path
from collections import Counter
ap=argparse.ArgumentParser()
ap.add_argument('--semilla',type=int,default=859260)
ap.add_argument('--muestras',type=int,default=64)
op=ap.parse_args()
raiz=Path(__file__).resolve().parent.parent
datos=raiz/'codigo37/app/datos'
inicio=time.monotonic()
# Rasgos según las especificaciones públicas de las dos máquinas de listas.
def atributos(xs):
    n=len(xs)
    dif=[b-a for a,b in zip(xs,xs[1:])]
    moda=Counter(xs).most_common(1)
    return [xs[0] if xs else 0,xs[-1] if xs else 0,n,min(xs,default=0),max(xs,default=0),sum(xs),
            len(set(xs)),sum(x%2==0 for x in xs),sum(x>0 for x in xs),sum(x<0 for x in xs),
            moda[0][0] if moda else 0,sorted(xs)[(n-1)//2] if xs else 0,sum(x*x for x in xs),
            sum(map(abs,dif)),sum(x!=0 for x in dif),
            max((len(list(g)) for _,g in itertools.groupby(xs)),default=0),
            sum(i*x for i,x in enumerate(xs,1)),max(xs,default=0)-min(xs,default=0),
            sum(d>0 for d in dif),sum(d<0 for d in dif),sum(xs[::2])-sum(xs[1::2]),
            sum(x*y for x,y in zip(xs,xs[1:])),n-len(set(xs)),xs.count(0)]
def op2(k,a,b):
    if k=='+':return a+b
    if k=='-':return a-b
    if k=='*':return a*b
    if k=='max':return max(a,b)
    if k=='min':return min(a,b)
    if k=='dist':return abs(a-b)
    if k=='%':return (1 if a>=0 else -1)*(abs(a)%abs(b))
    raise ValueError(k)
def producir(arbol):
    k,a,*r=arbol
    if k=='f':return rasgos[a]
    if k=='k':return [a]*len(muestra)
    if k=='serie':return [sum(v*a**i for i,v in enumerate(reversed(z))) for z in muestra]
    u=producir(a)
    if k=='afin':return [v*r[0]+r[1] for v in u]
    if k=='abs':return list(map(abs,u))
    if k=='cuad':return [x*x for x in u]
    return [op2(k,x,y) for x,y in zip(u,producir(r[0]))]
def pieza(d):
    return json.loads(gzip.decompress(base64.b64decode(d)))
def tablas():
    for d in (datos/'banco38.b64').read_bytes().splitlines():
        yield 38,[(z[0],z[1]) for z in pieza(d)]
    yield 40, [('B'+str(n+1),z[0]) for n,z in enumerate(json.loads((datos/'inventos40.json').read_bytes())['programas'])]
r=random.Random(op.semilla)
muestra=[[],[0],[-8],[1,1,1],[-2,4,1,0,-5,4],[5,6,7,8],[7,-7,7,-7],[-1,-5,-12,-6]]
while len(muestra)<op.muestras:
    xs=[r.randint(-16,16) for _ in range(r.randint(1,12))]
    if xs not in muestra:muestra.append(xs)
rasgos=list(zip(*(atributos(xs) for xs in muestra)))
resultados={str(k):{'reglas':0,'pruebas':0,'coincidenTodas':0,'fallos':0,'sinResultado':0,'salidasSobreUnMillon':0,'reglasConSalidasSobreUnMillon':0} for k in (38,40)}
fallos=[]
def codigo(xs):return hashlib.sha256(','.join(str(x) if abs(x)<2**53 else 'x' for x in xs).encode()).hexdigest()
with subprocess.Popen(['node',str(raiz/'Laboratorio60/calcular.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as proc:
    proc.stdin.write(json.dumps(muestra))
    proc.stdin.close()
    for k,banco in tablas():
        pagina=json.loads(proc.stdout.readline())
        assert len(banco)==len(pagina)
        m=resultados[str(k)]
        for (id,arbol),(nombre,h,errores,fuera) in zip(banco,pagina):
            assert id==nombre
            esperados=producir(arbol)
            m['reglas']+=1
            m['pruebas']+=len(esperados)
            m['sinResultado']+=errores
            m['salidasSobreUnMillon']+=fuera
            if errores or fuera:m['reglasConSalidasSobreUnMillon']+=1
            if codigo(esperados)==h:m['coincidenTodas']+=1
            else:
                m['fallos']+=1
                if len(fallos)<20:fallos.append(id)
    assert not proc.stdout.read() and proc.wait()==0
print(json.dumps({'metodo':'Cada expresión se evaluó sobre las mismas listas en Node y en una implementación independiente de Python. Se comparó la huella de resultados por expresión. Una coincidencia prueba la ejecución en estas entradas, no la selección de la regla en lenguaje libre. Se cuentan por separado las salidas que superan el límite de un millón de los ejemplos de entrada. El diálogo admite como predicción cualquier entero seguro.','semilla':op.semilla,'muestras':muestra,'resultados':resultados,'primerasDiferencias':fallos,'segundos':round(time.monotonic()-inicio,1)},ensure_ascii=False,indent=1))
