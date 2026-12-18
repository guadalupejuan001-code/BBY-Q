"""Linux. Ejecutar python3 -B Laboratorio53/cortes.py > Pruebas53/cortes.json.
Solo usa copias temporales instaladas por FRANKY-53.sh. El corte envía
SIGKILL al chat de prueba cuando ya existe una respuesta en la tubería.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import selectors
import signal
import stat
import subprocess
import tempfile
import time

if not __debug__:
    raise RuntimeError('Ejecuta sin -O y sin PYTHONOPTIMIZE.')
instalador = Path(__file__).resolve().parents[1] / 'FRANKY-53.sh'
marca = 'MarPrivadaZeta42073'
conflicto = '8 / 0'
suma = '7 + 5'
operaciones = [conflicto, suma, 'Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?',
               'Aplica r00001j a [4,1,3]', '4 / 3', '32 % de 75']


class Hogar:
    def __init__(self, base):
        self.base = base
        base.mkdir(mode=0o700)
        self.env = dict(os.environ, HOME=str(base), XDG_DATA_HOME=str(base/'datos'),
                        OPENCODE_DB='', REVERSE_DISTRO='local')
        self.inicio = base/'REVERSE'/'iniciar'
        self.memoria = base/'REVERSE'/'memoria'
        self.archivo = self.memoria/'aprendizaje.json'
        self.bloqueo = self.memoria/'en-uso'
        r = json.loads(self.ejecutar(instalador, '--aqui', '--integridad').splitlines()[-1])
        assert r['edicion'] == 53 and r['estado'] == 'coincide'
        assert r['revisados'] == r['esperados'] > 0 and not r['incidencias']

    def ejecutar(self, *args, entrada=''):
        r = subprocess.run(['bash', *map(str, args)], input=entrada, capture_output=True,
                           text=True, timeout=300, env=self.env, cwd=self.base)
        assert marca not in r.stdout + r.stderr
        assert r.returncode == 0, (r.stderr[-400:], r.stdout[-300:])
        assert not self.bloqueo.exists(), 'El chat normal dejó su bloqueo.'
        return r.stdout

    def chat(self, *lineas):
        r = self.ejecutar(self.inicio, '--chat', entrada='\n'.join((*lineas, '/salir', '')))
        assert '¿Qué me cuentas?' in r and 'Cerré FRANKY.' in r
        return r.split('¿Qué me cuentas?', 1)[1].split('Cerré FRANKY.', 1)[0].strip()

    def perfil(self):
        assert stat.S_IMODE(self.archivo.stat().st_mode) == 0o600
        p = json.loads(self.archivo.read_bytes())
        assert p['flujo35']['puntos'] == 0
        return p

    def comprobar_privacidad(self):
        for ruta in self.memoria.rglob('*'):
            assert not ruta.is_symlink()
            if ruta.is_file():
                assert stat.S_IMODE(ruta.stat().st_mode) & 0o077 == 0
                assert marca.encode() not in ruta.read_bytes()

    def interrumpir(self, respuesta):
        # El lanzador hace exec de Node. Se comprueba la identidad del proceso
        # que tiene el cerrojo antes de terminar su grupo de prueba aislado.
        with subprocess.Popen(['bash', str(self.inicio), '--chat'], cwd=self.base, env=self.env,
                              stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                              start_new_session=True) as proc:
            try:
                proc.stdin.write((conflicto+'\n').encode())
                proc.stdin.flush()
                limite = time.monotonic()+60
                visto = bytearray()
                with selectors.DefaultSelector() as selector:
                    selector.register(proc.stdout, selectors.EVENT_READ)
                    while (respuesta+'\n').encode() not in visto:
                        assert selector.select(max(0, limite-time.monotonic())), 'El chat no respondió.'
                        parte = os.read(proc.stdout.fileno(), 8192)
                        assert parte and len(visto) < 65536, visto[-450:]
                        visto.extend(parte)
                assert proc.poll() is None and int(self.bloqueo.read_text()) == proc.pid
            finally:
                if proc.poll() is None:
                    os.killpg(proc.pid, signal.SIGKILL)
                proc.wait(timeout=10)
            assert proc.returncode == -signal.SIGKILL
            try:
                os.killpg(proc.pid, 0)
            except ProcessLookupError:
                pass
            else:
                raise AssertionError('Sobrevivió un proceso en el grupo del chat de prueba.')
        assert int(self.bloqueo.read_text()) == proc.pid


def total(p):
    return len(p['memoria28']['diario']) + (p.get('archivo51') or {}).get('total', 0)


def modelo(p):
    return (p.get('pulso51') or {}).get('estado', {}).get('n', 0)


def pagina(h, indice, n, tipo):
    respuesta = h.chat('/diario ver '+str(indice))
    assert f'Diario activo · {n} eventos.' in respuesta, respuesta[:250]
    filas = [s for s in respuesta.splitlines() if s.startswith('#')]
    assert filas and filas[0].startswith(f'#{indice} · ') and filas[0].endswith(' · '+tipo), filas[:2]
    return filas[0]


def verificar(base):
    continuo, cortes, largo = [Hogar(base/n) for n in ('continuo', 'cortes', 'largo')]
    traza = continuo.chat(*(x for op in operaciones for x in (op, '/vida contraste')))
    primera = traza.splitlines()[0]
    assert 'dividir entre cero' in primera and '8 + 5 = 13.' in traza
    cortes.interrumpir(primera)
    tras_corte = cortes.perfil()
    assert modelo(tras_corte) == total(tras_corte) == 1
    p = tras_corte['pulso51']['estado']['ultimo']['posterior']
    assert round(100*p, 1) == 36.2
    reabierto = cortes.chat('/vida contraste')
    assert '36,2 %' in reabierto and reabierto in traza
    assert cortes.perfil() == tras_corte
    fragmentos = [primera, reabierto]
    for op in operaciones[1:]:
        fragmentos.append(cortes.chat(op, '/vida contraste'))
    assert '8 + 5 = 13.' in fragmentos[2]
    assert '\n'.join(fragmentos) == traza, (fragmentos, traza)
    a, b = continuo.perfil(), cortes.perfil()
    assert modelo(a) == total(a) == modelo(b) == total(b) == len(operaciones)
    assert a['pulso51'] == b['pulso51']
    assert [x['tipo'] for x in a['memoria28']['diario']] == [x['tipo'] for x in b['memoria28']['diario']]
    cortes.chat('/nuevo', '/vida contraste')
    tras_nuevo = cortes.perfil()
    assert b['pulso51'] == tras_nuevo['pulso51'] and b['memoria28'] == tras_nuevo['memoria28']
    assert 'No tengo una cuenta reciente' in cortes.chat('/revisa')
    privado = cortes.chat('Solo escucha', marca, '42 / 0', '7 + 5', 'Ahora sí, pensemos juntos')
    assert 'Te escucho' in privado and 'dividir entre cero' not in privado and '= 12.' not in privado
    causa = '/causa {"base":{"carga":4},"reglas":{"tiempo":{"carga":3,"_":2}},"cambiar":{"carga":2}}'
    reserva = cortes.chat('Solo escucha', causa, 'Ahora sí, pensemos juntos')
    assert 'tiempo · 14 → 8' in reserva
    tras_escucha = cortes.perfil()
    assert tras_escucha['pulso51'] == b['pulso51'] and tras_escucha['memoria28'] == b['memoria28']
    cortes.comprobar_privacidad()

    hitos, tipos = [], {}
    for desde, hasta in [(0, 1), (1, 129), (129, 257), (257, 513), (513, 533)]:
        lote = [conflicto if i in (1, 257, 513) else suma for i in range(desde+1, hasta+1)]
        resultado = largo.chat(*lote)
        assert resultado.count('7 + 5 = 12.') == lote.count(suma)
        assert resultado.count('dividir entre cero') == lote.count(conflicto)
        perfil = largo.perfil()
        assert perfil['memoria28']['activo'] is True
        assert modelo(perfil) == total(perfil) == hasta
        hitos.append(hasta)
        tipos[hasta] = perfil['memoria28']['diario'][-1]['tipo']
    assert perfil['archivo51']['total'] == 512 and len(perfil['memoria28']['diario']) == 21
    filas = [pagina(largo, i, 533, tipos[i]) for i in hitos]
    balance = largo.chat('/continuidad')
    assert '533 eventos' in balance and largo.perfil() == perfil
    largo.comprobar_privacidad()
    largo.chat('/vida borrar')
    reinicio = largo.perfil()
    assert modelo(reinicio) == 0 and total(reinicio) == 533
    assert '0 eventos' in largo.chat('/vida')
    largo.chat('/diario borrar')
    vacio = largo.perfil()
    assert total(vacio) == 0 and vacio['memoria28']['activo'] is True
    assert '0 eventos' in largo.chat('/diario ver')
    largo.chat(suma)
    final = largo.perfil()
    assert modelo(final) == total(final) == 1
    return dict(entorno='Linux. Tres perfiles temporales sin acceso a la memoria personal.',
                operaciones=operaciones, trazaContinua=traza, respuestasIdenticas=True,
                modeloIdentico=True, corteTrasRespuesta='SIGKILL', grupoTerminado=True,
                bloqueoRecuperado=True, lecturaTrasCorte=reabierto, probabilidadRecuperada=p,
                varianteTrasCorte=fragmentos[2].splitlines()[0], nuevoConservaAprendizaje=True,
                escuchaSinRegistro=True, causaPrivadaSinRegistro=True, hitos=hitos, eventos=total(perfil), filas=filas,
                archivados=perfil['archivo51']['total'], recientes=len(perfil['memoria28']['diario']),
                continuidad=balance, permisosPrivados=True, puntos=final['flujo35']['puntos'],
                reinicioModeloSinBorrarDiario=True, borradoDiario=True, eventosTrasReanudar=total(final))


if __name__ == '__main__':
    sha = hashlib.sha256(instalador.read_bytes()).hexdigest()
    with tempfile.TemporaryDirectory() as carpeta:
        salida = verificar(Path(carpeta))
    assert hashlib.sha256(instalador.read_bytes()).hexdigest() == sha
    print(json.dumps(dict(sha256=sha, **salida), ensure_ascii=False, indent=2))
