import {compilarGenesis,genesisCasos} from './traductor15.mjs';
// Emisión desde instrucciones cerradas. Ningún fragmento de una petición se copia al código.
import {validar,finales,evaluar,descripcion} from './motor15.mjs';
import {exigir} from './deduccion14.mjs';
export const extensiones={python:'py',js:'mjs',c:'c'};
function ley(p,lang){
 const {a,b,c,modulo,tope}=p.ley;
 const expr=(c?c+' * x * x + ':'')+'('+a+') * x + ('+b+')';
 const y=modulo?'((y % '+modulo+') + '+modulo+') % '+modulo:tope!=null?(lang==='python'?'min(y, '+tope+')':lang==='js'?'Math.min(y, '+tope+')':'(y < '+tope+' ? y : '+tope+')'):'y';
 if(lang==='python')return ['def resolver(x):','    if type(x) is not int or abs(x) > 10000:',"        raise ValueError('Se requiere un entero entre -10000 y 10000')",'    y = '+expr,'    return '+y];
 if(lang==='js')return ['export function resolver(x) {',"  if (!Number.isSafeInteger(x) || Math.abs(x) > 10000) throw new RangeError('Entrada inválida');",'  const y = '+expr+';','  return '+y+';','}'];
 return ['#include <stdint.h>','','int resolver(int64_t x, int64_t *salida) {','    if (!salida || x < -10000 || x > 10000) return 0;','    int64_t y = '+expr+';','    *salida = '+y+';','    return 1;','}']
}
function predicate({op,k},py){
 let f={pares:'x % 2 == 0',impares:'x % 2 != 0',positivos:'x > 0',negativos:'x < 0',ceros:'x == 0',sinCeros:'x != 0',mayores:'x > '+k,menores:'x < '+k,desde:'x >= '+k,hasta:'x <= '+k,multiplos:'x % '+k+' == 0'}[op];
 return py==='js'&&f?f.replace('==','===').replace('!=','!=='):f
}
function transform({op,k},l){
 return {doble:'2 * x',triple:'3 * x',cuadrado:'x * x',absoluto:l==='python'?'abs(x)':l==='js'?'Math.abs(x)':'(x < 0 ? -x : x)',opuesto:'-x',sumarK:'x + ('+k+')',porK:'x * ('+k+')',modulo:'((x % '+k+') + '+k+') % '+k}[op]
}
function python(p){
 const lines=['def resolver(datos):','    if not isinstance(datos, (list, tuple)) or len(datos) > 4096:',"        raise ValueError('Se admite una lista de hasta 4096 enteros')",'    def validar(x):','        if type(x) is not int or abs(x) > 1000000000:',"            raise ValueError('Entero fuera de rango')",'        return x','    a = [validar(x) for x in datos]'];
 for(const s of p.ops){
   const {op,k}=s,cond=predicate(s,'python'),t=transform(s,'python');
   const body=cond?'a = [x for x in a if '+cond+']':t?'a = [validar('+t+') for x in a]':{
     unicos:'a = list(dict.fromkeys(a))',asc:'a.sort()',desc:'a.sort(reverse=True)',invertir:'a.reverse()',deltas:'a = [validar(y - x) for x, y in zip(a, a[1:])]',
     acumular:'from itertools import accumulate\na = [validar(x) for x in accumulate(a)]',maximos:'from itertools import accumulate\na = list(accumulate(a, max))',tomar:'a = a[:'+k+']',saltar:'a = a['+k+':]',comprimir:'a = [x for i, x in enumerate(a) if i == 0 or x != a[i - 1]]',
     suma:'return validar(sum(a))',cuenta:'return len(a)',min:'return min(a, default=0)',max:'return max(a, default=0)',primero:'return a[0] if a else 0',ultimo:'return a[-1] if a else 0',rango:'return validar(max(a) - min(a)) if a else 0',
     racha:'from itertools import groupby\nreturn max((sum(1 for _ in grupo) for _, grupo in groupby(a)), default=0)',mcd:'from math import gcd\nr = 0\nfor x in a:\n    r = gcd(r, x)\nreturn r'
   }[op];
   lines.push(...body.split('\n').map(z=>'    '+z))
 }
 if(!finales.has(p.ops.at(-1).op))lines.push('    return a');
 return lines
}
function js(p){
 const lines=['export function resolver(datos) {',"  if (!Array.isArray(datos) || datos.length > 4096) throw new TypeError('Se requiere una lista de hasta 4096 enteros');",'  function validar(x) {',"    if (!Number.isSafeInteger(x) || Math.abs(x) > 1e9) throw new RangeError('Entero fuera de rango');",'    return x === 0 ? 0 : x;','  }','  let a = Array.from(datos, validar);'];
 for(const s of p.ops){
   const {op,k}=s,cond=predicate(s,'js'),t=transform(s,'js');
   const body=cond?'a = a.filter(x => '+cond+');':t?'a = a.map(x => validar('+t+'));':{
     unicos:'a = [...new Set(a)];',asc:'a.sort((x, y) => x - y);',desc:'a.sort((x, y) => y - x);',invertir:'a.reverse();',deltas:'a = a.slice(1).map((x, i) => validar(x - a[i]));',
     acumular:'{\n  let total = 0;\n  a = a.map(x => validar(total += x));\n}',maximos:'{\n  let mayor = -Infinity;\n  a = a.map(x => mayor = Math.max(mayor, x));\n}',tomar:'a = a.slice(0, '+k+');',saltar:'a = a.slice('+k+');',comprimir:'a = a.filter((x, i) => !i || x !== a[i - 1]);',
     suma:'return validar(a.reduce((s, x) => s + x, 0));',cuenta:'return a.length;',min:'return a.length ? Math.min(...a) : 0;',max:'return a.length ? Math.max(...a) : 0;',primero:'return a[0] ?? 0;',ultimo:'return a.at(-1) ?? 0;',rango:'return a.length ? validar(Math.max(...a) - Math.min(...a)) : 0;',
     racha:'let r = 0, mejor = 0;\nfor (let i = 0; i < a.length; i++) {\n  r = i && a[i - 1] === a[i] ? r + 1 : 1;\n  mejor = Math.max(r, mejor);\n}\nreturn mejor;',mcd:'let r = 0;\nfor (const x of a) {\n  let b = Math.abs(x);\n  while (b) [r, b] = [b, r % b];\n}\nreturn r;'
   }[op];
   lines.push(...body.split('\n').map(z=>'  '+z))
 }
 if(!finales.has(p.ops.at(-1).op))lines.push('  return a;');
 lines.push('}');return lines
}
function cbody(s){
 const {op,k}=s,cond=predicate(s,'c'),t=transform(s,'c');
 const bound=x=>'if ('+x+' < -1000000000LL || '+x+' > 1000000000LL) return 0;';
 if(cond)return 'size_t j = 0;\nfor (size_t i = 0; i < n; ++i) {\n    int64_t x = a[i];\n    if ('+cond+') a[j++] = x;\n}\nn = j;';
 if(t)return 'for (size_t i = 0; i < n; ++i) {\n    int64_t x = a[i];\n    a[i] = '+t+';\n    '+bound('a[i]')+'\n}';
 if(op==='asc'||op==='desc')return 'for (size_t i = 1; i < n; ++i) {\n    int64_t x = a[i];\n    size_t j = i;\n    while (j && a[j - 1] '+(op==='asc'?'>':'<')+' x) {\n        a[j] = a[j - 1];\n        --j;\n    }\n    a[j] = x;\n}';
 if(['min','max','rango'].includes(op))return 'int64_t lo = n ? a[0] : 0, hi = lo;\nfor (size_t i = 1; i < n; ++i) {\n    if (a[i] < lo) lo = a[i];\n    if (a[i] > hi) hi = a[i];\n}\na[0] = '+({min:'lo',max:'hi',rango:'hi - lo'})[op]+';\n'+bound('a[0]')+'\nn = 1;';
 return {
 unicos:'size_t j = 0;\nfor (size_t i = 0; i < n; ++i) {\n    size_t t = 0;\n    while (t < j && a[t] != a[i]) ++t;\n    if (t == j) a[j++] = a[i];\n}\nn = j;',
 invertir:'for (size_t i = 0; i < n / 2; ++i) {\n    int64_t x = a[i];\n    a[i] = a[n - i - 1];\n    a[n - i - 1] = x;\n}',
 deltas:'for (size_t i = 1; i < n; ++i) {\n    a[i - 1] = a[i] - a[i - 1];\n    '+bound('a[i - 1]')+'\n}\nif (n) --n;',
 acumular:'for (size_t i = 1; i < n; ++i) {\n    a[i] += a[i - 1];\n    '+bound('a[i]')+'\n}',
 maximos:'for (size_t i = 1; i < n; ++i) {\n    if (a[i] < a[i - 1]) a[i] = a[i - 1];\n}',
 tomar:'if (n > '+k+') n = '+k+';',saltar:'size_t j = 0;\nfor (size_t i = '+k+'; i < n; ++i) a[j++] = a[i];\nn = j;',
 comprimir:'size_t j = 0;\nfor (size_t i = 0; i < n; ++i) {\n    if (!j || a[i] != a[j - 1]) a[j++] = a[i];\n}\nn = j;',
 suma:'int64_t total = 0;\nfor (size_t i = 0; i < n; ++i) total += a[i];\n'+bound('total')+'\na[0] = total;\nn = 1;',
 cuenta:'a[0] = (int64_t)n;\nn = 1;',primero:'if (!n) a[0] = 0;\nn = 1;',ultimo:'a[0] = n ? a[n - 1] : 0;\nn = 1;',
 racha:'int64_t mejor = 0, r = 0;\nfor (size_t i = 0; i < n; ++i) {\n    r = i && a[i] == a[i - 1] ? r + 1 : 1;\n    if (r > mejor) mejor = r;\n}\na[0] = mejor;\nn = 1;',
 mcd:'int64_t r = 0;\nfor (size_t i = 0; i < n; ++i) {\n    int64_t b = a[i] < 0 ? -a[i] : a[i];\n    while (b) {\n        int64_t t = r % b;\n        r = b;\n        b = t;\n    }\n}\na[0] = r;\nn = 1;'
 }[op]
}
function c(p){
 const a=['#include <stdint.h>','#include <stddef.h>','','/* Devuelve 1 si tuvo éxito. Reserva espacio para el resultado en salida. */','int resolver(const int64_t *datos, size_t n, int64_t *salida, size_t capacidad, size_t *escritos) {','    if (!escritos || (!datos && n) || n > 4096) return 0;','    int64_t a[4096];','    for (size_t i = 0; i < n; ++i) {','        if (datos[i] < -1000000000LL || datos[i] > 1000000000LL) return 0;','        a[i] = datos[i];','    }'];
 for(const s of p.ops)a.push('    {',...cbody(s).split('\n').map(t=>'        '+t),'    }');
 a.push('    if (n > capacidad || (n && !salida)) return 0;','    for (size_t i = 0; i < n; ++i) salida[i] = a[i];','    *escritos = n;','    return 1;','}');return a
}
export function emitir(p,lang){
 validar(p);exigir(Object.hasOwn(extensiones,lang),'Elige python, js o c.');
 if(p.genesis)return compilarGenesis(p.genesis,lang);
 const lines=p.ley?ley(p,lang):lang==='python'?python(p):lang==='js'?js(p):c(p);
 return lines.join('\n')+'\n'
}
export function ejemplos(p){
 validar(p);
 if(p.genesis)return genesisCasos(p.genesis);
 const xs=p.ley?[-13,-2,0,1,2,7,21,57,100]:[[],[0],[1],[-1],[3,-2,4,1,-2],[-5,-5,-4,0,2,2,8],[6,12,3,6],[1,1,2,2,2,3],[9,4,-7,0],[4,1,-2],[10,4,3,1,0,4,3],[8,5,7,3,9,3,1,-2]];
 const tests=[];
 for(const x of xs)try{tests.push([x,evaluar(p,x)])}catch{}
 return tests
}
function simple(x){
 if(Array.isArray(x)){exigir(x.length<=4096);return x.map(z=>{exigir(Number.isSafeInteger(z));return z})}
 exigir(Number.isSafeInteger(x));return x
}
export function conPruebas(p,lang,tests=ejemplos(p)){
 const code=emitir(p,lang);
 exigir(tests.length>0&&tests.length<=100);
 const t=tests.map(([x,y])=>{exigir(Array.isArray(x)===!p.ley);return [simple(x),simple(y)]});
 const rows=JSON.stringify(t);
 if(lang==='python')return code+'\n\nif __name__ == "__main__":\n    casos = '+rows+'\n    for i, (datos, esperado) in enumerate(casos):\n        real = resolver(datos)\n        if real != esperado:\n            raise AssertionError((i, esperado, real))\n    print("OK", len(casos))\n';
 if(lang==='js')return code+'\nimport { pathToFileURL } from "node:url";\nif (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {\n  const casos = '+rows+';\n  for (const [i, [datos, esperado]] of casos.entries()) {\n    const real = resolver(datos);\n    if (JSON.stringify(real) !== JSON.stringify(esperado)) throw new Error("Fallo en el caso " + i);\n  }\n  console.log("OK", casos.length);\n}\n';
 const b=['','#ifdef REVERSE_PRUEBAS','#include <stdio.h>','int main(void) {',p.ley?'    int64_t y;':'    int64_t y[4096];\n    size_t n = 0;'];
 for(const [x,y]of t){
   if(p.ley){exigir(Number.isSafeInteger(y));b.push('    if (!resolver('+x+', &y) || y != '+y+'LL) return 1;');continue}
   const z=Array.isArray(y)?y:[y];
   b.push('    {','        const int64_t entrada[] = {'+(x.join(', ')||'0')+'};','        if (!resolver(entrada, '+x.length+', y, 4096, &n) || n != '+z.length+') return 1;');
   if(z.length)b.push('        const int64_t esperado[] = {'+z.join(', ')+'};','        for (size_t j = 0; j < n; ++j) if (y[j] != esperado[j]) return 1;');
   b.push('    }')
 }
 b.push('    puts("OK '+t.length+'");','    return 0;','}','#endif','');
 return code+b.join('\n')
}
