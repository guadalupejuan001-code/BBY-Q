"""Reconstruye la primera candidata, en una carpeta nueva. Nunca modifica la aplicación original."""
from pathlib import Path
from sys import argv
from hashlib import sha256
from tempfile import mkdtemp
from shutil import copyfile
raiz=Path(__file__).resolve().parents[1]
r=raiz/'Pruebas60'
frontera=argv[1:]==['frontera']
antes=r/('antes-del-repaso' if frontera else 'candidata')
destino=Path(mkdtemp(prefix='candidata60-'))
for linea in (r/('motor-frontera.sha256' if frontera else 'reserva-candidata.sha256')).read_text().splitlines():
    h,nombre=linea.split('  ',1)
    p=Path(nombre)
    if p.parts[:2]!=('codigo37','app') or '..' in p.parts:
        raise ValueError(nombre)
    f=antes/p if (antes/p).is_file() else raiz/p
    if sha256(f.read_bytes()).hexdigest()!=h:
        raise ValueError('Diferencia con la candidata original en '+nombre)
    (destino/p).parent.mkdir(exist_ok=True,parents=True)
    copyfile(f,destino/p)
print(destino/'codigo37/app/reverse.mjs')
