from pathlib import Path
import json, base64, gzip, hashlib
here=Path(__file__).resolve().parent
src=here/'app'
f={str(p.relative_to(src)):p.read_text() for p in sorted(src.rglob('*')) if p.is_file() and not p.is_symlink() and '__pycache__' not in p.parts and p.suffix!='.pyc' and not p.name.endswith('.test.mjs')}
f['inicio.sh']=(here/'inicio.sh').read_text().replace('/*GUARDIA32*/',f['guardia32.cjs'])
assert 'inventario32.json' not in f and len(f) <= 768 and 'reverse.mjs' in f
tabla={k:[len(v.encode()),hashlib.sha256(v.encode()).hexdigest()] for k,v in f.items()}
f['inventario32.json']=json.dumps(tabla,separators=(',',':'))
buf=gzip.compress(json.dumps(f,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=9,mtime=0)
script=(here/'instalar.sh').read_text().replace('__CHECK__',hashlib.sha256(buf).hexdigest())
# Un único instalador también puede devolver el proyecto y sus pruebas para revisión.
import io,zipfile
raiz=here.parent
contenido=io.BytesIO()
admitidos={'codigo37','Curso23','Curso26','Ejemplo35.json','Experimento16','Experimento17','Muestras14','Pruebas19','Pruebas20','Pruebas21','LEEME.md','Laboratorio54','Laboratorio55','Laboratorio56','Laboratorio57','Laboratorio58','Laboratorio59','Laboratorio60','Laboratorio61','Laboratorio62','Laboratorio63','Laboratorio64','Laboratorio65','Laboratorio66','Laboratorio67','Laboratorio68','Laboratorio69','Laboratorio70','Laboratorio71','Laboratorio72','Laboratorio73','Pruebas73','README.md','RESULTADOS.md','ENTRENAMIENTO.md','PROFUNDIZACION.md','CONTEXTO.md','ESTRUCTURA.md','CHARLA.md','PLATICA.md'}
with zipfile.ZipFile(contenido,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for archivo in sorted(raiz.rglob('*')):
  r=archivo.relative_to(raiz)
  if r.parts[0] not in admitidos or not archivo.is_file() or archivo.is_symlink() or '__pycache__' in r.parts or archivo.suffix=='.pyc': continue
  info=zipfile.ZipInfo('FRANKY-73-ENTRENADO/'+r.as_posix(),(2026,12,22,0,0,0))
  info.create_system=3;info.external_attr=0o100600<<16
  z.writestr(info,archivo.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
raw=contenido.getvalue()
fuentes=base64.b64encode(raw).decode('ascii')
script=script.replace('__ZIP_HASH__',hashlib.sha256(raw).hexdigest()).replace('# __FUENTES73__','\n'.join('#@73 '+fuentes[i:i+120] for i in range(0,len(fuentes),120)))
assert script.endswith('\n__REVERSE_PAYLOAD__\n')and len('\n__REVERSE_PAYLOAD__\n')==21
import sys
destino=Path(sys.argv[1]) if len(sys.argv)>1 else raiz.parent
destino.mkdir(parents=True,exist_ok=True)
(destino/'FRANKY-73-ENTRENADO.zip').write_bytes(raw)
out=destino/'FRANKY-73-ENTRENADO.sh'
payload=base64.b64encode(buf).decode('ascii')
out.write_text(script+''.join(payload[i:i+120]+'\n' for i in range(0,len(payload),120)),encoding='utf-8')
out.chmod(0o700)
print(len(f),out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
