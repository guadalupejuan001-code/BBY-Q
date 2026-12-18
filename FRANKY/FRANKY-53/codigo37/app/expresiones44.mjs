// Diccionario efímero de la práctica. Solo cambia el prefijo al comienzo
// de la frase. El resto de la entrada se somete al analizador habitual.
const campos={
 intencion:['intención','Mi intención es'], observacion:['observación','Observé que'],
 sensacion:['sensación','Siento'], impulso:['impulso','Me dan ganas de'],
 hipotesis:['hipótesis','Supongo que'], alternativa:['alternativa','Otra posibilidad es que']
}
const normal=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0])
const texto=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ')
const negacion=/\b(?:no|nunca|jamas|tampoco|nadie|sin|ningun[oa]?|olvida|corrijo|rectifico|pausa|escucha|escuchame|aprende|cierra|abre|ahora|dije|dijo|cito|cita|ejemplo|razon|ejecuta|franky)\b/
const contiene=(s,p)=>s===p||s.startsWith(p+' ')
export function glosario44(r,cmd,arg){
 const lista=r.giros44??[]
 if(cmd==='expresiones')return lista.length?lista.map(g=>'«'+g.frase+'» · '+campos[g.tipo][0]).join('\n'):'Esta práctica aún no tiene expresiones personales.'
 if(cmd==='olvidar'){
  const nueva=lista.filter(g=>g.clave!==normal(texto(arg)))
  if(nueva.length===lista.length)return 'No encontré esa expresión. Consulta /loto expresiones.'
  r.giros44=nueva
  return 'Olvidé la expresión. Las notas anteriores siguen intactas.'
 }
 const [campo,...palabras]=texto(arg).split(' '),tipo=normal(campo),frase=palabras.join(' '),clave=normal(frase)
 if(!Object.hasOwn(campos,tipo)||palabras.length<2||palabras.length>8||frase.length>64||!palabras.every(x=>/^\p{L}+$/u.test(x))||negacion.test(clave))
  return 'Usa un campo y un inicio de frase de 2 a 8 palabras, sin negaciones, órdenes ni citas. Ejemplo · /loto aprender impulso se me antoja'
 if(lista.some(g=>contiene(g.clave,clave)||contiene(clave,g.clave)))return 'Esa expresión coincide con otra. Consulta /loto expresiones y usa /loto olvidar con el texto que quieras retirar.'
 if(lista.length>=16)return 'Límite de 16 expresiones en esta práctica.'
 r.giros44=[...lista,{tipo,clave,frase}]
 return 'Durante esta práctica interpretaré «'+frase+'…» como '+campos[tipo][0]+'. Para quitarla usa /loto olvidar '+frase+'.'
}
export function traducir44(q,r){
 if(!r.giros44?.length||q.startsWith('/')||/[?¿«»“”"'‘’`\u0000-\u001f\u007f-\u009f]/u.test(q))return null
 const s=texto(q),n=normal(s)
 if(/\b(?:por ejemplo|estoy citando|es una cita|me dijo que|dame la razon|hazme caso|di que si|hazlo sin pensar|no lo cuestiones|porque yo lo digo)\b/.test(n))return null
 const g=r.giros44.find(g=>n.startsWith(g.clave+' '))
 if(!g)return null
 const resto=s.split(' ').slice(g.clave.split(' ').length).join(' ')
 if(!resto||resto.startsWith('/'))return null
 return campos[g.tipo][1]+' '+resto
}
