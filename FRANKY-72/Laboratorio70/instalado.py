"""Prueba del lanzador real con perfiles Linux desechables. Requiere OCR en inglés."""
import tempfile, json, os, hashlib, subprocess, sys
from pathlib import Path as P
instalador=P(sys.argv[1] if len(sys.argv)>1 else 'FRANKY-70.sh').resolve()
destino=P(sys.argv[2] if len(sys.argv)>2 else 'Pruebas70/instalado.json')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
datos=dict(instalador=sha(instalador),sistema='Linux · perfil temporal',sesiones=[])
with tempfile.TemporaryDirectory() as temporal:
 h=P(temporal)
 env=dict(HOME=temporal,PATH=os.environ['PATH'],XDG_DATA_HOME=str(h/'datos'),OPENCODE_DB='',REVERSE_DISTRO='local',LANG='C.UTF-8')
 desc=h/'storage/downloads'
 desc.mkdir(parents=True)
 r=h/'REVERSE'
 mesa=r/'mesa'
 perfil=r/'memoria/aprendizaje.json'
 # Separar intervenciones multilínea sin modificar el motor instalado.
 marca=h/'formato.cjs'
 marca.write_text(r'''if(process.argv[1]?.endsWith("reverse.mjs"))console.log=(...a)=>process.stdout.write(JSON.stringify(a.join(" "))+"\n")''')
 def uso(archivo,*args,turnos=[]):
  p=subprocess.run(['bash',str(archivo),*args],env=(dict(env,NODE_OPTIONS='--require='+str(marca)) if '--chat' in args else env),input='\n'.join([*turnos,'/salir','']),text=True,capture_output=True,cwd=h,timeout=90)
  assert p.returncode==0,(args,p.returncode,p.stdout[-1000:],p.stderr[-360:])
  return p.stdout
 sh=desc/instalador.name
 sh.write_bytes(instalador.read_bytes());sh.chmod(0o600)
 datos['inventario']=json.loads(uso(sh,'--aqui','--integridad').strip().splitlines()[-1])
 assert datos['inventario']['estado']=='coincide' and datos['inventario']['edicion']==70
 def hablar(nombre,*turnos):
  out=uso(r/'iniciar','--chat',turnos=turnos)
  assert 'Cerré FRANKY.' in out
  assert 'TypeError' not in out and 'ReferenceError' not in out
  a=[json.loads(x) for x in out.splitlines()[1:-1]]
  assert len(a)==len(turnos),(turnos,a)
  datos['sesiones'].append(dict(nombre=nombre,turnos=turnos,respuestas=a))
  return a
 sin=hablar('Control inicial','Mira c.png','¿Qué ves?','Aplica lo aprendido a panel.html como control.txt')
 assert 'centella' not in str(sin) and not (mesa/'control.txt').exists()
 uno=hablar('Forma y color','Mira a.png','La región 1 es una centella','Mira b.png','La región 1 es una centella','Mira c.png','¿Por qué?','/guardar61')
 assert 'círculo' in uno[-2] and 'centella' in uno[-2] and 'Región 1' in uno[-2]
 dos=hablar('Veo, calculo y distingo una hipótesis','Cuando te pregunte «qué te consta» me refiero a «cómo lo comprobaste»','Mira panel.png','¿Qué dice en la región 1?','Calcula la densidad','¿Qué te consta?','¿Y si duplico la masa?','¿Y si fueran 12 mL?','¿Y en la original?','Guarda el cálculo como lectura.txt','Aprende este trabajo como medir','/guardar61')
 for i,clave in [(2,'36'),(3,'4 g/mL'),(4,'÷'),(5,'8 g/mL'),(6,'3 g/mL'),(7,'4 g/mL'),(9,'Aprendí')]:assert clave in dos[i],dos[i]
 assert '4 g/mL' in (mesa/'lectura.txt').read_text()
 tres=hablar('Transferencia tras cerrar','Mira e.png','¿Cuántas centellas ves?','Aplica lo aprendido a cambio.html como calculo.txt','¿Qué te consta?','Crea trayecto.txt con "Energía cinética. Masa 8 kg. Rapidez 3 m/s."','Aplica lo aprendido a trayecto.txt como resultado.txt','¿Cómo quedó el resultado?','Crea nota.txt con "Ningún dato numérico"','Aplica lo aprendido a nota.txt como faltante.txt')
 assert '2 candidatos' in tres[1] and '5 g/mL' in tres[2] and 'SHA-256' in tres[3] and '36 J' in tres[6] and not (mesa/'faltante.txt').exists()
 assert '36 J' in (mesa/'resultado.txt').read_text()
 cuatro=hablar('Seleccionar sin inventar','Pasa c.png a gris como copia.png','Aprende este trabajo como desaturar','Aplica lo aprendido a e.png como mas.png','¿Cómo lo sabes?','Aplica lo aprendido a panel.html como ahora.txt','/guardar61')
 assert 'desaturar' in cuatro[2] and 'medir' in cuatro[4]
 cinco=hablar('Una lista y otra','Crea lista.txt con "uvas\\npan\\nuvas"','Lee lista.txt','Quita duplicados','Ordena las líneas','Guarda el resultado como orden.txt','Aprende este trabajo como organizar','/guardar61')
 seis=hablar('Lo aprendido con otras entradas','Crea serie.txt con "rosa\\nlila\\nrosa\\nazul"','Aplica organizar a serie.txt como flores.txt','¿Qué hiciste?','¿Qué te consta?','En flores.txt cambia "rosa" por "rojo" y guarda como colores.txt','¿Cómo quedó la copia?','¿Y el original?')
 assert (mesa/'flores.txt').read_text()=='azul\nlila\nrosa'
 assert (mesa/'colores.txt').read_text()=='azul\nlila\nrojo'
 externo=desc/'Mi captura.png';externo.write_bytes((P('Laboratorio61/escenas/cambio.png')).read_bytes())
 siete=hablar('Importación y lectura','Importa ~/storage/downloads/Mi captura.png como entrada.png','Mira entrada.png','Calcula la densidad','Recorta la región 1 como masa.png','Mira masa.png','¿Qué dice?')
 assert sha(externo)==sha(mesa/'entrada.png') and '45' in siete[-1] and '5 g/mL' in siete[2]
 ocho=hablar('Contradicción y suspensión','Mira c.png','La región 1 no es una centella','/guardar61')
 assert 'Suspendo' in ocho[1]
 nueve=hablar('Revisión tras reinicio','Mira e.png','¿Cuántas centellas ves?','Mira c.png','/nuevo','/trabajos61')
 assert 'podría ser' not in nueve[0] and 'No hay trabajos' in nueve[-1]
 diez=hablar('Comparar sin mezclar','Compara panel.png con cambio.png','¿Qué dato cambió?','¿Qué pasó con la densidad?','¿Cómo lo comprobaste?')
 assert '464' in diez[0] and '9 g' in diez[1] and '4 g/mL a 5 g/mL' in diez[2]
 guardado=json.loads(perfil.read_bytes())['trabajo61']
 assert len(guardado['metodos'])==3 and len(guardado['preguntas'])==1
 assert not any(x in str(guardado) for x in ['.png','trayecto','Energía','azul\\nlila','masa.png','.html','36 J','https://'])
 datos['trabajo61']=guardado
 datos['archivos']=[dict(nombre=p.name,sha256=sha(p),bytes=p.stat().st_size) for p in sorted(mesa.iterdir())]
 # Pausa y privacidad del chat instalado. No escribir ni abrir el documento solicitado.
 pausa=uso(r/'iniciar','--chat',turnos=['Mira c.png','/pausa','Crea prohibido.txt con "ensayo"','/reanuda','/trabajos61'])
 assert not (mesa/'prohibido.txt').exists() and 'No hay trabajos' in pausa,pausa
 datos['pausa']=True
 datos['turnos']=sum(len(z['turnos']) for z in datos['sesiones'])
 destino.write_text(json.dumps(datos,ensure_ascii=False,indent=2)+'\n')
 print(len(datos['sesiones']),'sesiones narradas,',datos['turnos'],'turnos y',len(datos['archivos']),'archivos comprobados.')
