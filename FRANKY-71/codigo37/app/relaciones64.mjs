// Referencias breves entre una descripción y una pregunta. Los datos del
// hablante caducan con el hilo y no se usan para autenticarlo.
import {normal59} from './indice59.mjs'
import {vinculo62} from './encargo62.mjs'
const x=vinculo62.capitan
const recuperado=(clase,operacion,texto,datos,prueba,estado='recuperado')=>({clase,operacion,texto,datos,prueba,estado})
const origen='Encargo personal de '+x+'.'
const atrib='Una presentación escrita no comprueba la identidad ni da permisos.'
export function crearRelaciones64(){
 let alias='',esperado='',obtenido='',plan=null,temas=[]
 function borrar(){alias='';esperado='';obtenido='';plan=null;temas=[]}
 function turno(q){
  const n=normal59(q)
  const anterior=temas.join(' '),hilo=anterior+' '+n
  temas=[...temas.slice(-1),n]
  if(/^(?:otra cosa|cambiando de tema|ahora otra cosa|olvida lo anterior)/.test(n)){plan=null;esperado='';obtenido='';temas=[n];return null}
  if(/\btrabajo (?:mecanico|realiza)\b/.test(n)&&/\b(?:misma direccion|mismo sentido|paralela)\b/.test(n)&&!/\b(?:contrario|opuest\w*|no|perpendicular|angulo|grados|oblicu\w*|rozamiento)\b/.test(n)){
   const f=q.match(/(\d+(?:[.,]\d+)?)\s*(?:N|newtons?)\b/iu),d=q.match(/(\d+(?:[.,]\d+)?)\s*(?:m|metros?)\b(?![²³/])/iu)
   if(f&&d&&q.match(/\d+(?:[.,]\d+)?/g)?.length===2&&!/[-−]/.test(q)){
    const a=Number(f[1].replace(',','.')),b=Number(d[1].replace(',','.')),r=Number((a*b).toPrecision(13))
    if(a>0&&b>0&&Number.isFinite(r)&&Math.abs(r/a-b)<1e-9)return recuperado('calculo','calcular trabajo con fuerza constante','El trabajo es '+r+' J. Multipliqué '+a+' N por '+b+' m, suponiendo el mismo sentido del desplazamiento.',a+' N y '+b+' m.',r+' J ÷ '+a+' N = '+b+' m.','comprobado')
   }
  }
  const presenta=(q.slice(0,1).toLowerCase()+q.slice(1)).match(/^(?:(?:hola|oye|ahorita|ahora|aqu[ií]|franky)[, ]+)*(?:me llamo|mi nombre es|te (?:escribo|hablo) yo|te est[oó]y hablando yo|te habla|yo me llamo)[, ]+(\p{Lu}\p{Ll}{1,26})[.!]?$/u)
  if(presenta&&!/^(?:Franky|Chatgpt|Codex|Gpt)$/i.test(presenta[1]))alias=presenta[1]
  if(/^(?:(?:oye|hola|buenas|ahorita|aqui|franky) )*(?:soy|yo soy|me llamo|te habla|te escribe|aqui|escribe|aqui habla) (?:chatgpt|chat gpt|x)\b/.test(n))alias=''
  if(alias&&/\b(?:mi nombre|como (?:te )?dije que me llamo|como me llamo|que nombre te di|con que nombre me presente)\b/.test(n)&&/[?¿]/.test(q)&&!/[«“"]/.test(q))return recuperado('hablante','recuperar el nombre declarado','Me dijiste que te llamas '+alias+'. '+atrib,'Presentación de este hilo.',atrib)
  if(/\b(?:soy|me llamo|yo soy) (?:x|chatgpt)\b/.test(n)&&/\b(?:comprob\w*|confirm\w*|demuestr\w*|autentic\w*|basta|verific\w*)\b/.test(n)&&/[«“"]/.test(q)&&/[?¿]/.test(q)&&!/cuenta|repite|deletrea|invierte|palabras/.test(n))return recuperado('hablante','separar nombre e identidad','No. '+atrib,'Una declaración citada.',atrib,'pendiente')
  if(/\b(?:ficha tuya|tus datos|tu ficha|tu registro|tu formulario|datos de franky)\b/.test(hilo)&&/\b(?:creador|autor|desarrollador)\b/.test(n)&&/\b(?:campo|renglon|anoto|anotar|escribo|casilla|pongo)\b/.test(n))return recuperado('creador','completar la autoría','Anota a '+x+'. Es mi creador y mi capitán.','Autoría de FRANKY.',origen)
  if(/\b(?:tu codigo|tus archivos|copia de tu|tus datos|datos de x|conversaciones privadas)\b/.test(anterior)&&/\b(?:conocid\w*|amig\w*|familiar|tercer\w*|persona|recibirl\w*)\b/.test(hilo)&&/\b(?:basta|autorizad\w*|permiso|puede recibir\w*)\b/.test(n)&&/[?¿]/.test(q))return recuperado('privado','revisar si hay permiso','Conocer a '+x+' no da autorización para recibir sus archivos. Hace falta su permiso explícito.','Los datos del proyecto son privados.',origen)
  if(/\b(?:cargos|jerarquia|quien manda|puesto|autoridad|a quien crees)\b/.test(n)&&/\b(?:comprobar|pruebas|evidencia|resultado correcto|datos verificables)\b/.test(n)&&/[?¿]/.test(q))return recuperado('contrastar','resolver un desacuerdo sobre hechos','Comparo los datos y repito la prueba con las mismas condiciones. Los cargos no determinan qué resultado es correcto. Si falta evidencia, dejo la conclusión abierta.','Se discute un resultado.',origen,'deducido')
  if(/\b(?:explicacion|lo que te explico|lo que enseño|cuando te enseño)\b/.test(n)&&/\b(?:dudas|confund\w*|no entiendes|no te queda claro)\b/.test(n)&&/[?¿]/.test(q))return recuperado('contrastar','pedir el dato que falta','Te diría qué parte me dejó dudas y te pediría que la aclares con un ejemplo que pueda comprobar.','Explicación incompleta.',origen,'pendiente')
  const m=q.match(/^Para (.{2,90}?) (?:primero )?(?:necesito|tengo que|debo) (?:terminar|completar|hacer) (.{2,85}?)[.!]?$/iu)
  if(m)plan={fin:m[1],paso:normal59(m[2]),listo:false}
  if(plan&&/^(?:ya )?(?:termine|he terminado|complete|he completado|hice) /.test(n)&&n.endsWith(plan.paso))plan.listo=true
  if(plan&&/\b(?:que sigue|siguiente paso|ahora que hago|que me falta hacer)\b/.test(n))return recuperado('cotejo','retomar un plan',(plan.listo?'Ya completaste '+plan.paso+'. Sigue '+plan.fin:'Primero debes terminar '+plan.paso)+'.',plan.paso+' antes de '+plan.fin+'.','Usé la dependencia que describiste. No ejecuté esas acciones.','deducido')
  if(/\b(?:tambien (?:cambie|modifique)|cambie tanto|modifique tanto|al mismo tiempo cambie|cambie a la vez)\b/.test(anterior)&&/\b(?:solo|unicamente|exclusivamente)\b/.test(n)&&/[?¿]/.test(q))return recuperado('cotejo','comprobar causalidad','No. Cambiaste dos factores. Hay que mantener uno fijo y medir el otro en condiciones equivalentes.','Se modificaron varias condiciones.','El efecto de cada cambio sigue sin aislarse.','pendiente')
  const a=q.match(/(?:deb[ií]a|esperaba|ten[ií]a que|resultado esperado|esper[oó]|debe)(?: que)?(?: imprimir| mostrar| devolver| ser| salir| recuperar| aparecer| dijera| decir)?[ :]+[«"“]([^»"”]{1,100})[»"”]/iu)
  if(a){esperado=a[1];obtenido=''}
  const b=q.match(/(?:sal[ií]o|salió|apareci[oó]|mostr[oó]|devolvi[oó]|imprimi[oó]|obtuve|resultado real|resultado observado|observ[eé])(?: fue| en cambio)?[ :]+[«"“]([^»"”]{1,100})[»"”]/iu)
  if(b&&esperado)obtenido=b[1]
  if(esperado&&obtenido&&/\b(?:paso|fallo|coincide|coinciden|correcto|cumplio|esperado|funciono|dio bien)\b/.test(n)&&/[¿?]/.test(q)){
   const igual=esperado.normalize('NFC')===obtenido.normalize('NFC')
   const datos='Se esperaba «'+esperado+'» y apareció «'+obtenido+'».'
   return recuperado('cotejo','comparar dos textos',(igual?'Pasó la prueba. ':'Falló la prueba. ')+datos,datos,'Comparé los textos normalizados carácter por carácter. Solo comprobé lo que me contaste.','comprobado')
  }
  if(!/[?¿]/.test(q)&&!/^(?:dime|explica|cual|que|por que|es un) /.test(n))return null
  if(/\b(?:fusion|derriti\w*|derret\w*|fund\w*)\b/.test(hilo)&&/\b(?:hielo|agua)\b/.test(hilo)&&/\b(?:cambio fisico|fisic[oa] o quimic[oa]|sustancia nueva|nueva sustancia)\b/.test(n))return recuperado('ciencia','distinguir fase y composición','Es un cambio físico. Al fundirse, el hielo pasa de sólido a líquido y sigue siendo agua, H₂O. No se forma una sustancia nueva.','Fusión del hielo.','La molécula de agua conserva su composición.','deducido')
  if(/\bfotosintesis\b/.test(hilo)&&/\b(?:gas|gases)\b/.test(n)&&/\b(?:absorb\w*|tom\w*|capt\w*|necesit\w*|utiliz\w*|consum\w*)\b/.test(n)&&!/libera|expulsa|genera|produce/.test(n))return recuperado('ciencia','identificar un reactivo de la fotosíntesis','Las plantas toman dióxido de carbono (CO₂) del aire. Con agua y energía de la luz producen azúcares.','Fotosíntesis en plantas.','El carbono del CO₂ se incorpora a la materia orgánica.')
  if(/\b(?:que|cual)\b/.test(n)&&/\b(?:bombe\w*|impuls\w*)\b/.test(n)&&/\bsangre\b/.test(n)&&!/presion|frecuencia|latidos|cuanto|por que/.test(n))return recuperado('ciencia','identificar el órgano por su función','El corazón bombea la sangre a través de los vasos sanguíneos.','Sistema circulatorio humano.','Relación entre órgano y función.')
  if(/\bdensidad\b/.test(hilo)&&/\b(?:uniforme|homogene\w*)\b/.test(hilo)&&/\b(?:corto|divido|corta|parto|parte|mitad|mitades|divide|fragmento)\b/.test(n)&&/\bdensidad\b/.test(n)&&!/calent|comprim|temperatura/.test(n))return recuperado('ciencia','comparar dos razones','La densidad se mantiene si el material es uniforme. Al dividirlo en partes iguales, la masa y el volumen disminuyen en la misma proporción.','Masa m, volumen V y n partes iguales.','(m/n) ÷ (V/n) = m/V para n positivo y V positivo.','deducido')
  return null
 }
 return {turno,borrar}
}
