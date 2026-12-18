"""Comprueba el instalador y el contexto temporal en una copia independiente."""
import json, hashlib, tempfile
from pathlib import Path
from cortes import Hogar, instalador

with tempfile.TemporaryDirectory() as d:
    a=Hogar(Path(d)/'sesion')
    ayuda=a.ejecutar(a.inicio,'--ayuda53')
    assert '/escena' in ayuda and '/plan53' in ayuda
    a.chat('/plan53','/escena')
    assert not a.archivo.exists()
    a.chat('Primero revisar el bolso y luego salir')
    p=a.perfil()
    ejemplo=a.ejecutar(a.inicio,'--ensayo53')
    assert 'Te toca «coser»' in ejemplo and 'Mar tenía la brújula' in ejemplo
    q=a.perfil()
    for k in ('contraste52','flujo35','pulso51','revision53','reserva37','inventos52'):
        assert p.get(k)==q.get(k),k
    pruebas=['Primero reparar el TelarZafiro y luego coser','Iria tiene el PrismaVerde',
             'Iria se lo da a Octavio','¿Quién lo tiene ahora?','¿Quién lo tenía antes?',
             '/plan53','Ya hice lo primero. ¿Qué toca ahora?','/escena']
    resultado=a.chat(*pruebas)
    assert 'Octavio tiene el PrismaVerde' in resultado and 'Iria tenía el PrismaVerde' in resultado,resultado
    assert 'Te toca «coser»' in resultado,resultado
    assert 'TelarZafiro' in resultado
    limpio=a.chat('/plan53','/escena')
    for x in ('TelarZafiro','PrismaVerde','Octavio','Iria'):
        assert x not in limpio
        for f in a.memoria.rglob('*'):
            if f.is_file():assert x.lower().encode() not in f.read_bytes().lower(),f
    final=a.perfil()
    assert p['contraste52']==final['contraste52']
    assert p['flujo35']['puntos']==final['flujo35']['puntos']==0
    print(json.dumps(dict(sha256=hashlib.sha256(instalador.read_bytes()).hexdigest(),
        entorno='Linux con un hogar temporal',instaladorVerificado=True,ejemploAislado=True,
        muestras=pruebas,respuestas=resultado,reinicio=limpio,marcadoresEnMemoria=0,
        puntosNuevos=0,valoracionesAutomaticas=0),ensure_ascii=False,indent=2))
