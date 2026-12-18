"""Inducción activa de un simulador a partir de experimentos numéricos reiniciables."""
from collections import deque
from random import Random
import json,sys
MAXQ=14000
MAXN=64
MAXVAL=(1<<53)-1

class SinModelo(ValueError):
    pass

def pedir(cond,m):
    if not cond:
        raise ValueError(m)

def entero(x):
    return type(x) is int and abs(x)<=MAXVAL

def palabra(w,k,tope=2048):
    pedir(type(w) in (list,tuple) and len(w)<=tope and all(type(a) is int and 0<=a<k for a in w),
          f'Usa hasta {tope} acciones enteras de 0 a {k-1}.')
    return tuple(w)

def observaciones(y,n):
    pedir(type(y) in (tuple,list) and len(y)==n and all(entero(v) for v in y),
          'Hace falta una salida entera exacta por acción.')
    return tuple(y)

def canon(obj):
    return json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)

def cambio(y,d):
    # La posición y la primera diferencia se inician a cero por convención.
    u=v=0
    for z in y:
        delta=z-u
        yield z if d==0 else delta if d==1 else delta-v
        u,v=z,delta

def final(y,d):
    if d==0 or len(y)==1:return y[-1]
    if d==1:return y[-1]-y[-2]
    return y[-1]-2*y[-2]+(y[-3] if len(y)>=3 else 0)

def validar(m):
    pedir(type(m) is dict and set(m)=={'acciones','orden','tabla'},'Modelo incompleto.')
    k,d,t=m['acciones'],m['orden'],m['tabla']
    pedir(type(k) is int and 2<=k<=9 and type(d) is int and 0<=d<=2 and
          type(t) is list and 0<len(t)<=MAXN,'Dimensiones fuera de rango.')
    for r in t:
        pedir(type(r) is list and len(r)==k and
              all(type(p) is list and len(p)==2 and type(p[0]) is int and 0<=p[0]<len(t)
                  and entero(p[1]) for p in r),'Transición fuera de rango.')
    return k,d,t

def saltar(t,d,s,a):
    q,x,v=s
    j,z=t[q][a]
    if d==0:return (j,0,0),z
    dv=z if d==1 else v+z
    y=x+dv
    pedir(entero(y) and entero(dv),'Predicción fuera del intervalo numérico.')
    return (j,y,dv if d==2 else 0),y

def simular(m,w):
    k,d,t=validar(m)
    w=palabra(w,k,4096)
    s=(0,0,0)
    salidas=[]
    for a in w:
        s,y=saltar(t,d,s,a)
        salidas.append(y)
    return salidas

class Laboratorio:
    """Comprueba determinismo de prefijos, no interpreta órdenes ni recibe clases."""
    def __init__(self,k,consultar):
        pedir(type(k) is int and 2<=k<=9,'Admite de dos a nueve acciones.')
        self.k=k
        self.consultar=consultar
        self.cache={}
        self.arbol={}
        self.acciones=self.preguntas=0

    def medir(self,w,repetir=False):
        if not repetir and w in self.cache:return self.cache[w]
        if self.preguntas>=MAXQ or self.acciones+len(w)>260000:
            raise SinModelo('Presupuesto agotado. Se descarta el simulador provisional.')
        self.preguntas+=1
        self.acciones+=len(w)
        y=observaciones(self.consultar(list(w)),len(w))
        rama=self.arbol
        for a,v in zip(w,y):
            if a not in rama:
                rama[a]=(v,{})
            valor,rama=rama[a]
            pedir(v==valor,'Dos ejecuciones del mismo prefijo discrepan. Comprueba el reinicio y el ruido.')
        self.cache[w]=y
        return y

    def revisar(self):
        for w in list(self.cache)[:min(5,len(self.cache))]:
            self.medir(w,True)

def ordenar(lab):
    # Cuántos símbolos distintos debe explicar cada acción en cada representación.
    puntajes=[]
    for d in range(3):
        vistos=[set() for _ in range(lab.k)]
        for w,y in lab.cache.items():
            for a,z in zip(w,cambio(y,d)):vistos[a].add(z)
        puntajes.append([sum(map(len,vistos)),d,max(map(len,vistos))])
    return sorted(puntajes)

class Arbol:
    """Separa dos historias únicamente cuando una continuación las distingue."""
    def __init__(self,lab,d):
        self.l=lab
        self.d=d
        self.raiz=[0,{}]
        self.hojas=[self.raiz]
        self.acceso=[()]
        self.cambios=[]

    def firma(self,w):
        return final(self.l.medir(w),self.d)

    def estado(self,w):
        nodo=self.raiz
        while not isinstance(nodo[0],int):
            sufijo,ramas=nodo
            z=self.firma(w+sufijo)
            if z not in ramas:
                self.nueva(w,ramas,z)
            nodo=ramas[z]
        return nodo[0]

    def nueva(self,w,ramas,z):
        i=len(self.acceso)
        if i>=MAXN:raise SinModelo('Se superó el límite de estados.')
        self.acceso.append(w)
        nodo=[i,{}]
        self.hojas.append(nodo)
        ramas[z]=nodo

    def construir(self):
        tabla=[]
        # Los nuevos estados descubiertos al clasificar reciben también su fila.
        for p in self.acceso:
            r=[]
            for a in range(self.l.k):
                w=p+(a,)
                r.append([self.estado(w),self.firma(w)])
            tabla.append(r)
        return dict(acciones=self.l.k,orden=self.d,tabla=tabla)

    def error(self,m):
        t=m['tabla']
        mejor=None
        for w,y in self.l.cache.items():
            q=0
            for i,(a,z) in enumerate(zip(w,cambio(y,self.d))):
                if mejor and i+1>=len(mejor):break
                q,b=t[q][a]
                if b!=z:
                    mejor=w[:i+1]
                    break
        return mejor

    def dividir(self,w,m):
        # Reemplaza un prefijo por el acceso al estado supuesto. Busca dos
        # cortes consecutivos que discrepen en el último símbolo transformado.
        q=[0]
        for a in w:q.append(m['tabla'][q[-1]][a][0])
        def f(i):return self.firma(self.acceso[q[i]]+w[i:])
        izq,der=0,len(w)-1
        real=f(izq)
        pedir(der>0 and f(der)!=real,'El contraejemplo no es reproducible.')
        while der>izq+1:
            c=(izq+der)//2
            if f(c)==real:izq=c
            else:der=c
        nuevo=self.acceso[q[izq]]+(w[izq],)
        e=q[der]
        previo=self.acceso[e]
        cola=w[der:]
        hn=self.hojas[e]
        anterior=[e,{}]
        self.hojas[e]=anterior
        ramas={f(der):anterior}
        hn[:]=[cola,ramas]
        self.nueva(nuevo,ramas,real)
        self.cambios.append(dict(estados=len(m['tabla']),secuencia=list(w),
                    esperado=simular(m,w)[-1],observado=self.l.medir(w)[-1],
                    historias=[list(previo),list(nuevo)],continuacion=list(cola)))

    def distinguir(self,m):
        # Refina particiones con las salidas y transiciones de la propia hipótesis.
        # Cada par de estados recibe una palabra que la tabla predice diferente.
        t=m['tabla']
        k=self.l.k
        testigos={}
        pares=[(i,j) for i in range(len(t)) for j in range(i)]
        while True:
            nuevos={}
            for q,r in pares:
                if (q,r) in testigos:continue
                for a in range(k):
                    (b,x),(c,y)=t[q][a],t[r][a]
                    par=(max(b,c),min(b,c))
                    if x!=y:
                        nuevos[q,r]=(a,)
                        break
                    if par in testigos:
                        nuevos[q,r]=(a,)+testigos[par]
                        break
            if not nuevos:break
            testigos.update(nuevos)
        # Lista por destino, una observación larga cubre todos sus prefijos.
        tests=[set() for _ in t]
        for (q,r),w in testigos.items():
            tests[q].add(w)
            tests[r].add(w)
        for i,grupo in enumerate(tests):
            prefijos={w[:j] for w in grupo for j in range(1,len(w))}
            tests[i]=sorted(grupo-prefijos) or [(0,)]
        return tests

    def auditar(self,m):
        # Si dos caminos convergen según el modelo, sus continuaciones deben
        # seguir coincidiendo en la referencia. Dos pasos permiten pasar por
        # un estado que el modelo pudo haber absorbido antes de los testigos.
        k=self.l.k
        inicio=self.l.preguntas
        while True:
            t=m['tabla']
            pruebas=self.distinguir(m)
            antes=self.l.preguntas
            for q,p in enumerate(self.acceso):
                for a in range(k):
                    q1=t[q][a][0]
                    for b in range(k):
                        q2=t[q1][b][0]
                        for cola in pruebas[q2]:
                            self.l.medir(p+(a,b)+cola)
            if self.l.preguntas==antes:break
            if self.error(m) is None:break
            m=self.aprender()
        return m,self.l.preguntas-inicio


    def aprender(self):
        # Los contrastes de esta función son consultas de desarrollo.
        exigidos=set()
        while True:
            m=self.construir()
            w=self.error(m)
            if w:
                self.dividir(w,m)
                continue
            nuevos=[p for p in self.acceso if p not in exigidos]
            if not nuevos:return m
            for p in nuevos:
                for a in range(self.l.k):
                    for b in range(self.l.k):
                        self.l.medir(p+(a,b))
                exigidos.add(p)

def aprender(k,consultar,*,refutaciones=(),semilla=730971):
    l=Laboratorio(k,consultar)
    azar=Random(semilla)
    def genera(n):return tuple(azar.randrange(k) for _ in range(n))
    for a in range(k):
        l.medir((a,))
        l.medir((a,)*24)
        for b in range(k):
            l.medir((a,b))
            l.medir((a,b)*7)
    ancla=genera(33)
    l.medir(ancla)
    l.medir(ancla,True)
    for w in refutaciones:
        if w:l.medir(palabra(w,k,4096))
    for _ in range(48):l.medir(genera(azar.randrange(10,37)))
    l.revisar()
    ordenes=ordenar(l)
    ensayos=[]
    for coste,d,amplitud in ordenes:
        intento=dict(orden=d,simbolos=coste)
        ensayos.append(intento)
        if amplitud>MAXN:
            intento.update(motivo='demasiados símbolos para una acción')
            continue
        arbol=Arbol(l,d)
        try:
            m=arbol.aprender()
            # Explorar trayectorias más largas y saltos desde cada representante.
            for n in [48,96]:
                for p in list(arbol.acceso):
                    l.medir(p+genera(13))
                for _ in range(32):l.medir(genera(n))
                m=arbol.aprender()
            preliminar=m
            m,extra=arbol.auditar(m)
            validar(m)
            for w,y in l.cache.items():
                if tuple(simular(m,w))!=y:
                    raise SinModelo('Alguna predicción contradice las observaciones.')
            l.medir(ancla,True)
            intento.update(estados=len(m['tabla']))
            return dict(modelo=m,preliminar=preliminar,auditoria=extra,consultas=l.preguntas,distintas=len(l.cache),pasos=l.acciones,
                        intentos=ensayos,puntajes=ordenes,divisiones=arbol.cambios,
                        accesos=[list(p) for p in arbol.acceso])
        except SinModelo as e:
            intento.update(motivo=str(e))
    raise SinModelo('Ninguna representación superó el presupuesto. No se conserva una tabla parcial.')


def objetivo(k,sol):
    pedir(type(sol) is dict and 'meta' in sol and set(sol)<={'meta','desde','evitar','hasta','con'},'Indica meta y, si quieres, desde, evitar, con y hasta.')
    g=sol['meta']
    if entero(g):g=[g]
    b=sol.get('evitar',[])
    h=sol.get('hasta',128)
    pedir(type(g) is list and 1<=len(g)<=32 and all(map(entero,g)),'Meta de una a 32 salidas enteras.')
    pedir(type(b) is list and len(b)<=32 and all(map(entero,b)),'Hasta 32 salidas prohibidas.')
    pedir(type(h) is int and 1<=h<=512,'Horizonte entre 1 y 512 pasos.')
    if 'con' in sol:
        pedir(len(palabra(sol['con'],k,32))==len(g),'Indica una acción por cada salida de la meta.')
    return g,set(b),h,palabra(sol.get('desde',[]),k,1536)

def planear(m,sol,limite=75000):
    """Búsqueda por anchura. Fusiona sólo futuros equivalentes del modelo."""
    k,d,t=validar(m)
    g,evitar,h,desde=objetivo(k,sol)
    s=(0,0,0)
    for a in desde:s,_=saltar(t,d,s,a)
    # Máscara de los prefijos de la meta que terminan en el paso actual.
    # Al usar 'con', cada símbolo es el par (acción, salida).
    patrones={}
    for i,y in enumerate(g):
        clave=(sol['con'][i],y) if 'con' in sol else y
        patrones[clave]=patrones.get(clave,0)|(1<<i)
    terminado=1<<(len(g)-1)
    raiz=s+(0,)
    cola=deque([(raiz,0)])
    padres={raiz:None}
    probadas=0
    def info(estado):
        return dict(estado=estado,transiciones=probadas,nodos=len(padres),desde=list(desde),
                    meta=g,hasta=h)
    while cola:
        nodo,n=cola.popleft()
        if n==h:break
        for a in range(k):
            sn,y=saltar(t,d,nodo[:3],a)
            probadas+=1
            if y in evitar:continue
            patron=(a,y) if 'con' in sol else y
            j=((nodo[3]<<1)|1)&patrones.get(patron,0)
            if j&terminado:
                acciones=[a]
                while padres[nodo] is not None:
                    nodo,b=padres[nodo]
                    acciones.append(b)
                acciones.reverse()
                plan=info('propuesta')
                plan.update(acciones=acciones,prediccion=simular(m,list(desde)+acciones),longitud=len(acciones))
                return plan
            clave=sn+(j,)
            if clave in padres:continue
            if len(padres)>=limite:return info('presupuesto agotado')
            padres[clave]=(nodo,a)
            cola.append((clave,n+1))
    return info('sin ruta en el modelo')

def verificar(m,sol,p,consulta):
    # Recalcula el óptimo y verifica cada paso, incluso el prefijo de partida.
    pedir(planear(m,sol)==p and p['estado']=='propuesta','Falta una propuesta vigente.')
    w=p['desde']+p['acciones']
    y=list(observaciones(consulta(w),len(w)))
    g,b,_,pre=objetivo(m['acciones'],sol)
    ok=y==p['prediccion'] and y[-len(g):]==g and not b.intersection(y[len(pre):])
    if 'con' in sol:ok=ok and p['acciones'][-len(g):]==sol['con']
    return dict(estado='confirmada' if ok else 'refutada',medida=y,
                diferencia=next((i for i,(x,z) in enumerate(zip(p['prediccion'],y)) if x!=z),None))

def corregir(m,sol,consulta,maximo=2):
    """Si el ensayo contradice el plan, rehace la inducción con el caso y planifica otra vez."""
    fallos=[]
    informe=None
    for intento in range(maximo+1):
        p=planear(m,sol)
        if p['estado']!='propuesta':
            return dict(estado=p['estado'],plan=p,fallos=fallos)
        v=verificar(m,sol,p,consulta)
        if v['estado']=='confirmada':
            return dict(**v,plan=p,fallos=fallos,revision=informe,modelo=m)
        w=p['desde']+p['acciones']
        fallos.append(dict(serie=w,antes=p['prediccion'],**v))
        if intento<maximo:
            if list(observaciones(consulta(w),len(w)))!=v['medida']:
                return dict(estado='referencia inestable',fallos=fallos)
            informe=aprender(m['acciones'],consulta,refutaciones=[x['serie'] for x in fallos])
            m=informe['modelo']
            for f in fallos:
                if simular(m,f['serie'])!=f['medida']:
                    return dict(estado='referencia inestable',fallos=fallos)
    return dict(estado='refutada',fallos=fallos)

def emitir(m):
    k,d,t=validar(m)
    return f'''"""Simulador inferido. Simula desde el reinicio. Verifica antes de aplicar."""
TABLA = {t!r}
ORDEN = {d}
ACCIONES = {k}

def simular(acciones):
    q = y = v = 0
    salida = []
    for a in acciones:
        if type(a) is not int or not 0 <= a < ACCIONES:
            raise ValueError("Acción desconocida")
        q, z = TABLA[q][a]
        if ORDEN == 0:
            y = z
        else:
            v = z if ORDEN == 1 else v + z
            y += v
        if max(abs(y), abs(v)) > {MAXVAL}:
            raise ValueError("Fuera de intervalo")
        salida.append(y)
    return salida
'''

def alumno():
    # Funciona también al copiar sólo este archivo. Protocolo JSON por líneas.
    # En modo ciego el proceso no recibe la ruta del dispositivo ni la reserva.
    config=json.loads(sys.stdin.readline(100000))
    pedir(set(config)=={'acciones'},'Solo se admite la cantidad de acciones.')
    def preguntar(w):
        print(canon({'medir':w}),flush=True)
        return json.loads(sys.stdin.readline(180000))
    try:
        resultado=aprender(config['acciones'],preguntar)
        print(canon({'resultado':resultado}),flush=True)
    except (SinModelo,ValueError) as e:
        print(canon({'abstencion':str(e)}),flush=True)

if __name__=='__main__':
    alumno()

