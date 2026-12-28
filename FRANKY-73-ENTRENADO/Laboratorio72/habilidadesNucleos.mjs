// Equivalencia parcial de estructuras. Solo se permutan nombres externos.
// El orden de argumentos, las cotas y las operaciones siguen siendo significativos.
export function agruparNucleos({habilidades,cards,huella,clave,elegibles,verificar}){
  function describir(k){
    const c=cards[k],m=c.run
    if(c.rep==='inverse'&&m.program.mode==='operacion'){
      const p=m.program
      return {familia:'operacion',firma:[p.keys.map(a=>p.fields[a]),p.rule,m.bounds],entrada:p.keys}
    }
    if(c.rep==='binding'&&m.kind==='integer'){
      const f=m.function
      return {familia:'entero',firma:[m.fields.length,m.signed,m.valid,f.mode,
        f.mode==='i2'?f.code:[f.heads,f.terms]]}
    }
    if(c.rep==='foundation'&&m.mode==='calculo'){
      return {familia:'calculo',firma:[m.keys.length,m.indices,m.weights],entrada:m.keys,salida:m.names}
    }
    return null
  }
  const grupos=new Map(),porId=new Map(),estadisticas={}
  for(const {id,registro} of habilidades){
    const ficha=describir(registro)
    if(!ficha)continue
    const {familia,firma}=ficha
    const nucleo=huella(clave([familia,firma]))
    if(!grupos.has(nucleo))grupos.set(nucleo,[])
    grupos.get(nucleo).push({id,registro,...ficha})
    porId.set(id,nucleo)
  }
  const trasladar=(valor,camposA,camposB)=>camposA?
    Object.fromEntries(camposA.map((k,i)=>[camposB[i],valor[k]])):valor
  const duplicados=[]
  for(const [nucleo,grupo] of grupos){
    const {familia}=grupo[0]
    const s=estadisticas[familia]??={ids:0,nucleos:0,compartidos:0,idsCompartidos:0,cruces:0,fallos:0}
    s.nucleos++
    s.ids+=grupo.length
    if(grupo.length<2)continue
    s.compartidos++
    s.idsCompartidos+=grupo.length
    const incidencias=[]
    let cruces=0
    for(const a of grupo){
      for(const b of grupo){
        if(a.id===b.id)continue
        for(const {i,x,y} of elegibles(a.registro)){
          const ok=verificar(b.id,trasladar(x,a.entrada,b.entrada),['answer',trasladar(y,a.salida,b.salida)])
          if(!ok)incidencias.push({de:a.id,a:b.id,indice:i})
          cruces++
        }
      }
    }
    s.cruces+=cruces
    s.fallos+=incidencias.length
    duplicados.push({familia,nucleo,ids:grupo.map(p=>p.id),cruces,incidencias})
  }
  return {estadisticas,duplicados,porId}
}
