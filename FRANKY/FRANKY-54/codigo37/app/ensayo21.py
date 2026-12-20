"""Simulación inversa en cajas enteras. Solo evalúa árboles del generador local."""
import heapq,sys,json,math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from creatividad21 import vector,Inventor,estimar,escribir,exigir,num,canon,memoria_valida
def intervalo(e,caja):
    if type(e)is int:return e,e
    op=e[0]
    if op=='x':return caja[e[1]]
    if op=='y':
        estados=[intervalo(q,caja)for q in e[1:]]
        if any(t and t[1]==0 for t in estados):return 0,0
        if all(t and t[0]>0 for t in estados):return 1,1
        return 0,1
    A=intervalo(e[1],caja)
    if A is None:return None
    a,b=A
    if op=='abs':return (0 if a<=0<=b else min(abs(a),abs(b))),max(abs(a),abs(b))
    if op=='no':return int(b==0),int(a==0)
    if op=='si':
        if a==b:return intervalo(e[2]if a else e[3],caja)
        u=intervalo(e[2],caja);v=intervalo(e[3],caja)
        return (min(u[0],v[0]),max(u[1],v[1]))if u and v else None
    B=intervalo(e[2],caja)
    if B is None:return None
    c,d=B
    if op=='+':return a+c,b+d
    if op=='-':return a-d,b-c
    if op=='min':return min(a,c),min(b,d)
    if op=='max':return max(a,c),max(b,d)
    if op=='>=':return int(a>=d),int(b>=c)
    if op=='<=':return int(b<=c),int(a<=d)
    if op=='*':
        z=[a*c,a*d,b*c,b*d];return min(z),max(z)
    if op=='//'and not c<=0<=d:
        z=[a//c,a//d,b//c,b//d];return min(z),max(z)
    if op=='%':
        if c>0:return 0,d-1
        if d<0:return c+1,0
    return None
def buscar(e,rangos,origen,objetivo,limite=14000):
    q=[];descartadas=0;visitadas=0;probadas=set()
    def agregar(c):
        nonlocal descartadas
        u=intervalo(e,c)
        if u and (objetivo<u[0]or objetivo>u[1]):
            descartadas+=math.prod(b-a+1 for a,b in c);return
        x=tuple(max(a,min(b,t))for (a,b),t in zip(c,origen))
        k=sum((z-v)**2 for z,v in zip(x,origen))
        heapq.heappush(q,(k,x,c))
    agregar(tuple(map(tuple,rangos)))
    def info():return dict(candidatas=math.prod(b-a+1 for a,b in rangos),espacios_recorridos=visitadas,entradas_probadas=len(probadas),excluidas_por_intervalos=descartadas)
    while q and visitadas<limite:
        k,x,c=heapq.heappop(q);visitadas+=1
        if x not in probadas:
            probadas.add(x)
            if estimar(e,x)==objetivo:return dict(**info(),estado='predicción',entrada=list(x),distancia2=k)
        i=max(range(len(c)),key=lambda j:c[j][1]-c[j][0])
        a,b=c[i]
        if a==b:continue
        medio=(a+b)//2
        for tramo in [(a,medio),(medio+1,b)]:agregar(c[:i]+(tramo,)+c[i+1:])
    return dict(**info(),estado='presupuesto agotado'if q else 'sin coincidencias para esta hipótesis')
def ensayar(datos,encargo,mem):
    p=vector(datos);d=len(p[0][0])
    exigir(type(encargo)is dict,'Indica meta, límites y origen opcional.')
    r=encargo['limites'];o=encargo.get('origen',[0]*d);t=encargo['meta']
    exigir(type(r)is list and len(r)==d and all(type(u)is list and len(u)==2 and all(num(j)for j in u)and u[0]<=u[1]for u in r),'Usa [mínimo,máximo] por dimensión.')
    exigir(num(t)and type(o)is list and len(o)==d and all(num(j)for j in o),'Objetivo u origen incorrecto.')
    inv=Inventor(p);rs=inv.proponer(mem)
    if not rs:return dict(estado='abstención')
    s=buscar(rs[0]['arbol'],r,o,t)
    s.update(hipotesis=escribir(rs[0]['arbol']),meta=t,comprobada=False)
    if 'entrada'in s:
        x=s['entrada'];votos=[estimar(a['arbol'],x)for a in rs]
        s['reglas_comparadas']=len(votos);s['coinciden']=votos.count(t)
        s['observada']=any(a==x for a,b in p)
        s['medir']=[x,'?']
    return s
if __name__=='__main__':
    try:
        datos,encargo,mem=json.load(sys.stdin)
        print(canon(ensayar(datos,encargo,memoria_valida(mem))))
    except (ValueError,IndexError,TypeError,KeyError,ArithmeticError,RecursionError)as err:
        print('REVERSE · '+str(err),file=sys.stderr);sys.exit(2)
