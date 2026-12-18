import {plan18,describir18,resolverDatos18} from './registros18.mjs';
const q=x=>JSON.stringify(x).replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
function agregacionPy(op){
 const f={
  cantidad:'return len(valores)',
  lista:'return valores',
  unicos:'vistos = set()\nresultado = []\nfor v in valores:\n    clave = (type(v), v)\n    if clave not in vistos:\n        vistos.add(clave)\n        resultado.append(v)\nreturn resultado',
  primero:'return valores[0] if valores else None',ultimo:'return valores[-1] if valores else None',
  min:'return min(numeros)',max:'return max(numeros)',rango:'return entero(max(numeros) - min(numeros))',
  mediana:'numeros.sort()\ni = len(numeros) // 2\nif len(numeros) % 2:\n    return numeros[i]\nreturn entero(numeros[i-1] + numeros[i]) / 2',
  suma:'total = 0\nfor n in numeros:\n    total = entero(total + n)\nreturn total',
  media:'total = 0\nfor n in numeros:\n    total = entero(total + n)\nreturn total / len(numeros)',
  cambio:'return entero(numeros[-1] - numeros[0])',
  avance:'for previo, actual in zip(numeros, numeros[1:]):\n    if actual < previo:\n        raise ValueError("El contador retrocedió")\nreturn entero(numeros[-1] - numeros[0])'
 };
 return (['cantidad','lista','unicos','primero','ultimo'].includes(op)?'':'if not valores:\n    return '+(op==='suma'?'0':'None')+'\nnumeros = [entero(v) for v in valores]\n')+f[op];
}
function python(p){
 const str=['# Generado por FRANKY, módulo 18. Lee una lista JSON por la entrada estándar.','import json','import sys','','',
 'def entero(n):','    if type(n) is not int or abs(n) > 9007199254740991:','        raise ValueError("Se requiere un entero exacto")','    return n','','',
 'def leer(fila, ruta):','    valor = fila','    for clave in ruta.split("."):','        if not isinstance(valor, dict) or clave not in valor:','            raise ValueError("Falta el campo " + ruta)','        valor = valor[clave]','    if type(valor) is int:','        return entero(valor)','    if valor is None or type(valor) is bool:','        return valor','    if isinstance(valor, str) and len(valor.encode("utf-16-le", "surrogatepass")) <= 4096:','        return valor','    raise ValueError("Valor no admitido en " + ruta)','','',
 'def resumir(valores):','    '+agregacionPy(p.op).replaceAll('\n','\n    '),'','',
 'def resolver(filas):','    if not isinstance(filas, list) or len(filas) > 10000:','        raise ValueError("Se admiten hasta 10000 filas")','    seleccion = []','    for fila in filas:','        if not isinstance(fila, dict):','            raise ValueError("Se requiere un objeto por fila")'];
 if(p.filtro){
  const {ruta,cmp,valor}=p.filtro;
  str.push('        dato = leer(fila, '+q(ruta)+')');
  if(cmp==='='||cmp==='!='){
   const lit=valor===null?'None':valor===true?'True':valor===false?'False':q(valor);
   str.push('        referencia = '+lit,'        coincide = type(dato) is type(referencia) and dato == referencia','        if '+(cmp==='='?'not ':'')+'coincide:','            continue');
  }else str.push('        if not (entero(dato) '+cmp+' '+valor+'):','            continue');
 }
 str.push('        seleccion.append(fila)');
 if(p.orden)str.push('    seleccion.sort(key=lambda f: entero(leer(f, '+q(p.orden)+')))');
 const dato=p.campo?'leer(fila, '+q(p.campo)+')':'1';
 if(!p.grupo)str.push('    return resumir(['+dato+' for fila in seleccion])');
 else str.push('    grupos = {}','    for fila in seleccion:','        grupo = leer(fila, '+q(p.grupo)+')','        clave = (type(grupo), grupo)','        grupos.setdefault(clave, []).append('+dato+')','    return [','        {"grupo": grupo, "resultado": resumir(valores)}','        for (_, grupo), valores in grupos.items()','    ]');
 str.push('','','if __name__ == "__main__":','    resultado = resolver(json.load(sys.stdin))','    print(json.dumps(resultado, ensure_ascii=False, allow_nan=False))','');
 return str.join('\n');
}
function agregacionJS(op){
 const f={
  cantidad:'return valores.length;',lista:'return valores;',unicos:'return [...new Set(valores)];',primero:'return valores.length ? valores[0] : null;',ultimo:'return valores.length ? valores.at(-1) : null;',
  min:'return Math.min(...valores);',max:'return Math.max(...valores);',rango:'return entero(Math.max(...valores) - Math.min(...valores));',
  mediana:'const orden = valores.slice().sort((a, b) => a - b);\nconst i = Math.floor(orden.length / 2);\nreturn orden.length % 2 ? orden[i] : entero(orden[i-1] + orden[i]) / 2;',
  suma:'return valores.reduce((s, v) => entero(s + v), 0);',media:'return valores.reduce((s, v) => entero(s + v), 0) / valores.length;',
  cambio:'return entero(valores.at(-1) - valores[0]);',
  avance:'for (let i = 1; i < valores.length; i++) {\n  if (valores[i] < valores[i-1]) throw Error("El contador retrocedió");\n}\nreturn entero(valores.at(-1) - valores[0]);'
 };
 return (['cantidad','lista','unicos','primero','ultimo'].includes(op)?'':'if (!valores.length) return '+(op==='suma'?'0':'null')+';\nvalores.forEach(entero);\n')+f[op];
}
function js(p){
 const str=['// Generado por FRANKY, módulo 18. Node.js, módulo ESM.','import { readFileSync } from "node:fs";','import { pathToFileURL } from "node:url";','',
 'function entero(n) {','  if (!Number.isSafeInteger(n)) throw Error("Se requiere un entero exacto");','  return n;','}','',
 'function leer(valor, ruta) {','  for (const clave of ruta.split(".")) {','    if (!valor || typeof valor !== "object" || Array.isArray(valor) || !Object.hasOwn(valor, clave)) {','      throw Error("Falta el campo " + ruta);','    }','    valor = valor[clave];','  }','  if (valor === null || typeof valor === "boolean" || Number.isSafeInteger(valor)) return valor;','  if (typeof valor === "string" && valor.length <= 2048) return valor;','  throw Error("Valor no admitido en " + ruta);','}','',
 'function resumir(valores) {','  '+agregacionJS(p.op).replaceAll('\n','\n  '),'}','',
 'export function resolver(filas) {','  if (!Array.isArray(filas) || filas.length > 10000) throw Error("Se admiten hasta 10000 filas");','  const seleccion = [];','  for (const fila of filas) {','    if (!fila || typeof fila !== "object" || Array.isArray(fila)) throw Error("Se requiere un objeto por fila");'];
 if(p.filtro){
  const {ruta,cmp,valor}=p.filtro;
  const field='leer(fila, '+q(ruta)+')';
  str.push('    if (!('+(['=','!='].includes(cmp)?field+' '+(cmp==='='?'===':'!=='):'entero('+field+') '+cmp)+' '+q(valor)+')) continue;');
 }
 str.push('    seleccion.push(fila);','  }');
 if(p.orden)str.push('  const pares = seleccion.map(fila => [entero(leer(fila, '+q(p.orden)+')), fila]);','  const ordenadas = pares.sort((a, b) => a[0] - b[0]).map(par => par[1]);');
 const datum=p.campo?'leer(fila, '+q(p.campo)+')':'1',base=p.orden?'ordenadas':'seleccion';
 if(!p.grupo)str.push('  return resumir('+base+'.map(fila => '+datum+'));');
 else str.push('  const grupos = new Map();','  for (const fila of '+base+') {','    const grupo = leer(fila, '+q(p.grupo)+');','    if (!grupos.has(grupo)) grupos.set(grupo, []);','    grupos.get(grupo).push('+datum+');','  }','  return Array.from(grupos, ([grupo, valores]) => ({ grupo, resultado: resumir(valores) }));');
 str.push('}','','if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {','  const datos = JSON.parse(readFileSync(0, "utf8"));','  console.log(JSON.stringify(resolver(datos)));','}','');
 return str.join('\n');
}
export function programa18(p,lang){
 const descripcion=describir18(p);
 if(!['python','js'].includes(lang))throw Error('Elige python o js.');
 return {plan:p,lang,descripcion,codigo:lang==='python'?python(p):js(p)};
}
export function encargo18(text){
 const m=text.trim().match(/^(?:(python|py|javascript|js)\s+)?(.+)$/i);
 if(!m)throw Error('Prueba /datos python suma [importe] por [tienda].');
 return programa18(plan18(m[2]),/^j/i.test(m[1]||'')?'js':'python');
}
