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
    sh = descargas / 'FRANKY-70.sh'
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
    archivo = next(home.glob('FRANKY-fuentes.*/FRANKY-70.zip'))
    with zipfile.ZipFile(archivo) as z:
        assert z.testzip() is None
        nombres = set(z.namelist())
        assert len(nombres) == len(z.namelist())
        assert 'FRANKY-70/codigo37/app/datos/banco38.b64' in nombres
        assert 'FRANKY-70/codigo37/pruebas/continuidad40.py' in nombres
        assert 'FRANKY-70/codigo37/pruebas/continuidad41.py' in nombres
        assert 'FRANKY-70/codigo37/pruebas/persistencia52.py' in nombres
        assert 'FRANKY-70/codigo37/pruebas/persistencia53.py' in nombres
        assert 'FRANKY-70/codigo37/app/datos/experimentos40.b64' in nombres
        assert 'FRANKY-70/codigo37/app/datos/inventos40.json' in nombres
        for fuente in ['instrumentos41.json', 'serie41.json', 'calibracion41.json', 'primitivas42.json', 'antecedentes46.json', 'milthon54.json']:
            assert 'FRANKY-70/codigo37/app/datos/' + fuente in nombres
        for modulo in ['loto43', 'discernir43', 'observacion43', 'desapego43', 'espejo43', 'autoexamen44', 'expresiones44', 'presencia44', 'rondas44', 'ruido44', 'contexto45', 'habla45', 'criterio45', 'significado45', 'charla46', 'evidencia46', 'revisor46', 'hilo47', 'rumbo48', 'nakama49', 'vida50', 'pulso50', 'segunda50', 'variacion50', 'continuidad51', 'archivo51', 'inducir52', 'planes52',
                       'planes53', 'escena53', 'acciones53', 'relaciones53', 'lexico53', 'criterio54', 'inferir54', 'perspectiva55', 'numero56', 'verbos56', 'lengua56', 'relato56', 'conexiones57', 'inventario57', 'habitos57', 'posibles57',
                       'interpretar58', 'episodios58', 'vocabulario58', 'unidades58', 'escenarios58', 'saldos58']:
            assert 'FRANKY-70/codigo37/app/' + modulo + '.mjs' in nombres
        assert 'FRANKY-70/Laboratorio54/entrenar.mjs' in nombres
        assert 'FRANKY-70/Laboratorio54/ejemplos.json' in nombres
        assert 'FRANKY-70/Laboratorio54/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio55/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio56/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio57/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio58/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio59/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio60/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio61/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio62/migracion.py' in nombres
        assert 'FRANKY-70/Laboratorio62/rutas.py' in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio63/' + modulo in nombres
        assert 'FRANKY-70/codigo37/app/dialogo62.mjs' in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs','entrenar.mjs'):
            assert 'FRANKY-70/Laboratorio64/' + modulo in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio65/' + modulo in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio66/' + modulo in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio67/' + modulo in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio68/' + modulo in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio69/' + modulo in nombres
        for modulo in ('transferir68','recuperar68','intencion68','mapear69','flujos69','inducir69','cruce69'):
            assert 'FRANKY-70/codigo37/app/' + modulo + '.mjs' in nombres
        for modulo in ('instalado.py', 'rutas.py', 'migracion.py', 'regresar.mjs'):
            assert 'FRANKY-70/Laboratorio70/' + modulo in nombres
        assert 'FRANKY-70/codigo37/app/enlace70.mjs' in nombres
        for modulo in ('lenguaje67', 'redPalabras67', 'hablar67', 'sentidos67', 'acciones67', 'abstraer67', 'experiencia67', 'relaciones67', 'escenas67'):
            assert 'FRANKY-70/codigo37/app/' + modulo + '.mjs' in nombres
        for datos in ('sentidos67.json', 'giros67.txt', 'funciones67.txt', 'acciones67.txt'):
            assert 'FRANKY-70/codigo37/app/datos/' + datos in nombres
        for modulo in ('oficio66', 'formacion66', 'taller66', 'puente66', 'mapa66', 'crear66', 'archivos66', 'reparar66'):
            assert 'FRANKY-70/codigo37/app/' + modulo + '.mjs' in nombres
        assert 'FRANKY-70/codigo37/app/datos/oficio-inicial66.json' in nombres
        assert 'FRANKY-70/codigo37/app/iniciativa65.mjs' in nombres
        assert 'FRANKY-70/codigo37/app/dialogo64.mjs' in nombres
        assert 'FRANKY-70/codigo37/app/trabajo61.mjs' in nombres
        assert 'FRANKY-70/codigo37/app/enlace60.mjs' in nombres
        assert not any(n.startswith(('FRANKY-70/Pruebas57/', 'FRANKY-70/Pruebas58/', 'FRANKY-70/Pruebas59/', 'FRANKY-70/Pruebas60/', 'FRANKY-70/Pruebas61/', 'FRANKY-70/Pruebas62/', 'FRANKY-70/Pruebas63/', 'FRANKY-70/Pruebas64/', 'FRANKY-70/Pruebas65/', 'FRANKY-70/Pruebas66/', 'FRANKY-70/Pruebas67/', 'FRANKY-70/Pruebas68/', 'FRANKY-70/Pruebas69/', 'FRANKY-70/Pruebas70/')) for n in nombres)
        assert 'FRANKY-70/FRANKY-70.sh' not in nombres
        proyecto = Path(__file__).resolve().parents[2]
        for carpeta in ('codigo37/app', 'Laboratorio65', 'Laboratorio66', 'Laboratorio67', 'Laboratorio68', 'Laboratorio69', 'Laboratorio70'):
            for f in (proyecto / carpeta).rglob('*'):
                if f.is_file() and f.suffix in ('.mjs', '.py', '.json') and '__pycache__' not in f.parts:
                    assert 'FRANKY-70/' + f.relative_to(proyecto).as_posix() in nombres, f
        for nombre in nombres:
            ruta = Path(nombre)
            assert ruta.parts[0] == 'FRANKY-70' and '..' not in ruta.parts
            assert z.read(nombre) == (Path(__file__).resolve().parents[2] / ruta.relative_to('FRANKY-70')).read_bytes(), nombre
        z.extractall(home)
    fuentes = home / 'FRANKY-70'
    run(sys.executable, '-B', fuentes / 'codigo37/empaqueta.py')
    reconstruccion = sha(fuentes / sh.name)
    assert reconstruccion == sha(original), 'Verifica con las mismas versiones de Python y zlib de la distribución'
    run('bash', sh, '--termux', '--integridad')
    inicio = raiz / 'iniciar'
    [version] = (raiz / 'versiones').glob('70-*')
    aplicacion = fuentes / 'codigo37/app'
    for f in aplicacion.rglob('*'):
        if f.is_file() and f.suffix in ('.mjs', '.py', '.json') and not f.name.endswith('.test.mjs'):
            assert (version / f.relative_to(aplicacion)).read_bytes() == f.read_bytes(), f
    referencia = sha(inicio)
    run('bash', sh, '--aqui', '--integridad')
    assert sha(inicio) == referencia, 'El segundo arranque cambió el lanzador'

    # Se corta únicamente la copia local de prueba, dentro de la carga codificada.
    sh.write_bytes(sh.read_bytes()[:-160])
    mensaje = run('bash', sh, '--aqui', '--integridad', exito=False)
    assert 'Descarga incompleta' in mensaje and sha(inicio) == referencia
    control = json.loads(run('bash', inicio, '--integridad'))
    assert control['edicion'] == 70 and control['estado'] == 'coincide'
    assert not (raiz / 'memoria/aprendizaje.json').exists()
    return dict(sha256=sha(original), zipFuentes=sha(archivo), fuentesComprobadas=len(nombres),
                reconstruccionIdentica=True, instalacionDesdeDescargas=True, reinstalacionIdentica=True,
                descargaTruncadaRechazada=True, lanzadorIntacto=True, integridad=control)


if __name__ == '__main__':
    ruta = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else Path(__file__).resolve().parents[2] / 'FRANKY-70.sh'
    with TemporaryDirectory() as tmp:
        print(json.dumps(comprobar(Path(tmp), ruta), indent=2, ensure_ascii=False))
