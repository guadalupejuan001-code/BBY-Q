// Archivos independientes. Las pruebas sólo imprimen resultados del código emitido.
import {conPruebas} from './emitir15.mjs';
export function archivo15(item){
 const src=conPruebas(item.programa,item.lenguaje,item.pruebas);
 if(item.lenguaje==='python'){
   const tmp=['    import json, sys','    if len(sys.argv) == 2:','        print(json.dumps(resolver(json.loads(sys.argv[1]))))','        raise SystemExit(0)'];
   if(!item.programa.ley)tmp.push(
   '    if len(sys.argv) == 4 and sys.argv[1] == "--csv":',
   '        import csv',
   '        with open(sys.argv[2], newline="", encoding="utf-8-sig") as archivo:',
   '            lector = csv.DictReader(archivo)',
   '            campo = sys.argv[3]',
   '            if not lector.fieldnames or lector.fieldnames.count(campo) != 1:',
   '                raise SystemExit("Elige una columna única del CSV")',
   '            datos = []',
   '            for fila in lector:',
   '                if len(datos) == 4096:',
   '                    raise SystemExit("Máximo de 4096 filas")',
   '                datos.append(int(fila[campo]))',
   '        print(json.dumps(resolver(datos)))',
   '        raise SystemExit(0)');
   tmp.push('    if len(sys.argv) != 1:','        raise SystemExit("Revisa los argumentos")');
   return src.replace('    casos = ',tmp.join('\n')+'\n    casos = ')
 }
 if(item.lenguaje==='js'){
    const i=src.indexOf('  const casos = ');
    return src.slice(0,i)+[
      '  if (process.argv.length === 3) {',
      '    console.log(JSON.stringify(resolver(JSON.parse(process.argv[2]))));',
      '  } else {',
      ...src.slice(i).trimEnd().slice(0,-1).trimEnd().split('\n').map(l=>'  '+l),
      '  }','}',''].join('\n')
 }
 return src
}
