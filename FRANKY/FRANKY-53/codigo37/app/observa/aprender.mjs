// Una acción candidata es el índice de una comprobación previa, o -1 para abstenerse.
// Nunca se materializa el texto de una orden para ejecutarla.
import {induce,infer} from './xi.mjs';
const basename=path=>path.split('/').at(-1);
function signals(caseData,i){
  const x=caseData.checks[i];
  return {archivo:x.path===caseData.path,fallo:x.code!==null&&x.code!==0,
    nombre:basename(x.path)===basename(caseData.path),reciente:i===caseData.checks.length-1};
}
function baseline(c){
  return c.checks.findLastIndex(x=>x.code!==null&&x.code!==0);
}
export function choose(tree,c){
  const chosen=[];
  for(let i=0;i<c.checks.length;i++)if(infer(tree,signals(c,i)).value==='elegir')chosen.push(i);
  return chosen.length===1?chosen[0]:-1;
}
// Política de intervención declarada. Un control de otro archivo y uno que
// ya pasaba son negativos. La posición en la secuencia no determina la etiqueta.
function augment(seed){
  const original=seed.checks[seed.expected];
  if(!original||original.path!==seed.path||original.code===0||original.code==null)throw Error('No hay una demostración positiva.');
  const rows=seed.checks.map((_,i)=>[signals(seed,i),i===seed.expected]);
  const kinds=['simple','cruzado'];
  for(const kind of kinds){
    const copy=kind==='simple'?'ensayo/a.js':'otra/ruta/tabla.py';
    const same='control/'+basename(copy),other='aux/distinto.rb';
    const a={path:copy,code:original.code},b={path:other,code:1},c={path:same,code:1},d={path:copy,code:0};
    for(const [checks,expected] of [[[a,b],0],[[c,a],1],[[b,d],-1],[[d,c],-1],[[a],0],[[b],-1]]){
      checks.forEach((_,i)=>rows.push([signals({path:copy,checks},i),i===expected]));
    }
  }
  return rows;
}
// Oráculo separado del inductor. Con dos candidatas plausibles se pide aclaración.
// Los escenarios son inventados y las respuestas esperadas están fijadas aquí.
export function exam(){
  const scenarios=[
    ['un fallo',['A'],0],['control intercalado',['A','B','C'],0],
    ['solo otro archivo',['B'],-1],['comprobación previa sana',['a'],-1],
    ['archivo homónimo',['D','B'],-1],['salida desconocida',['?'],-1],
    ['recuperar la intermedia',['B','A','D'],1],['dos candidatas',['A','A'],-1],
    ['ninguna candidata',[],-1],['control al final',['A','b'],0],
    ['falla otro y el objetivo pasa',['B','a'],-1],['última pertinente',['D','C','A'],2],
    ['ruta duplicada',['A','D'],0],['salida pendiente y otro fallo',['?','C'],-1],
    ['tres distractores',['b','B','A','C'],2],['solo éxitos',['a','b'],-1]
  ];
  return scenarios.map(([name,seq,expected],i)=>{
    const path=['lib/pago.js','src/informes.py','ci/tarea.sh','web/edad.rb'][i%4];
    const files={A:path,B:'test/otro.js',C:'tools/lote.sh',D:'tmp/'+basename(path),'?':path};
    return {name,path,expected,checks:seq.map(k=>({path:files[k.toUpperCase()],code:k==='?'?null:k===k.toUpperCase()?2:0}))};
  });
}
function comparison(test,tree){
  const results=test.map(c=>({...c,before:baseline(c),after:choose(tree,c)}));
  const old=results.filter(x=>x.before===x.expected),fresh=results.filter(x=>x.after===x.expected);
  return {total:test.length,before:old.length,after:fresh.length,
    retained:old.every(x=>x.after===x.expected),results};
}
export function train(seed,brain,permission=false,known=false){
  // El último paso se oculta al decidir y solo sirve como etiqueta del ejemplo.
  const examples=augment(seed),tree=induce(examples);
  const score=comparison(exam(),tree);
  const control=score.results[1],code=x=>'indice'+x;
  const rival=brain('predicciones',{control:true,teoria_a:code(control.before),teoria_b:code(control.after),observado:code(control.expected)});
  const counter=brain('falsar',{ambito:'repeticion',antecedente:true,clase:'repeticion',consecuente:control.before===control.expected,valido:true});
  const delta=brain('atribucion',{caso_a:'contrastes',caso_b:'contrastes',controlado:true,con_rasgo:score.after,sin_rasgo:score.before});
  const choice=brain('XX-01',{mismo_presupuesto:true,sin_filtracion:true,transferencia_a:score.before,transferencia_b:score.after});
  const review=brain('XX-08',{caso_reservado:true,conserva_anterior:score.retained,error_antes:score.total-score.before,error_despues:score.total-score.after});
  const proposed=brain('VIII-46',{catalogada:known,efecto_estable:score.retained,minimo:2,repeticiones:score.results.filter(x=>x.before!==x.expected&&x.after===x.expected).length});
  const passed=proposed==='proponer'&&rival==='compatible_b'&&counter==='contraejemplo'&&choice==='metodo_b'&&delta==='aporte_positivo'&&review==='aceptar'&&score.after===score.total&&choose(tree,seed)===seed.expected;
  const gate=brain('XIX-28',{autorizado:permission,habilidad:'elegir comprobacion',objetivo:'elegir comprobacion',supera_prueba:passed});
  return {tree,scope:seed.scope,examples:examples.length,score,rival,counter,choice,delta,review,proposed,gate,passed};
}
