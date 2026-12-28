"""Ejecuta un experimento local de la VM, o conversa con el alumno anónimo."""
from pathlib import Path
from contextlib import contextmanager
import os,sys,platform,shutil,subprocess,tempfile,json,hashlib,stat

app=Path(__file__).resolve().parent
sys.path.insert(0,str(app))
from mundos22 import pedir,canon,observaciones,palabra,simular,validar,planear,corregir,emitir
from mente21 import privado
from salto22 import adelantar
firmas={'graphics_page_residency.hpp': '7a132a21a437d462177c92feda942ee9129b3472a3bb81b0c6d131773769371d', 'hpet_c06.hpp': 'b767add8ca462a076cabd948f36ab08fbfc6d340ac27ba62cf863a2130afbfb0', 'mesa.cpp': 'fa6427c3bf74d8fe079b7de2d5dda8e9d7a0d650c577c125fa9fb094e6995d13', 'pcie_endpoint.hpp': 'eae4a07e584e3b1d35ca46918dc325748d51997f5b29eb6417e0a746061b4a2e', 'ps2_keyboard.hpp': 'baf0075cc2d54c9180e39c38ef8ea3f0a72402988dcb4dd4cefc9e4ca3c2dd3d', 'ps2_mouse.hpp': '130dfad4c0ee7cd83d43c023dc8c9984388011756fd95b72e2ac6625542870c0'}
def huella(b):return hashlib.sha256(b).hexdigest()
def firma(obj):return huella(canon(obj).encode())
def referencia():
    for nombre,h in firmas.items():
        pedir(huella((app/'vm22'/nombre).read_bytes())==h,'Cambió la referencia de la máquina.')
    return firma(firmas)
def fuente(n):
    casos=json.loads((app/'datos/mundos22.json').read_bytes())
    pedir(type(n) is int and 1<=n<=len(casos),'Elige un caso de 1 a 6.')
    return casos[n-1]

def compilar(exe):
    referencia()
    cc=shutil.which('g++') or shutil.which('clang++') or shutil.which('c++')
    pedir(cc,'Para medir en C++ instala un compilador. En Termux usa pkg install clang.')
    p=subprocess.run([cc,'-O2','-std=c++17',str(app/'vm22/mesa.cpp'),'-o',str(exe)],capture_output=True,timeout=90)
    pedir(p.returncode==0,'No se pudo compilar la mesa C++17. '+p.stderr.decode(errors='replace')[-180:])

def carpeta():
    raiz=Path.home()/'REVERSE'
    privado(raiz)
    p=raiz/'mundos22'
    privado(p)
    return p

def ejecutable():
    destino=carpeta()
    n=firma([referencia(),sys.platform,platform.machine()])[:24]
    exe=destino/n
    h=destino/(n+'.sha256')
    if all(p.exists() and not p.is_symlink() and stat.S_ISREG(p.stat().st_mode) and p.stat().st_uid==os.getuid()
           and not p.stat().st_mode&0o077 for p in (h,exe)):
        if h.read_text()==huella(exe.read_bytes()) and os.access(exe,os.X_OK):
            return exe
    with tempfile.TemporaryDirectory(dir=destino) as tmp:
        f=Path(tmp)/'compilado'
        compilar(f)
        f.chmod(0o700)
        b=Path(tmp)/'hash'
        b.write_text(huella(f.read_bytes()))
        b.chmod(0o600)
        os.replace(f,exe)
        os.replace(b,h)
    return exe

@contextmanager
def banco(exe,n):
    k=len(fuente(n)['acciones'])
    with subprocess.Popen([str(exe),str(n)],stdin=-1,stdout=-1,text=True) as p:
        def probar(w):
            palabra(w,k,4096)
            if not w:return []
            print(''.join(map(str,w)),file=p.stdin,flush=True)
            y=list(map(int,p.stdout.readline(180000).split()))
            observaciones(y,len(w))
            return y
        try:
            yield probar
        finally:
            p.stdin.close()
            if p.wait(timeout=8)!=0:raise ValueError('La referencia rechazó la petición.')

def ciego(k,consultar,ruta=app/'mundos22.py'):
    """El alumno sólo ve la cantidad de acciones y el diálogo numérico."""
    with subprocess.Popen([sys.executable,'-ISB',str(ruta.resolve())],stdin=-1,stdout=-1,text=True,
                          cwd=ruta.resolve().parent) as p:
        try:
            print(canon(dict(acciones=k)),file=p.stdin,flush=True)
            while True:
                linea=p.stdout.readline(1500000)
                pedir(linea,'Alumno interrumpido.')
                r=json.loads(linea)
                if 'resultado' in r:
                    validar(r['resultado']['modelo'])
                    return r['resultado']
                if 'abstencion' in r:raise ValueError(r['abstencion'])
                w=r['medir']
                palabra(w,k,4096)
                y=observaciones(consultar(w),len(w))
                print(canon(y),file=p.stdin,flush=True)
        finally:
            if p.poll() is None and sys.exc_info()[0] is not None:p.kill()
            p.stdin.close()
            p.wait(timeout=8)

def construir(n):
    k=len(fuente(n)['acciones'])
    with banco(ejecutable(),n) as consulta:
        r=ciego(k,consulta)
    return dict(caso=n,referencia=referencia(),**r)

def guardar(n,m,sol,r):
    pedir(r['estado']=='confirmada','Se descartó el plan.')
    datos=dict(caso=n,referencia=referencia(),modelo=m,solicitud=sol,plan=r['plan'],medida=r['medida'])
    b=(canon(datos)+'\n').encode()
    clave=huella(b)[:24]
    raiz=carpeta()
    p=raiz/(clave+'.json')
    with tempfile.TemporaryDirectory(dir=raiz) as tmp:
        f=Path(tmp)/'nuevo'
        f.write_bytes(b)
        f.chmod(0o600)
        try:
            os.link(f,p)
        except FileExistsError:
            pedir(not p.is_symlink() and p.is_file() and p.read_bytes()==b,'No se pudo conservar el ensayo.')
    return dict(clave=clave,archivo=str(p))

def recuperar(clave):
    pedir(type(clave) is str and len(clave)==24 and all(x in '0123456789abcdef' for x in clave),'Clave inválida.')
    p=carpeta()/(clave+'.json')
    pedir(p.is_file() and not p.is_symlink() and p.stat().st_size<=1000000,'No encontré ese ensayo.')
    b=p.read_bytes()
    pedir(huella(b)[:24]==clave,'Archivo modificado.')
    f=json.loads(b)
    pedir(f['referencia']==referencia(),'La referencia del ensayo cambió.')
    validar(f['modelo'])
    return f

def realizar(datos,sol):
    n=datos['caso']
    m=datos['modelo']
    pedir(datos['referencia']==referencia() and validar(m)[0]==len(fuente(n)['acciones']),'Referencia o alfabeto incompatible.')
    with banco(ejecutable(),n) as consulta:
        r=corregir(m,sol,consulta)
    if r['estado']=='confirmada':r.update(guardar(n,r['modelo'],sol,r))
    return r

def ejecutar(orden,d):
    if orden=='lista':return [fuente(i) for i in range(1,7)]
    if orden=='recuperar':return recuperar(d)
    if orden=='construir':return construir(d)
    if orden in ('resolver','codigo'):
        f=construir(d[0])
        if orden=='codigo':return emitir(f['modelo'])
        sol=d[1] if len(d)>1 else fuente(f['caso'])['solicitud']
        r=realizar(f,sol)
        return dict(aprendizaje=f,solicitud=sol,resultado=r)
    f=d[0]
    if orden=='emitir':return emitir(f['modelo'])
    if orden=='futuro':return simular(f['modelo'],d[1])
    if orden=='adelantar':return adelantar(f['modelo'],d[1])
    if orden=='rumbo':return planear(f['modelo'],d[1])
    if orden=='aplicar':return realizar(f,d[1])
    raise ValueError('Orden desconocida.')

if __name__=='__main__':
    try:
        r=ejecutar(sys.argv[1],json.loads(sys.stdin.read(500000)))
        print(r if isinstance(r,str) else canon(r))
    except (ValueError,KeyError,OSError,IndexError,TypeError,ArithmeticError,RecursionError,subprocess.SubprocessError) as ex:
        print('REVERSE · '+str(ex),file=sys.stderr)
        sys.exit(2)
