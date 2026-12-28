"""Comprueba una actualización real 51 → 70 en dos hogares desechables de Linux.

La edición de origen escribe todos los datos por el chat. En un hogar deja
una página completa y una entrada reciente. En el otro desactiva el diario
antes de la primera operación, para probar la preferencia con la lista vacía.
"""
from hashlib import sha256
import json
import os
from pathlib import Path
from subprocess import run
import sys
from tempfile import TemporaryDirectory


def huella(archivo):
    return sha256(archivo.read_bytes()).hexdigest()


def migrar(hogar, previo, nuevo, paginado):
    hogar.mkdir(mode=0o700)
    entorno = dict(os.environ, HOME=str(hogar), XDG_DATA_HOME=str(hogar / 'datos'),
                   OPENCODE_DB='', REVERSE_DISTRO='local')
    raiz = hogar / 'REVERSE'
    iniciar = raiz / 'iniciar'
    memoria = raiz / 'memoria'
    perfil = memoria / 'aprendizaje.json'
    copia = memoria / 'antes-de-70.json'

    def ejecutar(archivo, *argumentos, mensajes=()):
        r = run(['bash', str(archivo), *argumentos], env=entorno, cwd=hogar,
                input='\n'.join([*mensajes, '/salir', '']), text=True,
                capture_output=True, timeout=360)
        assert r.returncode == 0, (argumentos, r.returncode, r.stderr[-500:], r.stdout[-500:])
        return r.stdout

    def paginas():
        return {x.name: huella(x) for x in (memoria / 'diario51').glob('*.json')}

    def comprobar_version(instalador, numero):
        ejecutar(instalador, '--aqui', '--integridad')
        control = json.loads(ejecutar(iniciar, '--integridad'))
        assert control['edicion'] == numero and control['estado'] == 'coincide'

    comprobar_version(previo, 51)
    operaciones = ['7 + 5'] * 256 + ['8 / 0', '/diario desactivar'] if paginado else [
        '/diario desactivar', '8 / 0']
    resultado = ejecutar(iniciar, '--chat', mensajes=operaciones)
    assert resultado.count('7 + 5 = 12.') == (256 if paginado else 0)
    assert 'dividir entre cero' in resultado
    original = perfil.read_bytes()
    p = json.loads(original)
    n = 257 if paginado else 0
    assert p['revision51'] == 1 and 'revision53' not in p and 'revision54' not in p and 'revision55' not in p and 'revision56' not in p and 'revision57' not in p and 'revision58' not in p and 'revision61' not in p and 'revision62' not in p and 'revision63' not in p and 'revision64' not in p and 'revision65' not in p and 'revision66' not in p and 'revision67' not in p and 'revision68' not in p and 'revision69' not in p and 'revision70' not in p
    assert p['archivo51']['total'] == (256 if paginado else 0)
    assert len(p['memoria28']['diario']) == (1 if paginado else 0)
    assert not p['memoria28']['activo']
    assert p['pulso51']['estado']['n'] == (257 if paginado else 1)
    posterior = p['pulso51']['estado']['ultimo']['posterior']
    if not paginado:
        assert posterior == 0.3624625
    sellos = paginas()
    assert len(sellos) == (1 if paginado else 0)
    assert all(nombre == digest + '.json' for nombre, digest in sellos.items())
    texto = ejecutar(iniciar, '--continuidad')
    assert f'Diario inactivo · {n} eventos.' in texto

    comprobar_version(nuevo, 70)
    consulta = ejecutar(iniciar, '--continuidad')
    assert f'Diario inactivo · {n} eventos.' in consulta
    if not paginado:
        assert '36,2 %' in consulta
    assert perfil.read_bytes() == original and paginas() == sellos and not copia.exists()
    # Se vuelve a guardar la preferencia actual sin producir una observación.
    ejecutar(iniciar, '--chat', mensajes=['/diario desactivar'])
    assert copia.read_bytes() == original and (copia.stat().st_mode & 0o777) == 0o600
    migrado = perfil.read_bytes()
    q = json.loads(migrado)
    assert q['revision53'] == q['revision54'] == q['revision55'] == q['revision56'] == q['revision57'] == q['revision58'] == q['revision59'] == q['revision60'] == q['revision61'] == q['revision62'] == q['revision63'] == q['revision64'] == q['revision65'] == q['revision66'] == q['revision67'] == q['revision68'] == q['revision69'] == q['revision70'] == q['revision52'] == 1 and q['revision51'] == 1 and 'contraste52' in q
    assert q['pulso51'] == p['pulso51']
    assert q['memoria28'] == p['memoria28'] and q['archivo51'] == p['archivo51']
    assert q['flujo35'] == p['flujo35'] and paginas() == sellos
    lectura = ejecutar(iniciar, '--chat', mensajes=['/diario verificar', '/diario ver 1', '/diario ver 256'])
    assert 'Integridad del archivo comprobada' in lectura
    if paginado:
        assert all(f'#{i} ·' in lectura for i in (1, 256, 257))
    assert perfil.read_bytes() == migrado and paginas() == sellos
    ejecutar(iniciar, '--chat', mensajes=['7 + 5'])
    r = json.loads(perfil.read_bytes())
    assert r['pulso51']['estado']['n'] == p['pulso51']['estado']['n'] + 1
    assert r['memoria28'] == p['memoria28'] and r['archivo51'] == p['archivo51']
    assert paginas() == sellos and copia.read_bytes() == original
    assert r['flujo35']['puntos'] == p['flujo35']['puntos']
    return dict(entradas=n, paginas=len(sellos), paginasIdenticas=True, modeloIdentico=True,
                previsionesPrevias=p['pulso51']['estado']['n'], pronosticoConservado=posterior,
                lecturaSinCambios=True, copiaIdentica=True, preferenciaInactivaConservada=True,
                modeloSigueAprendiendo=True, puntosAdicionales=0)


if __name__ == '__main__':
    previo, nuevo = (Path(x).resolve() for x in sys.argv[1:])
    with TemporaryDirectory() as tmp:
        resultados = dict(sha256=huella(nuevo), anterior=huella(previo), origen=51, destino=70,
                           entorno='Linux con dos hogares temporales',
                           vacio=migrar(Path(tmp) / 'diario vacío', previo, nuevo, False),
                           paginado=migrar(Path(tmp) / 'diario con página', previo, nuevo, True))
        print(json.dumps(resultados, ensure_ascii=False, indent=2))
