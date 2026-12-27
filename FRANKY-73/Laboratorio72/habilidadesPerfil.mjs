// Ensayos aislados de selección de reglas y retención entre procesos de chat.
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual as igual} from 'node:util'

function conPerfiles(salida,prueba){
  const hogares=[0,1].map(()=>mkdtempSync(join(salida,'ensayo-')))
  try {return prueba(...hogares)}
  finally {for(const h of hogares)rmSync(h,{recursive:true,force:true})}
}
function leerPerfil(home){
  const p=join(home,'REVERSE','memoria','aprendizaje.json')
  return existsSync(p)?JSON.parse(readFileSync(p)):{}
}

// Cada reto recibe datos numéricos, sin nombres de fichas. Los dos últimos
// vectores distintos nunca llegan a /reto. Se contrastan con un perfil nuevo.
function retos({habilidades,cards,run,elegibles,conversar,origen,salida}){
  const programas=Object.keys(cards).filter(k=>cards[k].rep==='binding'&&cards[k].run.kind==='integer')
  const candidatos=habilidades.filter(t=>programas.includes(t.registro))
  const resultados=new Map()
  function probarLote(lote,carpeta,limpio){
    const instruccion=t=>'/reto '+t.nombre+' '+t.ajuste.map(p=>[...p.x,p.y].join(' ')).join('; ')
    const a=conversar(carpeta,lote.map(instruccion),origen)
    const memoria=leerPerfil(carpeta)
    const consultas=lote.flatMap(t=>t.prueba.map(p=>'/predecir '+t.nombre+' '+p.x.join(' ')))
    const b=conversar(carpeta,consultas)
    const c=conversar(limpio,consultas)
    for(const [i,t] of lote.entries()){
      const perfil=memoria.retos?.['r_'+t.nombre]
      const guardado=igual(perfil?.rows,t.ajuste.map(({x,y})=>({x,y})))
      // Se comprueban todos los compatibles con el conjunto de ajuste.
      const compatibles=programas.filter(k=>cards[k].run.fields.length===t.ajuste[0].x.length&&
        t.ajuste.every(({x,y})=>{
          try {const r=run(k,x);return r.status==='answer'&&r.value===y} catch{return false}
        }))
      const control=t.prueba.map(({i:indice,y},j)=>{
        const prediccion=b[2*i+j],nueva=c[2*i+j]
        const esperada=t.nombre+' → '+y+' · Coinciden los '+compatibles.length+' programas compatibles con tus datos. Predicción provisional.'
        return {indice,y,prediccion,nueva,exacta:prediccion===esperada,
          exigePerfil:nueva==='FRANKY · Falta el reto o la entrada.'}
      })
      const exito=guardado&&perfil.hits>=3&&compatibles.includes(t.registro)&&control.every(x=>x.exacta&&x.exigePerfil)
      resultados.set(t.id,{nombre:t.nombre,ajuste:t.ajuste.map(x=>x.i),guardado,
        confirmaciones:perfil?.hits,formacion:a[i],compatibles,control,exito,
        unico:exito&&compatibles.length===1,
        dosResultados:exito&&control[0].y!==control[1].y})
    }
  }
  for(let i=0;i<candidatos.length;i+=24){
    const lote=candidatos.slice(i,i+24).map(({id,registro},j)=>{
      const filas=[...new Map(elegibles(registro).map(t=>[JSON.stringify(t.x),t])).values()]
      if(filas.length<8||filas.length>18)throw Error('Faltan vectores independientes para '+id)
      return {id,registro,nombre:'serie'+(i+j),ajuste:filas.slice(0,-2),prueba:filas.slice(-2)}
    })
    conPerfiles(salida,(h,c)=>probarLote(lote,h,c))
  }
  return {programas:programas.length,resultados}
}

// La reserva de /entrena forma parte del procedimiento de aprendizaje. El
// oráculo final genera otras consultas mediante funciones separadas del motor.
function leyes({deducir,conversar,origen,salida}){
  return conPerfiles(salida,(carpeta,limpio)=>{
    const familias=[
      ['cuarzo',x=>5*x+8],
      ['azul',x=>x*(2*x-3)+17],
      ['cobre',x=>Math.min(10+8*x,27)],
      ['marfil',x=>(4*x+1)%7]
    ]
    const crear=([nombre,fn])=>{
      const filas=Array.from({length:8},(_,x)=>[x,fn(x),x<5?'ajuste':'prueba'])
      const version=refutar=>'/entrena '+nombre+(refutar?'b':'')+' '+filas.map(([x,y],i)=>
        (i===5?'| ':'')+x+','+(refutar&&i===6?y+1:y)).join(' ')
      const r=deducir(filas)
      return {nombre,filas,orden:version(false),contraste:version(true),pasos:r.pasos,
        prueba:[11,31,48].map(x=>({x,y:fn(x),orden:'/predice '+nombre+' '+x}))}
    }
    const modelos=familias.map(crear)
    const receta='I-07 a b c d | IR-146 @1 divisor'
    const formacion=conversar(carpeta,[...modelos.flatMap(t=>[t.orden,t.contraste]),'/combina caja '+receta],origen)
    const perfil=leerPerfil(carpeta)
    const consultas=[...modelos.flatMap(t=>t.prueba.map(p=>p.orden)),'/aplica caja a=24 b=13 c=0 d=0 divisor=7']
    const b=conversar(carpeta,consultas),c=conversar(limpio,consultas)
    for(const [i,t] of modelos.entries()){
      t.entrenamiento=formacion[2*i]
      t.refutacion=formacion[2*i+1]
      t.guardado=perfil.leyes14?.['ley_'+t.nombre]
      t.rechaza=t.refutacion.includes('falla en x = 6.')&&
        !Object.hasOwn(perfil.leyes14??{},'ley_'+t.nombre+'b')
      for(const [j,p] of t.prueba.entries()){
        p.conPerfil=b[3*i+j]
        p.sinPerfil=c[3*i+j]
        p.acierto=!!t.guardado&&p.conPerfil===t.guardado.formula+' · Para x = '+p.x+' predigo '+p.y+'. Es una extrapolación.'&&
          p.sinPerfil==='FRANKY · Modelo desconocido. Usa /leyes.'
      }
      t.superado=t.prueba.every(x=>x.acierto)&&t.rechaza
    }
    const cadena={receta,orden:consultas.at(-1),formacion:formacion.at(-1),conPerfil:b.at(-1),sinPerfil:c.at(-1)}
    cadena.recuperada=perfil.chains?.c_caja===receta&&cadena.conPerfil.split('\n').includes('Resultado · [5,2]')&&
      !cadena.sinPerfil.includes('Resultado · ')
    return {modelos,cadena}
  })
}

export function probarPerfil(contexto){
  const {programas,resultados}=retos(contexto)
  const personal=leyes(contexto)
  const idsIR=new Set(personal.modelos.filter(v=>v.superado)
    .flatMap(t=>t.pasos.filter(v=>v.estado==='answer').map(v=>v.id)))
  return {programas,resultados,personal,idsIR}
}
