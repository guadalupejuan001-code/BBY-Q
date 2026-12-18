// Control local de la captura. El usuario activa explícitamente la observación.
import {readFileSync,writeFileSync,lstatSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {digest,predict,study} from './c0.mjs';
import {samples} from './practica.mjs';
const home=homedir(),base=join(home,'REVERSE','memoria','observa'),real=join(base,'experiencias.sqlite');
const clean=x=>String(x).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ');
function privateDirectory(p){
  if(!existsSync(p))mkdirSync(p,{mode:0o700});
  const st=lstatSync(p);
  if(!st.isDirectory()||(st.mode&0o077))throw Error('Usa una carpeta privada propia en '+p);
}
function safeFile(p,limit=500000){
  const s=lstatSync(p);
  if(!s.isFile()||s.size>limit)throw Error('Se requiere un archivo regular pequeño.');
  return readFileSync(p,'utf8');
}
function help(){
  console.log(`REVERSE · Aprendizaje por observación · Genesis 09
Uso con Node.js 24 o superior
  --conectar         Vincula un chat ya abierto. Observa solo desde la marca
  --conectar --una   Se detiene al interpretar el primer turno completo
  --progreso         Muestra lecciones autónomas comprobadas al reabrirlas
  --practicar-auto   Entrena y guarda reglas con ejercicios locales sin proveedor
  --desactivar-auto matiz   Aparta una lección (matiz, recuento o nombre)
  --demo autocritica Reproduce tres errores de lectura sin guardar nada
  --leer             Pega una respuesta pública y termina con /fin
  --leer --aprender  Recibe texto público y conserva solo las lecciones verificadas
  --deepseek         Alias de --leer. Funciona sin cuenta ni conexión
  --lenguaje [ID]    Desglosa lo que dijo el modelo en la sesión elegida
  --mis-errores      Muestra correcciones de lenguaje y su prueba independiente
  --aprender-lectura Ensaya una corrección. Añade --guardar para conservarla
  --desactivar-lectura "inicio"   Retira una corrección personal de las lecturas futuras
  --demo lenguaje    Prueba bilingüe de corrección, hipótesis y límites
  --prompt           Revisa un pedido antes de enviarlo. No se guarda
  --prompt "texto"   Alternativa para un texto sin datos sensibles
  --ver-prompt [ID]  Contrasta tu pedido con la actuación registrada
  --mis-prompts      Cuenta señales repetidas por sesión sin calificarte
  --demo limite      La IA modifica un archivo que solo debía revisar
  --demo conflicto   Dos instrucciones se contradicen
  --demo             Analiza un ejemplo completo sin red ni OpenCode
  --demo contraste   Intercala un fallo en otro archivo\n  --demo otro        Detecta una prueba sobre otro archivo
  --demo contradiccion   Contrasta una respuesta con el resultado
  --dialogar demo    Preguntas guiadas sobre el ejemplo
  --contraejemplo    Control de sintaxis y resultado funcional
  --sesiones         Lista las últimas sesiones del taller
  --explicar [ID]    Interpreta el último turno o elige uno con ID#n
  --dialogar [ID]    Preguntas guiadas en español sobre un turno
  --preguntar "¿Qué aprendiste?" [ID]
  --comparar ID ID   Contrasta estrategias de dos turnos
  --patrones         Estudia secuencias entre sesiones independientes
  --entrenar [ID]    Incorpora una regla local si supera los controles
  --memoria          Muestra los tipos de regla que ya están activos
  --prueba           Ejercicio con OpenCode y un profesor simulado local
  --local            Ejercicio de C0 sin OpenCode ni conexión
  --observar         Abre OpenCode en ~/REVERSE-Taller y observa sesiones nuevas
  --estado           Muestra cifras y reglas verificadas
  --cambios          Revisa secuencias de error, edición y comprobación JS
  --practicar ID     Prueba el cambio elegido en funciones sintéticas
  --sugerir ID línea Sugiere un cambio en texto, sin escribir archivos
  --revisar          Lista los últimos 20 textos numéricos disponibles
  --revisar ID       Muestra una respuesta numérica y su huella
  --aprobar ID archivo.json   Comprueba y guarda una regla de ejemplos revisados
  --predecir ID a b  Aplica una regla guardada a dos enteros de -20 a 20
  --ayuda            Muestra esta guía

Añade --json a --explicar, --demo o --patrones para ver datos y decisiones.\nPara una prueba distinta escribe --prueba 1 a --prueba 7. El valor habitual es 4.
Con --observar, OpenCode conserva tu elección de modelo y sus permisos.
La captura local se limita a sesiones nuevas del taller. Puede incluir pedidos,
texto visible, fragmentos de código, órdenes, archivos leídos, salidas y errores.
Hay filtros de datos sensibles. Evita secretos. El proveedor de OpenCode puede
usar red y cobrar según tu cuenta. Cierra OpenCode para detener la captura.
La memoria se guarda localmente en ~/REVERSE/memoria/observa sin cifrado adicional.
Las órdenes observadas no se vuelven a ejecutar. Las prácticas van por separado.

La práctica de sintaxis busca dos comprobaciones de Node sobre el mismo nombre
de archivo y una edición intermedia. La serie 1 → edición → 0 es una pista.
El ensayo cubre solo una inserción en una declaración de función sencilla.
Las sugerencias no se aplican. El código observado nunca pasa al verificador.
La validación numérica acepta respuestas exactas {"rows":[[a,b,y],...]} de 8 a 40 filas.
El archivo independiente debe contener {"exam":[...],"transfer":[...]} con
filas del mismo tipo. Usa al menos 4 casos distintos en cada grupo y sin repetir
entradas. Revisa el origen y los datos antes de aprobarlos. Solo C0 ejecuta su
programa XI integrado, con siete familias de reglas numéricas. La aprobación
no incorpora código ni actualiza el grafo completo de Genesis.`);
}
async function withDatabase(file,fn){
  if(!existsSync(file))throw Error('Aún no hay observaciones en esa base.');
  if(!lstatSync(file).isFile())throw Error('Base no válida.');
  const {DatabaseSync}=await import('node:sqlite');
  const db=new DatabaseSync(file,{readOnly:true});
  try{db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON;');return fn(db)}finally{db.close()}
}
function parseRecord(row){
  if(!row||digest(row.payload)!==row.id)throw Error('Falta la observación o no coincide su huella.');
  const e=JSON.parse(row.payload);
  if(e.v!==1||e.source!=='opencode'||e.role!=='assistant'||e.kind!=='dialogue')throw Error('Se necesita una respuesta visible del asistente.');
  let data;
  try{data=JSON.parse(e.text)}catch{throw Error('La respuesta no es una tabla de enteros.')}
  if(!data||Object.keys(data).join()!=='rows'||!Array.isArray(data.rows)||data.rows.length<8||data.rows.length>40||data.rows.some(t=>!Array.isArray(t)||t.length!==3||!t.every(Number.isSafeInteger)))throw Error('Se necesita una única tabla rows de 8 a 40 ternas enteras.');
  return data.rows;
}
function pin(id){if(!/^[a-f0-9]{64}$/.test(id||''))throw Error('Se requiere la huella completa de 64 caracteres.');return id}
async function table(dbfile,id){return withDatabase(dbfile,db=>parseRecord(db.prepare('SELECT id,payload FROM experience WHERE id=?').get(pin(id))))}
function save(result,scope,id,hold){
  const item={tipo:scope,id,pruebas:digest(JSON.stringify(hold)),...result};
  const file=join(base,pin(id)+'.regla.json'),txt=JSON.stringify(item,null,2)+'\n';
  if(!existsSync(file))writeFileSync(file,txt,{mode:0o600,flag:'wx'});
  else if(safeFile(file)!==txt)throw Error('Esa huella ya tiene otro resultado. Conservé el anterior.');
  const ok=JSON.parse(safeFile(file));
  const val=predict(ok.rule,9,4);
  console.log('REVERSE · '+ok.name+' · escala '+ok.rule.scale+' · ajuste '+ok.rule.bias);
  console.log('Examen '+ok.exam+'/'+ok.exam+' · transferencia '+ok.transfer+'/'+ok.transfer+' · consultas adicionales '+ok.queries.length);
  console.log('Al reabrir la regla, con 9 y 4 obtuve '+val+'.');
  console.log('ID '+id);
  return item;
}
function local(n){
  const {rows,exam,transfer}=samples(n),result=study(rows,exam,transfer);
  console.log('Práctica local con ejemplos sintéticos. Esta prueba no abre ni observa OpenCode.');
  save(result,'local',digest(JSON.stringify({local:rows})),{exam,transfer});
}
export async function main(args){
  const [mode,arg,a,b]=args;
  if(!mode||['--help','--ayuda','-h'].includes(mode))return help();
  privateDirectory(base);
  const {commands,interpret}=await import('./interpretar.mjs');
  const context={home,base,real,withDatabase};
  if(commands.includes(mode))return interpret(args,context);
  if(mode==='--local'||mode==='--prueba'){
    const n=Number(arg??4);
    if(!Number.isInteger(n)||n<1||n>7)throw Error('Usa un número del 1 al 7.');
    if(mode==='--local')return local(n);
    let r;
    try{
      const {launch}=await import('./arranque.mjs');
      r=await launch(home,base,true,n);
    }catch(e){
      if(!e.message.startsWith('No encontré un OpenCode')&&e.code!=='ERR_UNKNOWN_BUILTIN_MODULE')throw e;
      console.log(e.code==='ERR_UNKNOWN_BUILTIN_MODULE'?'Este Node carece de SQLite. Usa Node.js 24 con node:sqlite para observar.':e.message);
      return local(n);
    }
    const rows=await table(r.archivo,r.record);
    const {exam,transfer}=r.data;
    const c0=study(rows,exam,transfer);
    console.log('Captura verificada · petición, lectura fallida, lectura corregida y respuesta con '+rows.length+' ejemplos.');
    const rule=save(c0,'prueba-opencode',r.record,{exam,transfer});
    const receipt=JSON.stringify({...r,archivo:'pruebas.sqlite',rule},null,2)+'\n';
    writeFileSync(join(base,r.record+'.prueba.json'),receipt,{mode:0o600,flag:'wx'});
    return;
  }
  if(mode==='--observar'){
    if(args.length!==1)throw Error('Abre el taller con --observar. Escribe el pedido dentro de OpenCode.');
    console.log('Solo el taller nuevo. Se guarda texto visible, código, usos de herramientas, resultados y lecciones validadas del último turno. Evita secretos.');
    console.log('Tu proveedor de OpenCode puede usar Internet y cobrar. Sal de OpenCode para detener la observación.');
    const {launch}=await import('./arranque.mjs');
    const result=await launch(home,base,false);
    if(result?.session)return interpret(['--explicar',result.session],{...context,liveEnd:true});
    console.log('No llegaron eventos nuevos. Abre una sesión nueva dentro del taller.');return;
  }
  if(mode==='--estado'){
    for(const [label,p] of [['Taller',real],['Práctica OpenCode',join(base,'pruebas.sqlite')]]){
      if(!existsSync(p)){console.log(label+' · sin registros');continue}
      await withDatabase(p,db=>{
        const counts=db.prepare('select kind,count(*) as n from experience group by kind').all();
        console.log(label+' · '+counts.map(x=>x.n+' '+(x.kind==='tool'?'acciones':x.kind==='gap'?'eventos omitidos':'textos')).join(' · '));
      });
    }
    const files=readdirSync(base).filter(x=>/^[a-f0-9]{64}\.regla\.json$/.test(x));
    console.log('Reglas verificadas de C0 · '+files.length);
    for(const f of files){const r=JSON.parse(safeFile(join(base,f)));console.log(clean(r.tipo+' · '+r.name+' · '+r.id))}
    return;
  }
  if(mode==='--cambios'||mode==='--practicar'||mode==='--sugerir'){
    const {changes,rehearse,suggest}=await import('./cambios.mjs');
    if(mode==='--sugerir'){
      const r=JSON.parse(safeFile(join(base,pin(arg)+'.cambio.json')));
      if(r.record!==arg)throw Error('Identificador diferente.');
      return console.log(clean(suggest(r.rule,a)||'Sin sugerencia para esa línea.'));
    }
    const list=await withDatabase(real,changes);
    if(mode==='--cambios'){
      if(!list.length)console.log('Sin secuencias completas de comprobación, edición y nueva comprobación de sintaxis.');
      for(const item of list.slice(-10)){
        console.log(item.id+' · '+clean(item.file)+' · 1 → edición → 0');
        console.log('Antes   '+clean(item.before).slice(0,520));
        console.log('Después '+clean(item.after).slice(0,520));
      }
      return;
    }
    const item=list.find(x=>x.id===pin(arg));
    if(!item)throw Error('No encuentro ese cambio revisado.');
    const result=rehearse(item),file=join(base,item.id+'.cambio.json'),text=JSON.stringify(result,null,2)+'\n';
    if(!existsSync(file))writeFileSync(file,text,{flag:'wx',mode:0o600});
    else if(safeFile(file)!==text)throw Error('Hay otra regla para esa observación.');
    console.log('Práctica de sintaxis · '+result.passed+' correcciones comprobadas · '+result.controls+' controles sin cambios.');
    console.log(result.evidence[0].sample+'  →  '+result.evidence[0].fixed);
    return;
  }
  if(mode==='--revisar'){
    if(arg){console.log(JSON.stringify({id:arg,rows:await table(real,arg)}));return}
    return withDatabase(real,db=>{
      let n=0;
      for(const row of db.prepare("SELECT id,payload FROM experience WHERE kind='dialogue' ORDER BY rowid DESC").iterate()){
        let data;try{data=parseRecord(row)}catch{continue}
        console.log(row.id+' · '+data.length+' ejemplos');if(++n===20)break;
      }
      if(!n)console.log('Todavía no hay una tabla compatible. Las conversaciones normales no son lecciones numéricas.');
    });
  }
  if(mode==='--aprobar'){
    if(args.length!==3)throw Error('Indica la huella y un archivo independiente de pruebas.');
    const rows=await table(real,arg),checks=JSON.parse(safeFile(a));
    const {exam,transfer}=checks;
    save(study(rows,exam,transfer),'taller-revisado',arg,{exam,transfer});return;
  }
  if(mode==='--predecir'){
    if(![a,b].every(s=>/^-?\d{1,2}$/.test(s||'')))throw Error('Escribe dos enteros de -20 a 20.');
    const item=JSON.parse(safeFile(join(base,pin(arg)+'.regla.json')));
    if(item.id!==arg)throw Error('Identificador diferente.');
    console.log(predict(item.rule,Number(a),Number(b)));return;
  }
  throw Error('Opción desconocida. Consulta --ayuda.');
}
