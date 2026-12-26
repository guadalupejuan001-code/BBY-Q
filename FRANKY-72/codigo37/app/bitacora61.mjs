// Recuperación por campos. Una pregunta acerca de una salida busca un recibo,
// una propiedad visual busca la medición, y un fallo nunca se transforma en éxito.
import {normal59 as norm} from './indice59.mjs'
import {huella61,breve61} from './metodo61.mjs'
import {mirar61} from './mirada61.mjs'
export function consulta61(q,d,eventos,leer){
 const t=eventos.at(-1)
 if(!t)return null
 const s=norm(q),palabras=s.split(' ')
 const hay=re=>palabras.some(w=>re.test(w))
 if(!hay(/^(?:como|que|donde|cuales|cual|cuanto|cuantos|cuando|por|porque|dime|puedes|pudiste|muestra|explica|explicame|recuerdas|confirmas|quedo|guardaste|salio|funciono|tienes)$/))return null
 const hayFallo=hay(/^(?:fall\w*|impidio|obstaculo|problema|error|fracaso|mal|pudiste|pudo|imposible|detuviste|detuvo|lograste|falta|necesitas)$/)
 const porque=hay(/^porque$/)||s.includes('por que')
 const ubicacion=hay(/^(?:donde|ubicacion|ruta|directorio|carpeta|abrirlo|encontrar\w*|localizar\w*)$/)
 const archivo=hay(/^(?:archivo|copia|texto|fichero|documento|version|original|informe|pagina|datos|imagen|captura|foto|recorte|edicion|lista|tabla|salida|enlace|trabajo|cambio)\w*$/)
 const salida=hay(/^(?:resultad\w*|copia|corregid\w*|version|archivo|guard\w*|descarg\w*|salida|export\w*|editad\w*|valor|obtuviste|quedo|escribiste|calculaste|produc\w*|gener\w*|creaste|salio|metodo|aplicar|aplicaste)$/)
 const prueba=hay(/^(?:comprob\w*|cotej\w*|evidencia|prueba|confi\w*|demuestr\w*|verific\w*|asegur\w*|seguro|sabes|cercior\w*)$/)
 const abrir=hay(/^(?:abr\w*|visit\w*|entraste|leiste|naveg\w*|mostr\w*|carg\w*|segui\w*|llev\w*|viniste|salt\w*|fuiste)$/)
 const destino=hay(/^(?:destino|origen|url|fuente|nombre|documento|archivo|pagina|lectura|imagen)$/)
 const referido=[...eventos].reverse().find(e=>e.recibo&&q.toLowerCase().includes(e.recibo.nombre.toLowerCase()))
 const elegido=referido||t
 if(t.fallo&&!referido&&(hayFallo||porque||prueba||salida||abrir||archivo))return t.resumen+' '+(t.sigue||'')
 if(d&&d.vista&&hay(/^(?:alto|ancho|largo|dimension\w*|pixeles|resolucion|taman[oa]|tamaño|tamano|mide\w*|medidas)$/)&&!hay(/^(?:region|cuadrado|rectangulo|zona|circulo|figura)$/)){
   return 'Medí '+d.vista.ancho+' px de ancho y '+d.vista.alto+' px de alto en '+d.nombre+'. En total son '+(d.vista.ancho*d.vista.alto)+' píxeles.'
 }
 if(d&&abrir&&destino&&!prueba&&!referido)return 'La entrada que tengo abierta es '+d.nombre+'. '+breve61(d.detalle,260)
 if(d?.pagina&&!referido&&!(elegido.recibo&&salida)&&hay(/^(?:enlaces?|links?|vinculos?|resultados?|destinos?)$/)&&!abrir){
    const a=d.pagina.enlaces
    return 'En '+d.nombre+' identifiqué '+a.length+' enlaces. '+a.slice(0,10).map((e,i)=>String(i+1)+'. '+breve61(e.texto,90)+' → '+(e.local?e.url:breve61(e.url.split('?')[0],100))).join(' · ')
 }
 if(elegido.recibo&&(salida||archivo||referido||ubicacion||prueba)){
   const r=elegido.recibo,ubicado='~/REVERSE/mesa/'+r.nombre
   if(ubicacion)return 'Guardé la copia en '+ubicado+'.'
   if(prueba)return elegido.prueba
   if(porque)return elegido.motivo||elegido.resumen
   if(hay(/^(?:valor|resultado|obtuviste|metodo|contiene|dice|quedo|guardaste|escribiste|aplicaste|aplicar|salio|cifra|calculaste|texto|lista|cuanto|dio)$/)){
     const b=leer(r.nombre)
     if(huella61(b)!==r.sha256)return 'El archivo de salida ha cambiado desde la verificación. Ábrelo otra vez para revisarlo.'
     return 'Esto quedó en '+ubicado+' · '+(/\.(png|jpe?g|webp)$/i.test(r.nombre)?mirar61(b,{ocr:false}).resumen:'«'+breve61(b.toString('utf8'),700)+'»')
   }
   return elegido.resumen
 }
 if(prueba&&t.prueba)return t.prueba
 if((archivo||salida)&&(porque||hayFallo))return t.motivo||t.prueba||t.resumen
 return null
}
