import {normal59 as n} from './indice59.mjs'
// Compara relatos de una prueba, sin confundir el relato con haberla ejecutado.
export function crearContraste64(){
 let meta='',valor='',fin='',edad=0,multiple=false
 function borrar(){meta='';valor='';fin='';edad=0;multiple=false}
 const limpiar=x=>x.trim().replace(/[.!?,;]+$/,'').replace(/^[«“"']|[»”"']$/gu,'').trim().normalize('NFC')
 function turno(q){
  if(++edad>6)borrar()
  const t=n(q)
  if(/\b(?:cambiando de tema|otra cosa|empieza de nuevo)\b/.test(t)){borrar();return null}
  if(/\b(?:cambi[eé]|modifique|cambiamos|modificamos) (?:dos|varias|ambas|muchas)\b/.test(t))multiple=true
  if(multiple&&/\b(?:debi[oa]|gracias|por|asegurar|fue|responsable|causa)\b/.test(t)&&/\b(?:solo|unicamente|exclusivamente|causa)\b/.test(t)&&/[?¿]/.test(q)){
   return {texto:'No puedes atribuir la mejora a un solo cambio. Modificaste varias cosas a la vez. Mantén las demás constantes, cambia una sola y repite la medición en las mismas condiciones.',datos:'Varias modificaciones simultáneas.',operacion:'examinar una atribución causal',prueba:'Falta aislar la variable. Tiempos distintos muestran una diferencia, pero pueden explicarla varios cambios.',estado:'pendiente'}
  }
  const pro=q.match(/\b(?:copia(?: de seguridad)?|respaldo|duplicado|backup)\b.{0,42}?\bpara\s+([^.!?]{3,160})/iu)
  if(pro){fin=limpiar(pro[1]);edad=0;return null}
  if(fin&&/\b(?:para que|por que|objetivo|proposito|finalidad)\b/.test(t)&&/\b(?:copi\w*|respaldo|duplicado|backup|lo hice)\b/.test(t))return {texto:'Hiciste esa copia para '+fin+'.',datos:'Propósito que indicaste al hacer la copia.',operacion:'recuperar la finalidad de una acción',prueba:'Recuperé el propósito que mencionaste después de «para». No abrí ni restauré archivos.',estado:'recuperado'}
  const esperanza=q.match(/(?:^|[.!?]\s*)(?:esperaba|esper[oó]|quer[ií]a|predigo|esper[aá]bamos|resultado esperado|mi predicci[oó]n)(?: que| es| era)?[ :]+(.{1,180}?)(?:[.]|[,;] (?:pero )?(?:obtuve|apareci[oó]|observ[eé]|sal[ií]o|recuper[eé])|$)/iu)
  if(esperanza&&!/[?¿]/.test(q)){
   const r=esperanza[1].match(/(?:recuperar|recuperaras|aparezca|devuelva|devolviera|salga|saliera|guardar|ver|recordar|mostrar|conservar|apareciera|leyera|encontrar|figurar|(?:la )?palabra|texto|cadena|nombre)\s+(?:(?:la|el) (?:palabra|texto|cadena|nombre) )?([«“"'][^»”"']+[»”"']|[\p{L}\p{N}_-]+)/iu)
   meta=limpiar(r?.[1]||esperanza[1]);valor='';edad=0
  }
  if(!meta)return null
  const v=q.match(/(?:^|[\s,;])(?:observ[eé]|med[ií]|aparec(?:e|i[oó])|se recuper[oó]|obtuve|obten[ií]|recuper[eé]|sale|sali[oó]|mostr[oó]|devolvi[oó]|el resultado fue|resultado observado|encontr[eé]|dio)(?: que)?[ :]+(?:(?:la|el) (?:palabra|texto|cadena|nombre) )?(.{1,160}?)(?:\s+(?:en (?:lugar|vez) del?|al (?:abrir|cerrar))\b|[.!?] |$)/iu)
  if(v&&!/[?¿]/.test(q)&&!/^que /.test(t)){valor=limpiar(v[1]);edad=0}
  if(!/\b(?:coincid\w*|cumpl\w*|diferencia|cuanto (?:falto|falta|sobr\w*)|pas[oó] la prueba|acert\w*|fue correcto|salio bien|era lo esperado|fue lo esperado)\b/.test(t)||(!/[?¿]/.test(q)&&!/^(?:coincid|se cumpl|que diferencia|cuanto|compara)/.test(t)))return null
  const pendiente=m=>({texto:m,operacion:'comparar lo previsto y lo observado',datos:meta,prueba:m,estado:'pendiente'})
  if(!valor)return pendiente('Espero '+meta+'. ¿Qué resultado observaste?')
  if(/\b(?:diferencia entre|es (?:la|el) diferencia de|comparacion entre)\b/.test(t)&&!/(?:esper|observ|previst|resultad|prueba|medicion|aciert)/.test(t))return null
  let datos='Esperabas «'+meta+'» y observaste «'+valor+'».'
  const re=/^(-?\d+(?:[.,]\d+)?)\s*(\p{L}+(?:\/\p{L}+)?)?$/u
  const a=meta.match(re),b=valor.match(re)
  if(a&&b){
   if((a[2]||'')!==(b[2]||''))return pendiente(datos+' Necesito las dos cantidades en la misma unidad para compararlas.')
   const x=Number(a[1].replace(',','.')),y=Number(b[1].replace(',','.')),delta=Number((x-y).toPrecision(13)),u=a[2]?' '+a[2]:''
   if(!Number.isFinite(delta)||Math.abs(x)>1e12||Math.abs(y)>1e12||Math.abs(y+delta-x)>1e-10)return pendiente('Necesito valores con una precisión comparable.')
   const texto=(delta===0?'Coinciden. La diferencia es 0':(delta>0?'Faltaron ':'Hubo un exceso de ')+Math.abs(delta))+u+'. '+datos
   return {texto,operacion:'medir la diferencia',datos,prueba:'Recompuse el valor previsto, '+y+(delta<0?' − ':' + ')+Math.abs(delta)+' = '+x+u+'. Los datos son los que me diste.',estado:'comprobado'}
  }
  if(!!a!==!!b||/\b(?:en (?:vez|lugar)|aunque|pero|o quizas|en realidad)\b/i.test(valor))return pendiente('Identifiqué «'+meta+'» como meta y «'+valor+'» como lectura. ¿Cuál fue el valor exacto que observaste?')
  const igual=meta===valor
  const m=Array.from(meta),z=Array.from(valor)
  let i=0
  while(i<m.length&&i<z.length&&m[i]===z[i])i++
  if(igual!==(i===m.length&&i===z.length))return pendiente('La comparación no fue concluyente.')
  return {texto:(igual?'Sí, se cumplió. ':'No se cumplió. ')+datos,operacion:'cotejar el texto esperado y el recuperado',datos,estado:'comprobado',prueba:(igual?'Coinciden los '+i+' caracteres.':'La primera diferencia aparece en la posición '+(i+1)+'.')+' Revisé el relato. No abrí el archivo ni ejecuté la prueba original.'}
 }
 return {turno,borrar}
}
