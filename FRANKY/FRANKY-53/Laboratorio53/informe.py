"""Informe autónomo. Ejecutar desde la raíz de FRANKY-53."""
from pathlib import Path
import json,hashlib,re
from html import escape as h
from collections import defaultdict

base=Path('Pruebas53')
def datos(k):
    return json.loads((base/(k+'.json')).read_text())
def ac(d,v):
    return d['v'+str(v)]['resumen']['correctos']
def mostrar(t):
    return h(str(t or 'Sin respuesta.')).replace('\n','<br>')
def bloque(t):
    print('<p>'+t+'</p>')
def titulo(t):
    print('<h2>'+h(t)+'</h2>')
def resumen(nombre,d):
    n=d['v53']['resumen']['total']
    assert n==d['v52']['resumen']['total']
    print(f'<tr><th scope="row">{nombre}</th><td>{ac(d,52)}/{n}</td><td>{ac(d,53)}/{n}</td></tr>')
def tabla(t):
    print('<table><thead><tr><th>'+h(t)+'</th><th>52</th><th>53</th></tr></thead><tbody>')
def fin():
    print('</tbody></table>')
def dialogo(x,y):
    assert x['turnos']==y['turnos'] and x['id']==y['id']
    etiqueta='Acierto' if y['pasa'] else 'Fallo'
    clase='si' if y['pasa'] else 'no'
    print(f'<details><summary><b class="{clase}">{etiqueta}</b> · {h(str(y["id"]))} · {h(str(y["grupo"]).replace("_"," "))}</summary>')
    for q,u,v in zip(y['turnos'],x['salidas'],y['salidas'],strict=True):
        print(f'<div class="inter"><p><b>X</b> {mostrar(q)}</p><p class="old"><b>52</b> {mostrar(u)}</p><p><b>53</b> {mostrar(v)}</p></div>')
    print('</details>')
def pares(d):
    return list(zip(d['v52']['registros'],d['v53']['registros'],strict=True))
sha=hashlib.sha256(Path('FRANKY-53.sh').read_bytes()).hexdigest()
d=datos('final53')
archivos=['conocido','primera/reserva53','primera/historias','reserva53','historias']
c,primera,historias,repetida,relato=map(datos,archivos)
for x in [d,c,primera,historias,repetida,relato]:
    for v in [52,53]:
        resumen_v=x['v'+str(v)]['resumen']
        assert resumen_v['errores']==0 and resumen_v['correctos']==sum(bool(f['pasa']) for f in x['v'+str(v)]['registros'])
for a,b in [(primera,repetida),(historias,relato)]:
    assert a['huella']==b['huella'] and a['v52']['resumen']==b['v52']['resumen']
pruebas=dict(re.findall(r'^# (tests|pass|fail|skipped|cancelled) (\d+)$',(base/'instalacion/general.log').read_text(),re.M))
assert pruebas['tests']==pruebas['pass'] and pruebas['fail']=='0' and pruebas['skipped']=='0'
viaje=datos('encuentros')['resumen']
privacidad=datos('privacidad')
instalador=datos('instalacion/distribucion')
migracion=datos('instalacion/persistencia52')
assert all(a['sha256']==sha for a in [privacidad,instalador,migracion,datos('cortes'),datos('respaldo')])
print('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FRANKY 53 · Prueba de conversación</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f6f4;color:#102c37;font:16px/1.55 system-ui,sans-serif}main,header>div{max-width:940px;margin:auto;padding:26px clamp(16px,5vw,58px)}
header{background:#0d2c39;color:white;border-bottom:6px solid #12ad97}header>div{padding-top:42px;padding-bottom:34px}h1,h2,h3,summary{line-height:1.23;text-wrap:balance}h1{font-size:clamp(34px,6vw,56px);letter-spacing:-.035em;margin:12px 0 10px}h2{font-size:26px;letter-spacing:-.02em;margin:36px 0 13px}h3{margin:22px 0 10px}header p{max-width:660px;color:#dceae8;font-size:18px}.ceja{font-size:13px;color:#72ded1;font-weight:750;letter-spacing:.13em}p{margin:9px 0 14px}section{background:white;border:1px solid #d6e1df;border-radius:14px;padding:18px 20px;margin:0 0 22px}
section h2{margin:0 0 12px}.barra{margin:12px 0 18px;background:#e8efee;border-radius:4px;height:15px;overflow:hidden}.barra div{height:100%;background:#027c72}.barra .gris{background:#68818b}.linea{display:flex;justify-content:space-between;gap:6px;font-size:15px}table{width:100%;border-collapse:collapse;margin:18px 0 22px;background:white;font-size:15px}th,td{padding:11px 12px;border-bottom:1px solid #dae5e3;text-align:right}th:first-child{text-align:left;font-weight:550}td{font-variant-numeric:tabular-nums}thead{color:#fff;background:#184557}tr td:last-child{font-weight:700;color:#00685f}.si{color:#00695e}.no{color:#a73923}.nota,.old{font-size:14px;color:#48636d}details{margin:7px 0;border:1px solid #d6e0df;border-radius:8px;background:white}summary{padding:14px;cursor:pointer;font-size:15px}summary:hover{background:#e7efed}.inter{border-top:1px solid #d6e0df;padding:7px 15px;overflow-wrap:anywhere}.inter p{margin:9px 0}.inter b{display:inline-block;min-width:29px;color:#11695f}.old b{color:#647880}pre,code{font:14px/1.5 ui-monospace,monospace;overflow-wrap:anywhere;white-space:pre-wrap}pre{background:#132e38;color:#f3fffd;padding:16px;border-radius:9px}footer{margin-top:30px;border-top:1px solid #b6c9c8;padding-top:16px}a{color:#00665e}nav{display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:22px;font-size:14px}@media(max-width:480px){td,th{padding:10px 7px;font-size:14px}section{padding:15px}h2{font-size:23px}}@media print{body{background:white}section,table{break-inside:avoid}summary{font-size:12px}}
</style></head><body><header><div><span class="ceja">FRANKY 53 &nbsp; / &nbsp; 17 DIC 2026</span><h1>¿Qué entendió FRANKY?</h1>
<p>Dos versiones, las mismas preguntas y un perfil vacío en cada diálogo. La prueba decisiva usa cuarenta planes que se mantuvieron aparte durante el desarrollo.</p></div></header><main>
<nav><a href="#resultado">Resultado</a><a href="#revision">Correcciones</a><a href="#dialogos">Conversaciones</a><a href="#instalacion">Instalación</a></nav>''')
a,b=ac(d,52),ac(d,53)
assert d['v53']['resumen']['total']==40
print('<section id="resultado"><h2>Planes nuevos en el chat</h2>')
for v,num,clase in [(52,a,'gris'),(53,b,'verde')]:
    pct=f'{num*2.5:g}'.replace('.',',')
    print(f'<div class="linea"><b>FRANKY {v}</b> <span>{num} de 40 · {pct} %</span></div><div class="barra"><div style="width:{num*2.5}%" class="{clase}"></div></div>')
g=sum(not x['pasa'] and y['pasa'] for x,y in pares(d))
l=sum(x['pasa'] and not y['pasa'] for x,y in pares(d))
bloque(f'La edición 53 resolvió <b>{g} casos que fallaban en la 52</b>. En {l} casos la 52 acertó y la 53 falló. Quedaron {40-b} respuestas finales por resolver.')
print('<p class="nota">Cada caso vale un acierto como máximo. Una rúbrica automática analiza la última respuesta. Puede aceptar una explicación incompleta o rechazar una paráfrasis correcta. Este resultado describe una muestra breve de conversaciones diseñadas para la prueba.</p></section>')
tabla('Tipo de conversación')
grupos=defaultdict(list)
for x,y in pares(d):grupos[y['grupo']].append((x,y))
for nombre,filas in grupos.items():
    print(f'<tr><th scope="row">{h(nombre.replace("_"," ").capitalize())}</th><td>{sum(int(i["pasa"]) for i,j in filas)}/{len(filas)}</td><td>{sum(int(j["pasa"]) for i,j in filas)}/{len(filas)}</td></tr>')
fin()
print('<h2 id="revision">Qué cambió durante el desarrollo</h2>')
bloque('FRANKY puede seguir hasta ocho pasos, distinguir su orden de los requisitos obligatorios y preguntar cuando dos acciones coinciden. En una historia sigue cambios de lugar y de manos, conserva observaciones anteriores y distingue una negación de una ubicación conocida.')
tabla('Batería y momento')
for titulo_fila,z in [('Planes conocidos de la 52',c),('Otros planes · primer intento',primera),('Otros planes · tras revisión',repetida),('Objetos y lugares · primer intento',historias),('Objetos y lugares · tras revisión',relato)]:
    resumen(titulo_fila,z)
fin()
bloque('Usé los errores de las primeras pruebas para revisar las reglas de español. Los resultados tras la revisión miden la corrección de casos ya vistos. La evaluación independiente de arriba usa otras cuarenta conversaciones de planes. No hubo un segundo examen independiente de objetos.')
bloque('Las mejoras provienen de cambios en el código. Las conversaciones de prueba no demuestran aprendizaje autónomo, conciencia ni comprensión general del español.')
print('<h2 id="dialogos">Las 40 conversaciones nuevas</h2>')
bloque('Abre cada fila para comparar las respuestas completas. Los fallos de la 53 aparecen primero.')
for x,y in sorted(pares(d),key=lambda xy:xy[1]['pasa']):dialogo(x,y)
titulo('Otros ejemplos revisados')
for z in [repetida,relato]:
    for x,y in sorted(pares(z),key=lambda xy:xy[1]['pasa'])[:3]:dialogo(x,y)
print('<h2 id="instalacion">Pruebas y uso en Termux</h2>')
bloque(f'Pasaron {pruebas["pass"]} de {pruebas["tests"]} pruebas de software, incluidas comprobaciones generadas con 4.000 propuestas de requisitos y 400 entregas de objetos. En el control de colaboración con X se mantuvieron {viaje["v53"]} de {viaje["total"]} diálogos.')
bloque('En una instalación temporal de Linux la actualización desde la 52 mantuvo los campos anteriores, la copia de respaldo, las valoraciones y la fórmula R1. La prueba de reinicio dejó atrás los objetos y el plan. No aparecieron los cuatro nombres de prueba en la memoria. No hubo puntos adicionales. Falta comprobarlo en un teléfono físico.')
print('<pre>bash "$HOME/storage/downloads/FRANKY-53.sh" --chat</pre>')
bloque('Usa /ensayo53 para ver ejemplos aislados. /plan53 muestra los pasos y /escena recupera los objetos. /nuevo limpia ambos hilos. El historial de objetos admite 16 objetos con 16 observaciones recientes por objeto.')
print('<footer>El ZIP incluye las respuestas, las rúbricas, el código y las instrucciones en Laboratorio53/REPRODUCIR.md.<p class="nota">SHA-256 del instalador</p><code>'+sha+'</code></footer></main></body></html>')
