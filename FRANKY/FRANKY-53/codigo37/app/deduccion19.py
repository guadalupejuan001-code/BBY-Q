"""REVERSE IA 19. Aprendizaje de modelos pequeños por observación.
No se ejecuta texto, código ni órdenes incluidos en la entrada.
"""
from fractions import Fraction
from pathlib import Path
from itertools import combinations,product
from math import gcd
import json,sys,operator,hashlib

class Falta(ValueError):
    """Faltan ejemplos, el espacio admitido no cubre el problema o hay ambigüedad."""

def exigir(cond,mensaje):
    if not cond:raise Falta(mensaje)
def entero(x,lo=-(1<<64),hi=(1<<64)-1):
    exigir(type(x)is int and lo<=x<=hi,'Entero fuera del dominio.')
    return x
def lista(x,lo=1,hi=1024):
    exigir(type(x)is list and lo<=len(x)<=hi,'Revisa el tamaño de la lista.')
    return x
def constante(xs):
    v=set(xs)
    exigir(len(v)==1,'Las observaciones no determinan un valor único.')
    return next(iter(v))
def canon(x):return json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def firma(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def ajustar_periodo(xs,copias=3):
    lista(xs,3,4096)
    for x in xs:entero(x)
    # Bordes del prefijo de la cadena. Admite un transitorio y un último ciclo truncado.
    for a in range(min(len(xs)//3,64)+1):
        s=xs[a:]
        pi=[0]*len(s)
        for i in range(1,len(s)):
            j=pi[i-1]
            while j and s[i]!=s[j]:j=pi[j-1]
            pi[i]=j+int(s[i]==s[j])
        p=len(s)-pi[-1]
        if len(s)>=copias*p and (not a or len(set(s[:p]))>1):
            exigir(len(set(s))>1,'Señal constante. Falta observar al menos un cambio.')
            return dict(tipo='periodo',inicio=xs[:a],patron=s[:p])
    raise Falta('No hay suficientes repeticiones de un patrón estable.')
def pulso(m,i):
    a=m['inicio'];p=m['patron']
    entero(i,0)
    return a[i]if i<len(a)else p[(i-len(a))%len(p)]

def lineal(pares):
    """Ajuste afín exacto por eliminación. Una variable por columna y un término libre."""
    lista(pares,2,512)
    d=len(lista(pares[0][0],1,10))
    t=[]
    for x,y in pares:
        lista(x,d,d)
        t.append([Fraction(entero(i))for i in x+[1,y]])
    for j in range(d+1):
        k=next((i for i in range(j,len(t))if t[i][j]),None)
        exigir(k is not None,'Faltan ejemplos linealmente independientes.')
        t[k],t[j]=t[j],t[k]
        t[j]=[v/t[j][j] for v in t[j]]
        for i in range(len(t)):
            if i==j or not t[i][j]:continue
            u=t[i][j];t[i]=[a-u*b for a,b in zip(t[i],t[j])]
    exigir(not any(r[-1] for r in t[d+1:]),'Los datos contradicen un modelo afín.')
    return dict(tipo='recta',coef=[[r[-1].numerator,r[-1].denominator]for r in t[:d+1]])
def recta(m,x):
    c=m['coef'];lista(x,len(c)-1,len(c)-1)
    y=sum(Fraction(a,b)*entero(t)for (a,b),t in zip(c,x+[1]))
    return int(y)if y.denominator==1 else [y.numerator,y.denominator]

def magnitudes(d,fase):
    for i in range(d):yield ('x',i,i,1)
    if fase>=2:
        for i,j in combinations(range(d),2):
            yield ('+',i,j,1);yield ('*',i,j,1)
        for i,j in product(range(d),repeat=2):
            if i!=j:
                for k in (1,2,3,4,8,16):yield ('-',i,j,k)
    if fase>=3:
        for i in range(d):
            for k in (2,4,8,16,32,64,128,256):yield ('%',i,i,k)
def magnitud(s,x):
    op,i,j,k=s
    if op=='x':return x[i]
    if op=='+':return x[i]+x[j]
    if op=='*':return x[i]*x[j]
    if op=='-':return x[i]-k*x[j]
    return x[i]%k
def aprender_condiciones(pares,fase=3):
    lista(pares,2,4096);d=len(lista(pares[0][0],1,5))
    pos=[];neg=[]
    for x,y in pares:
        exigir(type(y) in (int,bool)and y in (0,1),'Usa etiquetas binarias.')
        for t in lista(x,d,d):entero(t)
        (pos if y else neg).append(x)
    exigir(pos and neg,'Se requieren casos válidos e inválidos.')
    reglas={}
    for s in magnitudes(d,fase):
        v=[magnitud(s,x)for x in pos]
        falso=[magnitud(s,x)for x in neg]
        for cmp,umbral,op in (('>=',min(v),operator.lt),('<=',max(v),operator.gt)):
            mask=sum(1<<i for i,t in enumerate(falso)if op(t,umbral))
            if mask:reglas.setdefault(mask,[list(s),cmp,umbral])
    # Cubrir todos los falsos sin expulsar un solo positivo. Después eliminar redundancias.
    resta=(1<<len(neg))-1;sel=[]
    while resta:
        k=max(reglas,key=lambda t:(resta&t).bit_count(),default=0)
        exigir(k&resta,'Faltan predicados que separen las clases.')
        sel.append(k);resta &= ~k
        exigir(len(sel)<=32,'Se necesitan más de 32 condiciones.')
    for k in sel[::-1]:
        unido=0
        for t in sel:
            if t!=k:unido|=t
        if unido&k==k:sel.remove(k)
    return dict(tipo='guardas',variables=d,reglas=[reglas[k]for k in sel])
def admitir(m,x):
    for v in lista(x,m['variables'],m['variables']):entero(v)
    for f,c,k in m['reglas']:
        t=magnitud(f,x)
        if (t<k if c=='>=' else t>k):return False
    return True

def xor_all(a):
    r=0
    for x in a:r^=x
    return r
def acumulado(op,a):
    return sum(a)if op=='suma' else xor_all(a)
def ajustar_bucle(pares,fase=3):
    """Busca inicio, final, reducción modular, signo y sesgo en bloques transformados."""
    exigir(2<=len(pares)<=256,'Usa de 2 a 256 bloques.')
    n=len(pares[0][0]);exigir(3<=n<=4096,'Tamaño de bloque inesperado.')
    exigir(all(len(a)==len(b)==n for a,b in pares),'Tamaños incompatibles.')
    dif=[i for i in range(n)if any(x[i]!=y[i]for x,y in pares)]
    fijos={str(j):pares[0][1][j] for j in dif if len({y[j]for _,y in pares})==1}
    j=constante(i for i in dif if str(i)not in fijos)
    sol=[]
    for op in ('xor','suma'):
        for s in ([1,-1]if fase>=2 and op=='suma'else[1]):
            for ini in range(4 if fase>1 else 1):
                for fin in range(max(ini+1,n-(8 if fase==3 else 1)),n+1):
                    if j<fin and j>=ini:continue
                    # Se expresa el sesgo sobre los bytes de entrada sin reescribir.
                    if any(ini<=int(i)<fin for i in fijos):continue
                    valores={(y[j]-s*acumulado(op,x[ini:fin]))&255 for x,y in pares}
                    if len(valores)==1:sol.append([op,s,ini,fin,valores.pop()])
    op,s,i,k,b=constante(tuple(z)for z in sol)
    return dict(tipo='bucle',n=n,fijos=fijos,destino=j,operador=op,signo=s,desde=i,hasta=k,sesgo=b)
def reducir(m,x):
    exigir(len(x)==m['n'],'Longitud incorrecta.')
    y=bytearray(x)
    for i,v in m['fijos'].items():y[int(i)]=v
    y[m['destino']]=(m['sesgo']+m['signo']*acumulado(m['operador'],x[m['desde']:m['hasta']]))&255
    return bytes(y)

def ajustar_campos(pares,bits=64,saturar=True):
    exigir(3<=len(pares)<=256,'Faltan observaciones de capacidad.')
    n=len(pares[0][1]);exigir(1<=n<=4096 and all(len(y)==n for x,y in pares),'Bloques distintos.')
    for x,y in pares:entero(x,0,(1<<bits)-1)
    firmas={}
    for ancho in ([bits]+list(range(1,bits)) if saturar else [bits]):
        for j in range((ancho+7)//8):
            clave=bytes((min(x,(1<<ancho)-1)>>(8*j))&255 for x,_ in pares)
            firmas.setdefault(clave,[]).append((j,ancho))
    mapa={};fijo={}
    for i in range(n):
        k=bytes(y[i]for x,y in pares)
        if len(set(k))==1:
            if k[0]:fijo[str(i)]=k[0]
            continue
        exigir(k in firmas,'Ninguna proyección explica el byte '+str(i)+'.')
        j,ancho=constante(firmas[k])
        mapa[str(i)]=[j,ancho]
    exigir(mapa,'No se detectaron campos que cambien.')
    return dict(tipo='campos',n=n,mapa=mapa,fijos=fijo,bits=bits)
def campos(m,x):
    entero(x,0,(1<<m['bits'])-1);y=bytearray(m['n'])
    for i,a in m['fijos'].items():y[int(i)]=a
    for i,(j,b)in m['mapa'].items():y[int(i)]=(min(x,(1<<b)-1)>>(j*8))&255
    return bytes(y)

def aprender_maquina(abc,consulta,max_estados=64,sondear=False):
    """Cerrar una tabla de observaciones de Mealy con sufijos que distinguen estados."""
    lista(abc,2,16);exigir(len(set(abc))==len(abc),'Acciones repetidas.')
    cache={():()};A=range(len(abc))
    def leer(w):
        if w not in cache:
            exigir(len(cache)<120000 and len(w)<=192,'Límite de consultas alcanzado.')
            r=tuple(consulta(w));exigir(len(r)==len(w),'La respuesta debe incluir una salida por acción.')
            cache[w]=r
        return cache[w]
    testigos=[]
    S=[()];E=[(i,)for i in A];hist=[]
    def fila(s):return tuple(leer(s+e)[len(s):] for e in E)
    def prefijos():return list(dict.fromkeys(S+[s+(i,)for s in S for i in A]))
    while True:
        tabla={s:fila(s)for s in prefijos()}
        rep={}
        for s in S:rep.setdefault(tabla[s],s)
        if len(rep)>max_estados:raise Falta('Demasiados estados.')
        nuevo=next((s for s in tabla if tabla[s]not in rep),None)
        if nuevo is not None:S.append(nuevo);continue
        # Una fila cerrada no basta. Explorar sucesores desde TODAS las rutas de frontera.
        agregado=None
        for s,row in tabla.items():
            t=rep[row]
            if t==s:continue
            for i in A:
                a=fila(s+(i,));b=fila(t+(i,))
                if a!=b:
                    j=next(j for j in range(len(E))if a[j]!=b[j])
                    agregado=(i,)+E[j];break
            if agregado:break
        hist.append([len(rep),len(E),len(cache)-1])
        if agregado:
            exigir(agregado not in E,'Tabla inconsistente.')
            E.append(agregado);continue
        reps=list(rep.values())
        edges=[[[reps.index(rep[tabla[s+(i,)]]),leer(s+(i,))[-1]] for i in A]for s in reps]
        # La tabla puede estar cerrada por accidente si el primer pulso llega tarde.
        # Una discrepancia se convierte en un sufijo que separa dos estados previos.
        if sondear:
            sondeo=None
            for letra in A:
                w=(letra,)*min(160,max_estados*2)
                y=leer(w);ruta=[0]
                for j,l in enumerate(w):
                    nxt,v=edges[ruta[-1]][l]
                    if v!=y[j]:
                        for t in range(j):
                            suf=w[t+1:j+1]
                            u=reps[ruta[t]]+(w[t],);v=reps[ruta[t+1]]
                            if leer(u+suf)[-1]!=leer(v+suf)[-1]:
                                sondeo=suf;testigos.append([letra,j+1,len(suf)]);break
                        exigir(sondeo and sondeo not in E,'No se encontró una separación consistente.')
                        break
                    ruta.append(nxt)
                if sondeo:break
            if sondeo:E.append(sondeo);continue
        return dict(tipo='maquina',acciones=abc,arcos=edges,testigos=testigos,consultas=len(cache)-1,
                    profundidad=max(map(len,cache)),historia=hist,sufijos=[list(e)for e in E])
def simular(m,seq):
    e=0;r=[]
    for x in seq:
        if type(x)is str:
            exigir(x in m['acciones'],'Acción desconocida.')
            x=m['acciones'].index(x)
        e,v=m['arcos'][e][entero(x,0,len(m['acciones'])-1)];r.append(v)
    return r

def aprender_identidad(ejemplos,layout,check):
    """Componer campos, selección de bits por modo, constantes de puerto y reducción final."""
    exigir(4<=len(ejemplos)<=128,'Faltan muestras de unidad.')
    n=layout['n'];cambian={int(j)for j in layout['mapa']}|{int(j)for j in check['fijos']}|{check['destino']}
    plantillas={};selectores={}
    for puerto in sorted({a[1]for a,b in ejemplos}):
        filas=[(a[2],b)for a,b in ejemplos if a[1]==puerto]
        fijo={}
        for idx in range(n):
            if idx in cambian:continue
            vistos={b[idx]for m,b in filas}
            if len(vistos)==1:
                if next(iter(vistos)):fijo[str(idx)]=next(iter(vistos))
                continue
            # Inferir el origen del bit seleccionado sin asignar una palabra a cada modo.
            bases=set()
            for modo,b in filas:
                y=b[idx]
                if not y:continue
                exigir(not y&(y-1),'El campo no es una selección de un bit.')
                bases.add(modo-(y.bit_length()-1))
            base=constante(bases)
            exigir(all(b[idx]==(1<<(m-base)if base<=m<base+8 else 0)for m,b in filas),'Rango de modo ambiguo.')
            exigir(selectores.setdefault(str(idx),base)==base,'Los puertos no comparten selector.')
        plantillas[str(puerto)]=fijo
    m=dict(tipo='identidad',campos=layout,bucle=check,puertos=plantillas,selectores=selectores)
    exigir(all(identidad(m,*x)==y for x,y in ejemplos),'Falló la composición de las operaciones.')
    return m
def identidad(m,n,port,mode):
    entero(n,1,(1<<48)-1);entero(port,0,1);entero(mode,0,70)
    exigir(mode in [8,9,10,11,12,32,33,34,*range(64,71)],'Modo no cubierto en el ensayo.')
    exigir(str(port)in m['puertos'],'No hay muestras de ese puerto.')
    b=bytearray(campos(m['campos'],n))
    for i,v in m['puertos'][str(port)].items():b[int(i)]=v
    for i,o in m['selectores'].items():b[int(i)]=(1<<(mode-o)if o<=mode<o+8 else 0)
    return reducir(m['bucle'],b)

def balance(pares,nombres):
    lista(nombres,1,14);lista(pares,2,512);d=len(nombres)
    exigir(len(set(nombres))==d and all(type(s)is str and 0<len(s)<40 for s in nombres),'Nombres repetidos o inválidos.')
    for a,y in pares:
        for x in lista(a,d,d):entero(x,0)
        entero(y,0)
    omitidas=[j for j in range(d)if not any(x[j]for x,y in pares)]
    activas=[j for j in range(d)if j not in omitidas]
    posibles=[]
    for n in range(1,len(activas)+1):
        for idx in combinations(activas,n):
            if all(sum(x[i]for i in idx)==y for x,y in pares):posibles.append(idx)
            if len(posibles)>1:raise Falta('Dos balances compatibles. Cambia un contador por separado.')
    return dict(tipo='balance',nombres=nombres,indices=list(constante(posibles)),sinEfectoObservado=omitidas)
def calcular(m,x):
    for v in lista(x,len(m['nombres']),len(m['nombres'])):entero(v,0)
    exigir(not any(x[i]for i in m['sinEfectoObservado']),'Columna antes inactiva. Se necesita recalibrar.')
    return sum(x[i]for i in m['indices'])
def recuperar(m,x,total):
    lista(x,len(m['nombres']),len(m['nombres']));entero(total,0)
    i=constante(j for j,z in enumerate(x)if z is None)
    exigir(i in m['indices'],'La incógnita no participa en el balance.')
    x=x.copy();x[i]=0
    return entero(total-calcular(m,x),0)

def ident(n):return [[int(i==j)for j in range(n)]for i in range(n)]
def mm(a,b,mod):return [[sum(i*j for i,j in zip(x,y))%mod for y in zip(*b)]for x in a]
def mv(a,x,m):return [sum(i*j for i,j in zip(row,x))%m for row in a]
def matriz_pot(a,n,M):
    t=ident(len(a))
    while n:
        if n&1:t=mm(a,t,M)
        n>>=1
        if n:a=mm(a,a,M)
    return t
def derivar(f,M):
    return [[(x-int(i==j))%M for j,x in enumerate(row)]for i,row in enumerate(f)]
def ajustar_transicion(pares,bits=64):
    """Eliminación por unidades impares en el anillo de enteros módulo 2^w."""
    M=1<<entero(bits,2,64);lista(pares,2,256)
    n=len(lista(pares[0][0],1,6));tabla=[]
    for a,b in pares:
        tabla.append([entero(x,0,M-1)for x in lista(a,n,n)+[1]+lista(b,n,n)])
    for j in range(n+1):
        i=next((i for i in range(j,len(tabla))if tabla[i][j]&1),None)
        exigir(i is not None,'Falta rango módulo dos. Prueba con el vector cero y cada vector unitario.')
        tabla[j],tabla[i]=tabla[i],tabla[j]
        inv=pow(tabla[j][j],-1,M)
        tabla[j]=[x*inv%M for x in tabla[j]]
        for i,r in enumerate(tabla):
            if i!=j and r[j]:tabla[i]=[(x-r[j]*z)%M for x,z in zip(r,tabla[j])]
    f=[list(x)for x in zip(*(row[n+1:]for row in tabla[:n+1]))]+[[0]*n+[1]]
    exigir(all(mv(f,a+[1],M)==b+[1]for a,b in pares),'La transformación afín queda refutada por una observación.')
    return f
def factor_movimiento(D,FD,M):
    """Resolver simultáneamente FD_ij = k D_ij (mod M), sin invertir pares."""
    a,s=0,1
    for u,v in zip(D,FD):
        for x,y in zip(u,v):
            g=gcd(x,M)
            if y%g:return
            t=M//g
            if t==1:continue
            b=(y//g*pow(x//g,-1,t))%t
            if (b-a)%min(t,s):return
            if t>s:a,s=b,t
    return a
def sintetizar(pares,bits=64,fase=3):
    F=ajustar_transicion(pares,bits);M=1<<bits
    D=derivar(F,M);FD=mm(F,D,M)
    k=factor_movimiento(D,FD,M)
    if fase==1:exigir(not any(any(r[:-1])for r in D),'El incremento depende de otro registro.')
    if fase<=2:exigir(k==1,'Los incrementos entre vueltas varían.')
    # Elección entre programas en el espacio de potencias del operador de diferencias.
    alternativas=['potencia'];mejor='potencia';grado=0
    v=D
    for j in range(1,7):
        if not any(any(row)for row in v):
            grado=j;alternativas.append('binomios');mejor='binomios';break
        v=mm(v,D,M)
    if k is not None:
        mejor={0:'estable',1:'lineal',2:'desplazamiento'}.get(k,'geometrica')
        alternativas.append(mejor)
    return dict(tipo='serie',bits=bits,F=F,D=D,k=k,programa=mejor,grado=grado,alternativas=alternativas)
def multiplicador(k,n,bits):
    if k==0:return int(n>0)
    if k==1:return n
    if k==2:return (1<<min(n,bits))-1
    M=1<<bits
    # Componer pares (potencia, suma geométrica) incluso si k-1 es par.
    r,base,paso=0,1,k
    while n:
        if n&1:r=(r*paso+base)%M
        base=base*(1+paso)%M;paso=paso*paso%M;n>>=1
    return r
def saltar(m,x,n):
    entero(n,0);bits=m['bits'];M=1<<bits
    for v in lista(x,len(m['F'])-1,len(m['F'])-1):entero(v,0,M-1)
    if not n:return x.copy()
    if m['k'] is not None:
        esc=multiplicador(m['k'],n,bits)
        delta=mv(m['D'],x+[1],M)
        return [(z+v*esc)%M for z,v in zip(x,delta)]
    if m['grado']:
        import math
        y=x.copy();v=x+[1]
        for j in range(1,min(m['grado'],n+1)):
            v=mv(m['D'],v,M);a=math.comb(n,j)
            y=[(p+a*t)%M for p,t in zip(y,v)]
        return y
    return mv(matriz_pot(m['F'],n,M),x+[1],M)[:-1]
def pisos(n,m,a,b):
    # Suma para i=0..n-1 de floor((a*i+b)/m).
    s=0
    while True:
        s+=n*(n-1)//2*(a//m)+n*(b//m)
        a%=m;b%=m;h=a*n+b
        if h<m:return s
        n,b=divmod(h,m);a,m=m,a
def vueltas(m,regs,lim,cuota):
    """Primera comparación sin signo r0 >= lim después del cuerpo o fin de cuota."""
    entero(cuota,1);M=1<<m['bits'];entero(lim,0,M-1)
    y=saltar(m,regs,1);x=regs[0];delta=(y[0]-x)%M
    if y[0]>=lim or cuota==1:return 1,'primera'
    if m['k'] in (1,2)and delta==0:return cuota,'sin avance'
    if m['k']==1:
        p=(lim-y[0]+delta-1)//delta
        if y[0]+p*delta<M:return min(cuota,p+1),'cociente'
        def hits(n):return pisos(n,M,delta,x+delta+M-lim)-pisos(n,M,delta,x+delta)
        if hits(cuota)==0:return cuota,'sin cruce'
        a,b=1,cuota
        while a<b:
            c=(a+b)//2
            if hits(c):b=c
            else:a=c+1
        return a,'cruce modular'
    if m['k']==2:
        if x<lim:
            t=((lim-x+delta-1)//delta).bit_length()
            if x+delta*((1<<t)-1)<M:return min(t,cuota),'longitud en bits'
        # F^w = F^(w+1). Nada puede cambiar después del ancho del registro.
        for t in range(2,min(cuota,m['bits'])+1):
            if (x+delta*((1<<t)-1))%M>=lim:return t,'cruce con desbordamiento'
        return cuota,'prefijo acotado'
    raise Falta('Salida condicional no certificada para este modelo. Indica un número fijo de vueltas.')
def hasta(m,x,lim,cuota):
    t,ruta=vueltas(m,x,lim,cuota);y=saltar(m,x,t)
    return dict(vueltas=t,antesDeUltima=saltar(m,x,t-1),despues=y,salio=y[0]>=lim,ruta=ruta)

def formula_d(row,nombres):
    terms=[]
    for c,z in zip(row,nombres+['1']):
        if c:terms.append((str(c)if z=='1'else z if c==1 else str(c)+'*'+z))
    return ' + '.join(terms) or '0'
def cpp(m):
    """Especializar las dos clases para el banco de 64 bits sin incrustar entradas observadas."""
    exigir(m['tipo']=='serie' and m['bits']==64 and m['k']in(1,2) and len(m['D'])==3,'No hay emisor C++ para esta clase.')
    def exp(r):
        return ' + '.join(str(c)+'ULL'+(' * '+x if x else '')for c,x in zip(r,['x','y',''])if c)or '0ULL'
    dx,dy=[exp(r)for r in m['D'][:2]]
    pref='''#include <cstdint>
using U=std::uint64_t;
using W=__uint128_t;
'''
    if m['k']==1:
        pref+='''
// Suma de cocientes por el algoritmo de Euclides. Los argumentos proceden de una progresión de 64 bits.
static W suma(W n, W a, W b){
 W mod=W(1)<<64, r=0;
 for(;;){
   r+=(n*(n-1)/2)*(a/mod)+n*(b/mod);
   a%=mod;b%=mod;
   W h=a*n+b;
   if(h<mod)return r;
   n=h/mod;b=h%mod;
   W aux=a;a=mod;mod=aux;
 }
}
static U factor(U n){return n;}
static U ubicar(U x,U d,U l,U q){
 const U p=x+d;
 if(p>=l || q==1)return 1;
 if(!d)return q;
 U t=(l-p-1)/d+1;
 if(W(p)+W(t)*d<(W(1)<<64))return t>=q?q:t+1;
 auto cruce=[=](U n){return suma(n,d,W(x)+d+(W(1)<<64)-l)>suma(n,d,W(x)+d);};
 if(!cruce(q))return q;
 U a=1,b=q;
 while(a<b){U m=a+(b-a)/2;if(cruce(m))b=m;else a=m+1;}
 return a;
}
'''
    else:
        pref+='''
static U factor(U n){return n>=64?~U(0):(U(1)<<n)-1;}
static U ubicar(U x,U d,U l,U q){
 if(x+d>=l || q==1)return 1;
 if(!d)return q;
 if(x<l){
   const U objetivo=(l-x-1)/d+1;
   const auto n=64u-unsigned(__builtin_clzll(objetivo));
   if(W(x)+W(d)*factor(n)<(W(1)<<64))return n<q?n:q;
 }
 // El multiplicador deja de cambiar al alcanzar el ancho del registro.
 for(U n=2;n<=64 && n<=q;n++)if(x+d*factor(n)>=l)return n;
 return q;
}
'''
    return pref+'''
// out contiene los dos valores previos a la última vuelta y después los dos finales.
extern "C" U resolver(U x,U y,U limite,U cuota,U* out){
 if(!cuota || !out)return 0;
 const U dx='''+dx+''',dy='''+dy+''';
 const U n=ubicar(x,dx,limite,cuota);
 out[0]=x+dx*factor(n-1);out[1]=y+dy*factor(n-1);
 out[2]=x+dx*factor(n);out[3]=y+dy*factor(n);
 return n;
}
'''

def hexbytes(s):
    exigir(type(s)is str and len(s)<=8192,'Usa un bloque hexadecimal.')
    return bytes.fromhex(s)
def pred(m,x):
    t=m['tipo']
    if t=='periodo':return pulso(m,x)
    if t=='recta':return recta(m,x)
    if t=='guardas':return admitir(m,x)
    if t=='bucle':return reducir(m,hexbytes(x)).hex()
    if t=='campos':return campos(m,x).hex()
    if t=='maquina':return simular(m,lista(x,0,4096))
    if t=='identidad':return identidad(m,*lista(x,3,3)).hex()
    if t=='balance':
        if isinstance(x,dict):return recuperar(m,x['valores'],x['total'])
        return calcular(m,x)
    if t=='serie':
        lista(x,2,3)
        return saltar(m,*x)if len(x)==2 else hasta(m,*x)
    raise Falta('No se reconoce la clase de modelo.')

def entrenar_usuario(a):
    exigir(type(a)is dict,'Se necesita un objeto JSON.')
    t=a['tipo'];e=lista(a['ajuste'],2,2048);pr=lista(a.get('prueba',[]),0,256)
    if t=='periodo':m=ajustar_periodo(e);vistas={canon(i)for i in range(len(e))}
    else:
        vistas=set()
        for p in e:
            lista(p,2,2);z=canon(p[0])
            exigir(z not in vistas,'Se repite un ejemplo de ajuste.');vistas.add(z)
        if t=='recta':m=lineal(e)
        elif t=='guardas':m=aprender_condiciones(e)
        elif t=='serie':
            m=sintetizar(e,a.get('bits',64))
            vistas={canon([x,1])for x,y in e}|vistas
        elif t=='balance':m=balance(e,a['columnas'])
        elif t=='bucle':m=ajustar_bucle([(hexbytes(x),hexbytes(y))for x,y in e])
        elif t=='campos':m=ajustar_campos([(x,hexbytes(y))for x,y in e],entero(a.get('bits',64),2,64))
        else:raise Falta('Elige periodo, recta, guardas, serie, balance, bucle o campos.')
    for p in pr:
        x,y=lista(p,2,2);clave=canon(x)
        exigir(clave not in vistas,'Repite una entrada ya usada. Cambia las pruebas de reserva.')
        vistas.add(clave)
        if t=='serie':
            lista(x,2,2);entero(x[1],1)
        real=pred(m,x)
        exigir(canon(real)==canon(y),'Falló la reserva para '+clave[:95]+'. No se ha guardado la hipótesis.')
    return m,dict(ajuste=len(e),reserva=len(pr),estado='superó la reserva'if pr else 'hipótesis sin reserva',huella=firma(m))
def explicar(m):
    t=m['tipo']
    if t=='serie':
        k=m['k'];bits=m['bits'];nombres=['r'+str(i)for i in range(len(m['F'])-1)]
        if k is None:return 'Salto por '+m['programa']+' módulo 2^'+str(bits)+'. F = '+canon(m['F'])
        fac={0:'1 si n > 0, 0 si n = 0',1:'n',2:'2^min(n, '+str(bits)+') − 1'}.get(k,'suma de las primeras n potencias de '+str(k)+' desde el exponente 0')
        return 'Programa · '+m['programa']+' · módulo 2^'+str(bits)+'\ng(n) = '+fac+'\n'+'\n'.join(z+'(n) = '+z+' + ('+formula_d(f,nombres)+') × g(n)' for z,f in zip(nombres,m['D']))+'\nRelación verificada en el modelo · F × (F − I) = '+str(k)+' × (F − I).'
    if t=='periodo':return 'Periodo de '+str(len(m['patron']))+' muestras tras '+str(len(m['inicio']))+' iniciales. Patrón '+canon(m['patron'])
    if t=='recta':return 'y = '+' + '.join(str(Fraction(a,b))+(' × x'+str(i)if i<len(m['coef'])-1 else '')for i,(a,b)in enumerate(m['coef'])if a) if any(a for a,b in m['coef'])else 'y = 0'
    if t=='guardas':
        v=[]
        for (op,i,j,k),c,x in m['reglas']:
            a='x'+str(i);b='x'+str(j)
            v.append({'x':a,'+':a+' + '+b,'*':a+' × '+b,'-':a+' − '+str(k)+' × '+b,'%':a+' % '+str(k)}[op]+' '+c+' '+str(x))
        return 'Deben cumplirse todas las condiciones.\n'+'\n'.join(v)
    if t=='maquina':return str(len(m['arcos']))+' estados a partir de '+str(m['consultas'])+' consultas. Acciones · '+', '.join(m['acciones'])
    if t=='balance':return 'Total = '+' + '.join(m['nombres'][i]for i in m['indices'])+'\nFuera de cobertura si cambian · '+', '.join(m['nombres'][i]for i in m['sinEfectoObservado'])
    if t=='bucle':return 'Se escribe '+canon(m['fijos'])+' y en el byte '+str(m['destino'])+' el resultado módulo 256 de '+str(m['sesgo'])+' + ('+str(m['signo'])+') × '+m['operador']+'(datos['+str(m['desde'])+':'+str(m['hasta'])+']).'
    if t=='campos':return 'Posición de salida → [byte de origen, límite en bits] · '+canon(m['mapa'])
    if t=='identidad':return 'Combino campos de capacidad, constantes del puerto y los bits de modo '+canon(m['selectores'])+'. Al final recalculo el sello.'
def ejecutar(argv,raw):
    b=json.loads((Path(__file__).resolve().parent/'datos/modelos19.json').read_text())
    modo=argv[0]
    if modo=='aprender' or modo=='propia':
        info=json.loads(raw);m,nota=entrenar_usuario(info)
        if modo=='propia':
            if argv[1]=='cpp':return cpp(m)
            return canon(pred(m,json.loads(argv[1])))
        return canon(dict(**nota,explicacion=explicar(m),modelo=m))
    k=argv[1]
    if k.isdigit():
        nombres={1:'pulso7',2:'reloj',3:'pantalla',4:'sello',5:'capacidad',6:'temporizador29',7:'unidad',8:'pasos',9:'rango',10:'doble'}
        exigir(int(k) in nombres,'Usa un nivel del 1 al 10.')
        k=nombres[int(k)]
    exigir(k in b,'Modelo desconocido. Usa /deduccion para ver la lista.')
    it=b[k];m=it['modelo']
    if modo=='cpp':return cpp(m)
    x=json.loads(raw)if raw else it['ejemplo']
    if k=='reloj':
        lista(x,2,2);entero(x[0],0,(1<<63)-1);entero(x[1],x[0],min(x[0]+8000000,(1<<63)-1))
    if k in ('pantalla','hpet'):
        for v in lista(x,m['variables'],m['variables']):entero(v,0,(1<<(32 if k=='pantalla'else 64))-1)
    y=pred(m,x)
    if modo=='json':return canon(dict(reto=k,nivel=it['nivel'],entrada=x,resultado=y,regla=explicar(m),modelo=m))
    lineas=['Nivel '+str(it['nivel'])+' · '+it['titulo']+' · '+k,it['nota'],explicar(m)]
    if m['tipo']=='serie':lineas+=['r0 = RAX, r1 = RDX. Usa [[r0,r1],n] o [[r0,r1],límite,cuota].']
    if m['tipo']=='balance':lineas+=['Orden · '+canon(m['nombres'])]
    lineas+=['Entrada · '+(canon(x)if len(canon(x))<300 else str(len(x)//2)+' bytes')]
    if type(y)is dict and 'vueltas'in y:
        lineas+=['Vueltas · '+str(y['vueltas'])+' · '+('salida'if y['salio']else 'cuota agotada'),'Ruta · '+y['ruta'],'Antes de la última · '+canon(y['antesDeUltima']),'Estado final · '+canon(y['despues'])]
    elif type(y)is str and len(y)>500:
        lineas+=['Bloque de '+str(len(y)//2)+' bytes. Primeros 16 · '+y[:32]+' · últimos 8 · '+y[-16:],'Para el bloque completo usa --deducir-json '+k]
    else:lineas+=['Resultado · '+canon(y)]
    return '\n'.join(lineas)
if __name__=='__main__':
    try:
        raw=sys.stdin.buffer.read(260001);exigir(len(raw)<=260000,'Entrada demasiado grande.')
        print(ejecutar(sys.argv[1:],raw))
    except (ValueError,KeyError,TypeError,IndexError,RecursionError,OverflowError,ZeroDivisionError)as err:
        print('No pude validar los datos. '+str(err)[:235],file=sys.stderr);sys.exit(2)

