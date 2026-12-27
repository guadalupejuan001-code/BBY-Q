"""Migra una valoración y una recurrencia de FRANKY 52 o 53 a 70 en un hogar temporal."""
from hashlib import sha256
import json
import os
from pathlib import Path
from subprocess import run
import sys
from tempfile import TemporaryDirectory


def migrar(hogar, previo, nuevo):
    entorno = dict(os.environ, HOME=str(hogar), XDG_DATA_HOME=str(hogar / 'datos'),
                   OPENCODE_DB='', REVERSE_DISTRO='local')
    inicio = hogar / 'REVERSE/iniciar'
    perfil = inicio.parent / 'memoria/aprendizaje.json'
    copia = perfil.with_name('antes-de-70.json')

    def ejecutar(archivo, *opciones, mensajes=()):
        r = run(['bash', str(archivo), *opciones], env=entorno, cwd=hogar,
                input='\n'.join([*mensajes, '/salir', '']), text=True,
                capture_output=True, timeout=120)
        assert r.returncode == 0, (opciones, r.returncode, r.stderr[-500:], r.stdout[-500:])
        return r.stdout

    def instalar(instalador, numero):
        ejecutar(instalador, '--aqui', '--integridad')
        control = json.loads(ejecutar(inicio, '--integridad'))
        assert control['edicion'] == numero and control['estado'] == 'coincide'

    def chat(*mensajes):
        return ejecutar(inicio, '--chat', mensajes=mensajes)

    def consultar():
        assert '6 controles' in ejecutar(inicio, '--formulas52')
        espejo = ejecutar(inicio, '--espejo')
        assert '65,3 %' in espejo, espejo
        return espejo

    # Todas las observaciones entran por la interfaz del instalador anterior.
    origen = int(previo.stem.split('-')[1])
    assert origen in (52, 53)
    instalar(previo, origen)
    ajuste = '[[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]'
    controles = '[[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]'
    resultado = chat('Primero revisar la bitácora y luego trazar la ruta', 'Sí, me entendiste',
                     '/inventar52 ' + ajuste, '/medir52 [[0,0],11]', '/validar52 ' + controles,
                     '/diario desactivar')
    assert '6/6 controles' in resultado and 'Guardé R1' in resultado, resultado[-900:]
    original = perfil.read_bytes()
    p = json.loads(original)
    assert p['revision52'] == 1 and 'revision54' not in p and 'revision55' not in p and 'revision56' not in p and 'revision57' not in p and 'revision58' not in p and 'revision61' not in p and 'revision62' not in p and 'revision63' not in p and 'revision64' not in p and 'revision65' not in p and 'revision66' not in p and 'revision67' not in p and 'revision68' not in p and 'revision69' not in p and 'revision70' not in p
    if origen == 53:
        assert p['revision53'] == 1
    else:
        assert 'revision53' not in p
    assert len(p['inventos52']) == 1 and len(p['inventos52'][0]['control']) == 6
    for canal in ('plan', 'regla'):
        modelo = p['contraste52'][canal]
        assert modelo['n'] == modelo['si'] == 1
    consultar()
    assert perfil.read_bytes() == original

    instalar(nuevo, 70)
    espejo = consultar()
    assert perfil.read_bytes() == original and not copia.exists()
    # Guardar la misma preferencia inicia la migración sin nuevas observaciones.
    chat('/diario desactivar')
    assert copia.read_bytes() == original and (copia.stat().st_mode & 0o777) == 0o600
    migrado = perfil.read_bytes()
    q = json.loads(migrado)
    assert q['revision53'] == q['revision54'] == q['revision55'] == q['revision56'] == q['revision57'] == q['revision58'] == q['revision59'] == q['revision60'] == q['revision61'] == q['revision62'] == q['revision63'] == q['revision64'] == q['revision65'] == q['revision66'] == q['revision67'] == q['revision68'] == q['revision69'] == q['revision70'] == 1 and (perfil.stat().st_mode & 0o777) == 0o600
    for campo, valor in p.items():
        assert q[campo] == valor, 'Cambió el campo ' + campo
    assert consultar() == espejo and perfil.read_bytes() == migrado

    # La copia de defensa también debe recuperar el modelo tras un reinicio.
    assert 'Copia privada verificada' in chat('/defensa copia')
    chat('/espejo borrar')
    limpio = json.loads(perfil.read_bytes())
    assert limpio['contraste52']['plan']['n'] == limpio['contraste52']['regla']['n'] == 0
    assert 'Memoria restaurada y verificada' in ejecutar(inicio, '--recuperar-memoria')
    assert perfil.read_bytes() == migrado and consultar() == espejo

    # Un proceso nuevo aplica R1 a una lista ausente del ajuste y del control.
    salida = ejecutar(inicio, '--aplicar52', 'R1', '[4,1,-2]')
    assert 'Resultado = 71' in salida, salida
    r = json.loads(perfil.read_bytes())
    for campo in ('inventos52', 'contraste52'):
        assert r[campo] == p[campo], campo
    assert r['flujo35']['puntos'] == p['flujo35']['puntos']
    assert copia.read_bytes() == original
    return dict(sha256=sha256(nuevo.read_bytes()).hexdigest(),
                anterior=sha256(previo.read_bytes()).hexdigest(), origen=origen, destino=70,
                entorno='Linux con un hogar temporal', lecturaSinCambios=True,
                camposPreviosIdenticos=True, copiaIdentica=True, recuperacionExacta=True,
                modeloIdentico=True, valoracionesPlan=1, tandasRegla=1, controles=6,
                formula='R1', entrada=[4, 1, -2], resultado=71, puntosAdicionales=0)


if __name__ == '__main__':
    previo, nuevo = (Path(x).resolve() for x in sys.argv[1:])
    with TemporaryDirectory() as carpeta:
        print(json.dumps(migrar(Path(carpeta), previo, nuevo), ensure_ascii=False, indent=2))
