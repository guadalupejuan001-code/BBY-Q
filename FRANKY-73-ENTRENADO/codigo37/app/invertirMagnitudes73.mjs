// Inferencia acotada de una magnitud ausente. Un mismo modelo directo
// sirve para todas las incógnitas. Se comprueba la sustitución en el árbol.
import {readFileSync} from 'node:fs'
import {ejecutar73} from './programas73.mjs'
const plano=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('−','-')
const vocabulario={
 m:'metro metros',s:'segundo segundos',kg:'kilogramo kilogramos',N:'newton newtons',A:'amperio amperios',
 V:'voltio voltios',W:'vatio vatios watt watts',Ω:'ohm ohms ohmio ohmios',J:'julio julios joule joules',
 C:'culombio culombios coulomb coulombs',F:'faradio faradios',Pa:'pascal pascales',Hz:'hercio hercios hertz',
 mol:'moles',g:'gramo gramos',L:'litro litros',byte:'bytes',ciclo:'ciclos oscilaciones',
 'm/s':'','m/s²':'m/s2 m/s^2','m²':'m2 m^2','m³':'m3 m^3','g/mol':'','mol/L':'',
 'kg/m³':'kg/m3','g/cm³':'g/cm3','cm³':'cm3','byte/s':'bytes/s','N·s':'','kg·m/s':''
}
const equivalencias=new Map()
for(const [u,lista] of Object.entries(vocabulario))
 for(const k of [u,...lista.split(' ').filter(Boolean)])equivalencias.set(plano(k),u)
const conceptos={
 m:'distancia recorrido desplazamiento longitud',s:'tiempo duracion',kg:'masa',N:'fuerza',A:'corriente intensidad',
 V:'tension voltaje potencial',W:'potencia',Ω:'resistencia',J:'energia trabajo',C:'carga',Pa:'presion',Hz:'frecuencia',
 mol:'moles',byte:'bytes',ciclo:'ciclos oscilaciones','m/s':'rapidez velocidad','m/s²':'aceleracion','m²':'area superficie',
 'm³':'volumen','kg/m³':'densidad','N·s':'impulso','kg·m/s':'momento','mol/L':'concentracion'
}
const dic=new Map(Object.entries(conceptos).flatMap(([u,v])=>v.split(' ').map(k=>[k,u])))
const veta=new Set('veces no aproximadamente casi unos unas alterna intermitente dudoso variable variables frena salvo excepto quizas ni o perpendicular perpendiculares minutos horas milisegundos kilometros media mitad doble triple negativa negativo grados cambia pierde disipa rendimiento'.split(' '))
let modelos
const banco=()=>modelos??=JSON.parse(readFileSync(new URL('./datos/dimensiones73.json',import.meta.url)))
export function despejar73(t,datos,salida){
 const {unidades:u,programa:p}=t
 const resultados=[]
 for(let inc=0;inc<3;inc++){
  if(salida!==u[inc]||inc!==2&&u[0]===u[1])continue
  for(const orden of [[0,1],[1,0]]){
   const indices=[0,1,2].filter(i=>i!==inc)
   if(!indices.every((j,k)=>u[j]===datos[orden[k]].unidad))continue
   const x=[]
   for(const [k,j] of indices.entries())x[j]=datos[orden[k]].valor
   const f=v=>ejecutar73(p,inc?[x[0],v]:[v,x[1]])
   if(inc===2)x[inc]=ejecutar73(p,x)
   else{
    // La derivación sólo es válida en programas afines en esta entrada.
    // Se habilita para los árboles binarios simples y se valida la inversa.
    if(!['producto','suma','resta'].includes(p[0])||![0,1].every(j=>p.includes(j)))continue
    const a=f(0),b=f(1)
    if(a===null||b===null||a===b)continue
    x[inc]=(x[2]-a)/(b-a)
   }
   const v=x[inc]
   if(!Number.isSafeInteger(v)||v<0||v>1e12||ejecutar73(p,x)!==x[2])continue
   resultados.push({valor:v,unidad:u[inc],incognita:inc,verificacion:x})
  }
 }
 return resultados
}
export function porMagnitudes73(texto){
 if(typeof texto!=='string'||texto.length>1200)return null
 const s=plano(texto)
 if((s.match(/[?]/g)?.length??0)>1||/\d[.,]\d|[~±%≈<>]|\d\s*[+*/-]\s*\d/u.test(s))return null
 const ts=s.match(/[+-]?\d+|[a-zω]+(?:[²³]|\^?[23](?!\d))?(?:[·/][a-z]+(?:[²³]|\^?[23](?!\d))?)*|[¿?]/gu)??[]
 if(ts.some(k=>veta.has(k)))return null
 const datos=[]
 for(const [i,k] of ts.entries())if(/^[+-]?\d+$/u.test(k)){
  const valor=Number(k),unidad=equivalencias.get(ts[i+1])
  if(!unidad||valor<0||valor>1e6||!Number.isSafeInteger(valor))return null
  datos.push({valor,unidad})
 }
 if(datos.length!==2)return null
 const j=ts.lastIndexOf('¿'),foco=j>=0?ts.slice(j+1):ts.slice(0,ts.findIndex(t=>/^[+-]?\d+$/u.test(t)))
 if(!foco.length||foco.some(t=>/^[+-]?\d+$/u.test(t)))return null
 const explicitas=new Set(foco.filter(k=>k!=='a').map(k=>equivalencias.get(k)).filter(Boolean))
 const objetivos=new Set(foco.map(k=>dic.get(k)).filter(Boolean))
 if(explicitas.size>1)return null
 const objetivo=[...explicitas][0]??(objetivos.size===1?[...objetivos][0]:null)
 if(!objetivo)return null
 const familias={g:'kg','cm³':'m³','g/cm³':'kg/m³'}
 const familia=u=>familias[u]??u
 if(objetivos.size>1||objetivos.size&&familia([...objetivos][0])!==familia(objetivo))return null
 const soluciones=[]
 for(const t of banco()){
  if(t.exige.some(k=>!ts.includes(k)))continue
  if(ts.some(k=>['serie','paralelo'].includes(k)&&!t.exige.includes(k)))continue
  if(t.nombre==='velocidad'&&!ts.includes('reposo'))continue
  const r=despejar73(t,datos,objetivo)
  for(const a of r)soluciones.push({...a,t})
 }
 if(!soluciones.length||new Set(soluciones.map(v=>v.valor)).size>1)return null
 const {valor,unidad,incognita,verificacion,t}=soluciones[0]
 return {estado:'hipotesis',valor,unidad,tema:t.nombre,confianza:.5,entradas:datos,supuestos:[t.supuesto],
  evidencia:{unidades:t.unidades,programa:t.programa,incognita,verificacion},
  frase:'Hipótesis para '+t.nombre+' → '+valor+' '+unidad+'. '+t.supuesto}
}
