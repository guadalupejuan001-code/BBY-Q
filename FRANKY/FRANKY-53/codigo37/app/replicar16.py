"""REVERSE IA 16. Reconstrucción sin red de cinco árboles del laboratorio."""
import argparse, hashlib, json, os, subprocess, tempfile, zipfile
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--origen',type=Path,default=Path(__file__).resolve().parent/'origen')
p.add_argument('destino',type=Path)
p.add_argument('--verificar',action='store_true',help='Cotejar una copia sin crearla')
a=p.parse_args()
base=a.origen.resolve()
def require(ok,detail):
 if not ok: raise ValueError('Inconsistencia en '+str(detail))
def digest(data):
 return hashlib.sha256(data).hexdigest()
# El instalador puede leer directamente la entrega sin abrir el resto del ZIP.
temp=None
if base.is_file():
 temp=tempfile.TemporaryDirectory()
 with zipfile.ZipFile(base) as paquete:
  base=Path(temp.name)
  for name,limit in [('manifiesto.json',800000),('Maquina129.zip',32000000),('prime.tree',80),('fuentes.sha256',4000)]:
   entry=paquete.getinfo('REVERSE/Experimento16/origen/'+name)
   require(entry.file_size<=limit,name)
   (base/name).write_bytes(paquete.read(entry))
elif (base/'origen').is_dir():base=base/'origen'
manifest=base/'manifiesto.json'
require(digest(manifest.read_bytes())=='76bc853a634ba0ecda7de96f3956f66e4288618161c4e8c8eeb943f8fc8e5c2e',manifest)
book=json.loads(manifest.read_bytes())
def git(root,*args,data=None):
 return subprocess.check_output(['git','-C',str(root),'-c','core.hooksPath=/dev/null','-c','core.autocrlf=false',*args],input=data,env={**{k:v for k,v in os.environ.items() if not k.startswith('GIT_')},'GIT_ALLOW_PROTOCOL':'file','GIT_CONFIG_GLOBAL':os.devnull,'GIT_CONFIG_NOSYSTEM':'1'}).decode().strip()
def validate(root):
 total=0
 for sub,d in book.items():
  repo=root/sub
  for rel,(mode,expected) in d['files'].items():
   path=repo/rel
   require(not path.is_symlink() and digest(path.read_bytes())==expected,path)
   require(bool(path.stat().st_mode&0o111)==(mode=='100755'),path)
   total+=1
  require(git(repo,'rev-parse','HEAD')==d['head'] and git(repo,'rev-parse','HEAD^{tree}')==d['tree'],sub)
  require(not git(repo,'status','--porcelain','--untracked-files=normal'),sub)
  print(sub,len(d['files']),'archivos',d['tree'])
 require(book['.']['tree']==(base/'prime.tree').read_text().strip()=='46eddb93cea036c954841a98bf782dd15b4fe821','Prime')
 checks=(base/'fuentes.sha256').read_text().splitlines()
 require(len(checks)==10,'huellas')
 for line in checks:
  h,f=line.split(maxsplit=1)
  require(book['deps/mundo-X' if f.startswith('deps/mundo-X/') else '.']['files'][f.removeprefix('deps/mundo-X/')][1]==h,f)
 print('COPIA_VERIFICADA',total,'archivos | 5 árboles | 10/10 huellas | Prime local',book['.']['head'])
def restore(dst):
 if dst.exists() or dst.is_symlink():raise FileExistsError('Usa un destino nuevo. Se conserva '+str(dst))
 dst.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory(dir=dst.parent) as tmp,zipfile.ZipFile(base/'Maquina129.zip') as z:
  root=Path(tmp)/'Prime'
  require(len(z.namelist())==sum(len(d['files']) for d in book.values()),'total')
  for sub,d in book.items():
   repo=root/sub
   repo.mkdir(parents=True,exist_ok=True)
   git(repo,'init','-q','--template=','--object-format=sha1')
   for rel,(mode,h) in d['files'].items():
    path=repo/rel
    entry=z.getinfo(path.relative_to(root).as_posix())
    require(entry.file_size<=4000000,path)
    data=z.read(entry)
    require(digest(data)==h,path)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(data)
    path.chmod(0o755 if mode=='100755' else 0o644)
   # Solo los archivos del registro. No se importan otras ramas, ganchos o remotos.
   git(repo,'--literal-pathspecs','add','-f','--pathspec-from-file=-','--pathspec-file-nul',data=b'\0'.join(k.encode() for k in d['files'])+b'\0')
   require(git(repo,'write-tree')==d['tree'],sub)
   require(git(repo,'hash-object','-t','commit','-w','--stdin',data=d['commit'].encode())==d['head'],sub)
   (repo/'.git'/'shallow').write_text(d['head']+'\n')
   git(repo,'update-ref','HEAD',d['head'])
  validate(root)
  if dst.exists():raise FileExistsError(dst)
  root.rename(dst)
if __name__=='__main__':
 try:(validate if a.verificar else restore)(a.destino.absolute())
 finally:
  if temp:temp.cleanup()
