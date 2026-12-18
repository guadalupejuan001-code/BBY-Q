import {texto28} from './selector28.mjs';
import {sentido29} from './idioma29.mjs';
import {validar,finales,evaluar,descripcion} from './motor15.mjs';
import {emitir,ejemplos} from './emitir15.mjs';
const expresiones=[
 ['unicos',/deduplica\w*|primer[ao] (?:vez|aparicion|ocurrencia|instancia)|(?:sin |elimin\w* |suprim\w* |quit\w* |retir\w* |descart\w* |borr\w* |evit\w* |remuev\w* )(?:los |las |valores |numeros |elementos )*(?:repeti\w*|duplicad\w*)|unic[oa]s|una (?:sola )?vez/],
 ['impares',/\bimpares?\b/],['pares',/\bpares?\b|divisibles? (?:por|entre) (?:dos|2)\b/],['positivos',/\bpositivos?\b/],['negativos',/\bnegativos?\b/],
 ['sinCeros',/(?:sin|quit\w*|elimin\w*|descart\w*|ignor\w*|excluy\w*) (?:los )?ceros?\b/],['ceros',/(?:conserva|deja|solo) (?:los )?ceros?\b/],
 ['doble',/\bdoble\w*|\bdupli(?:ca|car|que)\b/],['triple',/triple|triplica/],['cuadrado',/cuadrados?|eleva\w* al dos/],['absoluto',/absoluto/],['opuesto',/cambia\w* (?:el )?signo/],
 ['asc',/ascendente|menor a mayor|de menos a mas|orden natural|creciente\b/],['desc',/descendente|mayor a menor|de mas a menos|decreciente/],['invertir',/inviert[ae]|al reves|invertir|orden inverso/],
 ['deltas',/diferencias (?:entre vecinos|consecutivas|sucesivas)/],['acumular',/sumas? (?:parciales|acumulada\w*)|acumula(?:r)?\b/],['comprimir',/repeti\w* consecutiv\w*/],['maximos',/maximos acumulados/],
 ['mayores',/mayores? (?:de|que|a) (-?\d+)/],['menores',/menores? (?:de|que|a) (-?\d+)/],['desde',/(?:al menos|mayores? o iguales? (?:a|que)) (-?\d+)/],['hasta',/(?:a lo sumo|menores? o iguales? (?:a|que)) (-?\d+)/],['multiplos',/multiplos? de (\d+)/],
 ['sumarK',/(?:suma\w*|agrega\w*|anade\w*) (-?\d+) a cada/],['porK',/multipli(?:ca|que)\w* (?:cada (?:uno|valor|elemento) )?por (-?\d+)/],['modulo',/modulo (\d+)/],['tomar',/(?:tom[ae]|conserv[ae]|devuelv[ae]|solo) (?:los )?primeros (\d+)/],['saltar',/(?:omit[ea]|descart[ae]|salt[ea]|quit[ea]) (?:los )?primeros (\d+)/],
 ['suma',/\bsum(?:ar|a|alos|e|arlos|alas|elas|elos|atoria)\b|total de/],['cuenta',/\b(?:cuenta|cuente|cuent[ae]los|contar|contarlos|conteo|cuantos|cantidad de|numero de elementos)/],['mcd',/mcd|maximo comun divisor/],['racha',/racha/],['min',/\bminimo\b/],['max',/\bmaximo\b/],['primero',/devuelve el primero\b/],['ultimo',/devuelve el ultimo\b/],['rango',/calcula el rango/]
];
const ids=new Set(['unicos','pares','impares','positivos','negativos','asc','desc','invertir','suma','cuenta','cuadrado']);
function filtro(modelo,n,rutas){
 n=n.replace(/\bno (?:sean? |son )?(positivos|negativos|pares|impares)\b/g,(_,x)=>({positivos:'menores o iguales a 0',negativos:'al menos 0',pares:'impares',impares:'pares'})[x]).replace(/\b(?:mayores|superiores) (?:que|a|de) cero\b/g,'positivos').replace(/\b(?:menores|inferiores) (?:que|a|de) cero\b/g,'negativos');
 const salvo=n.match(/\b(?:no|sin) (?:quit\w*|elimin\w*|descart\w*|borr\w*|suprim\w*) (?:los |las |numeros |valores )*(?:duplicad\w*|repeti\w*)\b|\b(?:mant\w*|conserv\w*) (?:los |las )?(?:duplicad\w*|repeti\w*)\b/);
 if(salvo)n=n.replace(salvo[0],'').trim();
 const d=sentido29(modelo,n);
 if(d.origen==='residuo')n=n.replace(/(?:resto|residuo|remanente) (?:de |es |sea |igual a )*(?:0|1|cero|uno)\b/,' '+d.top+' ');
 if(d.origen==='dirección'||d.origen==='posición')n=n.replace(/\b(?:minimo|maximo|menor|mayor)\b/g,' ');
 const lista=[];
 for(const [op,re]of expresiones){
  const m=n.match(re);if(!m)continue;
  const pre=n.slice(0,m.index);
  if(/\b(?:no|sin|evita) (?:los |las |ordenar\w* |en orden |calcular |la |el )*$/.test(pre)&&!['sinCeros','unicos'].includes(op))continue;
  let k=op;
  if(/(?:descart\w*|quit\w*|ignor\w*|elimin\w*|excluy\w*|omit\w*|rechaz\w*|sin) (?:que |son |sean |todos |los |numeros |valores |enteros |elementos )*$/.test(pre)){
   if(op==='pares'||op==='impares')k=op==='pares'?'impares':'pares';
   if(op==='negativos'||op==='positivos'){lista.push({i:m.index,op:op==='negativos'?'desde':'hasta',k:0});continue}
  }
  lista.push({i:m.index,op:k,...(m[1]!=null?{k:+m[1]}:{})})
 }
 let a=lista.sort((a,b)=>a.i-b.i);
 const has=o=>a.some(s=>s.op===o);
 a=a.filter(s=>!(s.op==='suma'&&(has('acumular')||has('sumarK'))||s.op==='unicos'&&has('comprimir')||s.op==='max'&&has('mcd')||s.op==='asc'&&has('desc')&&n.includes('decreciente')));
 if(d.origen==='complemento')a=a.filter(o=>!['desde','hasta','negativos','positivos'].includes(o.op));
 if(d.origen!=='clasificador'&&d.top&&!a.some(o=>o.op===d.top)&&!/(?:sin|no) (?:orden|elimin|quit)/.test(n)&&!(d.top==='unicos'&&a.some(o=>o.op==='comprimir')))a.unshift({op:d.top});
 rutas.push({...d,confirmadas:a.map(s=>s.op)});
 if(!salvo&&!a.length&&d.top&&ids.has(d.top)&&d.margen>=.32&&d.puntos>=.48&&!/\b(?:sin|no|excepto|nunca)\b/.test(n))a=[{op:d.top}];
 return a.map(({i,...v})=>v)
}
export function interpretar28(modelo,q,skills=[]){
 const n=texto28(q.replace(/,(?=\s*(?:conserv|elimin|calcul|orden|suprim|agreg|duplica|dupliq|elev|sum|cuent|quit|aplic|multipli|invier|descart|obten|tom|rest))/gi,' luego ')).replace(/\b(?:python|javascript|node|js)\b/g,'').replace(/\s+/g,' ');
 const rutas=[],ops=[];
 let cuerpo=n.replace(/^.*?\bfuncion (?:llamada |denominada )?[a-z_][\w]* que /,'').replace(/^.*?\b(?:funcion|programa|proyecto|script) (?:que |para )/,'').replace(/\b(?:incluye|agrega|con|y) (?:dos |2 |tres |3 )?(?:pruebas|tests)\b.*$/,'');
 if(/\b(?:ultima aparicion|ultima ocurrencia|promedio|mediana|desviacion|cadenas|flotantes|decimales|diccionarios|matrices|archivos csv|base de datos|servidor|pagina web)\b/.test(cuerpo))throw Error('Necesito una operación sobre listas de enteros. Esa parte queda fuera del generador y no voy a omitirla.');
 // La operación externa de una frase nominal se evalúa después de su complemento.
 cuerpo=cuerpo.replace(/\b(cuadrados?|valor(?:es)? absolut[oa]s?|doble|triple) de (?:los |las |todos los |cada uno de los )?((?:(?:numeros?|valores?|enteros?) )?(?:negativos?|positivos?|pares?|impares?|multiplos? de \d+|mayores? que -?\d+|menores? que -?\d+))/g,'$2 $1');
 cuerpo=cuerpo.replace(/\b((?:descart|elimin|quit|excluy|omit|ignor|rechaz)\w*) ((?:(?:los |las |numeros |valores )*)(?:pares|impares|positivos|negativos|ceros|duplicados)) y ((?:los |las )?(?:pares|impares|negativos|positivos|ceros|duplicados))\b/g,'$1 $2 y $1 $3').replace(/ e (?=inv|ign|imp)/g,' y ');
 const trozos=cuerpo.split(/\s+(?:y (?:despues |luego |finalmente |al final )?|despues |luego |finalmente |a continuacion )/).filter(Boolean);
 for(const [i,t]of trozos.entries()){
  const s=skills.find(s=>t===s.nombre||t.endsWith(' '+s.nombre));
  if(s){ops.push(...s.ops);rutas.push({compuesta:s.nombre});continue}
  if(/^(?:no |sin )(?:orden|cambiar|alterar|perder|modificar)/.test(t))continue;
  const piezas=filtro(modelo,t,rutas);
  if(!piezas.length&&trozos.length>1&&/\b(?:no |sin |manten|conserv)\w*.*(?:repetid|duplicad)/.test(t))continue;
  if(!piezas.length&&trozos.length>1&&!/prueba|test|conserv\w* el orden|mant\w* el orden|en ese orden/.test(t))throw Error('No identifiqué «'+t+'». Aclara ese paso para poder preparar el programa completo.');
  if(i<trozos.length-1&&piezas.some(z=>finales.has(z.op))&&!/^(suma|cuenta) (?:los |las )?/.test(t))throw Error('¿Qué operación debe producir el resultado final?');
  ops.push(...piezas)
 }
 if(!ops.length)throw Error('¿Qué transformación debe realizar sobre los enteros? Puedes darme un ejemplo de entrada y salida.');
 if(ops.some(o=>o.op==='pares')&&ops.some(o=>o.op==='impares')&&!ops.some(o=>['cuadrado','sumarK','doble','triple','porK'].includes(o.op)))throw Error('¿Quieres separar los pares y los impares, o conservar uno de los dos grupos?');
 if(ops.some(o=>o.op==='asc')&&ops.some(o=>o.op==='desc'))throw Error('Encuentro dos órdenes distintos. ¿Cuál quieres conservar?');
 const p={ops:[...ops.filter(s=>!finales.has(s.op)),...ops.filter(s=>finales.has(s.op))]};
 validar(p);return {p,rutas}
}
const prohibido=new Set('if True False None and or not in is any from import for while as finally yield pass continue break lambda elif try except return assert match case with global nonlocal del def raise else async await class this var let const do new switch of this super static default export function throw catch typeof delete enum implements interface package private public protected null true false debugger void arguments eval get set constructor then print input len range tuple int list dict set abs min max sum zip sorted reversed type isinstance map Math Array Set String Number Error JSON TypeError RangeError process console require undefined open ValueError IndexError str object Exception enumerate datos validar'.split(' '));
export function nombre28(q){
 const id=q.match(/\b(?:funci[oó]n|function|def)\s+(?:(?:llamada|de nombre|denominada)\s+)?[\x60'"]?([a-zA-Z_]\w{0,55})\b/i)?.[1];
 return id&&!prohibido.has(id)&&!/^(?:para|en|que|con|llamada|de|sobre|sin|python|javascript|donde|por|nueva|que)$/i.test(id)?id:'resolver'
}
export function proyecto28(p,lang='python',id='resolver'){
 if(!/^[a-zA-Z_]\w{0,55}$/.test(id)||prohibido.has(id)||!['python','js'].includes(lang)||!Array.isArray(p.ops))throw Error('Nombre o lenguaje inválido.');
 validar(p);
 const py=lang==='python',ext=py?'py':'mjs',mod='operacion.'+ext;
 const fn=emitir(p,lang).replace(/\bresolver\(/,id+'(').trimEnd()+'\n';
 const casos=ejemplos(p);
 if(casos.length<4)throw Error('El programa excede los límites numéricos en demasiados casos.');
 const ancla=[5,0,-2,5,8,-2,1,4],ej=[];
 for(const x of [ancla,[],[4,4,2,0,-3,-3,7]])try{ej.push([x,evaluar(p,x)])}catch{}
 const mostrar=ej.length>=2?ej.slice(0,2):casos.slice(0,2),j=JSON.stringify;
 const ejemplo=mostrar.map(([x,y])=>py?'assert '+id+'('+j(x)+') == '+j(y):'if (JSON.stringify('+id+'('+j(x)+')) !== '+j(j(y))+') throw new Error("Prueba fallida");').join('\n');
 const titulo=descripcion(p);
 const cli=py?`import json, sys
from operacion import ÅN as ejecutar

def main():
    try:
        data = json.loads(sys.argv[1]) if len(sys.argv) == 2 else json.load(sys.stdin)
        print(json.dumps(ejecutar(data)))
    except (ValueError, TypeError, OverflowError) as error:
        print(error, file=sys.stderr)
        return 2
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
`:`import { readFileSync } from "node:fs";
 import { ÅN as ejecutar } from "./operacion.mjs";
try {
  const data = JSON.parse(process.argv[2] ?? readFileSync(0, "utf8"));
  console.log(JSON.stringify(ejecutar(data)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
`;
 const prueba=py?`import json, unittest
from pathlib import Path
from operacion import ÅN as ejecutar

class Contrato(unittest.TestCase):
    def test_ejemplos(self):
        for x, y in json.loads(Path(__file__).with_name("casos.json").read_text()):
            with self.subTest(x=x):
                original = x.copy()
                self.assertEqual(ejecutar(x), y)
                self.assertEqual(x, original)

    def test_invalido(self):
        for x in [None, "datos", [True], [10**10], [1]*4097]:
            with self.assertRaises((TypeError, ValueError)):
                ejecutar(x)

if __name__ == "__main__":
    unittest.main()
`:`import assert from "node:assert/strict";
 import { readFileSync } from "node:fs";
 import { ÅN as ejecutar } from "./operacion.mjs";
const casos = JSON.parse(readFileSync(new URL("./casos.json",import.meta.url),"utf8"));
for (const [x, y] of casos) {
  const antes = x.slice();
  assert.deepEqual(ejecutar(x), y);
  assert.deepEqual(x, antes);
}
for (const x of [null, "datos", [true], [1e10], Array(4097).fill(1)]) assert.throws(()=>ejecutar(x));
console.log("OK", casos.length);
`;
 const cmd=py?'python3':'node',uso=cmd+' cli.'+ext+" '"+j(mostrar[0][0])+"'";
 const archivos={[mod]:fn,['cli.'+ext]:cli.replace('ÅN',id),['pruebas.'+ext]:prueba.replace('ÅN',id),'casos.json':j(casos,null,2)+'\n','programa.json':j({version:28,funcion:id,lang,ops:p.ops},null,2)+'\n','README.md':'# '+id+'\n\n'+titulo+'.\n\nRequiere '+(py?'Python 3.10 o posterior':'Node.js 18 o posterior')+'. Solo usa la biblioteca estándar. La entrada es una lista JSON por argumento o por entrada estándar. Hasta 4096 enteros. El valor absoluto de cada entero intermedio debe ser como máximo 10⁹. Los errores de entrada devuelven el código 2.\n\n    '+uso+'\n    '+cmd+' pruebas.'+ext+'\n\nSalida esperada del ejemplo\n\n    '+j(mostrar[0][1])+'\n\nLos casos se generaron con el intérprete de REVERSE. Comprueba también ejemplos propios.\n'};
 return {p,id,lang,archivos,titulo,fn,ejemplo,uso,cantidad:casos.length}
}
export function zip28(archivos){
 const enc=new TextEncoder(),out=[],central=[];
 const put=(a,x,b)=>{for(let i=0;i<b;i++)a.push((x>>>(8*i))&255)};
 for(const [n,v]of Object.entries(archivos)){
  if(!/^[a-zA-Z0-9_]+\.(?:py|mjs|md|json|csv|jsonl)$/.test(n)||typeof v!=='string'||v.length>100000)throw Error('Archivo inválido');
  const bytes=enc.encode(v),name=enc.encode(n),pos=out.length;let crc=-1;
  for(const c of bytes){crc^=c;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=~crc;
  const header=[];for(const u of [20,2048,0,0,33])put(header,u,2);for(const u of [crc,bytes.length,bytes.length])put(header,u,4);put(header,name.length,2);put(header,0,2);
  put(out,0x04034b50,4);out.push(...header,...name);for(const c of bytes)out.push(c);
  put(central,0x02014b50,4);put(central,20,2);central.push(...header);for(const u of [0,0,0,0,0])put(central,u,2);put(central,pos,4);central.push(...name)
 }
 const offset=out.length;out.push(...central);put(out,0x06054b50,4);put(out,0,4);for(let i=0;i<2;i++)put(out,Object.keys(archivos).length,2);put(out,central.length,4);put(out,offset,4);put(out,0,2);return Uint8Array.from(out)
}
