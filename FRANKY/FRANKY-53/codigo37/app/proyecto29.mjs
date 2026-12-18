import {computar29,forma29,arbol29} from './formula29.mjs';
const codigoPy=`"""Operaciones enteras de precisión acotada. Sin dependencias externas."""
from collections import Counter
from itertools import groupby


def entero(v):
    if type(v) is not int or abs(v) > 9007199254740991:
        raise ValueError("Se necesita un entero exacto")
    return v


def secuencia(a, factor):
    estado = 0
    for x in a:
        estado = entero(entero(estado * factor) + x)
    return estado


def resolver(a):
    if not isinstance(a, list) or len(a) > 64 or any(type(x) is not int or abs(x) > 512 for x in a):
        raise ValueError("Se requieren de 0 a 64 enteros de magnitud máxima 512")
    return entero(@EXP@)
`;
const codigoJS=`function entero(v) {
  if (!Number.isSafeInteger(v)) throw new RangeError('Se necesita un entero exacto');
  return v===0 ? 0 : v;
}
function secuencia(a,factor){
  return a.reduce((s,x)=>entero(entero(s*factor)+x),0);
}
function moda(a) {
  const f=new Map();
  for (const x of a) f.set(x,(f.get(x)||0)+1);
  let mejor=0, veces=0;
  for (const [x,k] of f) if (k>veces) {veces=k; mejor=x}
  return mejor;
}
function racha(a) {
  let u=0,b=0;
  a.forEach((z,i)=>{u=i && z===a[i-1]?u+1:1;b=Math.max(u,b)});
  return b;
}
 export function resolver(a) {
  if (!Array.isArray(a)||a.length>64||Array.from(a).some(x=>!Number.isInteger(x)||Math.abs(x)>512)) throw new RangeError('Se requieren de 0 a 64 enteros de magnitud máxima 512');
  return entero(@EXP@);
}
`;
const py=['a[0] if a else 0','a[-1] if a else 0','len(a)','min(a, default=0)','max(a, default=0)','sum(a)','len(set(a))','sum(x%2==0 for x in a)','sum(x>0 for x in a)','sum(x<0 for x in a)','Counter(a).most_common(1)[0][0] if a else 0','sorted(a)[(len(a)-1)//2] if a else 0','sum(x*x for x in a)','sum(abs(x-y) for x,y in zip(a,a[1:]))','sum(x!=y for x,y in zip(a,a[1:]))','max((len(list(g)) for k,g in groupby(a)),default=0)','sum(i*x for i,x in enumerate(a,1))','max(a,default=0)-min(a,default=0)','sum(x<y for x,y in zip(a,a[1:]))','sum(x>y for x,y in zip(a,a[1:]))','sum(x if not i%2 else -x for i,x in enumerate(a))','sum(x*y for x,y in zip(a,a[1:]))','len(a)-len(set(a))','a.count(0)'];
const js=['a[0]??0','a.at(-1)??0','a.length','a.length?Math.min(...a):0','a.length?Math.max(...a):0','a.reduce((s,x)=>s+x,0)','new Set(a).size','a.filter(x=>x%2===0).length','a.filter(x=>x>0).length','a.filter(x=>x<0).length','moda(a)','a.slice().sort((x,y)=>x-y)[(a.length-1)>>1]??0','a.reduce((s,x)=>s+x*x,0)','a.slice(1).reduce((s,x,i)=>s+Math.abs(x-a[i]),0)','a.slice(1).filter((x,i)=>a[i]!==x).length','racha(a)','a.reduce((s,x,i)=>s+(i+1)*x,0)','a.length?Math.max(...a)-Math.min(...a):0','a.slice(1).filter((x,i)=>a[i]<x).length','a.slice(1).filter((x,i)=>a[i]>x).length','a.reduce((s,x,i)=>s+(i%2?-x:x),0)','a.slice(1).reduce((s,x,i)=>s+x*a[i],0)','a.length-new Set(a).size','a.filter(x=>x===0).length'];
function compilar(a,python){
 const [op,l,r,b]=a;
 if(op==='f')return '('+(python?py:js)[l]+')';
 if(op==='serie')return 'secuencia(a, '+l+')';
 const u=compilar(l,python),math=python?'':'Math.';
 if(op==='afin')return 'entero(entero('+r+' * '+u+') + ('+b+'))';
 if(op==='cuad')return 'entero('+u+' ** 2)';
 if(op==='abs')return math+'abs('+u+')';
 const v=compilar(r,python);
 if(op==='dist')return math+'abs(entero('+u+' - '+v+'))';
 if(op==='min'||op==='max')return math+op+'('+u+', '+v+')';
 return 'entero('+u+' '+op+' '+v+')'
}
const cliPy=`import csv
import json
import sys
from regla import resolver


def main(args):
    if args == ["--csv"]:
        salida = csv.writer(sys.stdout, lineterminator="\\n")
        salida.writerow(["fila", "resultado"])
        for i, row in enumerate(csv.reader(sys.stdin), 1):
            try:
                salida.writerow([i, resolver(list(map(int, row)))])
            except ValueError as error:
                raise ValueError(f"Fila {i} inválida") from error
    elif args == ["--lote"]:
        for linea in sys.stdin:
            print(json.dumps(resolver(json.loads(linea))))
    else:
        print(json.dumps(resolver(json.loads(args[0]) if args else json.load(sys.stdin))))


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except (TypeError, ValueError, OverflowError) as error:
        print(error, file=sys.stderr)
        raise SystemExit(2)
`;
const cliJS=`import { resolver } from './regla.mjs';
 import { readFileSync } from 'node:fs';
 import { createInterface } from 'node:readline';
try {
  const k=process.argv[2];
  if(k==='--lote'||k==='--csv'){
    let i=0;
    if(k==='--csv')console.log('fila,resultado');
    for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
      if(k==='--csv'){
        const v=line===''?[]:line.split(',').map(t=>{
          if(!/^[-+]?\\d+$/.test(t.trim()))throw new Error('Celda inválida');
          return Number(t);
        });
        console.log(++i+','+resolver(v));
      } else console.log(resolver(JSON.parse(line)));
    }
  } else console.log(resolver(JSON.parse(k??readFileSync(0,'utf8'))));
} catch(e){console.error(e.message);process.exitCode=2}
`;
const testPy=`import json
from pathlib import Path
from regla import resolver

casos = json.loads(Path(__file__).with_name("casos.json").read_text())
for x, y in casos:
    copia = x.copy()
    assert resolver(x) == y and copia == x
for v in [None, [None], "7", [True], [513], [1]*65]:
    try:
        resolver(v)
    except (ValueError, TypeError):
        continue
    raise AssertionError(v)
print("OK", len(casos))
`;
const testJS=`import { resolver } from './regla.mjs';
 import { readFileSync } from 'node:fs';
 import assert from 'node:assert/strict';
const casos=JSON.parse(readFileSync(new URL('./casos.json',import.meta.url),'utf8'));
for(const [x,y] of casos){
  const copia=x.slice();
  assert.equal(resolver(x),y);
  assert.deepEqual(x,copia);
}
for(const v of [null,[null],"7",[true],[513],Array(65).fill(1)])assert.throws(()=>resolver(v));
console.log("OK",casos.length)
`;
export function crearProyecto29(skill,lang='python'){
 const a=arbol29(skill.a),titulo=forma29(a),python=lang==='python';
 const muestras=[[],[0],[1],[-1],[3,1,4],[5,0,-3,5,2],[3,3,3],[-4,1,-1,2],[7,-2,4,-7],[9,4,2,-1],[9,-1,2,2,2,4],[-2,4,-6,1]];
 const casos=muestras.flatMap(x=>{try{return [[x,computar29(a,x)]]}catch{return []}});
 if(casos.length<4)throw Error('La fórmula excede la precisión segura con demasiadas entradas.');
 const fuentes={'regla.py':codigoPy.replace('@EXP@',compilar(a,true)),'regla.mjs':codigoJS.replace('@EXP@',compilar(a,false)),'cli.py':cliPy,'cli.mjs':cliJS,'pruebas.py':testPy,'pruebas.mjs':testJS};
 const index=casos.findIndex(([x])=>x.length>2),caso=casos[index<0?0:index],cmd=python?'python3 cli.py':'node cli.mjs',uso=cmd+" '"+JSON.stringify(caso[0])+"'";
 const guia=['# '+skill.nombre,'Fórmula aprendida · '+titulo,'Soporta Python 3.10+ y Node.js 18+. No requiere bibliotecas adicionales. Admite hasta 64 enteros entre −512 y 512. Un resultado intermedio fuera del rango de enteros exactos produce un error.','## Usar y probar','    '+uso+'\n    python3 pruebas.py\n    node pruebas.mjs\n    '+cmd+' --csv < ejemplo.csv\n    '+cmd+' --lote < ejemplo.jsonl','El ejemplo individual debe devolver '+caso[1]+'. El formato CSV de entrada acepta enteros decimales separados por comas, sin cabeceras ni comillas. Cada línea de JSONL es una lista. La salida de lote conserva el orden. Si hay una fila inválida, el proceso termina con código 2 y puede haber escrito filas previas.','Las listas vacías producen cero en cada característica básica. En empates de frecuencia se escoge el primer valor visto. La mediana inferior es el menor de los dos valores centrales. Las pruebas de ejemplo se generaron con el intérprete. Añade controles independientes del problema real antes de usarlo con otros datos.'].join('\n\n');
 const archivos={...fuentes,'casos.json':JSON.stringify(casos,null,2)+'\n','contrato.json':JSON.stringify({edicion:29,nombre:skill.nombre,a,formula:titulo,controles:skill.n},null,2)+'\n','ejemplo.csv':casos.map(t=>t[0].join(',')).join('\n')+'\n','ejemplo.jsonl':casos.map(t=>JSON.stringify(t[0])).join('\n')+'\n','README.md':guia+'\n'};
 return {id:skill.nombre,archivos,titulo,uso,fn:fuentes[python?'regla.py':'regla.mjs'],lang}
}
