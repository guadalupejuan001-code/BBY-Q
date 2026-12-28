// Las fichas ya instaladas y las nuevas se consultan por el mismo índice.
// Hay dos rutas independientes: reconocimiento de expresiones y recuperación
// por palabras distintivas. Ninguna descarga ni ejecuta las URL de las fichas.
export const normal59=s=>String(s??'').normalize('NFC').toLowerCase()
 .replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[^\p{L}\d]+/gu,' ').trim()
export const areas59=Object.freeze({fisica:'Física',matematicas:'Matemáticas',biologia:'Biología',quimica:'Química',ciencias:'Ciencias'})
export function area59(s){
 const a=normal59(s)
 return Object.keys(areas59).find(k=>a===k||a===normal59(areas59[k])||k==='matematicas'&&/^(?:mate|mates|matematica|calculo)$/.test(a)||k==='fisica'&&a==='fisica teorica'||k==='ciencias'&&/^(?:ciencia|tierra|astronomia|metodo cientifico)$/.test(a))
}
const stop=new Set(('a al algun alguna ante aqui asi ayer bajo cada como con cual cuales cuando cuanto cuanta cuantos cuantas de del desde donde e el ella ello en entre era eran es ese esa esto estos estas esta este esos estaba estar estoy son ser fui se sea por para que porque pero o y hay ya mi mis me lo los la las le les un una unos unas si sin te ti tu tus su sus no solo soy somos tengo tenia sabes sobre tambien cual seria hacer hacen hace podemos puede puedo puedes podria quiero necesito saber conocer explicar explicame explica explicas dime dar dame das ponme cuenta cuentame ejemplo ejemplos mas simple sencillo facilmente facil breve palabras otra ahora hoy eso entonces oye bro franky favor ayudame pz pues porfa va gracias tal vez funciona sirven sirve significa llama llamamos llamaria nombrar definir define definicion diferencia diferencias distingue relacion relaciona relacionan respecto pasa ocurre tipo ver tiene tienen afecta hay lugar existe pregunta tema muestra muestrame pasa').split(' '))
export function raiz59(x){
 if(x.length<4||/^(?:gas|tesis|crisis|analisis|hipotesis|sintesis|fotosintesis|mitosis|meiosis|osmosis|genesis|universo|virus|celsius|dosis|herpes|datos|menos|series|entropia|agua|aguas|sistema|sistemas|especies|estadistica|estadisticas)$/.test(x))return x
 if(x.endsWith('ces')&&x.length>5)return x.slice(0,-3)+'z'
 if(x.length>5&&/(?:iones|ores|ales|anes|eles|iles|ades|ares|ones|unes|enes|eses)$/.test(x))return x.slice(0,-2)
 return x.length>4&&/[aeiou]s$/.test(x)?x.slice(0,-1):x
}
export const terminos59=q=>[...new Set(normal59(q).split(' ').filter(x=>x.length>1&&!stop.has(x)&&!/^\d+$/.test(x)).map(raiz59))]
const forma=s=>normal59(s).split(' ').map(raiz59).join(' ')
const unicos=a=>[...new Set(a.filter(Boolean))]
export function fichasPrevias59(archivo){
 return Object.entries(archivo.cards).map(([id,c])=>({
  id:'curso10-'+id,area:'fisica',nombre:c.title,alias:unicos([...c.aliases,...Object.keys(archivo.index).filter(k=>archivo.index[k]===id)]),
  explicacion:unicos([c.idea,c.law]).join(' '),ejemplo:c.example,limite:c.limit,
  conexiones:c.related.map(it=>archivo.cards[it]?.title).filter(Boolean),
  fuente:archivo.refs[c.refs[0]]?.url,legado:true
 }))
}
// La mayor especificidad manda sobre una coincidencia parcial, por ejemplo
// «velocidad de reacción» frente a «velocidad». Se conserva la polisemia.
export function crearIndice59(fichas,extras={},relaciones=[]){
 const porId=new Map(),titulos=new Map(),expresiones=new Map(),pares=new Map(),grafo=new Map()
 const vocab=new Map(),peso=new Map()
 const unir=(a,b,tipo,texto='')=>{
  if(!a||!b||a.id===b.id)return
  const anotar=(x,y)=>{
   const vecinos=grafo.get(x.id)
   if(!vecinos.has(y.id)||texto)vecinos.set(y.id,{id:y.id,tipo,texto})
  }
  anotar(a,b);anotar(b,a)
 }
 for(const f of fichas){
  if(!f.id||porId.has(f.id)||!areas59[f.area]||!f.nombre||!f.explicacion||!f.ejemplo||!f.limite||!Array.isArray(f.alias)||!Array.isArray(f.conexiones))throw Error('Ficha incompleta o ID repetido · '+f.id)
  const nombre=forma(f.nombre)
  porId.set(f.id,f);grafo.set(f.id,new Map())
  if(!titulos.has(nombre))titulos.set(nombre,[])
  titulos.get(nombre).push(f)
 }
 function inscribir(k,f,prioridad){
  if(!k||k.length<2||k.split(' ').length>16)return
  if(!expresiones.has(k))expresiones.set(k,new Map())
  const m=expresiones.get(k)
  m.set(f.id,Math.max(m.get(f.id)??0,prioridad-(f.legado?2:0)))
 }
 for(const f of fichas){
  const rasgos=new Map()
  function registrar(s,p){
   for(const t of terminos59(s))rasgos.set(t,Math.max(p,rasgos.get(t)??0))
  }
  for(const s of [f.nombre,...f.alias]){
   const principal=s===f.nombre
   inscribir(forma(s),f,principal?10:8)
   registrar(s,principal?6:4)
  }
  registrar(f.explicacion,2);registrar(f.ejemplo,1)
  for(const [t,p] of rasgos){
   if(!vocab.has(t))vocab.set(t,[])
   vocab.get(t).push([f.id,p])
  }
 }
 const exactos=s=>[...(expresiones.get(forma(s))??[])].sort((a,b)=>b[1]-a[1]).map(([id])=>porId.get(id))
 function porNombre(s,area){
  if(porId.has(s))return porId.get(s)
  const a=exactos(s)
  return (area&&a.find(x=>x.area===area))||a[0]
 }
 for(const [destino,pistas] of Object.entries(extras)){
  const f=porNombre(destino)
  if(!f)continue
  for(const s of pistas.split('|'))inscribir(forma(s),f,7)
 }
 for(const f of fichas)for(const s of f.conexiones)unir(f,porNombre(s,f.area),'relacionado')
 for(const [a,b,texto] of relaciones){
  const u=porNombre(a),v=porNombre(b)
  if(u&&v){unir(u,v,'explicado',texto);pares.set([u.id,v.id].sort().join('|'),texto)}
 }
 for(const [t,docs] of vocab)peso.set(t,Math.log((fichas.length+1)/(docs.length+.5)))
 function detectar(q,{area=null}={}){
  const palabras=forma(q).split(' ').slice(0,110)
  const hits=[]
  for(let i=0;i<palabras.length;i++){
   for(let j=Math.min(i+16,palabras.length);j>i;j--){
    const frase=palabras.slice(i,j).join(' '),m=expresiones.get(frase)
    if(!m)continue
    const opciones=[...m].map(([id,p])=>{
     const f=porId.get(id);return {f,p:p+(area===f.area?4:0)}
    }).sort((a,b)=>b.p-a.p)
    const {f,p}=opciones[0]
    if(!hits.some(x=>x.f.id===f.id)){
     const alternas=opciones.slice(1).filter(x=>x.p===p&&x.f.area!==f.area&&!x.f.legado).map(x=>x.f)
     hits.push({f,frase,i,fin:j,alternas})
    }
    i=j-1;break
   }
  }
  return hits
 }
 function recuperar(q,{area=null,max=4}={}){
  const t=terminos59(q).slice(0,40).filter(x=>peso.has(x))
  if(!t.length)return []
  const marcas=new Map()
  for(const x of t)for(const [id,p] of vocab.get(x)){
   const m=marcas.get(id)??{f:porId.get(id),coinciden:[],peso:0,fuerte:0}
   m.coinciden.push(x);m.peso+=Math.min(4,p)*peso.get(x)
   if(p>=4)m.fuerte++
   marcas.set(id,m)
  }
  for(const a of marcas.values()){
   a.cobertura=a.coinciden.length/t.length
   a.peso*=((area===a.f.area?1.18:1)*(a.f.legado?.94:1)*(.45+.55*a.cobertura))
  }
  return [...marcas.values()].sort((a,b)=>b.peso-a.peso).slice(0,max)
 }
 function camino(inicio,fin,limite=3){
  if(inicio.id===fin.id)return []
  const cola=[[inicio.id,[]]],vistos=new Set([inicio.id])
  for(let i=0;i<cola.length&&i<400;i++){
   const [id,prev]=cola[i];if(prev.length>=limite)continue
   const adyacentes=[...(grafo.get(id)?.values()??[])].sort((a,b)=>Number(!!b.texto)-Number(!!a.texto))
   for(const e of adyacentes){
    if(vistos.has(e.id))continue
    const ruta=[...prev,{...e,desde:porId.get(id),hasta:porId.get(e.id)}]
    if(e.id===fin.id)return ruta
    vistos.add(e.id);cola.push([e.id,ruta])
   }
  }
  return []
 }
 const vecinos=f=>[...(grafo.get(f?.id)?.values()??[])].map(x=>porId.get(x.id)).filter(Boolean)
 return {porId,titulos,grafo,porNombre,exactos,detectar,recuperar,camino,vecinos,expresiones:expresiones.size,relaciones:pares.size}
}

