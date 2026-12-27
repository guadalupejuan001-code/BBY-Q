"""Inducción numérica a partir de pares. El selector no consulta un catálogo de ejercicios."""
from math import gcd
from itertools import combinations
import json

def evaluar(r,x):
    f,*p=r
    if f=='constante':return p[0]
    if f=='suma':return sum(x[i]for i in p)
    if f in ('afin','anillo'):
        a,b,mod=p
        z=sum(t*v for t,v in zip(a,x))+b
        return z%mod if mod else z
    if f=='cuadratica':
        a,b,c=p;return a*x[0]**2+b*x[0]+c
    if f=='ventana':
        i,m,k,b=p
        return min(k,max(0,m*x[i]+b))
    if f=='bits':
        i,s,t=p
        return (x[i]>>s)&t
    if f=='campo':
        i,s,t=p;return min(x[i],(1<<t)-1)>>s&255
    if f=='fase':
        m,v=p;return m*x[0]+v[x[0]%len(v)]
    if f=='pulso':
        g,h,b,a=p;return a if x[0]%g==h else b
    if f=='regiones':
        return next((v for z,v in p[0]if x[0]<=z),p[1])
    if f=='rango':
        i,l,h,v=p;return v if l<=x[i]<=h else 0
    if f=='particion':
        z,a,b=p;return evaluar(a if x[0]<=z else b,x)
    if f=='residuo':
        k,o=p;return (x[0]-o)%k+o
    if f=='escalon':
        d,a,b=p;return x[0]//d*a+b
    if f=='cota':
        i,j,l=p;return max(0,min(x[j],l-x[i]))
    if f=='frontera':
        i,j,g,l,t=p
        n=x[j] if l is None else max(0,min(x[j],l-x[i]))
        if not n:return 0
        return min(n,g-x[i]%g) if t else (x[i]%g+n+g-1)//g
    if f=='condiciones':
        for i,j,k,a,b in p[0]:
            u=x[i]if k==0 else x[i]+x[j]if k==1 else x[i]%k+x[j] if k>1 else x[i]*x[j] if k==-1 else x[i]+k*x[j]
            if (a is not None and u<a)or (b is not None and u>b):return 0
        return 1
    if f=='banderas':return sum(bit for bit,func in p[0] if evaluar(func,x))
    if f=='secuencia':
        trans=p[0];estado='*';sal=[]
        for simbolo in x:
            y=trans[estado][str(simbolo)]
            sal.append(y);estado=str(y)
        return sal
    if f=='vector':return [evaluar(z,x)for z in p]
    raise ValueError('Operación no reconocida.')
# FIN DEL INTÉRPRETE

from fractions import Fraction
from collections import Counter,defaultdict
from math import log2
from pathlib import Path
import hashlib,sys,random
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True,allow_nan=False)
def huella(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def exigir(c,t):
    if not c:raise ValueError(t)
def num(t):return type(t)is int and abs(t)<(1<<64)
def entrada(x):
    if num(x):x=[x]
    exigir(type(x)is list and 0<len(x)<=128 and all(num(k) for k in x),'Usa de 1 a 128 enteros de hasta 64 bits por entrada.')
    return x
def pares(d,lim=288):
    exigir(type(d)is list and 1<=len(d)<=lim,'Lista de ejemplos vacía o demasiado grande.')
    res=[];seen=set()
    for p in d:
        exigir(type(p)is list and len(p)==2,'Cada par tiene entrada y resultado.')
        x,y=p
        x=entrada(x)
        exigir(num(y)or (type(y)is list and 0<len(y)<=128 and all(num(v)for v in y)),'Salida incompatible.')
        exigir(tuple(x)not in seen,'Entrada repetida o contradictoria.')
        seen.add(tuple(x));res.append((x,y))
    return res
def cumple(m,a):
    try:return all(evaluar(m,x)==y for x,y in a)
    except (KeyError,IndexError,ValueError,ZeroDivisionError):return False
def gauss(p,mod=0):
    """Ajuste exacto sobre racionales o residuos de una potencia de dos."""
    k=len(p[0][0])+1
    if len(p)<k+1:return
    tabla=[x+[1,y]for x,y in p]
    if not mod:tabla=[[Fraction(t) for t in z]for z in tabla]
    for j in range(k):
        i=next((i for i in range(j,len(tabla))if (tabla[i][j]%2 if mod else tabla[i][j])),None)
        if i is None:return
        tabla[i],tabla[j]=tabla[j],tabla[i]
        if mod:
            inv=pow(tabla[j][j],-1,mod);tabla[j]=[t*inv%mod for t in tabla[j]]
        else:tabla[j]=[t/tabla[j][j]for t in tabla[j]]
        for i,z in enumerate(tabla):
            if i==j or z[j]==0:continue
            r=[u-z[j]*v for u,v in zip(z,tabla[j])]
            tabla[i]=[t%mod for t in r]if mod else r
    if any(z[-1]for z in tabla[k:]):return
    c=[z[-1]for z in tabla[:k]]
    if not mod and any(t.denominator!=1 for t in c):return
    c=list(map(int,c))
    if mod:c=[t-mod if t>mod//2 else t for t in c]
    if any(abs(t)>=1<<64 for t in c):return
    if mod and all(0<=sum(t*v for t,v in zip(c,x))+c[-1]<mod for x,y in p):return
    return ['anillo'if mod else 'afin',c[:-1],c[-1],mod]
def intervalos(p):
    """Umbrales compatibles en los cambios de salida. Conserva los extremos para pedir datos."""
    bordes=[(a,c-1,b) for ((a,),b),((c,),v) in zip(p,p[1:]) if b!=v]
    if not 0<len(bordes)<=6 or len(p)<2*(len(bordes)+1):return
    for modo in (0,1,2):
        yield ['regiones',[[lo if modo==0 else hi if modo==1 else (lo+hi)//2,y] for lo,hi,y in bordes],p[-1][1]]
def formas1(p):
    """Funciones simples candidatas a cada lado de un corte."""
    if len(p)<2:return []
    a=p[0][0][0];b=p[0][1];z=p[-1][0][0];w=p[-1][1]
    if b==w and all(y==b for x,y in p):return [['constante',b]]
    if all(x[0]==y for x,y in p):return [['suma',0]]
    r=[]
    if (w-b)%(z-a)==0:
        m=(w-b)//(z-a);j=b-a*m
        if all(x[0]*m+j==y for x,y in p):r.append(['afin',[m],j,0])
    if a<0:return r
    for d in (2**j for j in range(1,min(22,z.bit_length()+1))):
        if w!=b and a//d<z//d:
            m=(w-b)//(z//d-a//d);h=b-a//d*m
            if w==z//d*m+h and all(x[0]//d*m+h==y for x,y in p):r.append(['escalon',d,m,h])
    paso=gcd(*(x[0]-y for x,y in p))
    if paso>1:
        lo=max(y for x,y in p)-paso+1;hi=min(y for x,y in p)
        if lo<=hi:
            for t in sorted({lo,hi,(lo+hi)//2}|({0}if lo<=0<=hi else set())):r.append(['residuo',paso,t])
    return r
def unarias(a):
    p=sorted(a)
    for r in formas1(p):yield r
    if len(p)>=5:
        for k in range(2,min(32,len(p)//2)+1):
            grupos=defaultdict(list)
            for (t,),y in p:grupos[t%k].append((t,y))
            if len(grupos)!=k:continue
            grupos2=[g for g in grupos.values()if len(g)>1]
            if not grupos2:continue
            (u,v),(x,y)=grupos2[0][:2]
            if (y-v)%(x-u):continue
            m=(y-v)//(x-u);c=[grupos[i][0][1]-m*grupos[i][0][0]for i in range(k)]
            if all(m*t+c[t%k]==z for (t,),z in p):
                yield ['fase',m,c];break
        for val in set(y for x,y in p) if len({y for x,y in p})==2 else []:
            xx=[t for (t,),y in p if y==val]
            if len(xx)>=3:
                g=gcd(*(t-xx[0]for t in xx))
                if g>=2:
                    yield ['pulso',g,xx[0]%g,next(y for x,y in p if y!=val),val]
        yield from intervalos(p)
        # Dos funciones, con al menos tres observaciones de cada lado.
        for i in range(3,len(p)-2):
            iz=formas1(p[:i])
            if not iz:continue
            de=formas1(p[i:])
            if not de:continue
            l=p[i-1][0][0];h=p[i][0][0]-1
            for u in iz[:4]:
                for v in de[:4]:
                    if u!=v:
                        for z in cercanos(l,h):yield ['particion',z,u,v]
def condiciones(p):
    d=len(p[0][0]);pos=[x for x,y in p if y];neg=[x for x,y in p if not y]
    if not pos or not neg:return
    candidatos={}
    for i in range(d):
        for j in range(d):
            for k in ([0]if i==j else [1,-1,-2,-3,-4,-8,-16,2,4,8,16,32,64]):
                def sel(x):
                    u,v=x[i],x[j]
                    if k==0:return u
                    if k==1:return u+v
                    if k==-1:return u*v
                    if k<0:return u+v*k
                    return u%k+v
                vals=[sel(x)for x in pos];err=[sel(x)for x in neg];a,b=min(vals),max(vals)
                for inferior,z in [(True,a),(False,b)]:
                    ex=[(idx,t)for idx,t in enumerate(err)if (t<z if inferior else t>z)]
                    if not ex:continue
                    mask=sum(1<<idx for idx,t in ex)
                    ext=(max(t for _,t in ex)+1 if inferior else min(t for _,t in ex)-1)
                    candidatos.setdefault(mask,(i,j,k,inferior,z,ext))
    resto=(1<<len(neg))-1;elegidos=[]
    while resto:
        mask=max(candidatos,key=lambda t:(resto&t).bit_count(),default=0)
        if not (mask&resto):return
        elegidos.append(candidatos[mask]);resto&=~mask
        if len(elegidos)>10:return
    for modo in (0,1,2):
        rs=[]
        for i,j,k,inf,z,ext in elegidos:
            t=(z,ext,(z+ext)//2)[modo]
            rs.append([i,j,k,t if inf else None,None if inf else t])
        yield ['condiciones',rs]

def cercanos(lo,hi):
    """Extremos, centro y los enteros de descripción binaria más corta dentro del intervalo."""
    if lo>hi:return []
    g={lo,hi,(lo+hi)//2}
    for desfase in (-1,0,1):
        for b in range(max(abs(lo),abs(hi)).bit_length(),0,-1):
            q=1<<b
            z=((lo-desfase+q-1)//q)*q+desfase
            if z<=hi:g.add(z);break
    return sorted(g)
def variantes(r):
    f=r[0]
    if f=='particion':return 1
    if f in ('regiones','condiciones'):return len(r[1])
    return 0
def redondear(grupo):
    if len(grupo)!=3:return
    a,b,c=grupo
    if a[0]=='regiones':
        for modo in (-1,0,1):
            vals=[]
            for (l,y),(h,_)in zip(a[1],b[1]):
                z=min(cercanos(l,h),key=lambda v:(simple(v-modo),abs(v-(l+h)/2)))
                vals.append([z,y])
            yield ['regiones',vals,a[2]]
    if a[0]=='condiciones':
        for modo in (-1,0,1):
            vals=[]
            for q,w in zip(a[1],b[1]):
                i,j,k,l,h=q;u,v=(l,w[3])if l is not None else (h,w[4])
                z=min(cercanos(min(u,v),max(u,v)),key=lambda t:(simple(t-modo),abs(t-(u+v)/2)))
                vals.append([i,j,k,z if l is not None else None,z if h is not None else None])
            yield ['condiciones',vals]
def simple(n):
    return (abs(n).bit_count()+abs(n).bit_length()/40)
def propuestas(p,base):
    d=len(p[0][0]);v={y for x,y in p};a=min(v);b=max(v)
    if len(v)==1:
        yield ['constante',a];return
    if d<=10:
        for l in range(1,d+1):
            for idx in combinations(range(d),l):
                r=['suma',*idx]
                if cumple(r,p):yield r
    z=gauss(p)
    if z:yield z
    if base:return
    if a>=0:
        for bits in (8,16,32,64):
            if b>=1<<bits:continue
            z=gauss(p,1<<bits)
            if z:yield z
        for i in range(d):
            col=[x[i]for x,y in p]
            if min(col)<0:continue
            h=max(col).bit_length()
            if b<=255:
                for s in range(0,h):
                    r=['bits',i,s,255]
                    if cumple(r,p[:3]):yield r
                    if s%8==0:
                        for t in range(max(8,s+1),h):
                            r=['campo',i,s,t]
                            if cumple(r,p[:6]):yield r
            if sum(y==b for x,y in p)>=2:
                pendientes={y//x[i]for x,y in p if 0<y<b and x[i]and not y%x[i]}
                for m in sorted(pendientes):yield ['ventana',i,m,b,0]
    if d==1:
        if len(p)>4:
            zz=gauss([([x[0]**2,x[0]],y)for x,y in p])
            if zz and zz[1][0]:yield ['cuadratica',*zz[1],zz[2]]
        yield from unarias(p)
        yield from redondear(list(intervalos(sorted(p))))
    if v=={0,1} and d<=4:
        reglas=list(condiciones(p))
        yield from reglas
        yield from redondear(reglas)
    elif d in (2,3,4)and a>=0 and 2<=len(v)<=8 and b<=255:
        piezas=[]
        for i in range(b.bit_length()):
            br=[(x,y>>i&1)for x,y in p];vals={z for x,z in br}
            if vals=={0}:continue
            if vals=={1}:c=[['constante',1]]
            else:
                c=list(condiciones(br))
                if not c:break
                c.extend(list(redondear(c)))
            piezas.append([1<<i,c])
        else:
            for k in range(6):
                yield ['banderas',[[t,g[min(len(g)-1,k)]] for t,g in piezas]]
    if d==2 and a>=0 and all(min(x)>=0 for x,y in p):
        for i,j in [(0,1),(1,0)]:
            limites={x[i]+y for x,y in p if 0<y<x[j]}
            if len(limites)==1:yield ['cota',i,j,next(iter(limites))]
            top=max(x[i]+x[j]for x,y in p).bit_length()
            low=max(x[i]for x,y in p if y)+1
            high=min((x[i]for x,y in p if y==0 and x[j]),default=None)
            ls=[None]
            if high is not None and low<=high:ls+=cercanos(low,high)
            for k in range(1,min(top+1,40)):
                for l in ls:
                    for t in (0,1):
                        r=['frontera',i,j,1<<k,l,t]
                        if cumple(r,p[:4]):yield r
def costo(r):
    f,*q=r
    if f=='constante':return 0.6
    if f=='suma':return .75+.25*len(q)
    if f in ('afin','anillo'):return 1.6+.35*sum(v!=0 for v in q[0])+.45*(f=='anillo')+.03*sum(map(simple,q[0]+[q[1]]))
    if f=='cuadratica':return 3.5
    if f=='frontera':return 2.5+(q[3]is not None)*1.45
    if f=='campo':return 3.2
    if f=='fase':return 2.6+len(q[1])*.2
    if f=='regiones':return 1.85+len(q[0])*1.1
    if f=='condiciones':return 1.6+sum(.85+.25*(k!=0)for i,j,k,l,h in q[0])
    if f=='particion':return 2.0+sum(map(costo,q[1:]))
    if f=='banderas':return 1.4+sum(costo(z)/2 for b,z in q[0])
    if f=='vector':return sum(map(costo,q))/len(q)
    return 2.25
def cortes(r):
    f=r[0]
    if f=='particion':return [r[1]]+cortes(r[2])+cortes(r[3])
    if f=='regiones':return [z for z,y in r[1]]
    if f=='condiciones':return [l if h is None else h for i,j,k,l,h in r[1]]
    if f=='residuo':return [r[2]]
    if f=='frontera'and r[4]is not None:return [r[4]]
    if f=='banderas':return [u for bit,z in r[1]for u in cortes(z)]
    if f=='vector':return [u for z in r[1:]for u in cortes(z)]
    return []
def atributos(r):
    cs=cortes(r);d={'tipo/'+r[0]:1.,'coste':min(20,costo(r))/5}
    if cs:
        d['cortes']=min(5,len(cs))/5
        for k in [-1,0,1]:
            d['bits/'+str(k)]=sum(min(10,simple(t-k))for t in cs)/len(cs)/8
    return d
def ordenar(rs,w):
    def clave(r):
        return (round(costo(r)+sum(w.get(k,0)*v for k,v in atributos(r).items()),8),len(canon(r)),canon(r))
    return sorted(rs,key=clave)
def candidatos(p,base=False,w=None):
    if len(p)<3:return []
    p=sorted(p);w=w or {}
    fijos=len({len(x)for x,y in p})==1
    if not base and all(type(y)is list and len(x)==len(y)for x,y in p):
        t={};bien=True
        for x,y in p:
            estado='*'
            for k,v in zip(x,y):
                if t.setdefault(estado,{}).setdefault(str(k),v)!=v:bien=False;break
                estado=str(v)
            if not bien:break
        if bien and sum(map(len,t.values()))*2<sum(len(x) for x,y in p):return [['secuencia',t]]
    if not fijos or len(p[0][0])>12:return []
    def esc(a):
        rs={}
        for r in propuestas(a,base):
            if cumple(r,a):rs[canon(r)]=r
        return ordenar(rs.values(),w)[:80]
    if all(num(y)for x,y in p):
        return [r for r in esc(p)if r[0]!='constante']
    if not all(type(y)is list for x,y in p)or len({len(y)for x,y in p})!=1 or len(p[0][1])>16:return []
    cols=[]
    for i in range(len(p[0][1])):
        ms=esc([(x,y[i]) for x,y in p])
        if not ms:return []
        cols.append(ms)
    if all(col[0][0]=='constante'for col in cols):return []
    rs=[['vector',*(z[0]for z in cols)]]
    for i,col in enumerate(cols):
        for r in col[1:12]:
            t=rs[0].copy();t[i+1]=r;rs.append(t)
    return rs[:80]
def cargar():
    ruta=Path(__file__).resolve().parent/'datos/selector20.json'
    return json.loads(ruta.read_text())['pesos']
def pred(r,x):
    try:return evaluar(r,x)
    except (IndexError,KeyError,ZeroDivisionError):return None
def siguiente(rs,p,xs):
    if not xs:return None
    gan=[];comite=rs[:24]
    for x in sorted(xs):
        votos=Counter(canon(pred(r,x)) for r in comite)
        total=sum(votos.values())
        div=total*total-sum(t*t for t in votos.values())
        if div:gan.append((div,x))
    if gan:return max(gan)[1],'discrepancia'
    if len(p[0][0])==1 and all(len(x)==1 for x in xs):
        # Buscar cerca de los cambios de valor que todavía admiten más de un corte.
        xx=sorted(p)
        huecos=[(u[0],v[0])for (u,a),(v,b)in zip(xx,xx[1:])if a!=b and v[0]-u[0]>1]
        opciones=[(h-l-abs(2*x[0]-l-h),x)for l,h in huecos for x in xs if l<x[0]<h]
        if opciones and len(huecos)<=8:return max(opciones)[1],'cambio'
    # Cobertura de zonas poco observadas.
    def dist(x):
        return min((sum(abs(a-b)for a,b in zip(x,u))for u,v in p if len(u)==len(x)),default=1<<80)
    return max(sorted(xs),key=dist),'cobertura'
def paquete(rs):
    return {'regla':rs[0]if rs else None,'candidatos':len(rs),'metodos':sorted({r[0]for r in rs})}
def explorar(p,xs,consulta,w,limite=16):
    p=list(p);xs=list(xs);hist=[]
    rs=candidatos(p,False,w)
    while xs and len(hist)<limite:
        pregunta=siguiente(rs,p,xs)
        if not pregunta:break
        x,por=pregunta
        if por=='cobertura'and len(hist)>=3 and rs:break
        if not rs and len(hist)>=6 and len({canon(y)for u,y in p})>1:break
        xs.remove(x);y=consulta(x)
        antes=pred(rs[0],x) if rs else None
        conservados=[r for r in rs if pred(r,x)==y]
        hist.append(dict(x=x,y=y,motivo=por,antes=antes,opciones=len(rs),sobreviven=len(conservados)))
        p.append((x,y))
        if not conservados:rs=candidatos(p,False,w)
        else:rs=conservados
    # Volver a inducir con toda la información obtenida, incluidos los límites nuevos.
    rs=candidatos(p,False,w)
    return paquete(rs),hist
def banco():
    def emitir(z):print(canon(z),flush=True)
    def consulta(x):
        emitir(dict(pregunta=x))
        return json.loads(input())
    ejemplos,xs=json.loads(input())
    p=pares(ejemplos);w=cargar()
    fijas=[paquete(candidatos(p,True)),paquete(candidatos(p)),paquete(candidatos(p,False,w))]
    final,hist=explorar(p,xs,consulta,w)
    emitir(dict(ciclos=fijas+[final],consultas=hist))
def explicar(r):
    if not r:return 'Me abstengo. No encuentro una regla con evidencia suficiente.'
    f,*a=r
    if f=='vector':return 'Vector · '+' | '.join(map(explicar,a))
    if f=='suma':return 'Suma · '+' + '.join('x'+str(i) for i in a)
    if f in ('afin','anillo'):
        c,b,m=a
        return ('Aritmética modular' if m else 'Relación afín')+' · '+' + '.join([str(v)+'·x'+str(i) for i,v in enumerate(c) if v]+[str(b)])+(' (módulo '+str(m)+')' if m else '')
    if f=='frontera':return ('Primer tramo' if a[-1] else 'Cantidad de bloques')+' de '+str(a[2])+(' con límite '+str(a[3]) if a[3]is not None else '')
    if f=='secuencia':return 'Autómata de salida observable · '+str(sum(map(len,r[1].values())))+' transiciones'
    if f=='particion':return 'Si x0 ≤ '+str(a[0])+', '+explicar(a[1])+'. En otro caso, '+explicar(a[2])
    t={'regiones':'Intervalos','ventana':'Saturación','constante':'Constante','pulso':'Periodicidad','fase':'Fase y pendiente','cota':'Recorte','condiciones':'Condiciones conjuntas','banderas':'Bits de estado','cuadratica':'Polinomio de grado dos','residuo':'Congruencia','escalon':'División entera','bits':'Extracción de bits','campo':'Extracción con saturación'}
    return t.get(f,f)+' · '+canon(a)
def sugerir(p,rs):
    if any(len(x)!=1 for x,y in p):return None
    vs={x[0]for x,y in p};c=sorted(vs)
    opciones=([c[0]-1,c[-1]+1]+[z for l,h in zip(c,c[1:]) for z in cercanos(l+1,h-1)])
    xs=[[z]for z in sorted(set(opciones)-vs)if num(z)]
    if xs:return siguiente(rs,p,xs)[0]
def forma(x,p,r):
    if r[0]!='secuencia':exigir(len(x)==len(p[0][0]),'La entrada tiene otra dimensión.')
    y=pred(r,x)
    exigir(y is not None,'Esa transición no se ha observado. Añade otro ejemplo.')
    return y
def ejecutar(modo,raw,op):
    datos=json.loads(raw)
    if modo=='agregar':
        exigir(type(datos)is list,'Se requieren pares.')
        datos.append(json.loads(op))
    p=pares(datos);w=cargar();rs=candidatos(p,False,w)
    r=rs[0] if rs else None
    if modo in ('auto','agregar'):
        return canon(dict(**paquete(rs),estado='hipótesis'if r else 'abstención',explicacion=explicar(r),filas=len(p),otra_entrada=sugerir(p,rs),**({'serie':canon(datos)} if modo=='agregar'else {})))
    exigir(r is not None,'No hay una hipótesis defendible. Añade observaciones.')
    if modo=='prediccion':
        x=entrada(json.loads(op))
        y=forma(x,p,r)
        return canon(dict(prediccion=y,alternativas=len({canon(pred(z,x))for z in rs}),observada=any(x==u for u,v in p)))
    if modo=='codigo':
        txt=Path(__file__).read_text().split('# FIN DEL INTÉRPRETE')[0]
        txt=txt[txt.index('def evaluar('):]
        guard=''if r[0]=='secuencia'else '    if len(x)!='+str(len(p[0][0]))+':raise ValueError("Dimensión incorrecta")\n'
        return '# Hipótesis de REVERSE IA 20. Entradas enteras en una lista.\n'+txt+'\nREGLA='+repr(r)+'\n\ndef predecir(x):\n    if type(x)is int:x=[x]\n'+guard+'    return evaluar(REGLA,x)\n'
    raise ValueError('Modo desconocido.')
if __name__=='__main__':
    try:
        if sys.argv[1]=='banco':banco()
        else:print(ejecutar(sys.argv[1],sys.stdin.read(),sys.argv[2] if len(sys.argv)>2 else ''))
    except (ValueError,TypeError,KeyError,IndexError,RecursionError)as e:
        print('REVERSE · '+str(e),file=sys.stderr);sys.exit(2)
