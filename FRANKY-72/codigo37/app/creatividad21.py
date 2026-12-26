"""REVERSE IA 21. Síntesis de estrategias con expresiones enteras y memoria de estructuras."""
from pathlib import Path
import sys,itertools,math,json
from fractions import Fraction
from collections import Counter
sys.path.insert(0,str(Path(__file__).resolve().parent))
from metodo20 import canon,huella,exigir,pares,num,entrada,gauss
from operator import add,sub,mul,xor,and_,floordiv,mod,ge,le,eq,or_
OPS={'+':add,'-':sub,'*':mul,'//':floordiv,'%':mod,'^':xor,'&':and_,'|':or_,
     'min':min,'max':max,'>=':ge,'<=':le,'==':eq}
def vector(datos):
    p=sorted(pares(datos))
    d=len(p[0][0])
    exigir(d<=6 and all(len(x)==d and num(y)for x,y in p),'Usa entradas del mismo tamaño, de 1 a 6 enteros y una salida entera.')
    return p
def valor(e,x):
    if type(e)is int:return e
    op=e[0]
    if op=='x':return x[e[1]]
    if op=='abs':return abs(valor(e[1],x))
    if op=='si':return valor(e[2] if valor(e[1],x) else e[3],x)
    if op=='y':return int(all(valor(t,x)for t in e[1:]))
    if op=='no':return int(not valor(e[1],x))
    return int(OPS[op](valor(e[1],x),valor(e[2],x)))
def estimar(e,x):
    if e is None:return None
    try:return valor(e,x)
    except (ArithmeticError,IndexError):return None
def escribir(e):
    if type(e)is int:return str(e)
    op=e[0]
    if op=='x':return 'x['+str(e[1])+']'
    z=[escribir(a)for a in e[1:]]
    if op in ('min','max','abs'):return op+'('+', '.join(z)+')'
    if op=='si':return '('+z[1]+' if '+z[0]+' else '+z[2]+')'
    if op=='y':return 'int('+' and '.join(z)+')'
    if op=='no':return 'int(not '+z[0]+')'
    return '('+z[0]+' '+op+' '+z[1]+')'
def programa(e,d):
    exigir(e is not None,'No hay una regla compatible para exportar.')
    return ('"""Hipótesis de REVERSE IA 21. Contrasta cada dominio nuevo antes de utilizarla."""\n'
            'def predecir(x):\n'
            '    if type(x) is int:\n        x = [x]\n'
            '    if len(x) != '+str(d)+' or any(type(t) is not int for t in x):\n'
            '        raise ValueError("Dimensión o tipo de entrada incorrecto")\n'
            '    return int('+escribir(e)+')\n')
def coste(e):
    if type(e)is int:return .24+min(abs(e).bit_count(),9)*.058+abs(e).bit_length()*.013
    if e[0]=='x':return 1.
    return {'si':1.8,'no':1.1,'min':.65,'max':.65,'*':1.2,'&':1.45,'%':1.3,'abs':.8,'y':.2}.get(e[0],1.)+sum(coste(u)for u in e[1:])
def congelar(z):
    return tuple(map(congelar,z))if isinstance(z,(list,tuple))else z
def suma(a,b):
    if a==0:return b
    if b==0:return a
    if type(b)is int and b<0:return ('-',a,-b)
    return ('+',a,b)
def producto(a,b):
    if b==0:return 0
    if b==1:return a
    return ('*',a,b)
def salir(f):
    return {'directa':'Composición directa','compensar':'Recombinación por diferencia',
    'recta':'Cambio de variable y ajuste afín','mezclar':'Combinación lineal',
    'razon':'Escala racional y división entera','ajuste':'Corrección por intervalos',
    'envolver':'Intersección de restricciones','alternar':'Alternativas por tramos'}[f]
def tramo(z,piso,techo):
    return ('y',('>=',z,piso),('<=',z,techo))
def umbral(a,b,modo):
    if a==b:return a
    if modo==1:return (a+b)//2
    # Preferencia descriptiva sin constantes del componente.
    if a<=0<=b:return 0
    vals={a,b,(a+b)//2}
    for s in [0,1,-1]:
        for k in range(max(abs(a),abs(b)).bit_length(),0,-1):
            q=1<<k;z=((a-s+q-1)//q)*q+s
            if z<=b:vals.add(z);break
    def clave(t):
        return (min(abs(t).bit_count(),abs(t-1).bit_count()+.21,abs(t+1).bit_count()+.21),abs(t*2-a-b),abs(t),t)
    return min(vals,key=clave)
def frontera(op,vs,ys,modo):
    p=[v for v,y in zip(vs,ys)if y]
    if not p:return None
    sign=1 if op=='>='else -1
    z=min(p)if sign==1 else max(p)
    otros=[u for u,y in zip(vs,ys)if not y and sign*u<sign*z]
    if not otros:return None
    lo,hi=(max(otros)+1,z)if sign==1 else(z,min(otros)-1)
    if modo==2:return z
    if modo==3:return lo if sign==1 else hi
    return umbral(lo,hi,modo)
def fraccion(us,vs,ys):
    """Intersección exacta de desigualdades para floor((u/v)*p/q), sin coma flotante."""
    low=(0,1);high=None
    for u,v,y in zip(us,vs,ys):
        if u<0 or v<=0 or y<0 or (u==0 and y):return
        if not u:continue
        if y*v*low[1]>low[0]*u:low=(y*v,u)
        if high is None or (y+1)*v*high[1]<high[0]*u:high=((y+1)*v,u)
        if high[0]*low[1]<=low[0]*high[1]:return
    if high is None:return
    a,b=low;c,d=high
    # Probar denominadores binarios o decimales y convergentes simples.
    mid=(Fraction(a,b)+Fraction(c,d))/2
    posibles=set()
    for k in range(0,49):
        den=1<<k
        n=(a*den+b-1)//b
        if n*d<c*den:posibles.add(Fraction(n,den))
        r=mid.limit_denominator(den)
        if a*r.denominator<=b*r.numerator and r.numerator*d<c*r.denominator:posibles.add(r)
        if posibles and den>min(t.denominator for t in posibles)*16:break
    if posibles:
        return min(posibles,key=lambda f:(f.denominator.bit_length()+
            (f.denominator.bit_count()-1)*.74+f.numerator.bit_count()*.44,f.denominator,f.numerator))
def correccion(base,feat,deltas,vs,modo):
    por={}
    for v,y in zip(vs,deltas):
        if v in por and por[v]!=y:return
        por[v]=y
    orden=sorted(por.items());gr=[]
    for z,t in orden:
        if not gr or gr[-1][-1][1]!=t:gr.append([])
        gr[-1].append((z,t))
    if not 2<=len(gr)<=5 or len(orden)<len(gr)*3:return
    # Cada segmento requiere soporte. No se guardan excepciones de una sola fila.
    if min(map(len,gr))<2:return
    numeros=[g[0][1]for g in gr]
    bordes=[]
    for i in range(1,len(gr)):
        l,h=gr[i-1][-1][0],gr[i][0][0]-1
        bordes.append(umbral(l,h,modo)if modo<2 else (l if modo==2 else h))
    if len(gr)==3 and numeros[0]==numeros[2]:
        cond=tramo(feat,bordes[0]+1,bordes[1])
        u=('si',cond,numeros[1],numeros[0])
    else:
        u=numeros[-1]
        for i in reversed(range(len(bordes))):u=('si',('<=',feat,bordes[i]),numeros[i],u)
    return suma(base,u)
def expansiones(d,lim):
    """Lenguaje de transformaciones. Los cruces nacen de subexpresiones más pequeñas."""
    xs=[('x',i)for i in range(d)]
    yield from xs
    if lim==0:return
    for a in xs:
        yield ('abs',a)
        yield ('-',0,a)
    for n in range(2,min(d,4)+1):
        for seq in itertools.combinations(xs,n):
            for f in ('min','max'):
                v=seq[0]
                for a in seq[1:]:v=(f,v,a)
                yield v
                if lim>=2:
                    for a in xs:
                        if a not in seq:
                            yield ('+',v,a);yield ('-',v,a)
    for a,b in itertools.combinations(xs,2):
        for f in ('+','*','&','^','|'):yield (f,a,b)
    for a,b in itertools.permutations(xs,2):
        for f in ('-','%','//'):yield (f,a,b)
        if lim>=2:
            yield ('abs',('-',a,b))
            for op in ('%','//'):yield (op,('-',0,a),b)
    for a in xs:
        for k in [2,3,4,5,7,8,10,16,32,64,128,256]:
            m=('%',a,k)
            yield m
            yield ('//',a,k)
            if lim>=2:
                for b in xs:
                    if b!=a:yield ('+',m,b)
    if lim>=2:
        for a,b in itertools.combinations(xs,2):
            for c in xs:
                if c!=a and c!=b:
                    for f,g in itertools.product(('+','-','*','^'),repeat=2):
                        yield (f,(g,a,b),c)
def recta(z,b,y):
    a=b[0];u=y[0]
    j=next((i for i,v in enumerate(b)if v!=a),None)
    if j is None:return
    m,r=divmod(y[j]-u,b[j]-a)
    if r or not m:return
    t=u-m*a
    if max(abs(m),abs(t))>1<<64:return
    if all(m*v+t==u for v,u in zip(b,y)):return suma(producto(z,m),t)
class Inventor:
    def __init__(self,p,nivel=2):
        self.p=sorted(p);self.d=len(p[0][0]);self.y=tuple(t for x,t in self.p)
        self.nivel=nivel
        self.xs=[('x',i)for i in range(self.d)]
        self.cache={};self.vistas={};self.validas={};self.intentos=0;self.analogias=0
    def columna(self,e):
        if e not in self.cache:
            try:self.cache[e]=tuple(valor(e,x) for x,y in self.p)
            except (ArithmeticError,IndexError):self.cache[e]=None
        return self.cache[e]
    def registrar(self,e,p,analog=False,verificar=True):
        if e is None:return
        if verificar and self.columna(e)!=self.y:return
        if e in self.validas:
            if analog:self.validas[e]['recuerdo']=True
            return
        self.validas[e]=dict(arbol=e,plan=p,recuerdo=analog,coste=round(coste(e),5),familia=salir(p[0]))
    def armar(self,r):
        op,*t=r;y=self.y
        if op=='directa':return t[0]
        if op=='compensar':return suma(*t)
        if op=='recta':
            c=self.columna(t[0])
            if c:return recta(t[0],c,y)
        if op=='mezclar':
            g=gauss(self.p)
            if not g:return
            e=0
            for z,a in zip(self.xs,g[1]):e=suma(e,producto(z,a))
            return suma(e,g[2])
        if op=='razon':
            u,v=t;cu=self.columna(u);cv=self.columna(v)
            if cu and cv:
                f=fraccion(cu,cv,y)
                if f:
                    den=producto(v,f.denominator) if v!=1 else f.denominator
                    return ('//',producto(u,f.numerator),den)
        if op in ('ajuste','alternar'):
            base,feat,modo=t
            c=self.columna(base);v=self.columna(feat)
            if c and v:return correccion(base,feat,[b-a for a,b in zip(c,y)],v,modo)
        if op=='envolver' and set(y)=={0,1}:
            inv,partes,modo=t;objetivo=[b^inv for b in y];filtros=[]
            for signo,a in partes:
                vs=self.columna(a)
                if vs is None:return
                z=frontera(signo,vs,objetivo,modo)
                if z is None:return
                filtros.append((signo,a,z))
            exp=('y',*filtros)if len(filtros)>1 else filtros[0]
            return ('no',exp)if inv else exp
    def intentar(self,r,mem=False):
        self.intentos+=1
        e=self.armar(r)
        if e is not None:self.registrar(e,r,mem)
    def ensayar_analogias(self,memoria):
        # Se reutiliza el procedimiento de construcción, sin recuperar los parámetros ajustados.
        for item in memoria[:48]:
            if item['dimension']!=self.d:continue
            r=congelar(item['plan'])
            self.analogias+=1;self.intentar(r,True)
    def restricciones(self,inv):
        objetivo=tuple(t^inv for t in self.y)
        if min(sum(objetivo),len(objetivo)-sum(objetivo))<2:return
        todos=sum(1<<i for i,t in enumerate(objetivo)if not t)
        por={}
        for v,a in self.vistas.items():
            if len(a)>1 and a[0]=='-' and a[1]==0:continue
            pos=[b for b,t in zip(v,objetivo)if t];l=min(pos);h=max(pos)
            for op,mask in [('>=',sum(1<<i for i,t in enumerate(v)if t<l)),('<=',sum(1<<i for i,t in enumerate(v)if t>h))]:
                if mask:
                    val=(coste(a),canon(a),op,a)
                    if mask not in por or val<por[mask]:por[mask]=val
        if not por:return
        piezas=sorted(por,key=lambda m:(por[m][0],por[m][1],por[m][2]))
        utiles=0
        for m in piezas:utiles|=m
        if utiles!=todos:return
        # Cobertura de contraejemplos por varias condiciones compuestas.
        cola=[((),todos,0.)];vistos=set();logros=0
        for paso in range(5):
            siguiente=[]
            for ids,resto,c in cola:
                opc=[m for m in piezas if m&resto]
                opc.sort(key=lambda m:(-(m&resto).bit_count()/(por[m][0]+2),por[m][0]))
                for m in opc[:20]:
                    claves=tuple(sorted(ids+(m,)))
                    if claves in vistos:continue
                    vistos.add(claves)
                    queda=resto&~m;precio=c+por[m][0]+1
                    if not queda:
                        if any((u & ~v)==0 for u in claves for v in claves if u!=v):continue
                        f=tuple((por[t][2],por[t][3])for t in claves)
                        for modo in range(4):self.intentar(('envolver',inv,f,modo))
                        logros+=1
                        if logros>=10:return
                    else:siguiente.append((claves,queda,precio))
            if not siguiente or logros>=4:return
            cola=sorted(siguiente,key=lambda z:(z[1].bit_count()*2+z[2],z[2],z[0]))[:28]
    def generar(self):
        for e in expansiones(self.d,self.nivel):
            col=self.columna(e)
            if not col or max(col)==min(col):continue
            if col not in self.vistas or coste(e)<coste(self.vistas[col]):self.vistas[col]=e
        y=self.y;binaria=set(y)=={0,1}
        for v,a in self.vistas.items():
            self.intentos+=1
            if v==y:self.registrar(a,('directa',a),False,False)
            if not binaria:
                z=recta(a,v,y)
                if z is not None:self.registrar(z,('recta',a),False,False)
        if not binaria:self.intentar(('mezclar',))
        if self.nivel>=2 and not binaria:
            # Un programa incompleto deja una firma de errores. Buscar otro que la produzca.
            for v,a in self.vistas.items():
                self.intentos+=1
                b=self.vistas.get(tuple(u-t for u,t in zip(y,v)))
                if b is not None:self.registrar(suma(a,b),('compensar',a,b),False,False)
        if binaria:
            self.restricciones(0);self.restricciones(1)
        else:
            for a in self.xs:
                for b in [1]+[t for t in self.xs if t!=a]:
                    if b==1 or self.nivel>=2:self.intentar(('razon',a,b))
        if self.nivel>0:
            for a in [0]+self.xs:
                u=self.columna(a);ds=tuple(b-z for b,z in zip(y,u))
                if not 2<=len(set(ds))<=5:continue
                for v,b in self.vistas.items():
                    if len(set(v))<6 or coste(b)>4:continue
                    if a and self.nivel==1:continue
                    e=correccion(a,b,ds,v,0)
                    if e is None:continue
                    nombre='alternar'if a==0 else 'ajuste'
                    self.registrar(e,(nombre,a,b,0))
                    for modo in [1,2,3]:self.intentar((nombre,a,b,modo))
    def proponer(self,memoria=(),solo=False):
        if len(self.p)>=6 and len(set(self.y))>=2:
            self.ensayar_analogias(memoria)
            if not solo:self.generar()
        rs=sorted(self.validas.values(),key=lambda a:(a['coste']-.12*a['recuerdo'],canon(a['arbol'])))
        return rs[:24]
def sugerencia(p,rs):
    if not rs:return None
    vistos={tuple(x)for x,y in p};propuestas=[];d=len(p[0][0])
    for k in range(d):
        vs=sorted({x[k] for x,y in p});c={vs[0]-1,vs[-1]+1}
        for a,b in zip(vs,vs[1:]):
            if b-a>1:c.update([a+1,b-1,(a+b)//2])
        for a in sorted(c):
            if not num(a):continue
            for x,y in p[::max(1,len(p)//5)][:5]:
                t=tuple(x[:k]+[a]+x[k+1:])
                if t not in vistos:propuestas.append(t)
    mejor=None
    for x in propuestas[:900]:
        votos=Counter(estimar(r['arbol'],x)for r in rs[:10])
        if None in votos:continue
        score=sum(votos.values())**2-sum(n*n for n in votos.values())
        z=score,-sum(abs(t)for t in x),x
        if mejor is None or z>mejor:mejor=z
    if mejor:return dict(entrada=list(mejor[2]),discrepancia=bool(mejor[0]))
def inventar(p,memoria=(),nivel=2,solo=False,detalle=False):
    inv=Inventor(p,nivel);rs=inv.proponer(memoria,solo)
    resumen=dict(elegida=rs[0]if rs else None,opciones=len(inv.validas),vistas=len(inv.vistas),ensayos=inv.intentos,analogias=inv.analogias,ejemplos=len(p))
    if detalle:
        resumen['propuesta']=sugerencia(p,rs)
        resumen['alternativas']=[dict(metodo=q['familia'],formula=escribir(q['arbol']))for q in rs[:4]]
    return resumen
def recordar(r,dim):
    """De una solución conserva el modo de búsqueda. Los umbrales y coeficientes se reajustan."""
    if not r:return None
    m={'version':1,'dimension':dim,'plan':r['plan']}
    return dict(m,clave=huella(m)[:16])
def memoria_valida(items):
    exigir(type(items)is list and len(items)<=48,'Lista de métodos no válida.')
    vistas={}
    for m in items:
        exigir(type(m)is dict and set(m)=={'version','dimension','plan','clave'}and m['version']==1,'Ficha no válida.')
        d=m['dimension'];exigir(type(d)is int and 1<=d<=6,'Dimensión no válida.')
        plan=congelar(m['plan'])
        exigir(isinstance(plan,tuple)and len(plan)in range(1,5),'Estructura no válida.')
        op,*p=plan
        if d not in vistas:vistas[d]=set(expansiones(d,2))
        V=vistas[d]
        ok=False
        if op in ('directa','recta'):ok=len(p)==1 and p[0]in V
        if op=='mezclar':ok=not p
        if op=='compensar':ok=len(p)==2 and all(a in V for a in p)
        if op=='razon':ok=len(p)==2 and p[0]in V and (p[1]==1 or p[1]in V)
        if op in ('ajuste','alternar'):ok=len(p)==3 and (p[0]==0 or p[0]in V)and p[1]in V and p[2]in range(4)
        if op=='envolver':
            ok=(len(p)==3 and p[0]in (0,1)and p[2]in range(4) and isinstance(p[1],tuple)and 1<=len(p[1])<=5 and
                all(isinstance(b,tuple)and len(b)==2 and b[0]in ('>=','<=')and b[1]in V for b in p[1]))
        exigir(ok and m['clave']==recordar(dict(plan=plan),d)['clave'],'Método desconocido o alterado.')
    return items
def contraste(p,qs,r):
    exigir(len(qs)>0 and len(p[0][0])==len(qs[0][0]),'Las entradas deben tener la misma dimensión.')
    exigir(not {tuple(x)for x,y in p}.intersection(tuple(x)for x,y in qs),'Usa entradas independientes. Hay ejemplos repetidos.')
    a=r['arbol'] if r else None
    fallos=[(x,v,y)for x,y in qs if (v:=estimar(a,x))!=y]
    # Una validación constante no acredita reutilización de un procedimiento.
    seguro=bool(r and len(qs)>=8 and len({y for x,y in qs})>=2 and not fallos)
    return dict(total=len(qs),aciertos=len(qs)-len(fallos),primero=fallos[0] if fallos else None,
                aprobada=seguro,memoria=recordar(r,len(p[0][0]))if seguro else None)
def resumen_local(modo,datos,op,mem):
    p=vector(datos)
    if modo=='observar':
        nuevo=vector([op])
        exigir(len(p)<288,'Límite de ejemplos alcanzado.')
        antes=inventar(p,mem)['elegida']
        ver=contraste(p,nuevo,antes)
        p=sorted(p+nuevo)
    r=inventar(p,mem,solo=modo=='transferir',detalle=modo in ('crear','observar','transferir'))
    e=r['elegida'];z=e['arbol']if e else None;d=len(p[0][0])
    if modo=='observar':
        r.update(serie=canon(p),revision=ver)
    if modo=='probar':return contraste(p,vector(op),e)
    if modo=='predecir':
        x=entrada(op);exigir(len(x)==d,'Dimensión incompatible.')
        y=estimar(z,x);exigir(y is not None,'Falta una hipótesis o la operación no está definida para esta entrada.')
        return dict(prediccion=y,formula=escribir(z),vista=any(u==x for u,v in p))
    if modo=='codigo':return programa(z,d)
    exigir(modo in ('crear','transferir','observar'),'Operación desconocida.')
    if e:r.update(formula=escribir(z),identidad=recordar(e,d)['clave'])
    return r
def banco():
    # Fases de evaluación separadas. La solución se emite antes de recibir la prueba de validación.
    def devolver(obj):print(canon(obj),flush=True)
    from metodo20 import candidatos,cargar
    def base(p):
        return (candidatos(p,False,cargar())or [None])[0]
    p=vector(json.loads(input()))
    r0=inventar(p)
    devolver(dict(base=base(p),primera=r0))
    nuevo=vector(json.loads(input()))
    comprobar=contraste(p,nuevo,r0['elegida'])
    p=vector([[x,y]for x,y in p+nuevo])
    r=inventar(p)
    devolver(dict(primitivas=inventar(p,nivel=0),transformar=inventar(p,nivel=1),crear=r,previa=base(p),correccion=comprobar))
    qs=vector(json.loads(input()))
    devolver(contraste(p,qs,r['elegida']))
def analogia():
    datos,mem=json.loads(input())
    p=vector(datos);mem=memoria_valida(mem)
    print(canon(dict(reutilizada=inventar(p,mem,solo=True),libre=inventar(p),integrada=inventar(p,mem))))
if __name__=='__main__':
    try:
        modo=sys.argv[1]
        if modo=='banco':banco()
        elif modo=='analogia':analogia()
        else:
            datos,op,mem=json.loads(sys.stdin.read())
            r=resumen_local(modo,datos,op,memoria_valida(mem))
            print(r if modo=='codigo' else canon(r))
    except (ValueError,TypeError,KeyError,IndexError,RecursionError,OverflowError)as e:
        print('REVERSE · '+str(e),file=sys.stderr);sys.exit(2)
