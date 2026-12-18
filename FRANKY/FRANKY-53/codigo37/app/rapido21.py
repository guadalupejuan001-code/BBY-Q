"""Entrada directa al simulador. Preserva la ruta normal del chat para las demás tareas."""
import os,sys,stat,subprocess
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from mente21 import (json,demostracion,simular,concretar,motor_local,modelo,canon,privado,exigir)
def leer(path,maximo=400000):
    fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
    with os.fdopen(fd,'rb')as f:
        st=os.fstat(fd)
        exigir(stat.S_ISREG(st.st_mode)and st.st_size<=maximo,'Se esperaba un archivo JSON regular de tamaño limitado.')
        data=f.read(maximo+1)
        exigir(len(data)<=maximo,'El archivo supera el límite.')
        return json.loads(data)
def salida(m,e):
    w=modelo()
    if m=='--simular-lote':
        exigir(type(e)is list and 1<=len(e)<=512,'Usa de 1 a 512 escenas en una lista.')
        return [simular(p,w)for p in e]
    r=simular(e,w)
    if m=='--simular'or not r['viables']:return r
    exigir(m=='--concretar','Acción no reconocida.')
    exe,nuevo=motor_local()
    r=concretar(e,exe,w);r['compilado_ahora']=nuevo
    if r['estado']=='comprobada':
        carpeta=Path.home()/'REVERSE/escenas21';privado(carpeta)
        p=carpeta/(r['entrada']+'.json')
        try:
            fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
            with os.fdopen(fd,'w')as f:f.write(json.dumps(r['escena'],ensure_ascii=False,indent=2)+'\n')
        except FileExistsError:exigir(leer(p)==r['escena'],'Se conservó un archivo anterior diferente.')
        r['archivo']=str(p)
    return r
if __name__=='__main__':
    try:
        exigir(2<=len(sys.argv)<=3,'Proporciona un archivo JSON o usa la demostración.')
        e=leer(sys.argv[2],3000000 if sys.argv[1]=='--simular-lote'else 400000)if len(sys.argv)>2 else demostracion()
        print(canon(salida(sys.argv[1],e)))
    except (ValueError,KeyError,TypeError,IndexError,ArithmeticError,RecursionError,OSError,subprocess.SubprocessError)as error:
        print('REVERSE · '+str(error),file=sys.stderr);sys.exit(2)
