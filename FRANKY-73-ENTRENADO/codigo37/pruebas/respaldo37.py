"""Migración desde las ediciones 36 a 69 hacia la 70 e interrupciones reales de escritura en procesos aislados de Linux.

Uso: python3 respaldo37.py FRANKY-36.sh FRANKY-70.sh
RLIMIT_FSIZE limita solo los hijos que deben fallar. No se llena el disco.
"""
from pathlib import Path
import hashlib
import json
import os
import resource
import signal
import subprocess
import sys
import tempfile


def huella(archivo):
    return hashlib.sha256(archivo.read_bytes()).hexdigest()


def limitar_escritura():
    signal.signal(signal.SIGXFSZ, signal.SIG_IGN)
    resource.setrlimit(resource.RLIMIT_FSIZE, (1024, 1024))


def probar(hogar, previo, nuevo):
    hogar.mkdir(mode=0o700)
    entorno = dict(os.environ, HOME=str(hogar), OPENCODE_DB='',
                   XDG_DATA_HOME=str(hogar / '.local/share'))
    lanzar = hogar / 'REVERSE/iniciar'
    memoria = lanzar.parent / 'memoria'
    perfil = memoria / 'aprendizaje.json'
    copia = memoria / 'antes-de-70.json'

    def ejecutar(archivo, *opciones, lineas=(), fallo=False):
        resultado = subprocess.run(
            ['bash', str(archivo), *opciones], env=entorno, timeout=45,
            input='\n'.join([*lineas, '/salir', '']), text=True,
            preexec_fn=limitar_escritura if fallo else None, capture_output=True)
        texto = resultado.stdout + resultado.stderr
        if fallo:
            assert resultado.returncode != 0 and 'EFBIG' in texto, texto[-500:]
        else:
            assert resultado.returncode == 0, texto[-500:]
        return texto

    def comprobar_fallo(orden):
        antes = perfil.read_bytes()
        nombres = set(memoria.iterdir())
        ejecutar(lanzar, '--chat', lineas=[orden], fallo=True)
        assert perfil.read_bytes() == antes, 'El fallo modificó el perfil persistido'
        assert not list(memoria.glob('.cambio-*')), 'Cambio incompleto en memoria'
        assert set(memoria.iterdir()) == nombres, 'Quedó una copia parcial o temporal'

    ejecutar(previo, '--aqui', '--chat', lineas=[
        '/idea Un barco autosuficiente', '/hecho La tripulación será humana',
        '/idea Revisar los pasos de REVERSE Windows', '/investiga windows'])
    anterior = perfil.read_bytes()
    p = json.loads(anterior)
    ideas = p['cuaderno36']['ideas']
    assert len(anterior) > 1024 and 'revision70' not in p and len(ideas) == 2
    edicion = int(previo.stem.split('-')[1])
    for numero in range(53, 70):
        revision = f'revision{numero}'
        if edicion >= numero:
            assert p[revision] == 1
        else:
            assert revision not in p
    assert any(n['tipo'] == 'resultado' and n['texto'] == 'windows' for n in ideas[1]['notas'])
    puntos = p['flujo35']['puntos']

    # Conservar una segunda copia previa creada por el propio programa.
    ejecutar(lanzar, '--chat', lineas=['/idea Segunda travesía'])
    segundo = perfil.read_bytes()
    assert segundo != anterior and 'revision70' not in json.loads(segundo)
    for numero in range(58, 70):
        assert json.loads(segundo).get(f'revision{numero}') == p.get(f'revision{numero}')
    assert json.loads(segundo).get('revision57') == p.get('revision57')
    assert json.loads(segundo).get('revision56') == p.get('revision56')
    assert json.loads(segundo).get('revision55') == p.get('revision55')
    assert json.loads(segundo).get('revision54') == p.get('revision54')
    assert json.loads(segundo).get('revision53') == p.get('revision53')
    perfil.write_bytes(anterior)
    ejecutar(nuevo, '--termux', '--integridad')
    assert perfil.read_bytes() == anterior and not copia.exists()
    orden = '/idea Otros pasos de REVERSE Windows'
    comprobar_fallo(orden)
    assert not copia.exists()
    ejecutar(lanzar, '--chat', lineas=[orden, '/investiga windows'])
    assert copia.read_bytes() == anterior and copia.stat().st_mode & 0o777 == 0o600
    migrado = json.loads(perfil.read_bytes())
    assert migrado['revision37'] == migrado['revision38'] == migrado['revision39'] == migrado['revision40'] == migrado['revision41'] == migrado['revision42'] == migrado['revision43'] == migrado['revision44'] == migrado['revision45'] == migrado['revision46'] == migrado['revision47'] == migrado['revision48'] == migrado['revision49'] == migrado['revision50'] == migrado['revision51'] == migrado['revision52'] == migrado['revision53'] == migrado['revision54'] == migrado['revision55'] == migrado['revision56'] == migrado['revision57'] == migrado['revision58'] == migrado['revision59'] == migrado['revision60'] == migrado['revision61'] == migrado['revision62'] == migrado['revision63'] == migrado['revision64'] == migrado['revision65'] == migrado['revision66'] == migrado['revision67'] == migrado['revision68'] == migrado['revision69'] == migrado['revision70'] == 1
    assert [x['notas'] for x in migrado['cuaderno36']['ideas'][:2]] == [x['notas'] for x in ideas]
    assert len(migrado['cuaderno36']['ideas']) == 3
    assert migrado['flujo35']['puntos'] == puntos, 'Premio retroactivo por las mismas trazas'

    tabla = '/tabla ' + json.dumps({
        'ajuste': [[10, 2, 8, 1], [13, 4, 9, 2], [16, 5, 11, 3], [19, 7, 12, 4]],
        'control': [[24, 15, 9, 3], [29, 19, 10, 5], [27, 15, 12, 7]]})
    comprobar_fallo(tabla)
    assert copia.read_bytes() == anterior
    ejecutar(lanzar, '--chat', lineas=[tabla])
    confirmado = perfil.read_bytes()
    r = json.loads(confirmado)
    assert r['flujo35']['puntos'] == puntos + 1
    estudios = r['cuaderno36']['ideas'][2]['estudios']
    assert len(estudios) == 1 and estudios[0]['estado'] == 'verificada'
    ejecutar(nuevo, '--termux', '--chat', lineas=[tabla])
    assert perfil.read_bytes() == confirmado and copia.read_bytes() == anterior
    assert not list(memoria.glob('.cambio-*'))

    # Repetir la migración con un segundo perfil antiguo de este hogar temporal.
    # El primer respaldo debe sobrevivir incluso si el segundo perfil es distinto.
    perfil.write_bytes(segundo)
    ejecutar(nuevo, '--aqui', '--chat', lineas=['/idea Tercera travesía'])
    [otra] = memoria.glob('antes-de-70-*.json')
    assert copia.read_bytes() == anterior and otra.read_bytes() == segundo
    assert otra.stat().st_mode & 0o777 == 0o600

    # Una revisión de formato desconocido no se acepta como perfil vacío.
    vigente = perfil.read_bytes()
    for revision, motivo in [('revision53', 'otra revisión'), ('revision54', 'Perfil Milthon incompatible'), ('revision55', 'otra revisión'), ('revision56', 'otra revisión'), ('revision57', 'otra revisión'), ('revision58', 'otra revisión'), ('revision59', 'otra revisión'), ('revision60', 'otra revisión'), ('revision61', 'otra revisión'), ('revision62', 'otra revisión'), ('revision63', 'otra revisión'), ('revision64', 'otra revisión'), ('revision65', 'otra revisión'), ('revision66', 'otra revisión'), ('revision67', 'otra revisión'), ('revision68', 'otra revisión'), ('revision69', 'otra revisión'), ('revision70', 'otra revisión')]:
        ajeno = json.loads(vigente)
        ajeno[revision] = 2
        bytes_ajenos = json.dumps(ajeno, ensure_ascii=False).encode()
        perfil.write_bytes(bytes_ajenos)
        rechazo = subprocess.run(['bash', str(lanzar), '--chat'], env=entorno, timeout=45,
                                 input='/idea Incompatible\n/salir\n', text=True, capture_output=True)
        assert rechazo.returncode != 0 and motivo in rechazo.stderr, rechazo.stderr[-300:]
        assert perfil.read_bytes() == bytes_ajenos
        assert copia.read_bytes() == anterior and otra.read_bytes() == segundo
        assert len(list(memoria.glob('antes-de-70*.json'))) == 2 and not list(memoria.glob('.cambio-*'))
    return dict(sha256=huella(nuevo), versionPrevia=huella(previo), entorno='Linux, perfil temporal',
                ideasConservadas=len(ideas), premiosRetroactivos=0, erroresEFBIG=2,
                perfilIntactoTrasError=True, temporalesRestantes=0, copiaIdentica=True,
                segundoRespaldoIndependiente=True, revisionIncompatiblePreservada=True,
                puntosTrasReintento=1, puntosAdicionalesTrasReinstalar=0)


if __name__ == '__main__':
    previo, nuevo = (Path(arg).resolve() for arg in sys.argv[1:])
    with tempfile.TemporaryDirectory() as tmp:
        print(json.dumps(probar(Path(tmp) / 'prueba de memoria', previo, nuevo),
                         ensure_ascii=False, indent=2))
