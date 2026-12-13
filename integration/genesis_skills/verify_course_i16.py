"""Synthetic instructor. Kept out of the installed runtime by stage.py."""
from dataclasses import dataclass
from random import Random


def parts(z):
    return [int(z.real),int(z.imag)]


def unpack(x):
    return [complex(a,b)for a,b in zip(x[::2],x[1::2],strict=True)]


def flatten(zs):
    return [a for z in zs for a in parts(z)]


def sq(z):
    return int((z*z.conjugate()).real)


def bloch(x):
    a,b=unpack(x)
    u,v=parts(2*a.conjugate()*b)
    return [u,v,sq(a)-sq(b),sq(a)+sq(b)]


def hadamard(x):
    a,b=unpack(x)
    return flatten([a+b,a-b])


def determinant(x):
    a,b,c,d=unpack(x)
    return parts(a*d-b*c)


def interfere(x):
    a,b=unpack(x)
    return [sq(a+1j*b),sq(a-1j*b)]


def born(x):
    return list(map(sq,unpack(x)))


def rotate(x):
    a,b,u,v=unpack(x)
    return flatten([u*a-v.conjugate()*b,v*a+u.conjugate()*b])


def cx(x):
    a,b,c,d=unpack(x)
    return flatten([a,b,d,c])


def parity(x):
    out=[0]*4
    for i,z in enumerate(unpack(x)):
        syndrome=(i^(i>>1))&3
        out[syndrome]+=sq(z)
    return out


def reflect(x):
    z=unpack(x)
    return flatten([sum(z)-2*v for v in z])


def overlap(x):
    a,b,c,d=unpack(x)
    return [*parts(a.conjugate()*c+b.conjugate()*d),sq(a)+sq(b),sq(c)+sq(d)]


def readout(x):
    a,b,c,d,e,f,g,h=x
    return [a*c+b*d+e,a*f+b*g+h]


def angles(x):
    u,v=unpack(x)
    return parts(u*v)


def encode(x):
    a,b=unpack(x)
    return flatten([a]+[0j]*6+[b])


def tensor(x):
    a,b,c,d=unpack(x)
    return flatten([a*c,a*d,b*c,b*d])


def hybrid(x):
    a,b,eta,p,q,r,s=x
    return [2*a-eta*(p-q),2*b-eta*(r-s)]


def shift(x):
    return [a-b for a,b in zip(x[::2],x[1::2],strict=True)]


def tomography(x):
    return [v for a,b in zip(x[::2],x[1::2],strict=True)for v in (a-b,a+b)]


def correlation(x):
    a,b,c,d=x
    return [a+b+c+d,a+b-c-d,a-b+c-d,a-b-c+d]


def ising(x):
    a,b,c,d,j,h,k=x
    return [sum(w*(j*s*t+h*s+k*t)for w,s,t in
                [(a,1,1),(b,1,-1),(c,-1,1),(d,-1,-1)]),a+b+c+d]


def channel(x):
    a,b,c,d,p,q=x
    return [a*q,b*(q-2*p),c*(q-2*p),d*q]


@dataclass(frozen=True)
class Task:
    code:str
    name:str
    domain:str
    inputs:list
    outputs:list
    teacher:object
    demo:list
    anchor:list


def lessons():
    pair='aR aI bR bI'
    four=pair+' cR cI dR dI'
    eight=four+' eR eI fR fI gR gI hR hI'
    gate='uR uI vR vI'
    joint='n00 n01 n10 n11'
    tasks=[]
    def task(k,name,scope,src,dst,teacher,example,center=None):
        names=src.split()
        tasks.append(Task('IX-%02d'%k,name,scope,names,dst.split(),teacher,example,center or [1]*len(names)))
    task(1,'bloch','Calcular las tres coordenadas de Bloch de un cúbit puro. Divide X, Y y Z entre N.',
         pair,'X Y Z N',bloch,[1,0,0,1])
    task(2,'hadamard','Superponer dos amplitudes complejas con H. Normaliza el vector de salida.',
         pair,pair,hadamard,[1,0,0,0])
    task(3,'separar','Calcular el determinante complejo de un estado puro de dos cúbits. Cero indica que es separable.',
         four,'detR detI',determinant,[1,0,0,0,0,0,1,0])
    task(4,'interferencia','Combinar dos caminos con un desfase de un cuarto de vuelta. Divide las intensidades entre su suma.',
         pair,'masI menosI',interfere,[1,0,0,1])
    task(5,'medir','Obtener los pesos de medida en la base Z. Divide cada peso entre la suma para obtener probabilidades.',
         pair,'peso0 peso1',born,[3,0,0,4])
    task(7,'unitaria','Aplicar una puerta SU(2) a partir de su primera columna compleja. Normaliza la salida.',
         pair+' '+gate,pair,rotate,[1,0,0,0,3,0,0,4])
    task(9,'control','Simular una puerta X controlada sobre un par de cúbits. El primer cable controla el segundo.',
         four,four,cx,[0,0,0,0,1,0,0,0])
    task(11,'sindrome','Obtener los cuatro pesos de paridad Z0Z1 y Z1Z2 del código de repetición de tres cúbits.',
         eight,'s00 s01 s10 s11',parity,[0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0])
    task(12,'difusion','Difusión de Grover sobre cuatro amplitudes tras la marca de fase. Normaliza la salida.',
         four,four,reflect,[1,0,1,0,-1,0,1,0])
    task(13,'solape','Construir un núcleo de fidelidad entre dos estados puros. Divide el módulo al cuadrado del solape entre NA por NB.',
         four,'solapeR solapeI NA NB',overlap,[1,0,1,0,1,0,0,1])
    task(14,'lectura','Evaluar dos salidas afines de una capa clásica sobre dos lecturas cuánticas a escala común.',
         'z0 z1 w00 w01 b0 w10 w11 b1','salida0 salida1',readout,[3,-2,1,3,1,-2,2,4])
    task(15,'giros','Componer dos rotaciones Ry con sus pares de coseno y seno del semiángulo a escala. Normaliza el par final.',
         'c1 s1 c2 s2','coseno seno',angles,[1,1,1,1])
    task(18,'codificar','Codificar un cúbit en los estados 000 y 111 mediante el código de repetición.',
         pair,eight,encode,[1,0,0,1])
    task(19,'tensor','Componer dos estados de un cúbit por producto tensorial. El primer factor ocupa el cable más significativo.',
         four,four,tensor,[1,0,1,0,1,0,0,1])
    task(21,'hibrido','Actualizar dos parámetros clásicos usando lecturas desplazadas de un circuito. Salidas en escala doble.',
         'theta0 theta1 paso p0 m0 p1 m1','doble0 doble1',hybrid,[10,20,2,6,4,2,6])
    task(22,'gradiente','Calcular tres derivadas con lecturas a más y menos pi sobre dos para rotaciones de Pauli de uso único. Divide las salidas entre dos.',
         'p0 m0 p1 m1 p2 m2','doble0 doble1 doble2',shift,[6,4,2,6,-2,4])
    task(23,'tomografia','Reconstruir las coordenadas empíricas de un cúbit a partir de los recuentos en X, Y y Z. Cada eje usa su propio total.',
         'xp xm yp ym zp zm','X NX Y NY Z NZ',tomography,[60,40,50,50,80,20])
    task(24,'correlacion','Extraer las medias Z del primer y segundo cable y su correlación ZZ. Divide los tres numeradores entre N.',
         joint,'N ZA ZB ZZ',correlation,[50,0,0,50])
    task(25,'energia','Calcular la energía media de dos espines con acoplamiento J y campos locales. Divide E entre N.',
         joint+' J hA hB','E N',ising,[10,2,3,5,4,-2,1])
    task(26,'ruido','Aplicar un canal de inversión de fase con probabilidad k/q a una matriz hermítica. Normaliza por la traza.',
         'a bR bI d k q','a bR bI d',channel,[1,1,0,1,1,2],[8,1,1,9,2,8])
    return tasks


def samples(task,part,seed):
    """Distinct random exam and far-transfer domains, all absent from the fit grid."""
    rng=Random(seed)
    lo,hi,n=[(7,61,40),(503,9001,64)][part]
    result=[]
    seen=set()
    while len(result)<n:
        x=[rng.randint(lo,hi)*rng.choice((-1,1))for _ in task.inputs]
        if task.name in ('tomografia','correlacion','energia'):
            count=6 if task.name=='tomografia'else 4
            x[:count]=map(abs,x[:count])
        if task.name=='ruido':
            x[0]=abs(x[0])+2*hi
            x[3]=abs(x[3])+2*hi
            x[5]=abs(x[5])
            x[4]=rng.randint(0,x[5])
        if task.name=='hibrido':x[2]=abs(x[2])
        if tuple(x)in seen:continue
        seen.add(tuple(x))
        result.append([x,task.teacher(x)])
    return result
