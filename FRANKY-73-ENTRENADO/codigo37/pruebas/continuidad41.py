"""Actualización de FRANKY 40, 40-Experimentos, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66 o 67 en un HOME privado temporal.

python3 -B continuidad41.py FRANKY-40-Experimentos.sh FRANKY-70.sh
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib
import json
import os
import subprocess
import sys

from adaptacion39 import primer_fallo
from respaldo37 import limitar_escritura


def sha(archivo):
    return hashlib.sha256(archivo.read_bytes()).hexdigest()


def probar(anterior, nuevo, home):
    home.mkdir(mode=0o700)
    raiz = home / 'REVERSE'
    inicio = raiz / 'iniciar'
    memoria = raiz / 'memoria'
    perfil = memoria / 'aprendizaje.json'
    copia = memoria / 'antes-de-70.json'
    versiones = raiz / 'versiones'
    env = dict(os.environ, HOME=str(home), XDG_DATA_HOME=str(home / 'datos'),
               OPENCODE_DB='', REVERSE_DISTRO='local')

    def ejecutar(*args, entradas=(), codigo=0, fallo=False):
        proc = subprocess.run(['bash', *map(str, args)], text=True, cwd=home, env=env,
                              input='\n'.join([*entradas, '/salir', '']), timeout=120,
                              preexec_fn=limitar_escritura if fallo else None,
                              capture_output=True)
        assert proc.returncode == codigo, (args, proc.returncode, proc.stdout[-700:], proc.stderr[-500:])
        return proc.stdout

    def chat(*ordenes):
        return ejecutar(inicio, '--chat', entradas=ordenes)

    def integridad(edicion):
        d = json.loads(ejecutar(inicio, '--integridad'))
        assert d['edicion'] == edicion and d['estado'] == 'coincide', d
        assert d['revisados'] == d['esperados'] > 0 and d['extras'] == 0
        return d

    def medir(tarea):
        datos = home / 'datos temporales.json'
        datos.write_text(json.dumps([tarea]))
        return json.loads(ejecutar(inicio, '--lote', datos))['tareas'][0]

    def datos40(directorio):
        return {k: sha(directorio / 'datos' / k) for k in archivos}

    ejecutar(anterior, '--aqui', '--integridad')
    edicion = int(anterior.stem.split('-')[1])
    previa = integridad(edicion)
    [origen] = versiones.glob(str(edicion) + '-*')
    experimentos = (origen / 'datos/experimentos40.b64').is_file()
    archivos = ['banco38.b64', 'entrenamiento38.json', 'inventos40.json']
    mediciones = None
    if experimentos:
        archivos.extend(['avance40.json', 'experimentos40.b64'])
        mediciones = ejecutar(inicio, '--experimento40', '1')
        assert 'Duda 1' in mediciones and 'E1 ·' in mediciones
    else:
        assert anterior.name != 'FRANKY-40-Experimentos.sh'
    if edicion >= 41:
        archivos.extend(['instrumentos41.json', 'serie41.json', 'calibracion41.json'])
    if edicion >= 42:
        archivos.append('primitivas42.json')
    if edicion >= 54:
        archivos.append('milthon54.json')
    bancos = datos40(origen)
    # La edición de origen produce el historial de errores, la herramienta, el cuaderno y la
    # racha. El ensayo no construye ni retoca un perfil a mano.
    primer_fallo(medir)
    ajuste = '/inventar {"ajuste":[[[-6,2],-1],[[4,0,-11,2],-2],[[-3],0],[[8,4,7],22],[[10,0,6,-4,2],17],[[-6,-4,-1,1],-7]]}'
    validar = '/validar40 [[[8,2],13],[[4,-9,3],1],[[7,7,-1],16]]'
    conversacion = chat('/idea Un barco autosuficiente', '/hecho La tripulación será humana',
                        ajuste, validar, '/aplicar40 I1 [4,1,-2]', '/codigo js suma',
                        '/serie [[[2,3],5]] | [[[4,5],9]] | [[[7,8],15]]')
    assert 'Guardé I1' in conversacion and 'I1 · (suma + 3) = 6' in conversacion, conversacion[-700:]
    if edicion >= 41:
        def muestra(n):
            return [[[n], [4 - n], [n * 2]], 4 + 2 * n]
        orden = '/fabricar41 ' + json.dumps({'ajuste': [muestra(n) for n in (-5, 0, 4, 1, 3, -2)]})
        control = '/validar41 ' + json.dumps([muestra(n) for n in (6, 9, 7, 8)])
        assert 'P1 guardado' in chat(orden, control)
        filas = json.loads((origen / 'datos/serie41.json').read_bytes())

        def vigilar():
            proc = subprocess.run(['bash', str(inicio), '--vigilar41', 'prueba'], text=True,
                                  cwd=home, env=env, input=''.join(json.dumps(f) + '\n' for f in filas),
                                  timeout=120, capture_output=True)
            assert proc.returncode == 0, proc.stderr[-500:]
            return proc.stdout

        assert 'relaciones activas' in vigilar()

        def verificar_instrumentos():
            assert 'P1 · 13' in chat('/medicion41 P1 [[1],[4],[8]]')
            assert 'Usa controles inéditos' in chat(orden, control)
            assert 'ya examinado' in vigilar()

        verificar_instrumentos()
    if edicion >= 42:
        assert 'Operación U1 guardada' in chat('/crear42')

        def verificar_operaciones():
            assert 'U1 · 0' in chat('/operacion42 U1 [1,0]')
            assert 'Equivalente a U1' in chat('/crear42')

        verificar_operaciones()
    if edicion >= 41:
        x, y = muestra(20)
        contraste = '/contrastar43 P1 ' + json.dumps([x, y + 1])
        corregir = '/revisar43 P1 corregir ' + json.dumps([x, y])
        controles = '/revisar43 P1 ' + json.dumps([muestra(i) for i in range(21, 29)])
    if edicion >= 43:
        # La edición anterior crea el conflicto y las huellas. El instalador nuevo debe
        # conservar también las restricciones, aunque se repare o reinstale.
        consulta_anterior = '/medicion41 P1 ' + json.dumps(muestra(31)[0])
        resultado = chat(consulta_anterior, contraste)
        assert 'P1 · 66' in resultado and 'P1 suspendido' in resultado
        assert '1 discrepancia pendiente' in chat('/revisar43 P1')
    original = perfil.read_bytes()
    p = json.loads(original)
    assert p['revision40'] == 1 and 'revision70' not in p
    for numero in range(59, 70):
        clave = f'revision{numero}'
        assert (p.get(clave) == 1 if edicion >= numero else clave not in p)
    if edicion >= 58:
        assert p['revision58'] == 1
    else:
        assert 'revision58' not in p
    if edicion >= 57:
        assert p['revision57'] == 1
    else:
        assert 'revision57' not in p
    if edicion >= 56:
        assert p['revision56'] == 1
    else:
        assert 'revision56' not in p
    if edicion >= 55:
        assert p['revision55'] == 1
    else:
        assert 'revision55' not in p
    if edicion >= 54:
        assert p['revision54'] == p['milthon54']['version'] == 1
    else:
        assert 'revision54' not in p and 'milthon54' not in p
    if edicion >= 53:
        assert p['revision53'] == 1
    else:
        assert 'revision53' not in p
    if edicion >= 41:
        assert p['revision41'] == 1
        inst = p['instrumentos41']
        assert len(inst['propios']) == 1 and len(inst['usados']) == (5 if edicion >= 43 else 4)
        assert len(inst['fuentes']) == 1 and inst['fuentes'][0]['activas']
    else:
        assert 'revision41' not in p
    if edicion >= 42:
        assert p['revision42'] == 1
        op = p['operaciones42']
        assert len(op['propias']) == 1 and len(op['reservas']) == 128
    else:
        assert 'revision42' not in p
    if edicion >= 43:
        assert p['revision43'] == 1
        assert len(inst['exploradas43']) == 6 and len(inst['consultadas43']) == 1
        instrumento = inst['propios'][0]
        assert len(instrumento['selloRevision43']) == 64
        assert instrumento['revision43'][0]['fallos'] == [dict(i=4, prediccion=y, medida=y+1)]
    if edicion >= 44:
        assert p['revision44'] == 1
        # El autoexamen simula el Flow sin convertirlo en un logro del perfil.
        calibracion = ejecutar(inicio, '--calibrar44')
        assert 'Reloj simulado' in calibracion and perfil.read_bytes() == original
    if edicion >= 45:
        assert p['revision45'] == 1
        assert 'simulaciones sin puntos' in ejecutar(inicio, '--ensayo45')
        assert perfil.read_bytes() == original
    if edicion >= 46:
        assert p['revision46'] == 1
        assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo46')
        assert perfil.read_bytes() == original
    if edicion >= 47:
        assert p['revision47'] == 1
        assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo47')
        assert perfil.read_bytes() == original
    if edicion >= 48:
        assert p['revision48'] == 1
        assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo48')
        assert perfil.read_bytes() == original
    if edicion >= 49:
        assert p['revision49'] == 1
        assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo49')
        assert perfil.read_bytes() == original
    if edicion >= 50:
        assert p['revision50'] == 1
        assert 'Sin puntos ni cambios en tu perfil' in ejecutar(inicio, '--ensayo50')
        assert perfil.read_bytes() == original
    if edicion >= 51:
        assert p['revision51'] == 1 and 'archivo51' in p and 'pulso51' in p
        assert 'Diario ' in ejecutar(inicio, '--continuidad') and perfil.read_bytes() == original
    if edicion >= 52:
        assert p['revision52'] == 1 and 'contraste52' in p
    assert len(p['inventos40']) == 1 and len(p['inventos40'][0]['control']) == 3
    assert (p['flujo35']['puntos'], p['flujo35']['racha']) == ((8, 1) if edicion >= 42 else (7, 3))
    assert len(p['criterio39']['alertas']) == len(p['destrezas35']) == 1
    assert len(p['cuaderno36']['ideas']) == 1

    ejecutar(nuevo, '--termux', '--integridad')
    actual = integridad(70)
    [version] = versiones.glob('70-*')
    assert datos40(origen) == datos40(version) == bancos
    assert 'FRANKY 70' in ejecutar(inicio, '--estado')
    resultado = ejecutar(inicio, '--experimento40', '1')
    assert 'E1 ·' in resultado and (mediciones is None or resultado == mediciones)
    if edicion >= 44:
        assert 'Reloj simulado' in ejecutar(inicio, '--calibrar44')
    if edicion >= 45:
        assert 'simulaciones sin puntos' in ejecutar(inicio, '--ensayo45')
    assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo46')
    assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo47')
    assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo48')
    assert 'sin puntos ni cambios de perfil' in ejecutar(inicio, '--ensayo49')
    assert 'Sin puntos ni cambios en tu perfil' in ejecutar(inicio, '--ensayo50')
    assert perfil.read_bytes() == original and not copia.exists()

    consulta = chat('/retomar-idea 1', '/aplicar40 I1 [4,1,-2]', '/experimento40 1',
                    '/aplicar40 E1 [9,4,7,8]', '¿Cómo te llamas?')
    for texto in ['La tripulación será humana', 'I1 · (suma + 3) = 6', 'Duda 1',
                  'E1 ·', 'Soy FRANKY, edición 70']:
        assert texto in consulta, (texto, consulta[-900:])
    assert copia.read_bytes() == original and copia.stat().st_mode & 0o777 == 0o600
    migrado = perfil.read_bytes()
    q = json.loads(migrado)
    assert q['revision41'] == q['revision42'] == q['revision43'] == q['revision44'] == q['revision45'] == q['revision46'] == q['revision47'] == q['revision48'] == q['revision49'] == q['revision50'] == q['revision51'] == q['revision52'] == q['revision53'] == q['revision54'] == q['revision55'] == q['revision56'] == q['revision57'] == q['revision58'] == q['revision59'] == q['revision60'] == q['revision61'] == q['revision62'] == q['revision63'] == q['revision64'] == q['revision65'] == q['revision66'] == q['revision67'] == q['revision68'] == q['revision69'] == q['revision70'] == 1 and perfil.stat().st_mode & 0o777 == 0o600
    assert q['milthon54']['version'] == 1 and not q['milthon54']['ajustes']
    for k, valor in p.items():
        # La 51 registra la preferencia incluso cuando el diario queda vacío.
        esperado = {**valor, 'activo': True} if edicion < 51 and k == 'memoria28' and not valor['diario'] else valor
        assert q[k] == esperado, 'Cambió el campo ' + k
    # Los controles consumidos antes de migrar siguen registrados.
    assert 'Usa controles inéditos' in chat(ajuste, validar)
    assert perfil.read_bytes() == migrado
    ejecutar(nuevo, '--aqui', '--integridad')
    assert integridad(70)['esperados'] == actual['esperados']
    assert list(versiones.glob('70-*')) == [version]

    # Sólo se altera la copia de laboratorio en el HOME efímero.
    (version / 'datos/experimentos40.b64').write_text('datos truncados\n')
    averia = json.loads(ejecutar(inicio, '--integridad', codigo=32))
    assert averia['estado'] == 'detenido' and averia['revisados'] == actual['esperados'] - 1
    assert any(x['archivo'] == 'datos/experimentos40.b64' for x in averia['incidencias'])
    ejecutar(nuevo, '--aqui', '--reparar')
    reparada = integridad(70)
    [reparacion] = versiones.glob('70-*-r*')
    assert datos40(reparacion) == bancos and datos40(origen) == bancos
    assert ejecutar(inicio, '--experimento40', '1') == resultado
    assert 'I1 · (suma + 3) = 6' in chat('/aplicar40 I1 [4,1,-2]')
    if edicion >= 43:
        assert 'P1 suspendido' in chat(consulta_anterior)
        assert '1 discrepancia pendiente' in chat('/revisar43 P1')
        assert 'ya examinado' in vigilar()
    elif edicion >= 41:
        verificar_instrumentos()
    if edicion >= 42:
        verificar_operaciones()
    assert perfil.read_bytes() == migrado and copia.read_bytes() == original
    assert list(memoria.glob('antes-de-70*.json')) == [copia]
    assert not list(memoria.glob('.cambio-*'))
    revision = None
    if edicion >= 41:
        # El primer guardado tras la migración debe ser atómico. En perfiles
        # de la 43 la corrección fallida tampoco puede perder la discrepancia.
        operacion = corregir if edicion >= 43 else contraste
        fallo = ejecutar(inicio, '--chat', entradas=[operacion], codigo=1, fallo=True)
        assert 'EFBIG' in fallo and perfil.read_bytes() == migrado
        assert not list(memoria.glob('.cambio-*'))
        if edicion < 43:
            assert 'P1 suspendido' in chat(contraste)
        else:
            assert '1 discrepancia pendiente' in chat('/revisar43 P1')
            assert 'Usa controles inéditos' in chat(contraste)
        bloqueado = perfil.read_bytes()
        rechazo = chat('/medicion41 P1 [[1],[4],[8]]', '/exportar41 P1', controles)
        assert rechazo.count('P1 suspendido') >= 2 and 'P1 · 13' not in rechazo
        assert perfil.read_bytes() == bloqueado
        assert 'Corrección registrada' in chat(corregir)
        assert 'P1 suspendido' in chat('/medicion41 P1 [[1],[4],[8]]')
        if edicion >= 43:
            # No se pueden usar como controles el ajuste, el examen original,
            # la entrada refutada ni la consulta previa guardada por la 43.
            tras_correccion = perfil.read_bytes()
            for repetida in (-5, 6, 20, 31):
                datos = [muestra(i) for i in [repetida, *range(21, 28)]]
                assert 'Usa controles inéditos' in chat('/revisar43 P1 ' + json.dumps(datos))
                assert perfil.read_bytes() == tras_correccion
        assert '8/8 controles' in chat(controles)
        assert 'P1 · 13' in chat('/medicion41 P1 [[1],[4],[8]]')
        final = json.loads(perfil.read_bytes())
        for k, valor in q.items():
            if k != 'instrumentos41':
                assert final[k] == valor, 'La revisión modificó el campo ' + k
        inst = final['instrumentos41']
        assert len(inst['usados']) == 13 and inst['fuentes'] == p['instrumentos41']['fuentes']
        assert inst['propios'][0]['a'] == p['instrumentos41']['propios'][0]['a']
        if edicion >= 43:
            assert inst['usados'][:5] == p['instrumentos41']['usados']
            assert inst['consultadas43'] == p['instrumentos41']['consultadas43']
            assert inst['exploradas43'] == p['instrumentos41']['exploradas43']
            historia = inst['propios'][0]['revision43']
            assert historia[:1] == instrumento['revision43']
            assert [x['tipo'] for x in historia] == ['contraste', 'corregir', 'revision']
            assert '1 reactivación' in chat('/revisar43 P1')
            verificar_instrumentos()
            assert final == json.loads(perfil.read_bytes())
        assert copia.read_bytes() == original
        revision = dict(instrumento='P1', prediccion=y, medicionSimulada=y + 1,
                        falloDeEscrituraSinCambios=True, suspensionPersistente=True,
                        controlesNuevos=8, reactivado=True, flujoIntacto=True)
        if edicion >= 43:
            revision.update(suspensionHeredada=True, huellasOriginales=5,
                            ajustesConservados=6, consultasConservadas=1,
                            controlesAnterioresRechazados=4, historialConservado=True)
    return dict(sha256=sha(nuevo), anterior=sha(anterior), entorno='Linux con perfil temporal',
                origen=str(edicion) if edicion >= 41 else ('40-Experimentos' if experimentos else '40'),
                integridadPrevia=previa, instrumentos=len(p.get('instrumentos41', {}).get('propios', [])),
                fuentesVigiladas=len(p.get('instrumentos41', {}).get('fuentes', [])),
                operaciones=len(p.get('operaciones42', {}).get('propias', [])),
                controlesDeOperaciones=len(p.get('operaciones42', {}).get('reservas', [])),
                revisionTrasMigracion=revision,
                integridadNueva=actual, camposIntactos=sum(q[k] == v for k, v in p.items()),
                ajustesDeMigracion=[k for k, v in p.items() if q[k] != v], ideas=len(p['cuaderno36']['ideas']),
                inventos=len(p['inventos40']), alertas=len(p['criterio39']['alertas']),
                puntos=p['flujo35']['puntos'], racha=p['flujo35']['racha'], bancos=bancos,
                respaldoIdentico=True, controlesRepetidosRechazados=True, puntosAdicionales=0,
                experimentoDisponible=True, averiaDetectada=True, integridadReparada=reparada)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Uso: python3 -B continuidad41.py FRANKY-40-Experimentos.sh FRANKY-70.sh')
    with TemporaryDirectory() as tmp:
        informe = probar(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(),
                         Path(tmp) / 'Perfil temporal')
        print(json.dumps(informe, ensure_ascii=False, indent=2))
