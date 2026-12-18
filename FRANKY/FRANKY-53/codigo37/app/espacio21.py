"""Abstracción espacial de REVERSE IA 21. Álgebra y geometría con la biblioteca estándar."""
import math,sys,json,itertools,random
from pathlib import Path
EPS=1e-8
def exigir(c,m):
    if not c:raise ValueError(m)
def real(t):return type(t)in (float,int)and abs(t)<=10**9 and math.isfinite(t)
def punto(x,d=None):
    exigir(isinstance(x,(list,tuple))and 1<=len(x)<=6 and (d is None or len(x)==d) and all(map(real,x)),'Se necesitan coordenadas finitas de igual dimensión.')
    return list(x)
def puntos(z,d=None,lim=1024):
    exigir(isinstance(z,list)and 1<=len(z)<=lim,'Lista de puntos vacía o demasiado grande.')
    dim=len(punto(z[0],d));return [punto(x,dim)for x in z]
def mas(x,y):return [a+b for a,b in zip(x,y)]
def menos(x,y):return [a-b for a,b in zip(x,y)]
def escala(a,x):return [a*t for t in x]
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def norma(a):return math.sqrt(dot(a,a))
def normal(a):
    n=norma(a);exigir(n>EPS,'La dirección no puede ser nula.')
    return escala(1/n,a)
def media(a):return [sum(t)/len(a)for t in zip(*a)]
def identidad(n):return [[int(i==j)for j in range(n)]for i in range(n)]
def casi(a,b):return abs(a-b)<=1e-7+1e-10*max(abs(a),abs(b))
def igual(a,b):return len(a)==len(b)and all(casi(x,y)for x,y in zip(a,b))
def matriz(A,x):return [dot(row,x)for row in A]
def producto(A,B):return [[dot(u,v)for v in zip(*B)]for u in A]
def sistema(A,B):
    """Eliminación con pivoteo. Devuelve solución particular y direcciones libres."""
    n=len(A[0]);r=len(B[0]);m=[list(map(float,a+b))for a,b in zip(A,B)]
    piv=[];det=1.0
    for c in range(n):
        j=len(piv)
        if j==len(m):break
        i=max(range(j,len(m)),key=lambda i:abs(m[i][c]))
        if abs(m[i][c])<EPS:continue
        if i!=j:m[j],m[i]=m[i],m[j];det*=-1
        v=m[j][c];det*=v
        m[j]=[w/v for w in m[j]]
        for k in range(len(m)):
            if k==j:continue
            z=m[k][c]
            if z:m[k]=[a-z*b for a,b in zip(m[k],m[j])]
        piv.append(c)
    base=[]
    for c in range(n):
        if c not in piv:
            z=identidad(n)[c]
            for j,k in enumerate(piv):z[k]=-m[j][c]
            base.append(z)
    x=[[0.]*n for _ in range(r)]
    for j,k in enumerate(piv):
        for i in range(r):x[i][k]=m[j][n+i]
    if any(not igual(matriz(x,u),v)for u,v in zip(A,B)):x=None
    return x,base,len(piv),det if len(piv)==n and n==len(A)else 0.
def rango(A):
    _,kernel,r,det=sistema(A,[[0]for _ in A])
    return kernel,r,det
def deducir(pares,probar=None):
    exigir(isinstance(pares,list)and 1<=len(pares)<=256 and all(type(r)is list and len(r)==2 for r in pares),'Usa pares de puntos correspondientes.')
    a=puntos([r[0]for r in pares]);b=puntos([r[1]for r in pares])
    d=len(a[0]);r=len(b[0])
    A=[menos(x,a[0])for x in a];B=[menos(y,b[0])for y in b]
    M,nucleo,k,_=sistema(A,B)
    if M is None:return dict(estado='incompatible',razon='Ninguna transformación afín única reproduce todas las observaciones.')
    if k<d:
        return dict(estado='ambigua',dimension=d,rango=k,libres=d-k,medir=mas(a[0],normal(nucleo[0])),razon='Faltan direcciones independientes para determinar la transformación.')
    t=menos(b[0],matriz(M,a[0]))
    ker,rank,det=rango(M)
    tipo='pérdida de dimensión' if rank<d else 'afín'
    G=producto(list(map(list,zip(*M))),M)
    isom=all(igual(u,v) for u,v in zip(G,identidad(d)))
    if isom:
        tipo='inmersión isométrica'if d!=r else 'reflexión o isometría inversa'if det<0 else 'rotación y traslación'
        if d==r and all(igual(u,v)for u,v in zip(M,identidad(d))):tipo='identidad' if norma(t)<EPS else 'traslación'
        elif d==r and det>0 and norma(t)<EPS:tipo='rotación'
    elif d==r and rank==d and all(igual(u,escala(G[0][0],v))for u,v in zip(G,identidad(d))):tipo='semejanza con escala'
    elif d==r and rank==d:tipo='transformación afín no isométrica'
    elif rank<d and d==r and all(igual(u,v)for u,v in zip(producto(M,M),M)):tipo='proyección lineal más traslación'
    s=dict(estado='determinada',tipo=tipo,matriz=M,desplazamiento=t,conserva_distancias=isom,rango=rank,dimensiones_perdidas=d-rank,direcciones_ocultas=ker)
    if r==d:s['determinante']=det
    if probar is not None:s['prediccion']=mas(matriz(M,punto(probar,d)),t)
    return s
def reconstruir(A,b):
    A=puntos(A,lim=96);exigir(len(A)==len(b)and all(map(real,b)),'Falta una observación por fila.')
    x,nucleo,k,_=sistema(A,[[y]for y in b])
    if x is None:return dict(estado='incompatible')
    if not nucleo:return dict(estado='única',punto=x[0],rango=k)
    v=normal(nucleo[0])
    return dict(estado='ambigua',rango=k,libres=len(nucleo),posibilidades=[x[0],mas(x[0],v)],medir=v)
def comparar(a,b):
    """Correspondencia sin etiquetas mediante firmas de distancia y consistencia global."""
    a=puntos(a,lim=18);d=len(a[0]);b=puntos(b,d,18)
    exigir(len(a)==len(b)and d<=4 and len(a)>d,'Se necesitan nubes equivalentes, de dimensión 2 a 4 y con al menos d+1 puntos.')
    def firma(xs):
        D=[[norma(menos(x,y))for y in xs]for x in xs]
        return D,list(map(sorted,D))
    D,P=firma(a);F,Q=firma(b)
    n=len(a);candidatos=[[j for j,q in enumerate(Q) if igual(p,q)]for p in P]
    orden=sorted(range(n),key=lambda j:len(candidatos[j]))
    alineaciones=[];elegidos={};usados=set();visitas=0
    def rec(k):
        nonlocal visitas
        visitas+=1
        if visitas>=24000:return
        if k==n:
            alineaciones.append([elegidos[i]for i in range(n)]);return
        i=orden[k]
        for j in candidatos[i]:
            if j in usados:continue
            if any(not casi(D[i][u],F[j][v])for u,v in elegidos.items()):continue
            usados.add(j);elegidos[i]=j
            rec(k+1)
            usados.remove(j);del elegidos[i]
            if visitas>=24000 or len(alineaciones)>=512:return
    rec(0)
    incompleto=visitas>=24000 or len(alineaciones)>=512
    if not alineaciones:return dict(estado='inconclusa' if incompleto else 'distancias incompatibles')
    p=alineaciones[0]
    t=deducir([[x,b[i]]for x,i in zip(a,p)])
    return dict(estado='ambigua' if incompleto or len(alineaciones)>1 or t['estado']!='determinada'else'única',asignaciones=len(alineaciones),truncada=incompleto,ejemplo=p,transformacion=t)
def girar(x,giros):
    z=punto(x);letras='XYZW'[:len(z)]
    exigir(len(z)in (2,3,4)and isinstance(giros,list)and len(giros)<=36,'Usa de dos a cuatro coordenadas y hasta 36 giros.')
    for par,grados in giros:
        exigir(type(par)is str and len(par)==2 and all(t in letras for t in par.upper())and len(set(par.upper()))==2 and real(grados),'Plano o ángulo no válido.')
        i,j=map(letras.index,par.upper());r=math.radians(grados);c=math.cos(r);s=math.sin(r)
        z[i],z[j]=z[i]*c-z[j]*s,z[i]*s+z[j]*c
    return z
def proyectar(x,destino=2,focal=None):
    z=punto(x);exigir(type(destino)is int and 1<=destino<len(z),'La dimensión final debe ser menor.')
    while len(z)>destino:
        t=z.pop()
        if focal is not None:
            exigir(real(focal)and focal>0 and focal-t>EPS,'El punto queda sobre la cámara o detrás de ella.')
            z=escala(focal/(focal-t),z)
    return z
def hipercubo(d):
    exigir(type(d)is int and 1<=d<=6,'Usa una dimensión entera de 1 a 6.')
    p=[list(v)for v in itertools.product([-1,1],repeat=d)]
    edges=[[i,i^(1<<j)]for i in range(len(p))for j in range(d)if not i&(1<<j)]
    return dict(vertices=p,aristas=edges,caras_por_dimension=[math.comb(d,k)*2**(d-k)for k in range(d+1)])
def seccion(v,h,giros=()):
    d=len(v);exigir(d in (3,4)and real(h),'Se necesita una normal 3D o 4D y un nivel.')
    n=punto(v);normal(n)
    obj=hipercubo(d)
    pts=[girar(x,list(giros))for x in obj['vertices']];sal=[];fijas=[]
    def añadir(p):
        if any(igual(p,q)for q in sal):return
        sal.append(p)
        inv=girar(p,[[t,-a]for t,a in reversed(giros)])
        fijas.append({(i,round(t))for i,t in enumerate(inv)if casi(abs(t),1)})
    for i,j in obj['aristas']:
        p,q=pts[i],pts[j];u,w=dot(n,p)-h,dot(n,q)-h
        if abs(u)<EPS:añadir(p)
        if abs(w)<EPS:añadir(q)
        if u*w<-EPS**2:añadir(mas(p,escala(u/(u-w),menos(q,p))))
    aristas=[]
    for i,j in itertools.combinations(range(len(sal)),2):
        comun=fijas[i]&fijas[j]
        if len(comun)<d-2:continue
        if not any(comun<=t for k,t in enumerate(fijas)if k not in (i,j)):aristas.append([i,j])
    return dict(dimension=rango([menos(x,sal[0])for x in sal])[1]if sal else -1,vertices=sal,aristas=aristas)
def movimiento(obs,t):
    exigir(type(obs)is list and 3<=len(obs)<=128 and real(t),'Usa 3 o más muestras de posición y un tiempo objetivo.')
    ts=[q[0]for q in obs];exigir(all(map(real,ts))and len(set(ts))==len(ts),'Se requieren tiempos distintos.')
    P=puntos([q[1]for q in obs],3)
    for grado in (1,2):
        if len(obs)<grado+2:break
        A=[[(u-ts[0])**k for k in range(grado+1)]for u in ts]
        M,base,_,_=sistema(A,P)
        if M is not None and not base:
            coe=[(t-ts[0])**k for k in range(grado+1)]
            return dict(estado='hipótesis',modelo='velocidad constante'if grado==1 else'aceleración constante',
                        prediccion=matriz(M,coe),velocidad_inicial=[v[1]for v in M],aceleracion=[2*v[2]if grado==2 else 0 for v in M],tiempo=t)
    return dict(estado='sin ajuste',razon='No hay evidencia suficiente de movimiento uniforme o aceleración constante.')
# Describir relaciones sin fijar el número de ejes.
def relaciones(u,v):
    u=punto(u);v=punto(v,len(u));d=menos(u,v);s=mas(u,v)
    return {'distancia²':dot(d,d),'distancia':norma(d),'Manhattan':sum(map(abs,d)),
            'Chebyshev':max(map(abs,d)),'producto escalar':dot(u,v),'norma de la suma²':dot(s,s),
            'ejes distintos':sum(not casi(a,b)for a,b in zip(u,v)),'avance total':sum(d),
            'diferencia de normas²':dot(u,u)-dot(v,v),'área al cuadrado':max(0,dot(u,u)*dot(v,v)-dot(u,v)**2)}
def abstraer(ejemplos,consulta):
    exigir(4<=len(ejemplos)<=256,'Usa al menos cuatro ejemplos de dos vectores y una salida.')
    tablas=[relaciones(u,v)for u,v,y in ejemplos]
    ys=[f[2]for f in ejemplos]
    exigir(all(map(real,ys)),'Las salidas deben ser numéricas.')
    nueva=relaciones(*consulta);posibles=[]
    for tipo in nueva:
        datos=[[t[tipo],1]for t in tablas]
        M,base,r,_=sistema(datos,[[v]for v in ys])
        if M and r==2 and abs(M[0][0])>EPS:
            a,b=M[0];posibles.append(dict(relacion=tipo,escala=a,desplazamiento=b,resultado=a*nueva[tipo]+b))
    unico=bool(posibles)and all(casi(p['resultado'],posibles[0]['resultado'])for p in posibles)
    return dict(estado='acuerdo' if unico else'ambigua' if posibles else 'sin ajuste',
                alternativas=posibles,prediccion=posibles[0]['resultado']if unico else None)
def rasgos(d,n):
    # Direcciones dispersas con uno o dos coeficientes. Se ensayan ambos sentidos.
    for z in itertools.product((-1,0,1),repeat=d):
        if not 1<=sum(map(abs,z))<=n:continue
        yield z
def inducir_nubes(muestras,ancho=2):
    exigir(6<=len(muestras)<=1024,'Usa de 6 a 1024 ejemplos.')
    d=len(muestras[0][0][0]);exigir(d in (2,3,4),'El espacio debe tener de dos a cuatro coordenadas.')
    p=[(puntos(n,d,24),y)for n,y in muestras]
    exigir(all(type(y)is int for _,y in p)and set(y for n,y in p)=={0,1},'Faltan ejemplos de alguna clase.')
    neg=[i for i,(n,y)in enumerate(p)if not y]
    total=(1<<len(neg))-1;opciones=[]
    for z in rasgos(d,ancho):
        # El máximo es simétrico respecto del orden de los puntos. Negar z también ensaya mínimos.
        valores=[max(dot(z,x)for x in n)for n,y in p]
        cota=min(v for v,(n,y)in zip(valores,p)if y)
        mask=sum(1<<j for j,i in enumerate(neg)if valores[i]<cota)
        if mask:opciones.append((mask,sum(map(abs,z)),z,cota))
    falta=total;seleccion=[]
    while falta and opciones and len(seleccion)<14:
        m,c,z,t=max(opciones,key=lambda q:((q[0]&falta).bit_count(),-q[1],-abs(q[3])))
        if not falta&m:break
        seleccion.append((m,z,t));falta&=~m
    if falta:return dict(estado='sin cobertura',faltantes=falta.bit_count(),dimension=d)
    for q in list(reversed(seleccion)):
        u=0
        for k in seleccion:
            if k!=q:u|=k[0]
        if u==total:seleccion.remove(q)
    return dict(estado='ajustada',dimension=d,condiciones=[[list(z),t]for m,z,t in seleccion])
def resolver_nube(m,n):
    if m['estado']!='ajustada':return None
    puntos_n=puntos(n,m['dimension'],24)
    return int(all(max(dot(z,x)for x in puntos_n)>=c for z,c in m['condiciones']))
def gpu(n):
    n=puntos(n,4,3)
    exigir(len(n)==3 and all(0<p[3]<=1024 and max(map(abs,p))<=1024 for p in n),'Se requieren tres vértices homogéneos válidos.')
    m=json.loads((Path(__file__).resolve().parent/'datos/recorte21.json').read_text())
    return dict(conservar=bool(resolver_nube(m,n)),criterios=m['condiciones'],alcance='Filtro geométrico aprendido de la VM. No determina si se dibujará un píxel.')
def vista(p,origen,frente,arriba):
    a=punto(p,3);o=punto(origen,3);z=normal(punto(frente,3));ref=punto(arriba,3)
    y=normal(menos(ref,escala(dot(ref,z),z)))
    x=[y[1]*z[2]-y[2]*z[1],y[2]*z[0]-y[0]*z[2],y[0]*z[1]-y[1]*z[0]]
    return matriz([x,y,z],menos(a,o))
def resolver(op,args):
    if op=='rotar':return girar(*args)
    if op=='proyectar':return proyectar(*args)
    if op=='vista':return vista(*args)
    if op=='seccion':return seccion(*args)
    if op=='modelo':return deducir(*args)
    if op=='comparar':return comparar(*args)
    if op=='recuperar':return reconstruir(*args)
    if op=='trayectoria':return movimiento(*args)
    if op=='hipercubo':return hipercubo(args)
    if op=='abstraer':return abstraer(*args)
    if op=='nube':
        m=inducir_nubes(args[0])
        return dict(modelo=m,resultado=resolver_nube(m,args[1]))
    if op=='gpu':return gpu(args)
    if op=='perfil':
        nube=puntos(args);c=media(nube);A=[menos(x,c)for x in nube]
        return dict(centro=c,dimension_ambiente=len(c),dimension_intrinseca_lineal=rango(A)[1],radio=max(map(norma,A)))
    raise ValueError('Operación espacial desconocida.')
if __name__=='__main__':
    try:
        op=sys.argv[1];q=json.load(sys.stdin)
        print(json.dumps(resolver(op,q),ensure_ascii=False,allow_nan=False,separators=(',',':')))
    except (ValueError,ArithmeticError,TypeError,KeyError,IndexError,RecursionError)as e:
        print('REVERSE · '+str(e),file=sys.stderr);sys.exit(2)
