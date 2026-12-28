"""Verifica la actualización de FRANKY 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68 o 69 a 70 en un HOME temporal de Linux."""
from argparse import ArgumentParser
from hashlib import sha256
import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile


def exigir(condicion, etapa):
    if not condicion:
        raise RuntimeError('Comprobación fallida en ' + etapa)


def probar(hogar, anterior, nuevo):
    # No heredar ni abrir datos de otras sesiones, cuentas o bases de OpenCode.
    entorno = dict(HOME=str(hogar), XDG_DATA_HOME=str(hogar / 'datos'), LANG='C.UTF-8',
                   OPENCODE_DB='', REVERSE_DISTRO='local', PATH=os.environ['PATH'])
    raiz = hogar / 'REVERSE'
    inicio = raiz / 'iniciar'
    perfil = raiz / 'memoria/aprendizaje.json'
    copia = perfil.with_name('antes-de-70.json')
    versiones = raiz / 'versiones'

    def ejecutar(archivo, *opciones, entradas=(), codigo=0):
        r = run(['bash', str(archivo), *opciones], cwd=hogar, env=entorno,
                input='\n'.join([*entradas, '/salir', '']), text=True,
                capture_output=True, timeout=120)
        exigir(r.returncode == codigo,
               f'{archivo.name} {opciones[0]} (salida {r.returncode}, esperada {codigo})')
        return r.stdout

    def chat(*lineas):
        r = ejecutar(inicio, '--chat', entradas=lineas)
        exigir('Cerré FRANKY' in r, 'cierre del chat')
        return r

    def leer():
        return json.loads(perfil.read_bytes())

    def instalar(archivo, edicion):
        ejecutar(archivo, '--aqui', '--integridad')
        r = json.loads(ejecutar(inicio, '--integridad'))
        exigir(r['edicion'] == edicion and r['estado'] == 'coincide' and
               r['esperados'] == r['revisados'] > 0 and not r['incidencias'],
               'inventario de la edición ' + str(edicion))
        return r['esperados']

    origen = json.loads(ejecutar(anterior, '--aqui', '--integridad').splitlines()[-1])['edicion']
    exigir(53 <= origen <= 69, 'edición de partida')
    instalar(anterior, origen)
    archivo = 'datos/milthon54.json'
    if origen >= 54:
        [version_previa] = versiones.glob(f'{origen}-*')
        modelo_previo = (version_previa / archivo).read_bytes()
        chat('/milthon estilo casual',
             '/milthon ¿Cómo comparo el rendimiento real de los dos equipos bajo la misma carga?',
             '/milthon corregir aislar')

    if origen >= 56:
        # Guardar y corregir por la conversación normal antes de migrar.
        chat('Recuerda que lunfo significa una cesta con dos asas.')
        exigir('dos asas' in chat('¿Qué significa lunfo?'), 'definición inicial en el perfil anterior')
        chat('Recuerda que lunfo significa una cesta con cuatro asas.')
        dato_previo = chat('¿Qué significa lunfo?')
        exigir('cuatro asas' in dato_previo and 'dos asas' not in dato_previo, 'corrección guardada en el perfil anterior')

    if origen >= 59:
        chat('Cuando diga brinco lunar me refiero a energía cinética.', 'Aprende la regla nube: 1→4, 2→7, 3→10', 'Para 4 da 13', 'Para 5 da 16', '/guardar59')
        exigir('brinco lunar' in chat('/memoria59') and 'nube' in chat('/memoria59'), 'pistas y regla de 59')
    if origen >= 61:
        chat('Cuando te pregunte «qué te consta» me refiero a «cómo lo comprobaste»',
             r'Crea lista.txt con "pino\ncerezo\npino"', 'Lee lista.txt',
             'Quita duplicados', 'Ordena las líneas', 'Guarda el resultado como orden.txt',
             'Aprende este trabajo como organizar', '/guardar61')
        exigir((raiz / 'mesa/orden.txt').read_text() == 'cerezo\npino', 'método original')
        exigir('organizar' in chat('/memoria61'), 'procedimiento aprendido en la edición 61')
    if origen >= 62:
        encargo = chat('/encargo')
        exigir(all(x in encargo for x in ('X', 'ChatGPT', 'agente', 'privado')), 'encargo de origen')
        niveles = chat('/concepto nivel [[{"luz":1},0],[{"luz":2},0],[{"luz":8},1],[{"luz":9},1]]',
                       '/confirmar-concepto [[{"luz":0},0],[{"luz":3},0],[{"luz":7},1]]')
        exigir('Conservé «nivel»' in niveles, 'concepto aprendido en 62')
    if origen >= 64:
        exigir('Guardé las asociaciones' in chat('/fuzz64 6401'), 'práctica de texto antes de migrar')
        exigir(leer()['practica64']['tabla'] and leer()['practica64']['seed'] == 6401, 'ajuste de la 64')
    if origen >= 65:
        # Generar una ronda con el motor instalado anterior y cuatro extractos locales.
        # El ensayo de usuario no persiste datos. Aquí sembramos sólo la copia temporal.
        diario = perfil.with_name('lecturas65.json')
        ciclo = run(['node', '--input-type=module', '-e', '''
import {investigar65,preguntas65} from './orquesta65.mjs'
import {navegador65} from './local65.mjs'
import {reproducir65,muestras65} from './muestra65.mjs'
const motor=await navegador65({visible:false,descargar:reproducir65})
try{
 const e=await investigar65({motor,urls:muestras65.map(m=>m[0]),tema:preguntas65[0],modo:'Ensayo de migración sin red'})
 console.log(JSON.stringify({version:1,historial:[e]}))
}finally{await motor.cerrar()}
'''], cwd=version_previa, env=entorno, capture_output=True, check=True, timeout=45)
        diario.write_bytes(ciclo.stdout)
        diario.chmod(0o600)
        informe65 = chat('/informe65', '/lectura65 triangulación')
        exigir('4 lecturas distintas.' in informe65 and 'https://' in informe65, 'origen del diario de investigación')
    if origen >= 66:
        repaso = chat('/practica66 6602', '/crear66 calculadora', '/ejercicio66')
        exigir('98 pruebas' in repaso and '5 aciertos de 5' in repaso, 'crear entregas de la 66')
        oficio = leer()['oficio66']
        exigir(oficio['semilla'] == 6602 and oficio['pesos'], 'ajuste del taller anterior')
        taller = raiz / 'taller66'
        [calculo] = (taller / 'salidas').glob('calculadora-*')
        [ejercicio] = (taller / 'salidas').glob('ejercicio-*')

        def inventario_taller():
            return {str(x.relative_to(taller)): sha256(x.read_bytes()).hexdigest()
                    for x in sorted(taller.rglob('*')) if x.is_file()}

        entregas = inventario_taller()
        exigir(len(entregas) >= 13, 'archivos y recibos anteriores')
    if origen >= 67:
        # Dos acepciones deliberadamente personales, sin tocar los datos del anfitrión.
        chat('/aprende67 bresa | dibujo | hice una bresa con el pincel',
             '/aprende67 bresa | sombra | vi una bresa detrás del árbol',
             '/guardar67')
        ejemplos = leer()['lengua67']
        exigir(len(ejemplos) == 2, 'dos ejemplos de uso en el perfil anterior')
        def comprobar_ejemplos():
            respuesta = chat('¿Qué significa bresa con el pincel?', '¿Qué significa bresa detrás del árbol?')
            exigir('como «dibujo»' in respuesta and 'como «sombra»' in respuesta, 'recuperar los ejemplos de la 67')
            exigir(leer()['lengua67'] == ejemplos, 'significados anteriores intactos')
        comprobar_ejemplos()
    # Sembrar conocimientos y una valoración por las mismas entradas que usa el chat.
    ajuste = '[[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]'
    control = '[[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]'
    salida = chat('Primero revisar la bitácora y luego trazar la ruta', 'Sí, me entendiste',
                  '/inventar52 ' + ajuste, '/medir52 [[0,0],11]', '/validar52 ' + control,
                  '/diario desactivar')
    exigir('6/6 controles' in salida and 'Guardé R1' in salida, 'fórmula inicial')
    original = perfil.read_bytes()
    p = leer()
    exigir(p['revision53'] == 1 and 'revision70' not in p, 'revisión previa')
    for numero in range(59, 70):
        clave = f'revision{numero}'
        exigir(p.get(clave) == 1 if origen >= numero else clave not in p, 'revisión previa de ' + str(numero))
    if origen >= 58:
        exigir(p['revision58'] == 1, 'perfil de la edición 58')
    else:
        exigir('revision58' not in p, 'perfil anterior a la edición 58')
    if origen >= 57:
        exigir(p['revision57'] == 1, 'perfil de la edición 57')
    else:
        exigir('revision57' not in p, 'perfil anterior a la edición 57')
    if origen >= 56:
        exigir(p['revision56'] == 1, 'perfil de la edición 56')
    else:
        exigir('revision56' not in p, 'perfil anterior a la edición 56')
    if origen >= 55:
        exigir(p['revision55'] == 1, 'perfil de la edición 55')
    else:
        exigir('revision55' not in p, 'perfil anterior a la edición 55')
    if origen >= 54:
        exigir(p['revision54'] == 1 and p['milthon54']['estilo'] == 'casual' and
               len(p['milthon54']['ajustes']) == 1, 'personalización previa de Milthon')
    else:
        exigir('revision54' not in p and 'milthon54' not in p, 'perfil de la edición 53')
    exigir(all(p['contraste52'][k]['si'] == 1 for k in ('regla', 'plan')), 'valoración inicial')
    n = instalar(nuevo, 70)
    exigir(perfil.read_bytes() == original and not copia.exists(), 'instalación sin escritura del perfil')

    if origen >= 54:
        exigir('casual' in chat('/milthon').lower(), 'consulta tras actualizar')
        exigir(perfil.read_bytes() == original and not copia.exists(), 'consulta sin escritura')
    chat('/milthon estilo casual')
    posterior = leer()
    exigir(posterior['revision55'] == posterior['revision56'] == posterior['revision57'] == posterior['revision58'] == posterior['revision59'] == posterior['revision60'] == posterior['revision61'] == posterior['revision62'] == posterior['revision63'] == posterior['revision64'] == posterior['revision65'] == posterior['revision66'] == posterior['revision67'] == posterior['revision68'] == posterior['revision69'] == posterior['revision70'] == 1, 'revisiones 55 a 70')
    if origen >= 54:
        exigir(posterior == {**p, 'revision55': 1, 'revision56': 1, 'revision57': 1, 'revision58': 1, 'revision59': 1, 'revision60': 1, 'revision61': 1, 'revision62': 1, 'revision63': 1, 'revision64': 1, 'revision65': 1, 'revision66': 1, 'revision67': 1, 'revision68': 1, 'revision69': 1, 'revision70': 1}, 'perfil original sin nuevos datos personales')
    exigir(posterior['revision54'] == 1 and posterior['milthon54']['estilo'] == 'casual',
           'primera configuración de Milthon')
    exigir(all(posterior.get(k) == v for k, v in p.items()), 'preservar todos los campos de origen')
    exigir(copia.read_bytes() == original, 'respaldo previo idéntico')
    if origen >= 67:
        comprobar_ejemplos()
    if origen >= 61:
        exigir(posterior['trabajo61'] == p['trabajo61'], 'perfil de trabajo íntegro')
        prueba = chat(r'Crea taller.txt con "lima\ncepillo\nlima"',
                      'Aplica organizar a taller.txt como limpio.txt', '¿Qué te consta?')
        exigir('SHA-256' in prueba, 'pregunta personalizada de verificación')
        exigir((raiz / 'mesa/limpio.txt').read_text() == 'cepillo\nlima', 'procedimiento a nueva entrada')
        exigir((raiz / 'mesa/orden.txt').read_text() == 'cerezo\npino', 'archivo original intacto')
    if origen >= 59:
        exigir(posterior['aprendiz59'] == p['aprendiz59'], 'reglas y pistas previas idénticas')
        exigir('36 J' in chat('Calcula el brinco lunar de 8 kg a 3 m/s'), 'usar la pista guardada')
        exigir('25.' in chat('Calcula nube con 8'), 'usar una predicción guardada')
    if origen >= 62:
        exigir(leer()['memoria29']['conceptos'] == p['memoria29']['conceptos'], 'conceptos intactos')
        exigir('Sí, según los ejemplos de «nivel»' in chat('/clasifica nivel {"luz":6}'), 'usar concepto de 62')
        encargo = chat('/encargo')
        exigir(all(x in encargo for x in ('X', 'ChatGPT', 'agente', 'privado')), 'encargo tras actualizar')
    if origen >= 64:
        exigir(leer()['practica64'] == p['practica64'], 'tabla de práctica de texto intacta')
        exigir('2 dígitos.' in chat('Recuenta las cifras de “Osa 49”'), 'reutilizar el ajuste de la 64')
    if origen >= 65:
        dato65 = chat('/informe65', '/lectura65 triangulación')
        exigir('4 lecturas distintas.' in dato65 and 'https://' in dato65 and 'triangulación' in dato65, 'recuperar el diario tras actualizar')
        exigir(diario.read_bytes() == ciclo.stdout and diario.stat().st_mode & 0o777 == 0o600, 'diario de lecturas preservado')
        vista65 = ejecutar(inicio, '--escritorio', '--demo', '--sin-ventana')
        exigir('4 lecturas distintas.' in vista65 and diario.read_bytes() == ciclo.stdout, 'ensayo sin cambiar las lecturas')
    if origen >= 66:
        exigir(leer()['oficio66'] == oficio, 'pesos del taller anteriores a la migración')
        informe = chat('/verificar66 ' + calculo.name, '/verificar66 ' + ejercicio.name,
                       '/plan66 Ármame una calcu con historial')
        exigir('98 pruebas' in informe and '5/5 casos' in informe and 'Plan de trabajo · crear' in informe,
               'revalidación del trabajo y uso del ajuste anterior')
        exigir(inventario_taller() == entregas, 'entregas y recibos conservados')
    exigir(all((f.stat().st_mode & 0o777) == 0o600 and not f.is_symlink()
               for f in (perfil, copia)), 'archivos privados')
    exigir('casual' in chat('/milthon').lower(), 'consulta en un proceso nuevo')
    exigir('Resultado = 71' in ejecutar(inicio, '--aplicar52', 'R1', '[4,1,-2]'), 'reutilizar R1')
    # Un relato se resuelve en el proceso actual, sin aprender sus nombres ni sus objetos.
    antes = perfil.read_bytes()
    relato = chat('Lefty guarda la brújula en el cajón. Mara la mueve a la mochila.',
                  'Lefty no presencia el cambio y nadie le avisa.',
                  '¿Dónde buscará Lefty la brújula?', '¿Dónde está la brújula?')
    exigir('primero en el cajón' in relato and 'la brújula está en la mochila' in relato,
           'perspectiva y ubicación del objeto')
    reinicio = chat('/perspectivas', '/escena')
    palabras = ('lefty', 'mara', 'brújula', 'mochila', 'cajón')
    exigir(all(t not in reinicio.casefold() for t in palabras), 'escena vacía tras el reinicio')
    exigir(perfil.read_bytes() == antes, 'relato sin cambios en el perfil')
    for f in perfil.parent.rglob('*'):
        if f.is_file():
            # La ficha «Cámaras» ya contiene la secuencia «mara». Para el
            # diario de la 65 comprobamos la igualdad exacta con la copia
            # tomada antes de pronunciar el relato.
            if origen >= 65 and f == diario:
                exigir(f.read_bytes() == ciclo.stdout, 'relato sin cambios en el diario de lecturas')
                continue
            datos = f.read_bytes().decode('utf-8', errors='replace').casefold()
            exigir(all(t not in datos for t in palabras), 'relato ausente de la memoria local')
    if origen >= 56:
        dato_migrado = chat('¿Qué significa lunfo?')
        exigir('cuatro asas' in dato_migrado and 'dos asas' not in dato_migrado, 'recuperar la corrección en 70')
        exigir(leer()['dialogo23'] == p['dialogo23'], 'vocabulario original íntegro')
        if origen >= 57:
            exigir(leer()['asociaciones24'] == p['asociaciones24'], 'asociaciones de origen intactas')
            total = chat('¿Cuántas asas tienen tres lunfos?')
            exigir('12 asas' in total, 'aplicar la definición pluralizada tras reiniciar')
    chat('/pausa')
    pausa = leer()
    exigir(pausa['topics']['paused'], 'pausa')
    chat('/milthon estilo directo')
    if origen >= 66:
        chat('/crear66 calculadora', '/practica66 6603')
        exigir(leer()['oficio66'] == oficio and inventario_taller() == entregas, 'taller en pausa')
    if origen >= 67:
        chat('/aprende67 bresa | otra | dibujé una bresa sin el pincel', '/guardar67')
        exigir(leer()['lengua67'] == ejemplos, 'vocabulario intacto al pausar')
    exigir(leer()['milthon54'] == pausa['milthon54'], 'sin cambios de Milthon durante la pausa')
    chat('/reanuda', '/milthon estilo directo')
    exigir(not leer()['topics']['paused'] and leer()['milthon54']['estilo'] == 'directo',
           'reanudar y cambiar el estilo')
    exigir('directo' in chat('/milthon').lower(), 'persistencia del estilo directo')
    exigir(all(leer()[k] == p[k] for k in ('inventos52', 'contraste52')), 'recurrencias y valoraciones')
    exigir(leer()['flujo35']['puntos'] == p['flujo35']['puntos'], 'sin puntos adicionales')
    estable = perfil.read_bytes()

    # Comprobar las fuentes incluidas y el instalador repetido.
    ejecutar(nuevo, '--fuentes')
    [fuentes] = hogar.glob('FRANKY-fuentes.*/FRANKY-70.zip')
    [version] = versiones.glob('70-*')
    pesos = version / archivo
    if origen >= 54:
        exigir(pesos.read_bytes() == modelo_previo, 'pesos idénticos a la edición de origen')
        exigir(leer()['milthon54']['ajustes'] == p['milthon54']['ajustes'], 'correcciones locales')
    with ZipFile(fuentes) as z:
        exigir(z.testzip() is None, 'ZIP de fuentes')
        exigir(z.read('FRANKY-70/codigo37/app/' + archivo) == pesos.read_bytes(), 'pesos incluidos')
    exigir(instalar(nuevo, 70) == n and list(versiones.glob('70-*')) == [version],
           'reinstalación sin duplicar')

    # Solo se trunca el modelo recién extraído dentro del directorio temporal.
    pesos.write_text('{}\n', encoding='utf-8')
    parada = json.loads(ejecutar(inicio, '--integridad', codigo=32))
    exigir(parada['estado'] == 'detenido' and parada['revisados'] == n - 1 and
           any(e['archivo'] == archivo for e in parada['incidencias']), 'daño detectado')
    ejecutar(inicio, '--chat', codigo=32)
    ejecutar(nuevo, '--aqui', '--reparar')
    reparada = json.loads(ejecutar(inicio, '--integridad'))
    exigir(reparada['estado'] == 'coincide' and reparada['revisados'] == n and
           'directo' in chat('/milthon').lower(), 'reparación del modelo')
    exigir(perfil.read_bytes() == estable and copia.read_bytes() == original, 'perfil tras reparación')
    exigir(list(copia.parent.glob('antes-de-70*.json')) == [copia], 'respaldo único')
    if origen >= 65:
        exigir(diario.read_bytes() == ciclo.stdout, 'diario intacto tras reinstalación y reparación')
    if origen >= 66:
        exigir(leer()['oficio66'] == oficio and inventario_taller() == entregas,
               'taller intacto tras reinstalación y reparación')
    if origen >= 67:
        comprobar_ejemplos()
    return dict(origen=origen, destino=70, entorno='Linux con HOME temporal', archivosVerificados=n,
                ejemplosLengua67Conservados=len(ejemplos) if origen >= 67 else None,
                pesosOficio66Conservados=True if origen >= 66 else None,
                archivosTaller66Conservados=len(entregas) if origen >= 66 else None,
                taller66VerificadoEnPausa=True if origen >= 66 else None,
                diario65Conservado=True if origen >= 65 else None,
                practica64Conservada=True if origen >= 64 else None,
                encargoYConcepto62=True if origen >= 62 else None,
                trabajo61Conservado=True if origen >= 61 else None,
                correccionDeVocabularioRecuperada=True if origen >= 56 else None,
                calculoTrasReinicio=12 if origen >= 57 else None,
                anterior=sha256(anterior.read_bytes()).hexdigest(),
                sha256=sha256(nuevo.read_bytes()).hexdigest(), camposPreviosIdenticos=True,
                ajustesConservados=len(posterior['milthon54']['ajustes']),
                pesosPreviosIdenticos=True if origen >= 54 else None,
                copiaIdentica=True, formula='R1', resultado=71, puntosAdicionales=0,
                reinicio=True, relatoTemporal=True, pausa=True, reanudacion=True, fuentesVerificadas=True,
                reinstalacion=True, danoDetectado=True, reparacion=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('anterior', type=Path)
    parser.add_argument('nuevo', type=Path)
    args = parser.parse_args()
    with TemporaryDirectory(prefix='franky-migracion-') as temp:
        resultado = probar(Path(temp), args.anterior.resolve(strict=True), args.nuevo.resolve(strict=True))
    print(json.dumps(resultado, ensure_ascii=False, indent=2))
