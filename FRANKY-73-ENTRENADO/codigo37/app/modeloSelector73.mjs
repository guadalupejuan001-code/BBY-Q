// Representación compartida por el ajuste y la inferencia. Los datos solo sirven
// para reconocer una forma de entrada. No se evalúan expresiones ni programas.
const omitir = new Set(('a al ante aun con cual cuales de del desde donde el ella ellos en es esa eso esta este estas estos entre hay la le les lo los las mas me mi mis para por que quien se sin si son sus su un una unos unas y ya '+
  'dos tres cuatro como cuanto cuantos cuantas tengo tienes puedes podria podrias servir sirve franky dime quiero quisiera necesito busca buscar ayuda ayudame herramienta habilidad ficha programa catalogo favor ejemplo haz dame calcular calcula saber saberlo usar usaria usas usarme resultado dados dato datos caso cual seria hace obtener hallar hay hacer').split(' '))
export const normalizar = s => s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()

export function palabras(s){
  return [...new Set(normalizar(s).split(' ').filter(t=>t.length>=2 && !omitir.has(t) && /[a-z]/.test(t)))]
}
export function rasgos(w){
  const t = w.length>5 ? w.replace(/(?:ciones|cion)$/,'c').replace(/(?:es|as|os|ar|er|ir|a|o|s)$/,'') : w
  return [[w,1],...(w.length>=5 ? [['~'+t,0.79],['*'+w.slice(0,4),0.43]] : [])]
}
const tipo = x => Array.isArray(x)?'v':x==null?'?':typeof x==='object'?'o':typeof x==='string'?'s':typeof x==='boolean'?'b':'n'
export function firma(x){
  if(typeof x==='string')return 's'+x.trim().split(/\s+/).length
  if(Array.isArray(x))return 'v'+x.map(tipo).join('')
  if(x && typeof x==='object')return JSON.stringify(Object.keys(x).sort().map(k=>[k,tipo(x[k])]))
  return ''
}
export function analizar(texto){
  if(typeof texto!=='string'||texto.length>2048||!texto.trim())return {estado:'invalido'}
  const t=texto.trim()
  const corte=t.search(/[{\[]|(?:^|\s)"/)
  // Claves de contrato como capa_privada no son instrucciones conversacionales.
  const n=normalizar(corte<0?t:t.slice(0,corte))
  if(/\b(privado|privada|no aprendas|no analices|sin registrar|no registres|solo escucha|no recuerdes|no memorices|sin consejos|no guardes|no anotes|solo leeme)\b/.test(n))
    return {estado:'restringido'}
  let x, q=t
  if(corte>=0){
    q=t.slice(0,corte).trim()
    try {x=JSON.parse(t.slice(corte))}catch{return {estado:'invalido'}}
    if(!firma(x)||x===''||typeof x==='object'&&!Object.keys(x).length)return {estado:'invalido'}
  }
  const tokens=palabras(q+' '+(typeof x==='string'?x:''))
  if(tokens.length>96)return {estado:'invalido'}
  return {tokens,frase:normalizar(q),forma:firma(x)}
}

// Los pesos globales se aprenden a partir de comparaciones entre la ficha
// correcta y sus rivales. Los términos de cada canal se acumulan por palabra,
// conservando solo la mejor coincidencia entre palabra, raíz y prefijo.
export function alternativas(m,q){
  const porId=new Map(), doc=m.fichas
  function fila(i){
    if(!porId.has(i))porId.set(i,{i,suma:0,literal:0,canal:[0,0,0,0],coinciden:0,forma:0})
    return porId.get(i)
  }
  const total=q.tokens.length
  for(const w of q.tokens){
    const mejor=new Map()
    for(const [k,r] of rasgos(w)){
      const pares=m.terminos.get(k)
      if(!pares)continue
      const peso=r*(1-Math.log(pares.length/2)/Math.log(doc.length+1))
      for(let j=0;j<pares.length;j+=2){
        const i=pares[j]
        if(!mejor.has(i))mejor.set(i,[0,0,0,0,0,0])
        const a=mejor.get(i)
        a[4]=Math.max(a[4],peso)
        if(r===1)a[5]=peso
        for(let b=0;b<4;b++)if(pares[j+1]&(1<<b))a[b]=Math.max(a[b],peso)
      }
    }
    for(const [i,a] of mejor){
      const f=fila(i)
      f.suma+=a[4]; f.literal+=a[5]; f.coinciden+=+(a[4]>=0.29)
      for(let b=0;b<4;b++)f.canal[b]+=a[b]
    }
  }
  const firmas=m.formas.get(q.forma)||[]
  if(q.forma)for(const i of firmas)fila(i).forma=1
  const z=Math.sqrt(Math.max(1,total))
  for(const f of porId.values()){
    const d=doc[f.i], canales=f.canal.map((v,b)=>v/Math.sqrt(Math.max(1,d.tamanos[b])))
    const exacta=+(q.frase===d.normal)
    f.x=[f.suma/z,f.literal/z,f.coinciden/z,...canales,
      f.suma/Math.sqrt(d.longitud),exacta,f.forma,f.forma/Math.sqrt(firmas.length||1)]
    f.simple=f.suma/Math.sqrt(d.longitud)+f.forma
  }
  return [...porId.values()]
}
export const producto=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
export function ordenar(m,filas,base=false){
  const porRegistro=new Map()
  for(const f of filas){
    const r=m.fichas[f.i].registro
    f.p=base?f.simple:producto(f.x,m.orden)
    const previo=porRegistro.get(r)
    if(!previo||f.p>previo.p||f.p===previo.p&&f.i<previo.i)porRegistro.set(r,f)
  }
  return [...porRegistro.values()].sort((a,b)=>b.p-a.p||a.i-b.i)
}
export function indicios(q,ranking){
  const [a,b]=ranking
  if(!a)return null
  const margen=a.p-(b?.p||0), n=Math.max(1,q.tokens.length)
  return [1,a.p/10,margen/5,margen/Math.max(.001,a.p),a.suma/n,a.literal/n,
    a.coinciden/n,Math.min(1,a.coinciden/3),a.forma,a.x.at(-1),a.x[8]]
}
export function preparar(datos){
  return {...datos,terminos:new Map(datos.terminos),formas:new Map(datos.formas),
    fichas:datos.fichas.map(f=>({...f,normal:normalizar(f.titulo)}))}
}
