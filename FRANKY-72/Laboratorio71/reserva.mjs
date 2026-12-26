import {hilo71} from '../codigo37/app/hilo71.mjs'
import {investigar,evaluar} from '../codigo37/app/laboratorio71.mjs'
import {createHash} from 'node:crypto'
const report={},ejemplos={}
function medir(g,ok,ej){
 const m=report[g]??={total:0,aciertos:0};m.total++
 if(ok)m.aciertos++
 else if((ejemplos[g]??=[]).length<2)ejemplos[g].push(ej)
}
for(let i=0;i<5000;i++){
 const id=createHash('sha256').update('rio2026-'+i).digest('hex').replace(/[0-9]/g,n=>'qrstuvwxyz'[n])
 const a=id.slice(0,7),b=id.slice(7,14),k=id.slice(14,21),o=id.slice(21,28),u=id.slice(28,35)
 const p={},f=hilo71(p,()=>{}),t=i%2
 const def='Quien recibe es '+k+' y quien entrega es '+o+'.'
 f(def);f('/guardar71 regla');f('/nuevo')
 const g=hilo71(structuredClone(p),()=>{})
 g('/usar71 regla')
 const evento=t?a+' recibió un sobre de '+b:b+' envió un sobre a '+a
 g(evento)
 const resp=g('¿Quién fue '+o+' en este envío?')
 medir('roles_reinicio_y_voz',resp?.toLowerCase().startsWith(b+' es '),{evento,resp})
 g('Corrijo, '+a+' le dio la nota a '+u)
 const cambio=g('¿A quién llamamos '+k+'?')
 medir('cambio_destinatario',cambio?.toLowerCase().startsWith(u+' es '),{cambio,u})
 const h=hilo71({},()=>{})
 h('Me imaginé que me regalaron un '+a+' y en realidad me regalaron un '+b)
 h('Perdón, lo que me imaginé fue que me regalaron un '+u)
 const real=h('¿Qué me regalaron en realidad?'),sup=h('¿Qué imaginé que me regalaron?')
 medir('dos_planos',real?.includes(b)&&sup?.includes(u),[real,sup])
 const j=hilo71({},()=>{})
 j('Toda '+k+' con '+o+' debe ser verde.')
 j('Vi una '+k+' azul '+(t?'con':'sin')+' '+o+'.')
 const ver=j('¿Esta '+k+' contradice la regla?')
 medir('logica',ver?.startsWith(t?'Sí':'No'),[ver])
 const l=hilo71({},()=>{})
 const limite=i%230
 l('Tengo '+limite+' minutos para la excursión.')
 l('El camino del '+a+' dura '+limite+' minutos y el del '+b+' dura '+limite+' minutos y el del '+u+' dura '+(limite+1)+' minutos.')
 const empate=l('¿Cuál es el más largo que cabe?')
 medir('empate_y_limite',empate?.includes(a)&&empate.includes(b)&&!empate.includes(u),[empate])
 const z=hilo71({},()=>{})
 z('Quien recibe es '+o)
 z(a+' entregó una llave a '+b)
 z('En otro barrio, '+u+' le regaló una llave a '+k+'.')
 const ult=z('¿Quién es '+o+' en este regalo?')
 medir('cambio_de_escena',ult?.toLowerCase().startsWith(k+' es '),[ult,k])
 const w=hilo71({},()=>{})
 w('Investiga esta máquina')
 const n=i%101-50,v=i%23-11
 w(n+' → '+v)
 const error=w(n+' → '+(v+1))
 medir('mediciones_incompatibles',error?.startsWith('Ninguna'),[error])
 const f1=x=>x*(i%9-4)+i%21-10+(x>10?i+1:0)
 const rr=investigar(f1)
 medir('ruptura_fuera_del_dominio',!rr.modelo||evaluar(rr.modelo,17)===f1(17),rr)
 const f2=x=>x*(i%9-4)+i%21-10+(x===3?i+1:0)
 const r2=investigar(f2)
 medir('anomalia_interna',!r2.modelo||evaluar(r2.modelo,3)===f2(3),r2)
 const w2=hilo71({},()=>{})
 w2(def);w2(evento);w2('Corrijo, nadie recibió nada.')
 const d=w2('¿Quién es '+k+'?')
 medir('retractacion',d?.startsWith('Falta'),[d])
}
console.log(JSON.stringify({report,ejemplos},null,2))
