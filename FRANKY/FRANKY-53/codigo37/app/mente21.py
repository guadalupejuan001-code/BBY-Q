"""Simular, decidir, contrastar y materializar un plan de traslación gráfica."""
from pathlib import Path
import sys,json,hashlib,tempfile,subprocess,shutil,math,time,os,stat,platform
app=Path(__file__).resolve().parent
cab='d21194c572a2e839312f024c031e3e87f16074f1ae9c9ea64d489c656d8bb185'
fuente='34d827c94b25218d9c1ad9c645c8681bfa44dcc4f1a7ac4efdedfe816deee887'
def hashb(b):return hashlib.sha256(b).hexdigest()
def canon(z):return json.dumps(z,sort_keys=True,separators=(',',':'),ensure_ascii=False)
def exigir(c,m):
    if not c:raise ValueError(m)
def modelo():
    return json.loads((app/'datos/recorte21.json').read_bytes())
def validar(e):
    exigir(type(e)is dict and set(e)=={'radio','pasos','objetos'},'Usa radio, pasos y objetos.')
    r=e['radio'];t=e['pasos'];os=e['objetos']
    exigir(type(r)is int and 0<=r<=128 and type(t)is int and 1<=t<=90,'Radio entero de 0 a 128 y de 1 a 90 pasos.')
    exigir(type(os)is list and 1<=len(os)<=32,'Se requieren entre 1 y 32 triángulos.')
    def punto(x,n):return type(x)is list and len(x)==n and all(type(v)is int and abs(v)<=1024 for v in x)
    for o in os:
        exigir(type(o)is dict and set(o)=={'vertices','velocidad'},'Faltan vértices o velocidad.')
        v=o['velocidad'];p=o['vertices']
        exigir(punto(v,3)and type(p)is list and len(p)==3,'Usa tres vértices y velocidad constante XYZ.')
        for x in p:
            exigir(punto(x,4)and x[3]>0,'Cada vértice debe tener X, Y, Z y W positiva, con valores enteros.')
            exigir(all(abs(x[i]+n*v[i])+r<=1024 for i in range(3)for n in (0,t-1)),'La trayectoria sale del dominio del planificador.')
def simular(e,m=None):
    validar(e);m=m if m is not None else modelo()
    t0=time.perf_counter_ns()
    r=e['radio'];pasos=e['pasos'];escena=e['objetos']
    rangos=[[-r,r]for _ in range(3)];restricciones=0
    # Cada punto de un objeto comparte velocidad. El peor extremo temporal es suficiente.
    for o in escena:
        for c,h in m['condiciones']:
            nz=[i for i in range(3)if c[i]]
            exigir(len(nz)==1 and abs(c[nz[0]])==1,'Estas condiciones requieren otro optimizador.')
            i=nz[0]
            soporte=max(sum(u*v for u,v in zip(c,x))for x in o['vertices'])
            peor=soporte+min(0,c[i]*o['velocidad'][i]*(pasos-1))
            if c[i]>0:rangos[i][0]=max(rangos[i][0],h-peor)
            else:rangos[i][1]=min(rangos[i][1],peor-h)
            restricciones+=1
    total=(r*2+1)**3
    posibles=math.prod(max(0,b-a+1)for a,b in rangos)
    d=[min(max(a,0),b)for a,b in rangos]if posibles else None
    elapsed=time.perf_counter_ns()-t0
    return dict(estado='simulada'if d is not None else 'sin solución en el dominio',desplazamiento=d,
                intervalos=rangos,candidatas=total,viables=posibles,descartadas=total-posibles,
                restricciones=restricciones,pasos=pasos,objetos=len(escena),coste2=sum(k*k for k in d)if d is not None else None,
                ns_calculo=elapsed,entrada=hashb(canon(e).encode()))
def compilar(dest):
    ruta=app/'vm21'
    for archivo,sig in [('guest_triangle_work.hpp',cab),('verificar.cpp',fuente)]:
        exigir(hashb((ruta/archivo).read_bytes())==sig,'La referencia C++ ha cambiado. No se materializó la propuesta.')
    compilador=shutil.which('g++')or shutil.which('clang++')or shutil.which('c++')
    exigir(compilador,'La simulación funciona sin compilador. Para confirmar con C++ en Termux usa pkg install clang.')
    r=subprocess.run([compilador,'-O2','-std=c++17',str(ruta/'verificar.cpp'),'-o',str(dest)],capture_output=True,timeout=60)
    exigir(r.returncode==0,'No fue posible compilar la referencia C++ de la VM.')
def ejecutar(e,exe,modo='elegida',d=None):
    v=[e['radio'],e['pasos'],len(e['objetos'])]
    for o in e['objetos']:v.extend(sum(o['vertices'],[])+o['velocidad'])
    if modo=='elegida':v.extend(d)
    a=subprocess.run([str(exe),modo],input=' '.join(map(str,v))+'\n',capture_output=True,text=True,timeout=40)
    exigir(a.returncode==0,'La referencia rechazó la entrada.')
    return json.loads(a.stdout)
def concretar(e,exe,m=None):
    p=simular(e,m);d=p['desplazamiento']
    if d is None:return p
    real=ejecutar(e,exe,'elegida',d)
    if not real['valida']or real['desplazamiento']!=d or real['llamadas']!=e['pasos']:
        return dict(estado='refutada',hipotesis=p,medida=real)
    objetos=[dict(vertices=[[a+b for a,b in zip(x,d)]+[x[3]] for x in o['vertices']],velocidad=o['velocidad'])for o in e['objetos']]
    p.update(estado='comprobada',medida=real,referencia=cab,escena=dict(radio=0,pasos=e['pasos'],objetos=objetos))
    return p
def privado(p):
    exigir(not p.is_symlink()and (not p.exists()or p.stat().st_uid==os.getuid()and not p.stat().st_mode&0o077),'Directorio de verificación no privado.')
    p.mkdir(mode=0o700,exist_ok=True)
    exigir(p.is_dir(),'Se necesita un directorio privado.')
def motor_local():
    root=Path.home()/'REVERSE';privado(root)
    cache=root/'verificador21';privado(cache)
    nombre=hashb((cab+fuente+platform.machine()+sys.platform).encode())[:20]
    exe=cache/nombre;sig=cache/(nombre+'.sha256')
    if all(t.exists()and not t.is_symlink()and stat.S_ISREG(t.stat().st_mode)and t.stat().st_uid==os.getuid() and not t.stat().st_mode&0o022 for t in (exe,sig)):
        if sig.read_text()==hashb(exe.read_bytes())and os.access(exe,os.X_OK):return exe,False
    with tempfile.TemporaryDirectory(dir=cache)as temp:
        a=Path(temp)/'nuevo';b=Path(temp)/'huella'
        compilar(a);a.chmod(0o700);b.write_text(hashb(a.read_bytes()));b.chmod(0o600)
        os.replace(a,exe);os.replace(b,sig)
    return exe,True
def demostracion():
    return json.loads((app/'datos/escena21.json').read_text())
if __name__=='__main__':
    try:
        bloque=sys.stdin.read()
        e=json.loads(bloque)if bloque.strip()else demostracion()
        if sys.argv[1]=='simular':resultado=simular(e)
        elif sys.argv[1]=='concretar':
            validar(e)
            if simular(e)['viables']:
                ruta,nuevo=motor_local();resultado=concretar(e,ruta);resultado['compilado_ahora']=nuevo
            else:resultado=simular(e)
        else:raise ValueError('Acción desconocida.')
        print(canon(resultado))
    except (ValueError,KeyError,IndexError,TypeError,ArithmeticError,OSError,subprocess.SubprocessError,RecursionError)as ex:
        print('REVERSE · '+str(ex),file=sys.stderr);sys.exit(2)
