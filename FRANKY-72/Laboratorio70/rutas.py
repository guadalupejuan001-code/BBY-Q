"""Prueba el instalador y el lanzador en alias del mismo HOME de laboratorio."""
from hashlib import sha256
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import json
import os
import sys


def ensayo(instalador, temporal):
    hogar = temporal / 'perfil de prueba'
    hogar.mkdir(mode=0o700)
    otro = temporal / 'vecino'
    otro.mkdir(mode=0o700)
    sub = hogar / 'subcarpeta'
    sub.mkdir()
    alias = otro / 'alias'
    alias.symlink_to(sub, target_is_directory=True)
    base = str(hogar)
    formas = {
        'sin cambios': base,
        'retroceso': str(otro) + '/../' + hogar.name,
        'punto': str(temporal) + '/./' + hogar.name,
        'separador repetido': str(temporal) + '//' + hogar.name,
        'separador final': base + '/',
        'combinada': base + '/./subcarpeta/.././',
        'enlace y retroceso': str(alias) + '/..',
        'dos barras iniciales': '/' + base,
    }
    entorno = dict(PATH=os.environ['PATH'], LANG='C.UTF-8', REVERSE_DISTRO='local',
                   XDG_DATA_HOME=str(hogar / 'datos'), OPENCODE_DB='')
    raiz = hogar / 'REVERSE'
    inicio = raiz / 'iniciar'
    perfil = raiz / 'memoria/aprendizaje.json'

    def ejecutar(forma, *args, entrada='', estado=0):
        r = run(['bash', *map(str, args)], text=True, capture_output=True, cwd=otro,
                env=dict(entorno, HOME=forma), input=entrada, timeout=90)
        assert r.returncode == estado, (r.returncode, args, r.stderr[-500:])
        return r.stdout

    medidas = []
    for i, (nombre, forma) in enumerate(formas.items()):
        assert os.path.samefile(forma, hogar)
        if i % 2 == 0:
            # Probar desde la instalación y comprobar el lanzador independientemente.
            primer = ejecutar(forma, instalador, '--aqui', '--integridad')
            assert json.loads(primer.splitlines()[-1])['estado'] == 'coincide'
        inventario = json.loads(ejecutar(forma, inicio, '--integridad'))
        assert inventario['estado'] == 'coincide' and inventario['edicion'] == 70
        assert inventario['revisados'] == inventario['esperados'] > 0
        if not i:
            ejecutar(forma, inicio, '--chat', entrada='/idea Misma carpeta\n/salir\n')
            anterior = perfil.read_bytes()
            activo = inicio.read_bytes()
        assert 'Misma carpeta' in ejecutar(forma, inicio, '--estado')
        assert anterior == perfil.read_bytes() and inicio.read_bytes() == activo
        medidas.append(dict(forma=nombre, revisados=inventario['revisados']))
    assert not (otro / 'REVERSE').exists()
    [version] = (raiz / 'versiones').glob('70-*')
    # Archivo adicional en una copia temporal. Usar un alias no debe ocultar el cambio.
    extra = version / 'sobrante.txt'
    extra.write_bytes(b'temporal')
    parada = json.loads(ejecutar(formas['combinada'], inicio, '--integridad', estado=32))
    assert parada['estado'] == 'detenido' and parada['extras'] == 1
    extra.unlink()
    assert json.loads(ejecutar(base, inicio, '--integridad'))['estado'] == 'coincide'
    # Un enlace en REVERSE es distinto de un alias en la ruta de HOME.
    externo = otro / 'REVERSE'
    externo.symlink_to(raiz, target_is_directory=True)
    ejecutar(str(otro), instalador, '--aqui', '--integridad', estado=1)
    inexistente = temporal / 'ausente'
    ejecutar(str(inexistente), instalador, '--aqui', '--integridad', estado=1)
    assert not inexistente.exists()
    assert perfil.read_bytes() == anterior and inicio.read_bytes() == activo
    return dict(sha256=sha256(instalador.read_bytes()).hexdigest(), plataforma='Linux temporal',
                formas=medidas, mismoPerfil=True, bloqueoEntradaAdicional=True,
                enlaceEnReverseRechazado=True, homeInexistenteRechazado=True)


if __name__ == '__main__':
    with TemporaryDirectory() as temp:
        print(json.dumps(ensayo(Path(sys.argv[1]).resolve(strict=True), Path(temp)),
                         ensure_ascii=False, indent=2))
