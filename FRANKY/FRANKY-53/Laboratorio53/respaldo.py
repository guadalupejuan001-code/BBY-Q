"""Linux. Ejecutar python3 -B Laboratorio53/respaldo.py > Pruebas53/respaldo.json.
Solo se modifica la instalación del HOME temporal. RLIMIT_FSIZE limita
el tamaño de cada archivo escrito por el proceso hijo elegido.
"""
import hashlib
import json
import os
from pathlib import Path
import resource
import signal
import stat
import subprocess
import tempfile

if not __debug__:
    raise RuntimeError('Ejecuta sin -O y sin PYTHONOPTIMIZE.')

instalador = Path(__file__).resolve().parents[1] / 'FRANKY-53.sh'


def huella(datos):
    return hashlib.sha256(datos).hexdigest()


def paginas(carpeta):
    assert stat.S_IMODE(carpeta.stat().st_mode) == 0o700
    bloques = {}
    for ruta in carpeta.glob('*.json'):
        assert not ruta.is_symlink() and ruta.stat().st_nlink == 1
        assert stat.S_IMODE(ruta.stat().st_mode) == 0o600
        datos = ruta.read_bytes()
        assert huella(datos) == ruta.stem
        bloques[ruta.name] = datos
    return bloques


def probar(hogar):
    env = dict(os.environ, HOME=str(hogar), REVERSE_DISTRO='local', OPENCODE_DB='',
               XDG_DATA_HOME=str(hogar / 'datos'))
    inicio = hogar / 'REVERSE' / 'iniciar'
    memoria = inicio.parent / 'memoria'
    perfil = memoria / 'aprendizaje.json'
    copia = memoria / 'resguardo32.json'
    diario = memoria / 'diario51'
    reserva = memoria / 'resguardo-diario51'

    def ejecutar(*args, lineas=(), error=None, limite=None):
        def limitar():
            signal.signal(signal.SIGXFSZ, signal.SIG_IGN)
            resource.setrlimit(resource.RLIMIT_FSIZE, (limite, limite))

        r = subprocess.run(['bash', *map(str, args)], cwd=hogar, env=env, timeout=120,
                           input='\n'.join([*lineas, '/salir', '']), text=True,
                           preexec_fn=limitar if limite else None, capture_output=True)
        salida = r.stdout + r.stderr
        if error:
            assert r.returncode > 0 and error in salida, (args, salida[-500:])
        else:
            assert r.returncode == 0, (args, salida[-500:])
        assert not (memoria / 'en-uso').exists()
        assert not list(memoria.glob('.cambio-*')) and not list(diario.glob('.bloque-*'))
        return r.stdout

    def chat(*lineas):
        return ejecutar(inicio, '--chat', lineas=lineas)

    def preparar_cola(primer_indice):
        p = json.loads(perfil.read_bytes())
        assert not p['memoria28']['diario'] and p['archivo51']['total'] == primer_indice
        cola = [{'tipo': 'control correcto', 'fecha': 1700000000000 + primer_indice + i}
                for i in range(255)]
        p['memoria28']['diario'] = cola
        perfil.write_text(json.dumps(p, ensure_ascii=False), encoding='utf-8')
        return cola

    sha = huella(instalador.read_bytes())
    control = json.loads(ejecutar(instalador, '--aqui', '--integridad').splitlines()[-1])
    assert control['edicion'] == 53 and control['estado'] == 'coincide'
    assert control['revisados'] == control['esperados'] > 0 and not control['incidencias']
    assert 'Diario activo' in chat('/diario activar')
    puntos = json.loads(perfil.read_bytes())['flujo35']['puntos']

    # Fallar primero en la página y después en el perfil, con la página ya escrita.
    entradas = preparar_cola(0)
    inicial = perfil.read_bytes()
    ancho = json.loads(inicial)
    ancho['rellenoPrueba51'] = 'x' * 40000
    for limite, antes in ((1024, inicial), (20000, json.dumps(ancho).encode())):
        perfil.write_bytes(antes)
        ejecutar(inicio, '--chat', lineas=['8 / 0'], limite=limite, error='EFBIG')
        assert perfil.read_bytes() == antes
        assert not list(diario.glob('*.json')), 'Página sin confirmar tras el fallo'

    perfil.write_bytes(inicial)
    chat('8 / 0')
    primero = json.loads(perfil.read_bytes())
    assert primero['pulso51']['estado']['n'] == 1
    assert not primero['memoria28']['diario']
    nombre = primero['archivo51']['cabeza'] + '.json'
    [bloque] = paginas(diario).values()
    assert 1024 < len(bloque) < 20000
    assert json.loads(bloque)['datos'][:-1] == entradas
    assert json.loads(bloque)['anterior'] is None

    segunda_cola = preparar_cola(256)
    chat('8 / 0', '7 + 5')
    original = perfil.read_bytes()
    p = json.loads(original)
    assert p['archivo51']['total'] == 512 and len(p['memoria28']['diario']) == 1
    assert p['pulso51']['estado']['n'] == 3 and p['flujo35']['puntos'] == puntos
    bloques = paginas(diario)
    assert len(bloques) == 2 and bloques[nombre] == bloque
    segundo = json.loads(bloques[p['archivo51']['cabeza'] + '.json'])
    assert segundo['anterior'] == primero['archivo51']['cabeza']
    assert segundo['datos'][:-1] == segunda_cola

    def revisar():
        salida = chat('/diario verificar', '/diario ver 256', '/diario ver 512')
        assert '513 eventos. Integridad del archivo comprobada.' in salida
        assert all(f'#{i} · ' in salida for i in (256, 257, 512, 513))
        assert perfil.read_bytes() == original
        assert paginas(diario) == paginas(reserva) == bloques
        return salida

    salida = chat('/defensa copia', '/defensa verificar')
    assert 'Copia privada verificada' in salida and 'Coincide con el perfil actual.' in salida
    manifiesto = copia.read_bytes()
    assert json.loads(manifiesto)['sha256'] == huella(original)
    assert stat.S_IMODE(copia.stat().st_mode) == 0o600
    consulta = revisar()

    # Un cambio de un byte conserva JSON válido y longitud. La página más
    # antigua solo se alcanza después de comprobar la cabeza de la cadena.
    alterado = bloque.replace(b'1700000000000', b'1700000000001', 1)
    assert alterado != bloque and len(alterado) == len(bloque)
    error = 'El archivo del diario no superó la verificación'
    (diario / nombre).write_bytes(alterado)
    ejecutar(inicio, '--diario', error=error)
    assert perfil.read_bytes() == original and paginas(reserva) == bloques
    ejecutar(inicio, '--recuperar-memoria')
    assert revisar() == consulta
    assert any(r.read_bytes() == alterado for r in diario.glob('.danado-*'))

    assert '0 eventos.' in chat('/diario borrar')
    borrado = json.loads(perfil.read_bytes())
    assert borrado['archivo51'] == {'total': 0, 'cabeza': None}
    assert not borrado['memoria28']['diario'] and borrado['pulso51'] == p['pulso51']
    assert not paginas(diario) and paginas(reserva) == bloques
    assert copia.read_bytes() == manifiesto
    chat('/vida borrar')
    previo = perfil.read_bytes()
    assert json.loads(previo)['pulso51']['estado']['n'] == 0

    # Ni la página más reciente se publica si falla la anterior.
    (reserva / nombre).write_bytes(alterado)
    for args in (('--defensa', 'verificar'), ('--recuperar-memoria',)):
        ejecutar(inicio, *args, error=error)
        assert perfil.read_bytes() == previo and not paginas(diario)
        assert copia.read_bytes() == manifiesto
    (reserva / nombre).write_bytes(bloque)
    copia.write_bytes(manifiesto[:20])
    ejecutar(inicio, '--recuperar-memoria', error='Copia ilegible')
    assert perfil.read_bytes() == previo and not paginas(diario)
    assert not list(memoria.glob('previo-a-restaurar-*.json'))

    copia.write_bytes(manifiesto)
    assert 'Memoria restaurada y verificada.' in ejecutar(inicio, '--recuperar-memoria')
    [anterior] = memoria.glob('previo-a-restaurar-*.json')
    assert anterior.read_bytes() == previo
    assert revisar() == consulta and copia.read_bytes() == manifiesto
    assert 'Coincide con el perfil actual.' in chat('/defensa verificar')
    assert sha == huella(instalador.read_bytes())
    return dict(sha256=sha, entorno='Linux, HOME temporal', erroresEFBIG=2,
                perfilIntactoTrasError=True, paginasSinConfirmar=0,
                entradasSinteticas=510, eventosDeChat=p['pulso51']['estado']['n'],
                paginasRestauradas=len(bloques), entradasRestauradas=513,
                paginaActivaReparada=True, paginaDanadaConservada=True,
                copiaDanadaRechazada=True, manifiestoTruncadoRechazado=True,
                verificacionTrasReinicio=True, modeloConservadoAlBorrarDiario=True,
                estadoPrevioConservado=True, perfilYDiarioIdenticos=True,
                puntosAntes=puntos, puntosDespues=json.loads(perfil.read_bytes())['flujo35']['puntos'])


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as hogar:
        print(json.dumps(probar(Path(hogar)), ensure_ascii=False, indent=2))
