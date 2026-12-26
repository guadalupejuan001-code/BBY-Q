// Ejecutar desde la raíz del proyecto. La gramática genera pares mínimos
// y fija las respuestas antes de importar el motor bajo prueba.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

const entradas=[]
function ejemplo(familia,esperado,turnos,clave=''){
 entradas.push({id:entradas.length+1,familia,esperado,turnos,clave})
}
const preguntas=['¿Es un contraejemplo?','¿Eso refuta la regla?','¿Qué concluyes?']
for(const q of preguntas){
 for(const [lugar,objeto,rasgo] of [['la tienda','maleta','correa'],['la estación','bicicleta','luz'],['el garaje','moto','placa'],['la fábrica','prenda','marca'],['el puerto','caja','manija'],['el mercado','bolsa','cinta']]){
  for(const pref of ['','En '+lugar+', ']){
   for(const [grupo,contrario] of [['roja','amarilla'],['azul','verde']]){
    for(const neg of [false,true]){
     const regla=pref+(neg?'Ninguna':'Cada')+' '+objeto+' '+grupo+' lleva una '+rasgo+'.'
     for(const alcance of [grupo,contrario,''])for(const tiene of [true,false]){
      const hecho=['Vi una',objeto,alcance,tiene?'con':'sin',rasgo+'.'].filter(Boolean).join(' ')
      ejemplo('condición',!alcance?'falta':alcance!==grupo?'ajeno':tiene===neg?'refuta':'coincide',[regla,hecho,q])
     }
    }
   }
   for(const [estado,esperado] of [['Todas las','refuta'],['Algunas','parcial'],['Casi todas las','parcial']])
    ejemplo('cuantificador',esperado,[pref+estado+' '+objeto+'s son blancas.','Vimos una '+objeto+' negra.',q])
   for(const [ayer,hoy] of [['ayer','ayer'],['ayer','hoy'],['hoy','hoy']])
    ejemplo('momento',ayer===hoy?'refuta':'tiempo',[pref+ayer+' todas las '+objeto+'s eran blancas.',hoy+' vi una '+objeto+' negra.',q])
   for(const [c1,c2] of [['verde','verde'],['verde','roja'],['roja','verde'],['roja','roja']]){
    ejemplo('muestra',c1===c2&&c1==='verde'?'muestra':'refuta',['Sara cree que todas las '+objeto+'s '+(pref?('de '+lugar).replace(/^de el /,'del '):'del lote')+' son verdes.','Sacó una '+objeto+' '+c1+' y luego otra '+c2+'.','Todavía quedan '+objeto+'s dentro.',q])
   }
   for(const [hecho,esperado] of [['Vi una '+objeto+' roja.','refuta'],['Vi una '+objeto+' blanca.','coincide'],['Tal vez vi una '+objeto+' roja.','duda'],['Vi una '+objeto+' blanca y roja.','multiple'],['Vi una moneda roja.','ajeno']]){
    ejemplo('color',esperado,[pref+'Todas las '+objeto+'s son blancas.',hecho,q])
   }
  }
  for(const [color,otro] of [['azul','verde'],['verde','gris']]){
   const regla='En '+lugar+', cada '+objeto+' '+color+' lleva una '+rasgo+'.'
   ejemplo('escenario','ajeno',[regla,'En la plaza vi una '+objeto+' '+color+' sin '+rasgo+'.',q])
   ejemplo('escenario','refuta',[regla,'En '+lugar+' vi una '+objeto+' '+color+' sin '+rasgo+'.',q])
   ejemplo('escenario','falta',[regla,'Vi una '+objeto+' sin '+rasgo+'.',q])
   ejemplo('escenario','ajeno',[regla,'Nora vio una '+objeto+' '+otro+' sin '+rasgo+'.',q])
   ejemplo('atribución','falta',['Cada '+objeto+' '+color+' lleva una '+rasgo+'.','Vi una '+objeto+' sin '+rasgo+' '+color+'.',q])
   ejemplo('atribución','falta',['Ninguna '+objeto+' '+color+' lleva '+rasgo+'.','Vi una '+objeto+' con '+rasgo+' '+color+'.',q])
   ejemplo('escenario','duda',[regla,'Tal vez vi una '+objeto+' '+color+' sin '+rasgo+'.',q])
  }
  for(const [precio,moneda,fin] of [[3,'euros','coincide'],[4,'euros','refuta'],[3,'pesos','moneda']]){
   for(const inicial of [3,5]){
    ejemplo('precio corregido',fin,['Cada '+objeto+' cuesta 3 euros.','Vi una '+objeto+' que cuesta '+inicial+' euros.','Corrijo, cuesta '+precio+' '+moneda+'.',q])
   }
  }
  for(const [valor,unidad,sitio,esperado] of [[4,'euros',lugar,'refuta'],[3,'euros',lugar,'coincide'],[4,'pesos',lugar,'moneda'],[4,'euros','la plaza','lugar']]){
    ejemplo('precio',esperado,['En '+lugar+', cada '+objeto+' cuesta 3 euros.','En '+sitio+' vi una '+objeto+' que cuesta '+valor+' '+unidad+'.',q])
  }
 }
 for(const [rasgo,otro] of [['abierta','cerrada'],['encendida','apagada'],['seca','mojada'],['llena','vacía']]){
  for(const [nombre,extra] of [['cámara','luz'],['torre','bandera'],['caja','marca']]){
   for(const neg of [false,true]){
    ejemplo('alcance de estado','ajeno',[(neg?'Ninguna':'Cada')+' '+nombre+' '+rasgo+' lleva una '+extra+'.','Vi una '+nombre+' '+otro+(neg?' con ':' sin ')+extra+'.',q])
   }
  }
 }
 for(const [grupo,verbo,si,no] of [['faro','se encienden','se encendió','quedó apagado'],['portón','se abren','quedó abierto','se cerró'],['foco','se apagan','se apagó','quedó encendido'],['local','se cierran','quedó cerrado','se abrió']]){
  for(const lugar of ['norte','oeste','barrio'])for(const a of [true,false])for(const b of [true,false]){
   const otro=lugar==='barrio'?'centro':'sur'
   const plural=grupo==='portón'?'portones':grupo==='local'?'locales':grupo+'s'
   ejemplo('periodo','tiempo',['En el pueblo todos los '+plural+' '+verbo+' de noche.','De día el '+grupo+' del '+lugar+' '+(a?si:no)+' y el del '+otro+' '+(b?si:no)+'.',q])
   ejemplo('par',a&&b?'coincide':'refuta',['En el pueblo todos los '+plural+' '+verbo+' de noche.','Anoche el '+grupo+' del '+lugar+' '+(a?si:no)+' y el del '+otro+' '+(b?si:no)+'.',q],a&&b?'':a?'segundo.*'+otro:b?'primer.*'+lugar:'ambos')
  }
 }
 for(const [rol,rasgo] of [['alumno','mochila'],['invitado','corbata'],['vecino','bufanda']]){
  for(const persona of ['Lina','Mar','Rosa']){
   ejemplo('rectificación','retira',['En el jardín dicen que ningún '+rol+' lleva '+rasgo+'.','Vi a '+persona+' con '+rasgo+' y creí que era '+rol.slice(0,-1)+'a.','Me equivoqué, '+persona+' era una visitante.',q],persona)
  }
 }
}
for(const [clase,p,q] of [['tren','lleva carga','tiene permiso'],['quiosco','vende diarios','tiene licencia'],['edificio','recibe visitas','tiene timbre'],['camión','transporta arena','lleva lona']]){
 for(const lugar of ['el distrito','el pueblo','la ciudad'])for(const nombre of ['Pablo','Lola','Ana']){
  const sujeto='El '+clase+' de '+nombre+' '
  const regla='En '+lugar+', si un '+clase+' '+p+', '+q+'.'
  for(const [origen,destino,fin] of [[q,p,'inversa'],[p,q,'deduce'],['no '+p,'no '+q,'inversa'],['no '+q,'no '+p,'deduce']])
   ejemplo('implicación',fin,[regla,sujeto+origen+'.','¿Podemos asegurar que '+sujeto.replace(/^El /,'el ')+destino+'?'],destino)
 }
}
for(const [plural,unidad] of [['dados','dado'],['pinos','pino'],['drones','dron'],['libros','libro']]){
 for(const color of ['azul','verde','rojo','blanco'])for(const persona of ['Sol','Milo','Luz']){
  const regla='Todos los '+plural+' son negros.'
  const nombre=persona+' es un '+unidad+'.'
  const hecho=persona+' es '+color+'.'
  ejemplo('corrección','coincide',[regla,nombre,hecho,'Corrijo, '+persona+' es negro.','¿Qué concluyes?'],persona)
  ejemplo('corrección','refuta',[regla,nombre,hecho,'¿Y si fuera negro?','¿Y en el caso original?'],persona)
  ejemplo('corrección','conflicto',[regla,nombre,hecho,persona+' es negro.','¿Qué concluyes?'])
 }
}
const oraculos={
 conflicto:/dos versiones incompatibles/i,
 refuta:/hay un contraejemplo|(?:primer|segundo) caso contradice|ambos casos contradicen/i,
 coincide:/compatible con la regla|es compatible,|ambos casos coinciden/i,
 falta:/falta (?:saber|confirmar)|se limita a|necesito saber si/i,
 ajeno:/fuera del grupo|no pertenece/i,parcial:/no afirma que todos/i,
 duda:/observación incierta|necesito confirmar/i,multiple:/más de un color|único color/i,
 tiempo:/momentos distintos/i,moneda:/monedas son distintas/i,lugar:/lugares son distintos/i,
 muestra:/no demuestran.*quedan|quedan.*no demuestran/i,
 retira:/retiro.*(?:suposición|pertenencia)/i,
 inversa:/no (?:puedo|podemos) (?:asegurar|deducir|inferir)/i,
 deduce:/sí (?:puedo|podemos) (?:asegurar|deducir|inferir)/i
}
const firma=createHash('sha256').update(JSON.stringify(entradas)).digest('hex')
if(new Set(entradas.map(x=>JSON.stringify(x.turnos))).size!==entradas.length)throw Error('Historia duplicada')
const {sesion62}=await import(pathToFileURL(resolve(process.argv[2],'dialogo62.mjs')))
const informe={firma,casos:entradas.length,aciertos:0,positivosEsperados:0,falsosPositivos:0,porFamilia:{},fallos:[]}
for(const caso of entradas){
 const sesion=sesion62()
 const respuestas=caso.turnos.map(q=>sesion.turno(q,{}))
 const r=respuestas.at(-1)||''
 const positivo=caso.esperado==='refuta'
 const falsoPositivo=!positivo&&(oraculos.refuta.test(r)||caso.esperado==='inversa'&&oraculos.deduce.test(r))
 const acierto=!falsoPositivo&&oraculos[caso.esperado].test(r)&&(!caso.clave||new RegExp(caso.clave,'iu').test(r))
 const f=informe.porFamilia[caso.familia]??={casos:0,aciertos:0,falsosPositivos:0}
 f.casos++
 if(positivo)informe.positivosEsperados++
 if(falsoPositivo){f.falsosPositivos++;informe.falsosPositivos++}
 if(acierto){informe.aciertos++;f.aciertos++}
 else informe.fallos.push({...caso,respuestas,falsoPositivo})
}
writeFileSync(process.argv[3],JSON.stringify(informe,null,2)+'\n')
console.log({...informe,fallos:informe.fallos.length})
