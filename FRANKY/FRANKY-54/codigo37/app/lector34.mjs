// Lectura para el consumidor. El plan y los recorridos se generan en cada proyecto.
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const plan=JSON.parse(readFileSync(new URL('./contratos.json',import.meta.url),'utf8'));
function recorrer(x,path,i,visit) {
  if(i===path.length)return visit(x);
  if(x===null||typeof x!=='object')return x;
  const [op,k]=path[i];
  if(op==='lista') {
    if(Array.isArray(x))for(let j=0;j<x.length;j++)x[j]=recorrer(x[j],path,i+1,visit);
  }else if(op==='mapa') {
    for(const j of Object.keys(x))if(/^\p{Decimal_Number}+$/u.test(j))x[j]=recorrer(x[j],path,i+1,visit);
  }else if(Object.hasOwn(x,k)){
    x[k]=recorrer(x[k],path,i+1,visit);
  }
  return x;
}
function decimal(v){
  if(v===null)return v;
  if(typeof v!=='string'||!/^(0|-?[1-9]\d{0,19})$/.test(v))throw Error('Se requiere un decimal intacto.');
  const n=BigInt(v);
  if(n<-(1n<<63n)||n>=(1n<<64n))throw RangeError('Fuera de 64 bits');
  return n;
}
export function leer(archivo,texto){
  if(!Object.hasOwn(plan,archivo))throw Error('Archivo sin contrato');
  let obj=JSON.parse(texto);
  for(const rule of plan[archivo])obj=recorrer(obj,rule.ruta,0,decimal);
  return obj;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=process.argv[2]||fileURLToPath(new URL('./proyecto',import.meta.url));
  const safe=fileURLToPath(new URL('./lecturas',import.meta.url));
  let total=0,previos=0;
  for(const [file,paths] of Object.entries(plan)){
    const raw=readFileSync(join(!process.argv[2] && existsSync(join(safe,file)) ? safe:dir,file),'utf8').replace(/^\uFEFF/,'');
    const rows=file.endsWith('.jsonl')?raw.trim().split(/\r?\n/):[raw];
    const objects=rows.map(r=>leer(file,r));
    for(const p of paths){
      let count=0;
      for(const row of objects)recorrer(row,p.ruta,0,v=>{
        if(v!==null)count++;
        return v;
      });
      if(count!==p.evidencia.length)throw Error('Número de elementos inesperado en '+file);
      const seen=new Set();
      for(const [row,keys,wanted] of p.evidencia){
        let v=objects[row];
        const id=JSON.stringify([row,keys]);
        if(seen.has(id))throw Error('Ruta repetida en '+file);
        seen.add(id);
        for(const k of keys){
          if(!Object.hasOwn(v,k))throw Error('Falta una clave en '+file);
          v=v[k];
        }
        if(v!==BigInt(wanted))throw Error('Valor diferente en '+file+' '+id);
        previos+=Number(BigInt(Number(v))!==v);
        total++;
      }
    }
  }
  console.log(JSON.stringify({archivos:Object.keys(plan).length,total,antes:previos,despues:0}));
}
