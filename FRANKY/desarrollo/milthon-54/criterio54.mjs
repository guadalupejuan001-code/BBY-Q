// Rasgos semánticos de un turno. Los parámetros se entrenan con vectores
// desidentificados. El modelo local de correcciones nunca almacena una frase.
import {readFileSync} from 'node:fs'
export const normal54=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d%]+/gu,' ').trim().replace(/\s+/g,' ')
export const clases=['contrastar','aislar','transferir','revertir','aclarar','construir','pasar']
export const rasgos=[
 ['comparación',/\b(compar\w*|frente a|versus|vs|ventaja|rendimiento|que el anterior|cual (?:gana|rinde)|justa|equivalent\w*|parejo|mismo trabajo|mismas condiciones)\b/],
 ['marcador',/\b(indicador\w*|metric\w*|porcentaje|cobertura|promedio\w*|estadistic\w*|cifras?|contador\w*|cantidad|cuenta\w*|puntos?|numero|visitas|clics|tantos|doble|ranking|record|puntuacion\w*)\b|%/],
 ['objetivo',/\b(real\w*|resultad\w*|importa\w*|exito|termin\w*|tard\w*|tiempo|duracion|calidad|objetivo|ganam\w*|mejor\w*|empeor\w*|lent\w*|rapid\w*|ahorro|velocidad|rinde\w*)\b/],
 ['tensión',/\b(pero|aunque|a pesar|pese a|en cambio|sin embargo|mientras|aun asi|de verdad|sigue igual|ya gan\w*|igual que)\b/],
 ['variación',/\b(mas|menos|dobl\w*|aument\w*|redu\w*|sub\w*|baj\w*|creci\w*|cayo|distint\w*|diferent\w*|cada vez|mayor|menor)\b/],
 ['causa',/\b(causa\w*|provoc\w*|culp\w*|responsable\w*|influy\w*|efecto|por que|por cual|a que se debe|que lo hace|que lo orig\w*|origina\w*|motivo|como sabr\w*|averigu\w*|investig\w*|explica el|produj\w*|atribu\w*|afecta\w*)\b/],
 ['intervención',/\b(cambie|cambiamos|cambiaron|al cambiar|a la vez|al mismo tiempo|simultane\w*|tambien|dos cambios|dos cosas|dos factores|dos variables|al mismo dia|tras|desde que|coincid\w*|desde entonces|ambos|junt\w*)\b/],
 ['separación',/\b(aisl\w*|separ\w*|diagnos\w*|descart\w*|disting\w*|diferenci\w*|fall\w*|falla\w*|sospech\w*|hipotesis|depende de|depurar|detecto|descubr\w*|deb\w* a)\b/],
 ['alternativas',/\b(o (?:el|la|los|las|que|por|si|fue)|uno u otro|cual de|cual fue|cada un\w*|dos posibles)\b/],
 ['analogía',/\b(analog\w*|parec\w*|similar\w*|semejan\w*|equivalente|imagina\w*|como si|igual que|lo mismo que|me recuerda|funciona como|al estilo|tal como|metafor\w*|como un\w*|inspir\w*|imit\w*|replicar\w*|prestado|copiar\w*)\b/],
 ['traslado',/\b(traslad\w*|transfer\w*|llevar\w*|llevo|adapt\w*|aplic\w*|tomar\w* de|sacar\w* de|extrapol\w*|usar\w* (?:la |esa |esta )?(?:misma |idea|logica|tecnica|principio|regla|metodo|estrategia)|aprovechar\w*|convertir\w*|combinar\w*|importar\w*|reutiliz\w*|conect\w*|transform\w*|traducir\w*)\b/],
 ['estructura',/\b(mecanism\w*|principio\w*|equival\w*|patron\w*|sistema\w*|funciona\w*|se organiz\w*|estrategia\w*|idea de|coordin\w*|relacion\w*|en otro|forma de|organiza\w*)\b/],
 ['conservar',/\b(conserv\w*|guard\w*|respal\w*|sin perder|sin afectar|sin interrumpir|sin arriesg\w*|sin romper|sin borrar|sin dejar|sin parar|sin qued\w*|sin sacrificar|mantener|proteger|seguir us\w*|intact\w*|que ya|actual\w*|original|ya funciona\w*|sigue funcionando|lo anterior)\b/],
 ['retorno',/\b(revert\w*|reversib\w*|volver\w*|retom\w*|deshacer\w*|retroc\w*|regres\w*|vuelta atras|restaur\w*|marcha atras|recuper\w*|resortera|soltar|plan b|desandar|riesg\w*|si sale mal|si falla)\b/],
 ['sustitución',/\b(migr\w*|sustitu\w*|reemplaz\w*|despleg\w*|estrenar|pasar de|cambiar\w*|introduc\w*|nuev\w*|definitiv\w*|actualiz\w*|modific\w*|probar\w*|ensayar\w*)\b/],
 ['dato ausente',/\b(falta\w*|desconoz\w*|sin (?:saber|decir|indicar|especificar|mas datos|detalle\w*|informacion)|no (?:hay|tengo|se|sabemos|dice|dijeron|aclar\w*|indic\w*|especific\w*|mencion\w*|conozco|entiendo|explic\w*|sabemos) (?:si|que|como|cual|cuant\w*|dato\w*|nada|la|el|mas|a que|quien)|incomplet\w*|ambigu\w*|insuficien\w*|contradic\w*|contradig\w*|imprecis\w*|sin contexto|no queda claro|no esta claro|confus\w*)\b/],
 ['precisión',/\b(aclar\w*|precis\w*|que dato\w*|que pregunt\w*|preguntar\w*|que informacion|que necesito saber|basta\w*|detall\w*|refer\w*|a quien|no entiendo|que signific\w*|supong\w*|confirma\w*|cual es|podemos saber|dime exactamente|a que se ref\w*|interpreta\w*|cual de|no me explic\w*|no me queda|entiendes)\b/],
 ['obstáculo',/\b(no (?:tengo|tenemos|cuento|puedo|existe|hay|alcanza|dispongo|permite\w*|pueden|puede|consigo|se puede|encuentro|tiene\w*)|limitacion\w*|carez\w*|imposible|necesito (?:algo|una? (?:forma|manera|modo|sistema|metodo))|solo (?:tengo|dispongo|cuento|puedo|hay|tenemos)|a mano|manual\w*|sin (?:comprar|usar|poder|equipo|instalar|utilizar)|cada vez que)\b/],
 ['herramienta',/\b(herramient\w*|instrument\w*|artefact\w*|dispositiv\w*|programa\w*|sensor\w*|maquina\w*|automat\w*|mecanism\w*|utilidad|plantilla|aparat\w*|medidor\w*|aplicacion\w*|materiales|recurso\w*|interfaz|algoritm\w*|adaptador\w*)\b/],
 ['inventiva',/\b(invent\w*|crear\w*|creo la|creemos|dise[ñn]\w*|armar\w*|montar\w*|constru\w*|fabric\w*|improvis\w*|ingeni\w*|desarroll\w*|hacer (?:un|una|algo)|caser\w*|preparar\w*|como (?:hago|podria|puedo) (?:hacer|medir|registrar|detectar))\b/],
 ['cuantificación',/\d/],
 ['consulta',/\b(como|por que|que harias|que hago|pued\w*|ayud\w*|quiero|necesito|investiga|prueb\w*|dame|busco|quier\w*|quieres|resuelv\w*)\b/],
 ['saludo',/\b(hola|buenas|gracias|chiste|jajaja\w*|buenos dias|buenas noches|hasta luego|adios|descansa|que tal|que onda|cuentame|salud\w*)\b/],
 ['afecto',/\b(siento|triste\w*|agotad\w*|cansad\w*|feliz|emocion\w*|content\w*|desahog\w*|consejo\w*|escuch\w*|abraz\w*|animo|alegr\w*|acompana\w*|preocup\w*|duele|miedo|extrano|amigo|compan\w*)\b/]
]
export function vector54(s){
 const n=normal54(s)
 return rasgos.map(([k,r],i)=>Number(r.test(i===20?s:n)))
}
export function entrenar54(filas){
 const tabla=clases.map(()=>Array(rasgos.length+1).fill(0))
 for(let ep=0;ep<180;ep++){
  const g=tabla.map(t=>t.map(v=>-0.05*v))
  for(const [y,x] of filas){
   const v=[...x,1],p=tabla.map(t=>Math.exp(t.reduce((a,b,j)=>a+b*v[j],0))),t=p.reduce((a,b)=>a+b,0)
   for(let k=0;k<g.length;k++)for(let j=0;j<v.length;j++)g[k][j]+=v[j]*((y===k?1:0)-p[k]/t)
  }
  for(let k=0;k<g.length;k++)for(let j=0;j<g[k].length;j++)tabla[k][j]+=0.58*g[k][j]/filas.length
 }
 return tabla.map(t=>t.map(n=>+n.toFixed(7)))
}
let base
export function modelo54(){return base??=JSON.parse(readFileSync(new URL('./datos/milthon54.json',import.meta.url),'utf8'))}
export const nuevo54=()=>({version:1,estilo:'auto',ajustes:[],pruebas:0,aciertos:0})
export function cargarMilthon(p){
 if(p.revision54===undefined&&p.milthon54===undefined){p.revision54=1;p.milthon54=nuevo54()}
 const d=p.milthon54
 if(p.revision54!==1||!d||d.version!==1||Object.keys(d).length!==5||!['auto','directo','casual'].includes(d.estilo)||
  !Array.isArray(d.ajustes)||d.ajustes.length>48||d.ajustes.some(a=>!Array.isArray(a)||a.length!==2||!Number.isInteger(a[0])||!clases[a[0]]||!Array.isArray(a[1])||a[1].length!==rasgos.length||a[1].some(x=>x!==0&&x!==1))||
  ![d.pruebas,d.aciertos].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1e9)||d.aciertos>d.pruebas)
  throw Error('Perfil Milthon incompatible. Conservo la memoria anterior.')
}
export function elegir54(texto,p=nuevo54(),modelo=modelo54()){
 const v=vector54(texto)
 const puntos=modelo.pesos.map(a=>a.at(-1)+v.reduce((s,b,i)=>s+a[i]*b,0))
 let ajuste=false
 for(const [y,u] of [...p.ajustes].reverse()){
  const union=v.reduce((s,b,i)=>s+(b|u[i]),0)
  const sim=v.reduce((s,b,i)=>s+(b&u[i]),0)/(union||1)
  if(sim>=.72){puntos[y]+=sim===1?30:3*sim;ajuste=true;break}
 }
 const orden=clases.map((k,i)=>i).sort((a,b)=>puntos[b]-puntos[a])
 const indicios=rasgos.filter((_,i)=>v[i]).map(a=>a[0])
 const margen=puntos[orden[0]]-puntos[orden[1]]
 const eleccion=clases[orden[0]]
 const accion=!ajuste&&(!v.slice(0,20).some(Boolean)||eleccion==='pasar'||margen<.12)?'pasar':eleccion
 return {accion,alternativa:clases[orden[1]],margen,indicios,v,ajuste}
}
