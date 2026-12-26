"""Ejecuta las pruebas heredadas seleccionadas en un hogar temporal.

La paridad es parcial. El evaluador y los resultados esperados de cada caso
incluido se conservan intactos. La selección se fija antes de ejecutar Node.
"""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


codigo = Path(__file__).resolve().parents[1]
destino = codigo.parent / 'Pruebas35'
familias = ('nuevos', 'deduccion19', 'auto20', 'creatividad21', 'mundos22',
            'conversacion23', 'conversacion24', 'sistemas26', 'mente27')


def paridad(hogar, entorno):
    archivo = codigo / 'app/datos/genesis13.json'
    referencia = codigo / 'pruebas/referencia.json'
    catalogo = json.loads(archivo.read_bytes())
    banco = json.loads(referencia.read_bytes())
    fichas = catalogo['cards']
    disponibles = {k for k, f in fichas.items() if f.get('run')}
    if disponibles != banco.keys():
        raise ValueError('El catálogo y la referencia de entrada difieren.')

    # Selección por tema. Excluir también compuestos que dependan de otras fichas.
    grupos = {''} | {f'O{g:02d}' for g in range(1, 21) if g not in (6, 13)}
    elegidas = {k for k in disponibles if fichas[k]['group'] in grupos
                and fichas[k]['rep'] not in ('inverse', 'inverse_specialty')
                and not k.startswith('evidence:rx-') and not k.endswith(':VII-30')}
    while True:
        depuradas = {k for k in elegidas if set(fichas[k]['deps']) <= elegidas}
        if elegidas == depuradas:
            break
        elegidas = depuradas
    if not elegidas:
        raise ValueError('Selección vacía.')

    zona = hogar / 'paridad'
    (zona / 'app/datos').mkdir(parents=True)
    (zona / 'pruebas').mkdir()
    for ruta in (codigo / 'app').glob('*13.mjs'):
        shutil.copyfile(ruta, zona / 'app' / ruta.name)
    shutil.copyfile(codigo / 'pruebas/paridad.mjs', zona / 'pruebas/paridad.mjs')
    catalogo['cards'] = {k: v for k, v in fichas.items() if k in elegidas}
    catalogo['codes'] = {k: v for k, v in catalogo['codes'].items() if v in elegidas}
    seleccion = {k: v for k, v in banco.items() if k in elegidas}
    for nombre, datos in (('app/datos/genesis13.json', catalogo), ('pruebas/referencia.json', seleccion)):
        (zona / nombre).write_text(json.dumps(datos, ensure_ascii=False), encoding='utf8')
    # El módulo integrado de propósito se registra al abrir Génesis, incluso
    # en esta copia reducida. Conservamos la selección histórica por separado.
    nuevas = codigo / 'pruebas/referencia49.json'
    shutil.copyfile(codigo / 'app/proposito49.mjs', zona / 'app/proposito49.mjs')
    shutil.copyfile(nuevas, zona / 'pruebas/referencia49.json')
    adicionales = json.loads(nuevas.read_bytes())
    if banco.keys() & adicionales.keys():
        raise ValueError('Se repiten fichas de referencia.')
    seleccion.update(adicionales)
    banco.update(adicionales)
    salida = subprocess.check_output(['node', 'pruebas/paridad.mjs'], cwd=zona, env=entorno)
    r = json.loads(salida)
    if r['cases'] != sum(map(len, seleccion.values())) or r['examples'] != len(seleccion):
        raise ValueError('Faltan casos o ejemplos en la paridad.')
    r['alcance'] = 'Paridad parcial por temas. Se omiten los grupos R, O06, O13, las fichas rx, VII-30 y sus dependientes.'
    r['fichas_adicionales'] = len(seleccion) - len(elegidas)
    r['referencia_completa'] = {'fichas': len(banco), 'casos': sum(map(len, banco.values()))}
    r['sha256'] = {str(f.relative_to(codigo)): hashlib.sha256(f.read_bytes()).hexdigest()
                   for f in (archivo, referencia, nuevas, codigo / 'pruebas/paridad.mjs')}
    return r


if __name__ == '__main__':
    destino.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='reverse35-') as d:
        hogar = Path(d)
        entorno = dict(os.environ, HOME=d, TMPDIR=d, XDG_DATA_HOME=d, PYTHONDONTWRITEBYTECODE='1')
        comando = ['node', '--test', '--test-reporter=tap', *[f'pruebas/{f}.test.mjs' for f in familias]]
        print(' '.join(comando), flush=True)
        with (destino / 'regresion.log').open('wb') as log:
            proceso = subprocess.run(comando, cwd=codigo, env=entorno, stdout=log, stderr=subprocess.STDOUT)
        print('\n'.join((destino / 'regresion.log').read_text().splitlines()[-9:]), flush=True)
        r = paridad(hogar, entorno)
        (destino / 'paridad.json').write_text(json.dumps(r, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
        print(r['alcance'], r['cases'], 'casos.', r['errors'], 'errores.')
        proceso.check_returncode()
