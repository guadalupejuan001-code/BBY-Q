// Antiunificación de columnas. Se aíslan las posiciones que cambian juntas
// en todos los ejemplos sin convertir nombres propios en reglas.
const clave=x=>x.toLowerCase().normalize('NFC')
export function palabras73(s){
 if(typeof s!=='string'||s.length>400||/[\p{C}]/u.test(s))throw Error('Frase no válida.')
 const a=s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*|[^\s]/gu)??[]
 if(!a.length||a.length>56)throw Error('Usa entre 1 y 56 palabras o signos.')
 return a
}
export function extraer73(pares){
 if(pares.length<2||pares.length>20)throw Error('Necesito entre dos y veinte ejemplos.')
 const n=pares[0][0].length,m=pares[0][1].length
 if(!pares.every(([x,y])=>x.length===n&&y.length===m))return null
 const fijas=[],salida=[],iguales=[],variables=[]
 const constante=(k,i)=>pares.every(p=>p[k][i]===pares[0][k][i])
 const coincide=(i,j,k)=>pares.every(p=>p[0][i]===p[k][j])
 for(let i=0;i<n;i++){
  if(constante(0,i))fijas.push([i,pares[0][0][i]])
  else{
   const mismo=variables.find(j=>coincide(i,j,0))
   if(mismo===undefined)variables.push(i)
   else iguales.push([mismo,i])
  }
 }
 if(!variables.length||!fijas.some(([,v])=>/[\p{L}]/u.test(v)))return null
 for(let i=0;i<m;i++){
  if(constante(1,i))salida.push(pares[0][1][i])
  else{
   const j=variables.find(j=>coincide(j,i,1))
   if(j===undefined)return null
   salida.push(j)
  }
 }
 if(!salida.some(Number.isInteger))return null
 return {n,fijas,iguales,salida}
}
export function proyectar73(m,x,original=x){
 if(!m||x.length!==m.n||m.fijas.some(([i,k])=>x[i]!==k)||m.iguales.some(([i,j])=>x[i]!==x[j]))return null
 return m.salida.map(v=>typeof v==='number'?original[v]:v)
}
export function aprenderFrase73(datos){
 const pares=datos.map(([p,r])=>[palabras73(p).map(clave),palabras73(r).map(clave)])
 return extraer73(pares)
}
export function interpretar73(esquemas,texto){
 if(!esquemas?.length||texto.length>400||!texto.endsWith('?'))return null
 let palabras
 try{palabras=palabras73(texto)}catch{return null}
 const x=palabras.map(clave),alternativas=new Map()
 for(const e of esquemas){
  if(e.tipo)continue
  const y=proyectar73(aprenderFrase73(e.pares),x,palabras)
  if(!y)continue
  const t=y.join(' ').replace(/ ([,.?!:])/gu,'$1')
  alternativas.set(t,e.nombre)
 }
 if(!alternativas.size)return null
 if(alternativas.size>1)return {estado:'ambiguo',valor:null,texto:'¿Qué ejemplo separa las interpretaciones posibles?',confianza:0,alternativas:[...alternativas.keys()]}
 const [valor,nombre]=alternativas.entries().next().value
 return {estado:'hipotesis',valor,texto:valor,confianza:.55,evidencia:{nombre,metodo:'correspondencia entre posiciones'}}
}
