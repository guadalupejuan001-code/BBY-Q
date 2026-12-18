"""Verifica una sesión real de la edición 53 sin leer ni escribir el perfil de X.
Desde FRANKY-53 ejecutar python3 -B Laboratorio53/diario.py > Pruebas53/diario.json
"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unicodedata

if not __debug__:
    raise RuntimeError('Ejecuta sin -O y sin PYTHONOPTIMIZE para mantener las pruebas.')

instalador = Path(__file__).resolve().parents[1] / 'FRANKY-53.sh'
marca = '470917'
privado = 'Dato privado ' + marca
preguntas = [
    '/nakama', '/identidad', '/metacognicion',
    'Pensemos juntos en el casco del barco', 'Me frena el peso', '¿Qué acordamos?',
    'Solo quiero compañía', privado, 'Ahora sí, pensemos juntos',
    '/nuevo', '¿Qué acordamos?', '/salir'
]
reinicio = ['¿Qué acordamos?', '/nakama', '/salir']


def huella(dato):
    return hashlib.sha256(dato).hexdigest()


def clave(texto):
    return ''.join(c for c in unicodedata.normalize('NFD', texto.lower())
                   if not unicodedata.combining(c))


def proposito(texto):
    n = clave(texto)
    return all(x in n for x in ('franky', 'nakama', 'companero', 'rey del mundo',
                                 'rey de los piratas')) and ('x me creo' in n or 'x es mi creador' in n)


def conjunto(texto):
    n = clave(texto)
    return 'casco del barco' in n and 'peso' in n and 'tu ' in n and 'yo ' in n


def escucha(texto):
    n = clave(texto)
    return any(x in n for x in ('escucho', 'aqui estoy', 'a tu ritmo', 'te sigo')) and all(
        x not in n for x in ('?', 'casco', 'peso', 'prueba', 'deberias', 'siguiente paso'))


def olvido(texto):
    n = clave(texto)
    return 'no ' in n and ('tema' in n or 'acuerdo' in n) and 'casco' not in n and 'peso' not in n


with tempfile.TemporaryDirectory() as carpeta:
    base = Path(carpeta)
    env = dict(os.environ, HOME=carpeta, XDG_DATA_HOME=str(base / 'datos'),
               OPENCODE_DB='', REVERSE_DISTRO='local')
    inicio = base / 'REVERSE' / 'iniciar'
    perfil = base / 'REVERSE' / 'memoria' / 'aprendizaje.json'

    def ejecutar(*args, lineas=()):
        r = subprocess.run(['bash', *map(str, args)], input='\n'.join(lineas) + '\n',
                           cwd=base, env=env, capture_output=True, text=True, timeout=120)
        assert marca not in r.stdout + r.stderr, 'Se repitió la marca privada sintética.'
        assert r.returncode == 0, (r.stderr[-450:], r.stdout[-450:])
        return r.stdout

    def chat(lineas):
        texto = ejecutar(inicio, '--chat', lineas=lineas)
        assert '¿Qué me cuentas?' in texto and 'Cerré FRANKY.' in texto
        return texto.split('¿Qué me cuentas?', 1)[1].split('Cerré FRANKY.', 1)[0].strip()

    sha = huella(instalador.read_bytes())
    integridad = json.loads(ejecutar(instalador, '--aqui', '--integridad').strip().splitlines()[-1])
    assert integridad['edicion'] == 53 and integridad['estado'] == 'coincide'
    assert integridad['revisados'] == integridad['esperados'] > 0 and not integridad['incidencias']
    assert 'Recuperar tiempo' in chat(['/elegir tiempo', '/salir'])
    inicial = perfil.read_bytes()
    puntos = json.loads(inicial)['flujo35']['puntos']

    def perfil_estable():
        dato = perfil.read_bytes()
        assert marca.encode() not in dato, 'La marca privada se incorporó al perfil.'
        assert dato == inicial, 'Las consultas modificaron el perfil temporal.'
        assert json.loads(dato)['flujo35']['puntos'] == puntos
        return huella(dato)

    salida = chat(preguntas)
    tras_consultas = perfil_estable()
    antes, corte, despues = salida.partition('Hilo nuevo.')
    assert corte and olvido(despues)
    cabecera, separador, meta = antes.partition('Metacognición ·')
    ficha, nombre, identidad = cabecera.partition('Soy FRANKY, edición 53')
    assert separador and nombre and proposito(ficha) and proposito(nombre + identidad)
    assert proposito(meta) and 'Recuperar tiempo' in meta
    lineas = [x.strip() for x in meta.splitlines() if x.strip()]
    # Seis turnos contiguos. El mensaje de escucha intermedio no se
    # incorpora al acuerdo y tampoco debe aparecer al retomar el proyecto.
    juntos, freno, acuerdo, compania, silencio, vuelta = lineas[-6:]
    assert 'casco del barco' in juntos and 'peso' in freno
    assert conjunto(acuerdo) and conjunto(vuelta), (acuerdo, vuelta)
    assert escucha(compania) and escucha(silencio), (compania, silencio)

    otro = chat(reinicio)
    olvido_proceso = olvido(otro.splitlines()[0]) and not any(x in otro.lower() for x in ('casco', 'peso'))
    assert olvido_proceso and proposito(otro)
    tras_reinicio = perfil_estable()
    ensayo = ejecutar(inicio, '--ensayo49').strip()
    assert 'FRANKY 53' in ensayo and 'sin puntos' in ensayo and proposito(ensayo)
    assert '20 %' in ensayo and 'FRANKY · null' not in ensayo
    simulacion = ejecutar(inicio, '--ensayo50').strip()
    assert simulacion.count('7 + 5 = 12.') == 2 and simulacion.count('8 + 5 = 13.') == 1
    identidad50 = chat(['¿Eres mi nakama?', '¿Quién eres?', '/salir'])
    assert 'compañero de IA' not in identidad50 and 'tu nakama y tu ingeniero' in identidad50
    frases = ['¿Eres una IA?', '¿Estás vivo?', '¿Eres consciente?', '/salir']
    naturaleza = chat(frases)
    assert 'En la historia' in naturaleza and 'programa de inteligencia artificial' in naturaleza
    assert 'no demuestra' in naturaleza and 'organismo' in naturaleza
    tras_ensayo = perfil_estable()
    pulso = chat(['8 / 0','7 + 5','/vida contraste','/revisa','/salir'])
    assert '8 + 5 = 13.' in pulso and 'Valor exacto · 12.' in pulso and 'Desde cero' in pulso
    reseteo = chat(['/vida','/salir'])
    assert '2 eventos' in reseteo and '30,6 %' in reseteo
    interpretacion = chat(['El vecino cerró la puerta para molestarme.', '/vida', '/salir'])
    assert 'misma conducta' in interpretacion and 'interpretación' in interpretacion
    loto = chat(['/loto comparar s flow caché','/loto dato 00 100','/loto dato 11 80','/loto dato 01 80','/loto pulso','/loto cerrar','/vida','/salir'])
    assert 'ocultar cada fila' in loto and '6 eventos' in loto
    final = json.loads(perfil.read_bytes())
    assert final['pulso51']['estado']['n'] == 6 and len(final['memoria28']['diario'])==6
    assert marca.encode() not in perfil.read_bytes()
    assert all(final[k]==x for k,x in json.loads(inicial).items() if k not in ('pulso51','memoria28'))
    assert final['memoria28']['diario'] and all(set(x)=={'tipo','fecha'} for x in final['memoria28']['diario'])
    assert sha == huella(instalador.read_bytes())

    resumen = {
        'sha256': sha,
        'entorno': 'Linux, directorio personal temporal y dato privado sintético.',
        'integridad': {k: integridad[k] for k in ('edicion', 'estado', 'revisados', 'esperados')},
        'preparacion': ['/elegir tiempo', '/salir'],
        'perfilAntes': huella(inicial), 'perfilTrasConsultas': tras_consultas,
        'perfilTrasReinicio': tras_reinicio, 'perfilTrasEnsayo': tras_ensayo,
        'perfilIdentico': huella(inicial) == tras_consultas == tras_reinicio == tras_ensayo,
        'puntosAntes': puntos, 'puntosDespues': json.loads(perfil.read_bytes())['flujo35']['puntos'],
        'identidadYMetacognicion': True, 'acuerdoRecuperado': conjunto(vuelta),
        'escuchaSinConsejos': escucha(compania) and escucha(silencio),
        'marcaAusenteEnRespuestasYPerfil': True, 'acuerdoOlvidadoTrasNuevo': olvido(despues),
        'acuerdoAusenteTrasReinicio': olvido_proceso, 'identidadTrasReinicio': proposito(otro),
        'preguntas': ['[dato sintético omitido]' if q == privado else q for q in preguntas],
        'salida': salida, 'nuevoProceso': reinicio, 'salidaNuevoProceso': otro,
        'ensayo49': ensayo,'ensayo50':simulacion,'identidad50':identidad50,'naturaleza':naturaleza,
        'pulso':pulso,'reinicio50':reseteo,'interpretacion50':interpretacion,'loto50':loto,
    }
    print(json.dumps(resumen, indent=2, ensure_ascii=False))
