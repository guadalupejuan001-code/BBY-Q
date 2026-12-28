"""Verifica la actualización de FRANKY 53, 54 o 55 a 56 en un HOME temporal de Linux."""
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
    copia = perfil.with_name('antes-de-56.json')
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
    exigir(origen in (53, 54, 55), 'edición de partida')
    instalar(anterior, origen)
    archivo = 'datos/milthon54.json'
    if origen >= 54:
        [version_previa] = versiones.glob(f'{origen}-*')
        modelo_previo = (version_previa / archivo).read_bytes()
        chat('/milthon estilo casual',
             '/milthon ¿Cómo comparo el rendimiento real de los dos equipos bajo la misma carga?',
             '/milthon corregir aislar')

    # Sembrar conocimientos y una valoración por las mismas entradas que usa el chat.
    ajuste = '[[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]'
    control = '[[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]'
    salida = chat('Primero revisar la bitácora y luego trazar la ruta', 'Sí, me entendiste',
                  '/inventar52 ' + ajuste, '/medir52 [[0,0],11]', '/validar52 ' + control,
                  '/diario desactivar')
    exigir('6/6 controles' in salida and 'Guardé R1' in salida, 'fórmula inicial')
    original = perfil.read_bytes()
    p = leer()
    exigir(p['revision53'] == 1 and 'revision56' not in p, 'revisión previa')
    if origen == 55:
        exigir(p['revision55'] == 1, 'perfil de la edición 55')
    else:
        exigir('revision55' not in p, 'perfil anterior a la edición 55')
    if origen >= 54:
        exigir(p['revision54'] == 1 and p['milthon54']['estilo'] == 'casual' and
               len(p['milthon54']['ajustes']) == 1, 'personalización previa de Milthon')
    else:
        exigir('revision54' not in p and 'milthon54' not in p, 'perfil de la edición 53')
    exigir(all(p['contraste52'][k]['si'] == 1 for k in ('regla', 'plan')), 'valoración inicial')
    n = instalar(nuevo, 56)
    exigir(perfil.read_bytes() == original and not copia.exists(), 'instalación sin escritura del perfil')

    if origen >= 54:
        exigir('casual' in chat('/milthon').lower(), 'consulta tras actualizar')
        exigir(perfil.read_bytes() == original and not copia.exists(), 'consulta sin escritura')
    chat('/milthon estilo casual')
    posterior = leer()
    exigir(posterior['revision55'] == posterior['revision56'] == 1, 'revisiones 55 y 56')
    if origen >= 54:
        exigir(posterior == {**p, 'revision55': 1, 'revision56': 1}, 'perfil original sin nuevos datos personales')
    exigir(posterior['revision54'] == 1 and posterior['milthon54']['estilo'] == 'casual',
           'primera configuración de Milthon')
    exigir(all(posterior.get(k) == v for k, v in p.items()), 'preservar todos los campos de origen')
    exigir(copia.read_bytes() == original, 'respaldo previo idéntico')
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
            datos = f.read_bytes().decode('utf-8', errors='replace').casefold()
            exigir(all(t not in datos for t in palabras), 'relato ausente de la memoria local')
    chat('/pausa')
    pausa = leer()
    exigir(pausa['topics']['paused'], 'pausa')
    chat('/milthon estilo directo')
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
    [fuentes] = hogar.glob('FRANKY-fuentes.*/FRANKY-56.zip')
    [version] = versiones.glob('56-*')
    pesos = version / archivo
    if origen >= 54:
        exigir(pesos.read_bytes() == modelo_previo, 'pesos idénticos a la edición de origen')
        exigir(leer()['milthon54']['ajustes'] == p['milthon54']['ajustes'], 'correcciones locales')
    with ZipFile(fuentes) as z:
        exigir(z.testzip() is None, 'ZIP de fuentes')
        exigir(z.read('FRANKY-56/codigo37/app/' + archivo) == pesos.read_bytes(), 'pesos incluidos')
    exigir(instalar(nuevo, 56) == n and list(versiones.glob('56-*')) == [version],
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
    exigir(list(copia.parent.glob('antes-de-56*.json')) == [copia], 'respaldo único')
    return dict(origen=origen, destino=56, entorno='Linux con HOME temporal', archivosVerificados=n,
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
