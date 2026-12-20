"""Verifica la copia distribuida, la extracción y la reconstrucción sin usar el perfil real."""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import os
import subprocess
import sys
import zipfile


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def comprobar(home, original):
    env = dict(os.environ, HOME=str(home), XDG_DATA_HOME=str(home / 'datos'),
               OPENCODE_DB='', REVERSE_DISTRO='local')
    descargas = home / 'storage/downloads'
    descargas.mkdir(parents=True)
    sh = descargas / 'FRANKY-54.sh'
    sh.write_bytes(original.read_bytes())
    sh.chmod(0o600)
    raiz = home / 'REVERSE'

    def run(*args, exito=True):
        proc = subprocess.run(list(map(str, args)), text=True, capture_output=True, env=env,
                              cwd=home, timeout=120, stdin=subprocess.DEVNULL)
        assert (proc.returncode == 0) == exito, (proc.returncode, proc.stderr[-500:])
        return proc.stdout + proc.stderr

    run('bash', sh, '--fuentes')
    assert not raiz.exists()
    archivo = next(home.glob('FRANKY-fuentes.*/FRANKY-54.zip'))
    with zipfile.ZipFile(archivo) as z:
        assert z.testzip() is None
        nombres = set(z.namelist())
        assert len(nombres) == len(z.namelist())
        assert 'FRANKY-54/codigo37/app/datos/banco38.b64' in nombres
        assert 'FRANKY-54/codigo37/pruebas/continuidad40.py' in nombres
        assert 'FRANKY-54/codigo37/pruebas/continuidad41.py' in nombres
        assert 'FRANKY-54/codigo37/pruebas/persistencia52.py' in nombres
        assert 'FRANKY-54/codigo37/pruebas/persistencia53.py' in nombres
        assert 'FRANKY-54/codigo37/app/datos/experimentos40.b64' in nombres
        assert 'FRANKY-54/codigo37/app/datos/inventos40.json' in nombres
        for fuente in ['instrumentos41.json', 'serie41.json', 'calibracion41.json', 'primitivas42.json', 'antecedentes46.json', 'milthon54.json']:
            assert 'FRANKY-54/codigo37/app/datos/' + fuente in nombres
        for modulo in ['loto43', 'discernir43', 'observacion43', 'desapego43', 'espejo43', 'autoexamen44', 'expresiones44', 'presencia44', 'rondas44', 'ruido44', 'contexto45', 'habla45', 'criterio45', 'significado45', 'charla46', 'evidencia46', 'revisor46', 'hilo47', 'rumbo48', 'nakama49', 'vida50', 'pulso50', 'segunda50', 'variacion50', 'continuidad51', 'archivo51', 'inducir52', 'planes52',
                       'planes53', 'escena53', 'acciones53', 'relaciones53', 'lexico53', 'criterio54', 'inferir54']:
            assert 'FRANKY-54/codigo37/app/' + modulo + '.mjs' in nombres
        assert 'FRANKY-54/Laboratorio54/entrenar.mjs' in nombres
        assert 'FRANKY-54/Laboratorio54/ejemplos.json' in nombres
        assert 'FRANKY-54/Laboratorio54/migracion.py' in nombres
        assert 'FRANKY-54/FRANKY-54.sh' not in nombres
        for nombre in nombres:
            ruta = Path(nombre)
            assert ruta.parts[0] == 'FRANKY-54' and '..' not in ruta.parts
            assert z.read(nombre) == (Path(__file__).resolve().parents[2] / ruta.relative_to('FRANKY-54')).read_bytes(), nombre
        z.extractall(home)
    fuentes = home / 'FRANKY-54'
    run(sys.executable, '-B', fuentes / 'codigo37/empaqueta.py')
    reconstruccion = sha(fuentes / sh.name)
    assert reconstruccion == sha(original), 'Verifica con las mismas versiones de Python y zlib de la distribución'
    run('bash', sh, '--termux', '--integridad')
    inicio = raiz / 'iniciar'
    referencia = sha(inicio)
    run('bash', sh, '--aqui', '--integridad')
    assert sha(inicio) == referencia, 'El segundo arranque cambió el lanzador'

    # Se corta únicamente la copia local de prueba, dentro de la carga codificada.
    sh.write_bytes(sh.read_bytes()[:-160])
    mensaje = run('bash', sh, '--aqui', '--integridad', exito=False)
    assert 'Descarga incompleta' in mensaje and sha(inicio) == referencia
    control = json.loads(run('bash', inicio, '--integridad'))
    assert control['edicion'] == 54 and control['estado'] == 'coincide'
    assert not (raiz / 'memoria/aprendizaje.json').exists()
    return dict(sha256=sha(original), zipFuentes=sha(archivo), fuentesComprobadas=len(nombres),
                reconstruccionIdentica=True, instalacionDesdeDescargas=True, reinstalacionIdentica=True,
                descargaTruncadaRechazada=True, lanzadorIntacto=True, integridad=control)


if __name__ == '__main__':
    ruta = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else Path(__file__).resolve().parents[2] / 'FRANKY-54.sh'
    with TemporaryDirectory() as tmp:
        print(json.dumps(comprobar(Path(tmp), ruta), indent=2, ensure_ascii=False))
