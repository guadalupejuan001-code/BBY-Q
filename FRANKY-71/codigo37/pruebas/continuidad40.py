"""Continuidad de un perfil de la 38 o la 39 al instalar la 70, en un hogar temporal.

python3 -B continuidad40.py FRANKY-39.sh FRANKY-70.sh
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import os
import subprocess
import sys

from adaptacion39 import primer_fallo, problema


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def probar(anterior, nuevo, home):
    home.mkdir(mode=0o700)
    raiz = home / 'REVERSE'
    perfil = raiz / 'memoria/aprendizaje.json'
    copia = perfil.with_name('antes-de-70.json')
    iniciar = raiz / 'iniciar'
    lote = Path(__file__).resolve().parents[2] / 'Ejemplo35.json'
    env = dict(os.environ, HOME=str(home), XDG_DATA_HOME=str(home / 'datos'),
               OPENCODE_DB='', REVERSE_DISTRO='local')

    def ejecutar(archivo, *args, entradas=(), codigo=0):
        r = subprocess.run(['bash', str(archivo), *map(str, args)], env=env,
                           input='\n'.join([*entradas, '/salir', '']),
                           text=True, capture_output=True, timeout=90)
        assert r.returncode == codigo, (args, r.returncode, r.stdout[-450:], r.stderr[-450:])
        return r.stdout

    def chat(*ordenes):
        return ejecutar(iniciar, '--chat', entradas=ordenes)

    def version(n):
        carpetas = list((raiz / 'versiones').glob(f'{n}-*'))
        assert len(carpetas) == 1, carpetas
        return carpetas[0]

    def comprobar_banco(carpeta):
        datos = carpeta / 'datos'
        info = json.loads((datos / 'entrenamiento38.json').read_bytes())
        assert info['reglas'] == 317976 and len(info['practicas']) == 256
        return sha(datos / 'banco38.b64'), sha(datos / 'entrenamiento38.json')

    def medir(tarea):
        caso = home / 'caso de regresión.json'
        caso.write_text(json.dumps([tarea]))
        return json.loads(ejecutar(iniciar, '--lote', caso))['tareas'][0]

    ejecutar(anterior, '--aqui', '--integridad')
    origen = json.loads(ejecutar(iniciar, '--integridad'))['edicion']
    assert origen in (38, 39)
    banco = comprobar_banco(version(origen))
    if origen == 39:
        # El instalador anterior crea la alerta al fallar un control reservado.
        # El ensayo nunca escribe en el perfil ni simula un historial.
        primer_fallo(medir)
        antes = json.loads(perfil.read_bytes())
        assert antes['criterio39']['metodos']['memoria']['fallos'] == 1
        assert len(antes['criterio39']['alertas']) == 1
        assert antes['flujo35']['puntos'] == 1
    ejecutar(iniciar, '--lote35', lote)
    anterior_chat = chat(
        'Explícame el peaje del olvido', 'Me refería al principio de Landauer',
        'ejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21',
        'ejemplos brisa 2 3 17; 5 1 22; -3 -1 -6',
        '/idea Un barco autosuficiente', '/hecho La tripulación será humana',
        '/idea Averiguar el total del puerto',
        '/tabla {"ajuste":[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],"control":[[11,6,5,9],[15,7,8,2],[14,3,11,5]]}',
        '/codigo js suma', '/serie [[[2,3],5]] | [[[4,5],9]] | [[[7,8],15]]',
        '/aplicar r00001j [4,1,3]')
    original = perfil.read_bytes()
    p = json.loads(original)
    assert 'Resultado · 31' in anterior_chat and 'revision40' not in p
    assert len(p['destrezas35']) == (7 if origen == 39 else 6)
    assert p['topics']['lessons'] and p['tasks']['t_brisa']['active']
    if origen == 39:
        assert p['criterio39']['alertas'] == antes['criterio39']['alertas']
    assert p['flujo35']['racha'] == 3 and p['flujo35']['puntos'] >= 6
    assert p['cuaderno36']['ideas'][1]['estudios'][0]['estado'] == 'pendiente'
    # Una consulta de integridad solo activa la edición, no consume la copia.
    ejecutar(nuevo, '--termux', '--integridad')
    assert perfil.read_bytes() == original and not copia.exists()
    v = version(70)
    assert comprobar_banco(v) == banco
    assert json.loads(ejecutar(iniciar, '--integridad'))['edicion'] == 70
    chat('/retomar-idea 2')
    assert copia.read_bytes() == original and copia.stat().st_mode & 0o777 == 0o600
    q = json.loads(perfil.read_bytes())
    assert q['revision39'] == q['revision40'] == q['revision41'] == q['revision42'] == q['revision43'] == q['revision44'] == q['revision45'] == q['revision46'] == q['revision47'] == q['revision48'] == q['revision49'] == q['revision50'] == q['revision51'] == q['revision52'] == q['revision53'] == q['revision54'] == q['revision55'] == q['revision56'] == q['revision57'] == q['revision58'] == q['revision59'] == q['revision60'] == q['revision61'] == q['revision62'] == q['revision63'] == q['revision64'] == q['revision65'] == q['revision66'] == q['revision67'] == q['revision68'] == q['revision69'] == q['revision70'] == 1 and 'banco38' not in q
    for k, valor in p.items():
        # Un diario antiguo vacío arranca activo. Con entradas conserva su ajuste.
        esperado = {**valor, 'activo': True} if k == 'memoria28' and not valor['diario'] else valor
        assert q[k] == esperado, 'Cambió un campo del perfil previo: ' + k
    # El cálculo añade un evento. Se ensaya después de cotejar la migración.
    assert 'Resultado · 31' in chat('/aplicar r00001j [4,1,3]')
    tras_calculo = json.loads(perfil.read_bytes())
    for k, valor in q.items():
        if k != 'memoria28' and k in p:
            assert tras_calculo[k] == valor, 'Cambió un campo previo al calcular: ' + k
    # Resolver una tabla guardada antes de actualizar, con un dato nuevo en la 70.
    logro = chat('/contraste-idea 1 [1,1,0,2]', '/predecir-idea [4,7,90]', 'calcula brisa 8 2')
    assert 'Predicción · 11' in logro and '33 según' in logro, logro[-700:]
    r = json.loads(perfil.read_bytes())
    assert r['cuaderno36']['ideas'][1]['estudios'][0]['estado'] == 'verificada'
    assert r['flujo35']['puntos'] == p['flujo35']['puntos'] + 1
    repetir = json.loads(ejecutar(iniciar, '--lote35', lote))
    assert repetir['puntosNuevos'] == 0
    assert json.loads(perfil.read_bytes())['flujo35'] == r['flujo35']
    historial = None
    if origen == 39:
        # Volver a abrir el perfil y observar el efecto de la alerta previa.
        posterior = medir(problema('cabo', 53))
        assert posterior['revisadaPorAntecedente'] and posterior['estado'] == 'ambigua', posterior
        assert posterior['puntos'] == 0
        control = json.loads(perfil.read_bytes())
        assert control['flujo35'] == r['flujo35']
        assert control['criterio39']['alertas'] == p['criterio39']['alertas']
        assert control['criterio39']['metodos']['memoria']['fallos'] == 1
        historial = dict(fallosMemoria=1, alertas=1, revisionDeAntecedente=True,
                         estado=posterior['estado'], puntosSinEvidencia=posterior['puntos'])
    # Un daño limitado a la carpeta de prueba se detecta y la reparación
    # crea una versión nueva sin sustituir el perfil ni la copia anterior.
    tras = perfil.read_bytes()
    ejecutar(nuevo, '--aqui', '--integridad')
    assert version(70) == v
    (v / 'inicio.sh').write_text('# simulación de archivo incompleto\n')
    fallo = json.loads(ejecutar(iniciar, '--integridad', codigo=32))
    assert fallo['estado'] == 'detenido' and fallo['revisados'] == fallo['esperados'] - 1
    ejecutar(nuevo, '--aqui', '--reparar')
    verificado = json.loads(ejecutar(iniciar, '--integridad'))
    assert verificado['estado'] == 'coincide' and verificado['edicion'] == 70
    assert comprobar_banco(next((raiz / 'versiones').glob('70-*-r*'))) == banco
    assert perfil.read_bytes() == tras and copia.read_bytes() == original
    assert not list(perfil.parent.glob('.cambio-*'))
    return dict(sha256=sha(nuevo), previa=sha(anterior), entorno='Linux con perfil temporal',
                edicionPrevia=origen, criterio39=historial,
                copiaIdentica=True, camposPreviosIntactos=sum(q[k] == v for k, v in p.items()),
                ajustesDeMigracion=[k for k, v in p.items() if q[k] != v], ideas=len(q['cuaderno36']['ideas']),
                reglasPersonales=len(q['destrezas35']), puntosPrevios=q['flujo35']['puntos'],
                rachaConservada=q['flujo35']['racha'], bancoSha256=banco[0], bancoSinCambios=True,
                reglaEntrenada=31, prediccionAnterior=33, prediccionTrasContraste=11,
                puntosGanados=1, puntosPorRepeticion=0, reparacionVerificada=True,
                integridad=verificado)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Uso: python3 continuidad40.py FRANKY-39.sh FRANKY-70.sh')
    with TemporaryDirectory() as tmp:
        informe = probar(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(),
                         Path(tmp) / 'Perfil de prueba')
        print(json.dumps(informe, ensure_ascii=False, indent=2))
