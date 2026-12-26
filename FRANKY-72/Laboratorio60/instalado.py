"""Prueba el aprendizaje de FRANKY 60 en procesos y perfiles independientes."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import json
import os


LECCION = [
    'Aprende la regla rayo: 1→3, 2→5, 3→7',
    'Para 4 da 9',
    'Para 5 da 11',
    'Aprende la regla lago: 1→1, 2→4, 3→9',
    'Para 4 da 16',
    'Para 5 da 25',
    '6→169, 7→225, 8→289. ¿Para 9?',
    'Llama marea a esa combinación',
    'Para 9 da 361',
    'Para 10 da 441',
    '/guardar60',
]


def llamar(argv, home, turnos):
    """Cada llamada arranca y cierra una instancia real del chat."""
    env = dict(HOME=str(home), XDG_DATA_HOME=str(home / 'datos'), PATH=os.environ['PATH'],
               LANG='C.UTF-8', OPENCODE_DB='', REVERSE_DISTRO='local')
    p = run(['bash', *map(str, argv), '--chat'], input='\n'.join(turnos + ['/salir', '']),
            capture_output=True, text=True, encoding='utf-8', env=env, check=True,
            cwd=home, timeout=120)
    _, saludo, chat = p.stdout.partition('¿Qué me cuentas?')
    salida, cierre, _ = chat.partition('Cerré FRANKY.')
    if not saludo or not cierre:
        raise RuntimeError('Chat incompleto', p.stdout[-500:], p.stderr[-500:])
    return dict(perfil=home.name, turnos=turnos, salida=salida.strip())


def comprobar(sesion, *secuencia, ausentes=()):
    resto = sesion['salida']
    for texto in secuencia:
        _, encontrado, resto = resto.partition(texto)
        if not encontrado:
            raise RuntimeError('Faltó una respuesta en el orden previsto', texto, sesion)
    for texto in ausentes:
        if texto in sesion['salida']:
            raise RuntimeError('Respuesta inesperada', texto, sesion)


def memoria(home, nombres, rutas):
    """Comprueba lo que sobrevivió al cierre, además de leer el diálogo."""
    p = json.loads((home / 'REVERSE/memoria/aprendizaje.json').read_text(encoding='utf-8'))
    reglas = p.get('aprendiz59', {}).get('reglas', [])
    if (sorted(r['nombre'] for r in reglas) != sorted(nombres)
            or any(r['fallo'] is not None or len(r['controles']) != 2 for r in reglas)
            or p.get('recorridos60', []) != rutas):
        raise RuntimeError('Aprendizaje inesperado en disco', home.name, reglas, p.get('recorridos60'))
    return reglas


def probar(instalador, raiz):
    h, otro = raiz / 'principal', raiz / 'aislado'
    h.mkdir(mode=0o700)
    otro.mkdir(mode=0o700)
    inicio = h / 'REVERSE/iniciar'
    marea = dict(nombre='marea', ruta=['rayo', 'lago'], ajuste=[[6, 169], [7, 225], [8, 289]],
                 controles=[[9, 361], [10, 441]], fallo=None)
    suspendida = dict(marea, fallo=[11, 520])
    bases = ['rayo', 'lago']
    vacio = 'Aún no hay un aprendizaje de ciencias guardado'

    a = llamar([instalador, '--aqui'], h, LECCION)
    comprobar(a, 'Para rayo propongo', 'predigo 9.', 'predigo 11.', 'Para lago propongo',
              'predigo 16.', 'predigo 25.', 'Recuperé rayo → lago', 'rayo(9) = 19, luego lago(19) = 361.',
              'Llamaré marea', 'Para 9 predigo 361.', 'Para 10 predigo 441.',
              'marea acertó 2 controles', '2 reglas comprobadas', 'Combinaciones guardadas · 1.')
    originales = memoria(h, bases, [marea])

    b = llamar([inicio], h, ['Calcula marea con 11', 'Para 11 da 520', '/memoria60'])
    comprobar(b, 'Predicción de marea · 529.', 'rayo(11) = 23, luego lago(23) = 529.',
              'Suspendí la combinación marea', 'Esperaba 529 y observaste 520',
              'Combinación marea · rayo → lago · suspendida')
    if memoria(h, bases, [suspendida]) != originales:
        raise RuntimeError('El contraejemplo modificó las reglas originales')

    c = llamar([inicio], h, ['Calcula marea con 11', 'Calcula rayo con 12', 'Calcula lago con 12',
                            '/nuevo', '¿Y con 13?', 'Calcula marea con 12', 'Calcula lago con 13'])
    comprobar(c, 'marea está suspendida', 'rayo con 12 · 25.', 'lago con 12 · 144.',
              'Hilo nuevo', 'marea está suspendida', 'lago con 13 · 169.',
              ausentes=('Predicción de marea', '529.'))
    if c['salida'].count('169.') != 1:
        raise RuntimeError('Se arrastró el contexto de cálculo tras /nuevo', c)

    d = llamar([instalador, '--aqui'], otro, ['/memoria60', 'Calcula marea con 11', *LECCION[:3],
                                             '/nuevo', '/memoria60', 'Calcula rayo con 12'])
    comprobar(d, vacio, 'Para rayo propongo', '2 controles nuevos acertados', 'Hilo nuevo', vacio,
              ausentes=('Predicción de marea', 'marea está suspendida', 'rayo con 12 ·', 'Regla rayo ·'))
    memoria(otro, [], [])
    memoria(h, bases, [suspendida])

    e = llamar([inicio], h, ['/olvidar60 rayo', '/memoria60'])
    comprobar(e, 'Retiré', 'Regla lago ·', ausentes=('Regla rayo ·', 'Combinación marea'))
    memoria(h, ['lago'], [])

    f = llamar([inicio], h, ['/memoria60', 'Calcula rayo con 12', 'Calcula marea con 11',
                            'Calcula lago con 12', '/olvidar60 todo confirmar'])
    comprobar(f, 'Regla lago ·', 'lago con 12 · 144.', 'Retiré',
              ausentes=('rayo con 12 ·', 'Predicción de marea', 'marea está suspendida'))
    memoria(h, [], [])

    g = llamar([inicio], h, ['/memoria60', 'Calcula lago con 12'])
    comprobar(g, vacio, ausentes=('lago con 12 ·', 'Regla lago ·'))
    memoria(h, [], [])
    sesiones = [a, b, c, d, e, f, g]
    return dict(plataforma='Linux local, sin teléfono físico', inicios=len(sesiones),
                perfiles=2, sesiones=sesiones)


if __name__ == '__main__':
    instalador = Path(__file__).resolve().parents[1] / 'FRANKY-60.sh'
    with TemporaryDirectory(prefix='aprendizaje-franky60-') as tmp:
        resultado = probar(instalador, Path(tmp))
    print(json.dumps(resultado, ensure_ascii=False, indent=2))
