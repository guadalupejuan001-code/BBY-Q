// El motor se verifica antes y después del examen. En cada carpeta nueva
// sólo se instalan los instrumentos y los casos sellados por el examinador.
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
import {mkdirSync,readFileSync,copyFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const [panel,opcion]=process.argv.slice(2)
const mapa={chat:'reverse',revision:'reverse',sintesis:'programas73',dialogo:'reverse',series:'induccion72',problemas:null,aplicacion:'resolverEnunciado73',integracion:null}
const paneles=Object.keys(mapa)
if(panel&&!paneles.includes(panel))throw Error('Paneles disponibles · '+paneles.join(', '))
const huella=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
for(const nombre of panel?[panel]:paneles){
 const primer=['chat','revision','sintesis'].includes(nombre)
 const segundo=['series','dialogo','problemas'].includes(nombre)
 const revisarActual=(primer||segundo)&&opcion==='--actual'
 const c=restaurar73(revisarActual?'entrenado':primer?'primerEntrenado':segundo?'segundoEntrenado':'entrenado')
 try{
  const t=join(c.actual,'Pruebas73/examen',nombre)
  const desde=join(raiz,'Pruebas73/examen',nombre)
  mkdirSync(t,{recursive:true})
  const sello='SELLO.sha256',resultados='RESULTADOS.sha256'
  const archivos=readFileSync(join(desde,sello),'utf8').trimEnd().split('\n').map(linea=>linea.slice(66).replace(/^\.\//u,''))
  const copiar=new Set([sello,resultados,'README.md',...archivos,...(nombre==='sintesis'?['comparar.inicial.mjs','SELLO.inicial.sha256']:[])])
  if(nombre==='integracion')copiar.add('revisar.mjs')
  for(const f of copiar){
   if(!/^[A-Za-z0-9_áéíóúñ.-]+$/u.test(f)||f==='.'||f==='..')throw Error('Archivo inesperado '+f)
   copyFileSync(join(desde,f),join(t,f))
  }
  revisar(desde,sello);revisar(desde,resultados);revisar(t,sello)
  if(nombre==='series')correr(t,process.execPath,'generador.mjs')
  if(existsSync(join(t,'generar.mjs'))){
   correr(t,process.execPath,'generar.mjs')
   revisar(t,sello)
  }
  correr(t,process.execPath,'ejecutar.mjs','B')
  if(nombre==='aplicacion'){
   const anterior=restaurar73('segundoEntrenado')
   try{
    correr(t,process.execPath,'ejecutar.mjs','A',join(anterior.actual,'codigo37/app/resolverEnunciado73.mjs'))
    anterior.verificar()
   }finally{anterior.limpiar()}
  }else if(mapa[nombre])correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',mapa[nombre]+'.mjs'))
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,sello)
  if(revisarActual){
   const a=readFileSync(join(t,'comparacion.json'))
   console.log(JSON.stringify({panel:nombre,identico:a.equals(readFileSync(join(desde,'comparacion.json'))),informe:JSON.parse(a)},null,1))
   c.verificar()
   continue
  }
  if(nombre==='integracion')correr(t,process.execPath,'revisar.mjs')
  revisar(t,resultados)
  console.log([nombre,huella(join(t,sello)),huella(join(t,resultados))].join(' '))
  c.verificar()
 }finally{c.limpiar()}
}
