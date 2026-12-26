import {readFileSync,writeFileSync} from 'node:fs';
const leer = v => JSON.parse(readFileSync(new URL('casos'+v+'.json',import.meta.url)));
const previo=leer('71');
const actual=leer('72');
const cambios=actual.map((c,i)=>{
  const p=previo[i];
  if(p.id!==c.id) throw Error(c.id);
  return {id:c.id,objetivo:c.meta,anterior:p.respuesta,actual:c.respuesta,acierto71:p.acierto,acierto72:c.acierto};
});
for(const fila of cambios) console.log(fila.id,fila.acierto71?'+':'-',fila.acierto72?'+':'-',fila.objetivo,'|',fila.anterior,...fila.anterior===fila.actual?[]:['→',fila.actual]);
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify(cambios,null,2)+'\n');
