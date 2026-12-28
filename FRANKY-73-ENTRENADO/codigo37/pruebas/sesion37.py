"""Ejercicio con el instalador distribuido y dos sesiones. Solo usa un HOME temporal."""
from pathlib import Path
import json,os,tempfile,subprocess,sys,hashlib
base=Path(__file__).resolve().parents[2]
nuevo=base/'FRANKY-70.sh'
previo=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None
def huella(p):return hashlib.sha256(p.read_bytes()).hexdigest()
with tempfile.TemporaryDirectory() as t:
 home=Path(t)/'prueba de X';home.mkdir()
 perfil=home/'REVERSE/memoria/aprendizaje.json'
 lanzador=home/'REVERSE/iniciar'
 env={**os.environ,'HOME':str(home),'XDG_DATA_HOME':str(home/'.local/share'),'OPENCODE_DB':''}
 def ejecutar(p,*args,entradas=()):
  out=subprocess.run(['bash',str(p),*args],input='\n'.join(entradas)+'\n',text=True,capture_output=True,env=env,timeout=45)
  assert not out.returncode,(out.returncode,out.stderr[:520],out.stdout[-450:])
  return out.stdout.replace(str(home),'(perfil temporal)')
 if previo:
  ejecutar(previo,'--aqui','--chat',entradas=['/ventana 180','/objetivo archivo | Revisar una maquetación | Crear un archivo | Verificar el tamaño','/salir'])
  ejecutar(lanzador,'--lote35',str(base/'Ejemplo35.json'))
  anterior=perfil.read_bytes()
  antes=json.loads(anterior)
  assert len(antes['destrezas35'])==6
 primer=ejecutar(nuevo,'--aqui','--chat',entradas=['¿Cómo te llamas?','/proposito','FRANKY, tengo una idea, pero no sé cómo hacerla realidad.','Quiero que mi barco sea una base autosuficiente','Mi tripulación será humana xD','Almacenamiento','Somos 6 personas y tenemos 500 GB para 30 días','Creo que generamos 2 GB por persona al día','¿Y si somos 10?','/salir'])
 assert all(t in primer for t in ['Soy FRANKY, edición 70','La tripulación es humana','360 GB','Faltarían 100 GB']),primer
 p=json.loads(perfil.read_bytes())
 if previo:
  assert (perfil.parent/'antes-de-70.json').read_bytes()==anterior
  assert all(p[k]==antes[k]for k in ['viaje35','destrezas35','memoria29','curiosidad35','tasks','topics'])
  assert p['flujo35']['puntos']==antes['flujo35']['puntos'] and p['flujo35']['minutos']==180
 actual=huella(perfil)
 demo=ejecutar(nuevo,'--aqui','--ensayo36')
 assert huella(perfil)==actual and 'wim' in demo
 segunda=ejecutar(lanzador,'--chat',entradas=['sigamos','Hoy medimos 18 GB','Corrijo, medimos 3 GB por persona al día','/investiga windows','/idea Quiero comparar los pasos de REVERSE Windows','Ponlo a prueba','/retomar-idea 1','/salir'])
 assert all(t in segunda for t in ['falló por 6 GB','Faltarían 40 GB','1/98','99/99','Notas usadas en el cálculo actual']),segunda
 x=json.loads(perfil.read_bytes())
 assert len(x['cuaderno36']['ideas'])==2 and x['cuaderno36']['actual']==1
 assert not any(n['tipo']=='resultado'for n in x['cuaderno36']['ideas'][0]['notas'])
 assert any(n['tipo']=='resultado'for n in x['cuaderno36']['ideas'][1]['notas'])
 assert p['flujo35']['puntos']+1==x['flujo35']['puntos']
 assert perfil.stat().st_mode&0o777==0o600
 integ=json.loads(ejecutar(lanzador,'--integridad'))
 assert integ['estado']=='coincide' and integ['edicion']==70 and x['revision39']==x['revision40']==x['revision41']==x['revision42']==x['revision43']==x['revision44']==x['revision45']==x['revision46']==x['revision47']==x['revision48']==x['revision49']==x['revision50']==x['revision51']==x['revision52']==x['revision53']==x['revision54']==x['revision55']==x['revision56']==x['revision57']==x['revision58']==x['revision59']==x['revision60']==x['revision61']==x['revision62']==x['revision63']==x['revision64']==x['revision65']==x['revision66']==x['revision67']==x['revision68']==x['revision69']==x['revision70']==1
 print(json.dumps(dict(instalador=huella(nuevo),previa=huella(previo) if previo else None,integridad=integ,reglas_anteriores=len(x['destrezas35']),perfil_previo_igual=bool(previo),puntos_extra=1,escenario_temporal=True,ideas=2,primer_chat=primer,segundo_chat=segunda),ensure_ascii=False,indent=2))

