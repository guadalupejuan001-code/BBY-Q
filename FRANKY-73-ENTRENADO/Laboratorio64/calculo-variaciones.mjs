// Ensayo reproducible del módulo. Las fórmulas y los valores esperados
// aquí se calculan sin invocar ninguna función matemática de la aplicación.
import {crearCalculo64} from '../codigo37/app/calculo64.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const semilla=Number(process.argv[2]||64701)
assert.ok(Number.isSafeInteger(semilla)&&semilla>0&&semilla<2147483647)
let estado=semilla
function azar(n){estado=(estado*48271)%2147483647;return estado%n}
const elige=xs=>xs[azar(xs.length)]
const familias={},fallos=[],vistos=new Set()
let turnos=0,total=0
const bien=v=>Math.abs(v)<=1e-8
function caso(familia,qs,re,v){
 const f=familias[familia]??={total:0,correctos:0}
 const clave=JSON.stringify(qs)
 if(vistos.has(clave))return
 vistos.add(clave)
 total++;turnos+=qs.length;f.total++
 const salida=qs.map(crearCalculo64().turno).at(-1)
 const m=salida?.texto.match(re)
 const n=m&&Number(m[1])
 if(salida?.estado==='comprobado'&&salida.prueba&&m&&Number.isFinite(n)&&bien((n-v)/Math.max(1,Math.abs(v))))f.correctos++
 else fallos.push({familia,qs,patron:re.source,v,salida})
}
for(let i=0;i<50;i++){
 const a=2+azar(65),b=2+azar(60),k=2+azar(19),p=1+azar(95)
 const piezas=elige(['telas','cintas','tazas','canicas','fichas'])
 const [c,d]=elige([['rojas','azules'],['blancas','negras'],['verdes','amarillas']])
 caso('grupos',['En el mercado contamos '+a+' '+piezas+' '+c+' y '+b+' '+d+'.','¿Cuántas '+piezas+' hay en total?'],new RegExp('hay (\\d+) '+piezas),a+b)
 caso('retorno',[k+' '+piezas+' iguales cuestan '+a*k+' pesos. ¿Cuánto vale cada una?','¿Cómo es el cielo?',elige(['Volviendo','Regresando'])+' a las '+piezas+', ¿cuánto pagaría por '+b+'?'],/cuestan (\d+) pesos/,a*b)
 caso('porcentaje',['Calcula el '+p+' % de '+a*b+'.','¿Y el '+k+' % de esa misma cantidad inicial?'],/= ([\d.]+)\.$/,a*b*k/100)
 caso('producto y resta',['¿Cuánto es '+a+' por '+b+'?','Si al resultado le quito '+k+', ¿cuánto queda?'],/= (-?\d+)\./,a*b-k)
 caso('fracción',['¿Cuánto es '+k+'/'+b+' en decimal?', '¿Y como porcentaje?'],/(?:=|≈) ([\d.]+) %/,100*k/b)
 const y=azar(41)-20,s=azar(2)?1:-1
 caso('ecuación',['En la ecuación '+k+'x '+(s>0?'+':'-')+' '+a+' = '+(k*y+s*a)+', ¿cuánto vale x?'],/x = (-?\d+)\./,y)
 caso('sustitución',['Me salió '+y+' al resolver '+k+'x + '+b+' = '+(k*y+b)+'.','¿Puedes comprobarlo sustituyendo el '+y+'?'],/cumple.* × -?\d+ \+ \d+ = (-?\d+)\./,k*y+b)
 caso('triángulo',['Un triángulo tiene base '+a+' cm y altura '+b+' cm. Calcula el área.', 'Conserva la base y cambia la altura a '+k*10+' mm. ¿Cuál es su área?'],/área es ([\d.]+) cm²/,a*k/2)
 caso('rectángulo',['Un rectángulo mide '+a+' m de largo y '+b+' m de ancho. Calcula su área.','¿Y el perímetro?'],/perímetro es (\d+) m/,2*(a+b))
 caso('fracción de un grupo',['Hay '+a*5+' deportistas. Dos quintas partes ganaron medallas.', '¿Cuántos deportistas ganaron medallas?'],/Son (\d+) deportistas/,2*a)
 caso('comparación',['El encargado anunció '+(a+b)+' piezas.','Al abrir la caja encuentro '+b+' piezas.','¿Cuántas faltan?'],/Faltan (\d+) piezas/,a)
 caso('tiempos',['Antes tardaba '+a+' minutos y ahora '+a*k+' segundos.', '¿Qué porcentaje del tiempo inicial ahorramos?'],/ahorró el ([\d.]+) %/,100*(60-k)/60)
 caso('rapidez',['Una moto recorrió '+a*b+' km en '+b+' horas.', '¿Cuál fue su rapidez media?', '¿Cuánto es eso en metros por segundo?'],/Me da ([\d.]+) m\/s/,a*1000/3600)
 caso('energía',['Una piedra de '+a+' kg viaja a '+b+' m/s. Calcula su energía cinética.', '¿Y si se duplica la rapidez?'],/Me da ([\d.]+) J/,2*a*b*b)
 caso('corriente',['¿Qué corriente hay con '+k+' ohmios y '+a*k+' voltios?', '¿Y si aplico '+b*k+' voltios a esa misma resistencia?'],/Me da ([\d.]+) A/,b)
 caso('densidad',['La masa es de '+a*b+' g y el volumen '+b+' mL.', '¿Cuál es la densidad?', '¿Y si el volumen aumenta en '+k+' mL?'],/sería ([\d.]+) g\/mL/,a*b/(b+k))
}
const resumen={semilla,canal:'crearCalculo64',criterio:'Última respuesta comprobada con prueba no vacía, patrón de salida, valor y unidad aplicable. Variaciones repetidas descartadas.',total,turnos,correctos:total-fallos.length,familias}
console.log(resumen)
writeFileSync(new URL('../Pruebas64/calculo-'+semilla+'.json',import.meta.url),JSON.stringify({...resumen,fallos},null,2)+'\n')
