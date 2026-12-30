"""Generar una lectura local de los juicios sin ejecutar FRANKY ni acceder a la red."""
from pathlib import Path
import json
import re
import sys
from html import escape
import markdown2

root = Path(__file__).resolve().parents[2]
base = root / "Pruebas73/platicar"
sello = sys.argv[1] if len(sys.argv) == 2 else "franky/entrega-claude"
if not re.fullmatch(r"[\da-f]{7,40}|franky/entrega-claude", sello):
    raise ValueError("Revisión de fuentes no válida")
url = "https://github.com/guadalupejuan001-code/BBY-Q/"
labels = {"platica": "Plática", "escucha": "Escucha", "contexto": "Contexto"}
def link(match):
    p = match[1]
    if p.startswith(("https://", "#")):
        return match[0]
    view = "tree" if p.endswith("/") else "blob"
    return f'href="{url}{view}/{sello}/FRANKY-73-ENTRENADO/{p}"'
def read(path):
    return json.loads(path.read_text("utf8"))
def porcentaje(x, n):
    return f"{100*x/n:.1f}".replace(".", ",") + " %"
def intervencion(r, punto, nombre):
    marca = "Cumple" if punto else "Falla"
    return f'<section class="b{punto}"><small>{nombre} · {marca}</small><p>{escape(r)}</p></section>'
def muestra(carpeta, ronda):
    resumen = read(base/carpeta/"resumen.json")
    html = []
    for k, v in resumen["lotes"].items():
        d = base/carpeta/k
        pares, juicio = (read(d/f"{f}.json") for f in ["pares", "juicio"])
        segundo = read(d/"segundaLectura.json") if ronda == 3 else None
        for meta, par in zip(v["detalle"], pares, strict=True):
            idx = meta["id"]
            j = next(a for a in juicio if a["id"] == idx)
            nueva = meta["actual"]
            vieja = "Y" if nueva == "X" else "X"
            win = meta["ganador"]
            title = {"anterior": "Gana la base", "actual": "Gana la revisión", "empate": "Empate"}[win]
            total = meta["turnos"]
            hs = [f'<details data-ronda="{ronda}" data-tema="{k}" data-gana="{win}"><summary>',
                  f'<span class="tema">{labels[k]} · {idx:02}</span><span>{escape(par["turnos"][0])}</span>',
                  f'<span class="puntos">{meta["antes"]}/{total} &nbsp;→&nbsp; {meta["ahora"]}/{total}<em>{title}</em></span></summary>',
                  f'<p class="motivo"><b>Juicio original</b> · Base {vieja}, revisión {nueva}<br>{escape(j["motivo"])}</p>']
            if segundo:
                j2 = next(a for a in segundo if a["id"] == idx)
                votos = "Empate" if j2["ganador"]=="=" else ("Gana la revisión" if j2["ganador"]==nueva else "Gana la base")
                hs.append(f'<p class="motivo segunda"><b>Segunda lectura · {votos}</b> · {sum(j2[vieja])}/5 → {sum(j2[nueva])}/5<br>{escape(j2["motivo"])}</p>')
            for t, user in enumerate(par["turnos"]):
                hs.append(f'<div class="frase">{t+1} · {escape(user)}</div><div class="doble">')
                hs.append(intervencion(par[vieja][t], j[vieja][t], "Base"))
                hs.append(intervencion(par[nueva][t], j[nueva][t], "Revisión"))
                hs.append('</div>')
                if segundo:
                    notas = ["cumple" if j2[k][t] else "falla" for k in [vieja,nueva]]
                    hs.append(f'<div class="lectura">Segunda lectura · Base {notas[0]} · Revisión {notas[1]}</div>')
            html.append(''.join(hs)+'</details>')
    return '\n'.join(html)

def bifurcaciones():
    contenido = []
    for d in read(base/"vivo/resumen.json")["detalle"]:
        carpeta = base/"vivo"/d["id"]
        i = d["i"]
        j = next(x for x in read(carpeta/"juicio.json") if x["id"] == i)
        sesion = read(carpeta/"sesion.json")["turnos"]
        turno = [p for p in sesion if p["situacion"] == i]
        titulo = escape(turno[0]["q"])
        g = d["ganador"]
        ganador = {"base":"anterior","nueva":"actual","empate":"empate"}[g]
        texto = {"base":"Gana la base","nueva":"Gana la revisión","empate":"Empate"}[g]
        indice = 2*["uno","dos","tres"].index(d["id"])+i
        html = [f'<details data-ronda="2" data-tema="vivo" data-gana="{ganador}"><summary><span class="tema">En vivo · {indice:02}</span><span>{titulo}</span><span class="puntos">{d["antes"]}/5 &nbsp;→&nbsp; {d["despues"]}/5<em>{texto}</em></span></summary>',
                f'<p class="motivo"><b>Juicio del interlocutor</b><br>{escape(j["motivo"])}</p>']
        for paso in range(1,6):
            html.append(f'<div class="frase">Turno {paso}</div><div class="doble">')
            for columna, rotulo in enumerate(["Base","Revisión"]):
                letra = d["nueva"] if columna==1 else ("Y" if d["nueva"]=="X" else "X")
                fila = next(p for p in turno if p["letra"]==letra and p["j"]==paso)
                html.append(f'<div class="rama"><b>{rotulo} · Persona</b><p>{escape(fila["q"])}</p>')
                html.append(intervencion(fila["r"], j[letra][paso-1], "FRANKY")+"</div>")
            html.append("</div>")
        contenido.append(''.join(html)+'</details>')
    return '\n'.join(contenido)

result = read(base/"final/resumen.json")["total"]
metrics = [(porcentaje(result[k], result[n]), tag, f'{result[k]} de {result[n]} {nombre}') for k, n, tag, nombre in [
 ("antes", "turnos", "Versión de partida", "respuestas"),
 ("ahora", "turnos", "Revisión final", "respuestas"),
 ("ganaAhora", "dialogos", "Preferida por el juez", "diálogos"),
 ("completosAhora", "dialogos", "Sin un turno fallido", "diálogos")]]
indicadores = ''.join(f'<div><small>{tag}</small><strong>{v}</strong>{detalle}</div>' for v, tag, detalle in metrics)
texto = (root/"PLATICA.md").read_text("utf8")
texto = str(markdown2.markdown(texto.split("\n",1)[1], extras=["tables", "fenced-code-blocks"]))
texto = re.sub(r'href="([^"]+)"',link,texto)
texto = texto.replace('<table>', '<div class="tabla"><table>').replace('</table>', '</table></div>')
doc = '''<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>FRANKY 73 · Seguir el hilo</title>
<style>
:root{--tinta:#132934;--line:#d0dbda;--teal:#00665e;--suave:#e8f5f0;--rojo:#934022}
*{box-sizing:border-box}body{margin:0;background:#faf9f5;color:var(--tinta);font:17px/1.55 system-ui,sans-serif}
header{background:#102d39;color:#fcf8ec;border-bottom:6px solid #68dcc2}
main,header>div{width:min(94%,1060px);margin:auto}header>div{padding:38px 0 30px}
.tag,small,.tema{font:700 .78rem/1.4 system-ui;letter-spacing:.045em;text-transform:uppercase}
.tag{color:#99f3cf}h1{font:500 clamp(40px,6vw,74px)/1.05 Georgia,serif;margin:.3em 0;letter-spacing:-.03em}
nav{display:flex;gap:25px;flex-wrap:wrap}a{color:var(--teal);text-underline-offset:.17em}nav a{color:#a5efdd}
#resumen{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:26px auto}
#resumen div{padding:1.4rem;background:white;border:1px solid var(--line);border-radius:12px;font-size:.9rem}
#resumen div:nth-child(2){background:#cff5e5}strong{color:var(--teal)}
#resumen strong{display:block;font-size:clamp(25px,4vw,42px);letter-spacing:-.04em}
h2{font:500 clamp(30px,4vw,40px)/1.16 Georgia,serif;letter-spacing:-.025em;margin:1.4em 0 .45em}
article{max-width:850px;margin:40px auto}article p,li{max-width:80ch}
select,input,button{font:inherit;padding:.6em .8em;border:1px solid #678781;color:var(--tinta);border-radius:9px;background:#fff;max-width:100%}
button{cursor:pointer;background:#133b43;color:white}button:hover{background:#145d57}
.barra{display:flex;gap:8px;flex-wrap:wrap;margin:18px auto}.tabla{overflow:auto}
table{width:100%;border-collapse:collapse;font-size:15px;background:#fff}td,th{padding:.6em;border-bottom:1px solid var(--line);text-align:left}th{background:#dff0ed}
pre{padding:1rem;overflow:auto;border-left:3px solid var(--teal);background:#eff2ee;font-size:14px}code{overflow-wrap:anywhere}
details{border-radius:9px;background:white;border:1px solid var(--line);margin-bottom:9px;overflow:hidden}
summary{display:grid;grid-template-columns:140px auto 154px;align-items:center;gap:12px;cursor:pointer;padding:16px 20px}
summary:hover,details[open] summary{background:#f1fbf6}.tema,.b1 small{color:var(--teal)}.tema:before{content:"＋ ";color:#366c69}details[open] .tema:before{content:"− "}
.puntos{font-weight:700;text-align:right;font-variant-numeric:tabular-nums}em{display:block;font:500 14px system-ui}
.rama{min-width:0;padding:12px;border-top:1px solid var(--line)}.rama b{font-size:.85rem;color:var(--teal)}.rama p{margin:.4em 0 .7em}.motivo{background:#fff5de;padding:16px;margin:10px 18px}.motivo.segunda{background:#e5eff7}.lectura{font-size:14px;color:#354e5e;padding:0 18px 14px}.doble{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 18px 16px}
.frase{padding:1rem 18px .5rem;font-weight:650}.doble section{padding:15px;border-radius:7px}.doble p{white-space:pre-wrap;margin:.45em 0 0}
.b0{background:#f8eeea}.b0 small{color:var(--rojo)}.b1{background:var(--suave)}
[id]{scroll-margin-block:20px}footer{margin:4rem auto}#contador{color:#3d615d;font-size:16px}
@media(max-width:760px){#resumen{grid-template-columns:1fr 1fr}#resumen div{padding:14px}summary{grid-template-columns:1fr}body{font-size:16px}.doble{grid-template-columns:1fr}.puntos{text-align:left}em{display:inline;padding-left:10px}}
@media print{nav,.barra,details:not([open]){display:none}body{font-size:12px}table{font-size:11px}}
</style>
<header id="inicio"><div><span class="tag">FRANKY IA 73 &nbsp; / &nbsp; Informe de conversación</span>
<h1>Seguir el hilo</h1><nav><a href="#conversaciones">Leer los diálogos</a><a href="#informe">Método y resultados</a></nav></div></header>
<main><div id="resumen">''' + indicadores + '''</div>
<p>Primer juicio del examen final a ciegas. En las tarjetas, las cifras y los colores reflejan ese juicio. Debajo de cada par figura una segunda lectura independiente. Cada agente juzgó dos respuestas al mismo mensaje, una por versión. La preferencia se decidió por diálogo completo.</p>
<h2 id="conversaciones">Leer las conversaciones</h2>
<p>Abre un diálogo para leer el juicio y comparar los turnos. En vivo los dos chats empiezan igual y después el interlocutor adapta lo que dice a cada versión. El primer número corresponde a la base y el segundo a la revisión seleccionada.</p>
<div class="barra">
<select id="ronda" aria-label="Ronda"><option value="3">Examen final</option><option value="2">Conversaciones en vivo</option><option value="1">Primera ronda</option></select>
<select id="tema" aria-label="Tema"><option value="">Todos los temas</option><option value="platica">Plática</option><option value="escucha">Escucha</option><option value="contexto">Contexto</option></select>
<select id="gana" aria-label="Ganador"><option value="">Todos los resultados</option><option value="anterior">Gana la base</option><option value="actual">Gana la revisión</option><option value="empate">Empate</option></select>
<input id="buscar" type="search" placeholder="Buscar una palabra" aria-label="Buscar en mensajes y juicios"><button id="expandir">Abrir todos</button></div>
<p id="contador" role="status"></p>
''' + muestra("final",3) + "\n" + bifurcaciones() + "\n" + muestra("examen",1) + '''
<article id="informe">''' + texto + '''</article><footer><a href="#inicio">Volver al principio</a></footer></main>
<script>
const id=s=>document.getElementById(s),ds=[...document.querySelectorAll('details')],keys=['ronda','tema','gana'],simple=t=>t.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')
function filtra(){
 const vivo=id('ronda').value==='2'
 if(vivo)id('tema').value=''
 id('tema').disabled=vivo
 let n=0
 for(const d of ds){
  d.hidden=keys.some(k=>id(k).value&&d.dataset[k]!==id(k).value)||!simple(d.textContent).includes(simple(id('buscar').value))
  if(!d.hidden)n++
 }
 id('contador').textContent=n+' diálogos visibles'
 id('expandir').textContent=ds.some(d=>!d.hidden&&!d.open)?'Abrir todos':'Cerrar todos'
}
for(const k of [...keys,'buscar'])id(k).addEventListener('input',filtra)
id('expandir').onclick=()=>{const abrir=ds.some(d=>!d.hidden&&!d.open);for(const d of ds)if(!d.hidden)d.open=abrir;filtra()}
for(const d of ds)d.addEventListener('toggle',filtra)
filtra()
</script></html>
'''
(base/"informe.html").write_text('\n'.join(s.rstrip() for s in doc.splitlines())+'\n','utf8')
