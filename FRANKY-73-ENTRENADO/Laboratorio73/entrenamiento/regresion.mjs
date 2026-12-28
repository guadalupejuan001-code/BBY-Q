// Repetición sin Git. No copiar respuestas ni evaluaciones ya puntuadas.
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
import {mkdirSync,readFileSync,copyFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const [panel]=process.argv.slice(2)
const ronda='inedita'
const paneles=['contexto','chat','revision','transferencia','aprendiz']
if(panel&&!paneles.includes(panel))throw Error('Paneles disponibles · '+paneles.join(', '))
const c=restaurar73('entrenado')
const resumen={}
const huella=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
try{
 for(const nombre of panel?[panel]:paneles){
  const t=join(c.actual,'Pruebas73',ronda,nombre)
  const desde=join(raiz,'Pruebas73',ronda,nombre)
  mkdirSync(t,{recursive:true})
  const sello='SELLO.sha256',resultados='RESULTADOS.sha256'
  const archivos=readFileSync(join(desde,sello),'utf8').trimEnd().split('\n').map(linea=>linea.slice(66))
  const copiar=new Set([sello,resultados,'README.md',...archivos])
  for(const f of copiar){
   if(!/^[A-Za-z0-9_áéíóúñ.-]+$/u.test(f)||f==='.'||f==='..')throw Error('Archivo inesperado '+f)
   copyFileSync(join(desde,f),join(t,f))
  }
  revisar(desde,sello);revisar(desde,resultados)
  revisar(t,sello)
  if(existsSync(join(t,'generar.mjs'))){
   correr(t,process.execPath,'generar.mjs')
   revisar(t,sello)
  }
  const archivo=nombre==='transferencia'?'induccion72.mjs':'reverse.mjs'
  correr(t,process.execPath,'ejecutar.mjs','B')
  if(nombre!=='aprendiz')correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',archivo))
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,sello)
  const leer=(dir,f)=>JSON.parse(readFileSync(join(dir,f+'.json')))
  const a=nombre==='aprendiz'?{A:leer(desde,'resumen').total,B:leer(t,'resumen').total}:leer(t,'comparacion')
  resumen[nombre]=nombre==='transferencia'?a.tabla:nombre==='chat'?a.resumen:
    nombre==='revision'?{total:a.total,condiciones:a.condiciones,completos:a.completos}:
    nombre==='contexto'?{A:a.A,B:a.B,soloA:a.soloA,soloB:a.soloB}:a
  console.error(nombre,huella(join(t,sello)))
 }
 c.verificar()
 console.log(JSON.stringify(resumen,null,1))
}finally{c.limpiar()}
