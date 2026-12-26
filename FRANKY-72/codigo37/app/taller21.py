"""Experimentos creativos. Inventar una variación y predecir la referencia son acciones distintas."""
from pathlib import Path
import sys,random,json,itertools
sys.path.insert(0,str(Path(__file__).resolve().parent))
from creatividad21 import (canon,vector,memoria_valida,Inventor,congelar,escribir,estimar,
    sugerencia,contraste,resumen_local,recordar,programa,exigir,Counter,salir,huella)
def cambios(e):
    if isinstance(e,int)or e[0]=='x':return
    op,*partes=e
    for op2 in {'+':['-','*'],'-':['+'],'*':['+'],'min':['max'],'max':['min'],
                '&':['^','|'],'^':['&'],'|':['^'],'>=':['<='],'<=':['>='],'//':['%'],'%':['//']}.get(op,[]):
        yield 'Sustituir '+op+' por '+op2,(op2,*partes)
    if op in ('>=','<='):
        t=partes[-1]
        for delta in (-1,1):
            yield 'Mover un límite una unidad',(op,partes[0],t+delta)
    if op=='si':yield 'Intercambiar las dos ramas',(op,partes[0],partes[2],partes[1])
    if op in ('*','//','+','-')and isinstance(partes[-1],int):
        z=partes[-1]
        if 0<abs(z)<1<<62:yield 'Duplicar una constante',(op,partes[0],2*z)
    for i,a in enumerate(partes):
        for s,v in cambios(a):yield s,(op,*partes[:i],v,*partes[i+1:])
def inventar_variantes(p,r):
    exigir(r is not None,'Primero necesito deducir una regla compatible.')
    e=congelar(r['arbol'])
    alternativas={};pruebas=[x for x,y in p];base=tuple(y for x,y in p)
    externa=sugerencia(p,[r])
    if externa and estimar(e,externa['entrada'])is not None:
        x=externa['entrada'];pruebas.append(x);base+=(estimar(e,x),)
    for nombre,a in cambios(e):
        resultados=tuple(estimar(a,x)for x in pruebas)
        if None in resultados or resultados==base or len(set(resultados))<2 or resultados in alternativas:continue
        dif=[i for i,(u,v)in enumerate(zip(base,resultados))if u!=v]
        j=dif[0]
        alternativas[resultados]=dict(idea=nombre,formula=escribir(a),entrada=pruebas[j],orig=base[j],variante=resultados[j],cambios=len(dif),total=len(pruebas))
    # Diversidad observable. Se evita devolver varias formas del mismo comportamiento.
    vistas=[base];elegidas=[]
    while alternativas and len(elegidas)<3:
        def distancia(m):
            return min(sum(u!=v for u,v in zip(m,q))for q in vistas)
        k=max(alternativas,key=distancia);vistas.append(k);elegidas.append(alternativas.pop(k))
    return dict(original=escribir(e),ideas=elegidas)
def sondas(p,rs):
    """Localizar transiciones en las predicciones y buscar desacuerdo entre propuestas."""
    if not rs:return None
    e=rs[0]['arbol']
    vistas={tuple(x)for x,y in p}
    limites=[(min(z),max(z)) for z in zip(*(x for x,y in p))]
    grupo=[a['arbol']for a in rs[:10]]
    vecinos=[]
    for razon,z in cambios(congelar(e)):
        if razon=='Mover un límite una unidad'and all(estimar(z,x)==y for x,y in p):
            if z not in grupo:vecinos.append(z)
    grupo=grupo[:7]+vecinos[:8]
    propuestas=set();d=len(limites);puntos=sorted(p)
    for x,y in puntos[::max(1,len(p)//17)][:20]:
        for i,(l,h) in enumerate(limites):
            def cambiar(v):return tuple(x[:i]+[v]+x[i+1:])
            for fin in (l,h):
                if fin==x[i]:continue
                if estimar(e,cambiar(fin))==y:continue
                a,b=x[i],fin
                while abs(a-b)>1:
                    c=(a+b)//2
                    if estimar(e,cambiar(c))==y:a=c
                    else:b=c
                for u in (a,b,a-1,a+1,b-1,b+1):
                    if l<=u<=h:propuestas.add(cambiar(u))
    if len({y for x,y in p})>4 or not propuestas:
        for x,y in puntos[::max(1,len(p)//17)][:20]:
            for i,(a,b) in enumerate(limites):
                for k in (a,b,(a+b)//2,x[i]-1,x[i]+1):
                    if a<=k<=b:propuestas.add(tuple(x[:i]+[k]+x[i+1:]))
    elegido=None
    for x in sorted(propuestas-vistas):
        votos=Counter(estimar(t,x)for t in grupo)
        if None in votos or len(votos)<2:continue
        clave=(len(grupo)**2-sum(n*n for n in votos.values()),-sum(abs(k)for k in x),x)
        if elegido is None or clave>elegido:elegido=clave
    if elegido:return dict(entrada=list(elegido[2]),discrepancia=True)
    return None
def taller(p,mem,observar,limite=12):
    p=list(p);hist=[]
    # Solo se admiten planes de otras tareas. Sin plan, la prueba de transferencia se abstiene.
    def planes():
        rs=Inventor(p).proponer(mem,True)
        if not rs:return []
        for r in list(rs):
            metodo=r['plan']
            if metodo[0]=='envolver':
                for modo in (0,1,2,3):
                    inv=Inventor(p);inv.intentar((*metodo[:-1],modo),True)
                    for z in inv.validas.values():
                        if z['arbol']not in [m['arbol']for m in rs]:rs.append(z)
        return rs
    rs=planes()
    inicial=rs[0]if rs else None
    for etapa in range(limite):
        q=sondas(p,rs)
        if not q:break
        x=q['entrada'];y=observar(x);a=estimar(rs[0]['arbol'],x)
        hist.append(dict(x=x,y=y,antes=a))
        p.append((x,y));rs=planes()
    return dict(inicial=inicial,final=rs[0]if rs else None,consultas=hist)
def dialogo():
    def pedir(x):
        print(canon(dict(medir=x)),flush=True)
        return json.loads(input())
    muestras,mem=json.loads(input())
    print(canon(taller(vector(muestras),memoria_valida(mem),pedir)),flush=True)
def local(modo,datos,op,mem):
    if modo in ('imaginar','sonda'):
        p=vector(datos);rs=Inventor(p).proponer(mem)
        if modo=='imaginar':return inventar_variantes(p,rs[0]if rs else None)
        return sondas(p,rs)or sugerencia(p,rs)or {'entrada':None}
    if modo=='repertorio':
        return [dict(nombre=salir(q['plan'][0]),clave=q['clave'],dimension=q['dimension'])for q in mem]
    return resumen_local(modo,datos,op,mem)
if __name__=='__main__':
    try:
        if sys.argv[1]=='taller':dialogo()
        else:
            datos,op,mem=json.loads(sys.stdin.read())
            r=local(sys.argv[1],datos,op,memoria_valida(mem))
            print(r if sys.argv[1]=='codigo'else canon(r))
    except (ValueError,TypeError,KeyError,IndexError,RecursionError,ArithmeticError)as exc:
        print('REVERSE · '+str(exc),file=sys.stderr);sys.exit(2)
