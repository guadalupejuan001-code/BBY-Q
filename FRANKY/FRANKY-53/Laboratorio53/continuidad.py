"""Contrastes con procesos separados sobre el instalador exacto de la edición 53."""
import json,hashlib,tempfile
from pathlib import Path
from cortes import Hogar,instalador

ajuste='[[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]'
sonda='/medir52 [[0,0],11]'
controles='[[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]'
plan='Primero revisar la bitácora y luego trazar la ruta'
otro='Primero verificar el casco y luego ajustar la vela'
def huella():return hashlib.sha256(instalador.read_bytes()).hexdigest()
def probar(raiz):
    sha=huella()
    a=Hogar(raiz/'positivo')
    b=Hogar(raiz/'negativo')
    ok=a.chat(plan,'/espejo','Sí, me entendiste','/espejo')
    mal=b.chat(plan,'/espejo','No, me entendiste mal','/espejo')
    assert '50,0 %' in ok and '65,3 %' in ok and '34,7 %' in mal
    assert a.perfil()['contraste52']['plan']['si']==1 and b.perfil()['contraste52']['plan']['si']==0
    for t in (a,b):
        assert t.perfil()['contraste52']['plan']['n']==1
        assert 'bitácora' not in t.archivo.read_text()
    primera=a.chat(otro)
    segunda=b.chat(otro)
    assert segunda.endswith('¿He entendido bien esta vez?') and segunda.removesuffix('¿He entendido bien esta vez?').rstrip()==primera,(primera,segunda)
    assert 'casco' not in b.chat('/plan52')
    assert 'Acierto registrado.' not in b.chat('Sí, me entendiste')
    assert b.perfil()['contraste52']['plan']['n']==1
    # Control de intervención en copia privada. Se intercambia SOLO el resumen
    # de confianza, dejando intacto el diario y el predictor de incidencias.
    previo=b.archivo.read_bytes()
    cambio=b.perfil()
    cambio['contraste52']=a.perfil()['contraste52']
    b.archivo.write_text(json.dumps(cambio,ensure_ascii=False)+'\n')
    intercambiada=b.chat(otro)
    assert intercambiada==primera
    b.archivo.write_bytes(previo)
    assert b.chat(otro)==segunda
    inicio=a.perfil()
    ejemplo=a.chat('/ensayo52')
    assert inicio==a.perfil() and 'Resultado = 71' in ejemplo
    privado=a.chat('Solo escucha','/inventar52 '+ajuste,'/plan52','Ahora sí, pensemos juntos')
    assert 'pausa' in privado
    for k in ('contraste52','pulso51','memoria28','reserva37','inventos52'):
        assert inicio.get(k)==a.perfil().get(k),k
    consulta=a.chat('Encuentra la regla de '+ajuste,sonda,'/espejo','/validar52 '+controles)
    assert '11 o 12' in consulta and '6/6 controles' in consulta and 'Guardé R1' in consulta
    actual=a.perfil()
    assert len(actual['inventos52'])==1 and actual['contraste52']['regla']['n']==actual['contraste52']['regla']['si']==1
    assert actual['contraste52']['plan']==inicio['contraste52']['plan']
    assert 'bitácora' not in a.archivo.read_text() and 'casco' not in a.archivo.read_text()
    reinicio=a.chat('/aplicar52 R1 [4,1,-2]','/espejo')
    assert 'Resultado = 71' in reinicio and '65,3 %' in reinicio
    anterior=a.archivo.read_bytes()
    assert '6 controles' in a.chat('/formulas52')
    assert a.archivo.read_bytes()==anterior
    assert 'ya está guardada' in a.chat('/inventar52 '+ajuste[:-1]+',[[0,0],11]]')
    assert len(a.perfil()['inventos52'])==1
    # En el segundo perfil se falsifica un solo valor de control del ensayo sintético.
    validacion=b.chat('/inventar52 '+ajuste,sonda,'/validar52 '+controles.replace('17','18'))
    assert '5/6' in validacion and 'refutada' in validacion and not b.perfil().get('inventos52')
    directo='/inventar52 '+ajuste[:-1]+',[[0,0],11]]'
    repetir=b.chat(directo,'/validar52 '+controles)
    assert '9 a 32' in repetir and 'al menos 9' in repetir
    bloqueado=b.chat(directo,'/validar52 '+controles[:-1]+',[[13],44],[[14],47],[[15],50]]')
    assert 'usada o reservada' in bloqueado
    assert b.perfil()['contraste52']['regla']['n']==1
    assert a.perfil()['flujo35']['puntos']==b.perfil()['flujo35']['puntos']==0
    assert huella()==sha
    return dict(sha256=sha,entorno='Instalador en Linux, dos hogares temporales, valoraciones de prueba.',
                proyeccionPrevia=.5,positivo=ok,negativo=mal,mismaPregunta=otro,trasAcierto=primera,
                trasError=segunda,trasIntercambio=intercambiada,restauracionExacta=True,
                inicioPrivadoSinRegistro=True,aislamientoDeCanales=True,ejemploSinCambios=True,
                propuesta=consulta,reinicio=reinicio,fallo=validacion,masControles=repetir,
                duplicadoRechazado=True,puntos=0)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as carpeta:
        print(json.dumps(probar(Path(carpeta)),indent=2,ensure_ascii=False))
