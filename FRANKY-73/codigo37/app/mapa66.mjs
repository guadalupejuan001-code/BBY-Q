// Inventario estático de una copia en memoria. No accede al disco, no carga
// módulos del proyecto y no transforma las líneas de un registro en órdenes.
import {posix as ruta} from 'node:path'

const tipos=new Map(Object.entries({
 js:'JavaScript',mjs:'JavaScript',cjs:'JavaScript',jsx:'JavaScript',ts:'TypeScript',tsx:'TypeScript',
 mts:'TypeScript',cts:'TypeScript',py:'Python',pyi:'Python',kt:'Kotlin',kts:'Kotlin',java:'Java',
 xml:'XML',html:'HTML',htm:'HTML',css:'CSS',sh:'Shell',bash:'Shell',gradle:'Gradle',json:'JSON',
 c:'C',h:'C/C++',hpp:'C++',cpp:'C++',cc:'C++',rs:'Rust',dart:'Dart',go:'Go'
}))
const fuenteJS=/\.(?:[mc]?[jt]s|[jt]sx)$/i
const fuenteJVM=/\.(?:kt|java)$/i
const gradle=/(?:^|\/)(?:settings|build)\.gradle(?:\.kts)?$/
const manifest=/(?:^|\/)AndroidManifest\.xml$/i
const secreto=/(?:^|\/)(?:\.env(?:\.|$)|\.git(?:\/|$)|\.ssh(?:\/|$)|\.npmrc$|local\.properties$|key\.properties$|(?:credentials?|secrets?|keystore|id_rsa)(?:[.-]|$))|\.(?:jks|keystore|pem|p12|key)$/i
const reservado=/(?:^|[\/_.-])(?:api[-_]?key|passwords?|passwd|tokens?|credencial(?:es)?|google-services|service-account|private|signing|release-key|auth|session)(?:[\/_.-]|$)/i
const peligro=/[\p{C}<>"|;&$?\x60*!:\\]/u
const seguro=nombre=>nombre.length>0&&nombre.length<=512&&nombre.trim()===nombre&&!peligro.test(nombre)&&nombre.split('/').every(k=>k&&k!=='.'&&k!=='..')
const esPrueba=p=>/(?:^|\/)(?:test|tests|androidTest|__tests__|pruebas)(?:\/|$)|(?:^|\/)(?:pruebas?|tests?)\.(?:[cm]?[jt]s|py)$|(?:^|\/)test[_-]|[.-](?:spec|test)\.|(?:Test|Tests)\.(?:kt|java)$/.test(p)
const cantidad=(n,singular,plural)=>n+' '+(n===1?singular:plural)
function preparar(obj){
 if(!obj||typeof obj!=='object'||![Object.prototype,null].includes(Object.getPrototypeOf(obj)))throw Error('Necesito un mapa de archivos locales.')
 const nombres=Object.keys(obj).sort()
 if(nombres.length>2048)throw Error('Selecciona hasta 2048 archivos para un análisis.')
 const archivos=new Map()
 let peso=0
 for(const p of nombres){
  if(!seguro(p)||secreto.test(p)||reservado.test(p)||/(?:^|\/)(?:node_modules|\.gradle|\.venv|__pycache__)\//.test(p))continue
  const s=Object.getOwnPropertyDescriptor(obj,p).value
  if(typeof s!=='string'||s.includes('\0'))continue
  peso+=Buffer.byteLength(s)
  if(peso>12*1024*1024)throw Error('Analiza por partes de hasta 12 MiB.')
  archivos.set(p,s)
 }
 return {archivos,omitidos:nombres.length-archivos.size}
}

// Conserva posiciones y números de línea. El texto de un literal se usa solo
// como referencia local cuando le precede una forma de importación conocida.
function lex(linea,p,estado){
 const py=p.endsWith('.py')
 let codigo='',literales=[]
 for(let i=0;i<linea.length;){
  if(estado){
   const j=linea.indexOf(estado,i)
   if(j<0)return {estado,codigo,literales}
   codigo+=' '.repeat(j+estado.length-i);i=j+estado.length;estado='';continue
  }
  const c=linea[i]
  if(py?c==='#':linea.startsWith('//',i))break
  if(!py&&linea.startsWith('/*',i)){estado='*/';codigo+='  ';i+=2;continue}
  if(c!=='"'&&c!=="'"&&c!=='\x60'){codigo+=c;i++;continue}
  if((py||p.endsWith('.kt'))&&linea.startsWith(c.repeat(3),i)){estado=c.repeat(3);codigo+='   ';i+=3;continue}
  let j=i+1
  while(j<linea.length&&linea[j]!==c)j+=linea[j]==='\\'?2:1
  if(j>=linea.length){if(c==='\x60')estado=c;break}
  if(c!=='\x60'&&j-i<512)literales.push({inicio:i,valor:linea.slice(i+1,j)})
  codigo+=c+' '.repeat(j-i-1)+c;i=j+1
 }
 return {estado,codigo,literales}
}
function ubicaciones(s){
 const indice=[0]
 for(let i=0;i<s.length;i++)if(s[i]==='\n')indice.push(i+1)
 return offset=>{
  let i=0,j=indice.length
  while(i<j){const m=(i+j)>>1;if(indice[m]<=offset)i=m+1;else j=m}
  return i
 }
}
// Referencias de texto HTML. Se recorren solo los recursos locales que se
// pueden localizar por nombre en la copia. Nunca se abren URL ni se evalúa JS.
function recursosHTML(p,texto,archivos,conectar,avisar){
 const linea=ubicaciones(texto)
 const etiquetas=/<!--[\s\S]*?(?:-->|$)|<(\/?)(script|link|style|base|textarea|title)\b([^<>]{0,8192})>/gi
 let bloque=''
 for(const m of texto.matchAll(etiquetas)){
  if(!m[2])continue
  const tag=m[2].toLowerCase()
  if(bloque){if(m[1]&&tag===bloque)bloque='';continue}
  if(m[1])continue
  if(['script','style','textarea','title'].includes(tag))bloque=tag
  if(!['link','script','base'].includes(tag))continue
  const atributos=new Map()
  for(const a of m[3].matchAll(/\s([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/gi)){
   const k=a[1].toLowerCase()
   if(!atributos.has(k))atributos.set(k,a[2]??a[3]??a[4])
  }
  if(tag==='base'&&atributos.has('href')){avisar('Hay una base HTML explícita en '+p+'. Revisa las rutas relativas.');return}
  if(tag==='link'&&!/\bstylesheet\b/i.test(atributos.get('rel')||''))continue
  const valor=(atributos.get(tag==='script'?'src':'href')||'').trim().split(/[?#]/,1)[0]
  if(!valor||valor.length>512||valor.startsWith('/')||peligro.test(valor))continue
  const local=ruta.join(ruta.dirname(p),valor)
  if(archivos.has(local))conectar(p,local,linea(m.index),tag==='script'?'Script HTML':'Estilos HTML')
  else if(seguro(local)&&!secreto.test(local)&&!reservado.test(local))avisar('Hay un recurso HTML sin localizar en '+p+':'+linea(m.index)+'. Puede generarse al compilar.')
 }
}
function lanzadores(xml){
 const texto=xml.slice(0,512000).replace(/<!--[\s\S]*?-->/g,s=>' '.repeat(s.length))
 const paquete=texto.match(/<manifest\b[^>]*?\bpackage\s*=\s*["']([\w.]+)["']/)?.[1]
 const lineas=ubicaciones(texto)
 const apps=[]
 let actual=null,filtro=null
 for(const tag of texto.matchAll(/<(\/?)(activity-alias|activity|intent-filter|action|category)(?=[\s/>])([^>]{0,8192})>/g)){
  const [,fin,clase,atributos]=tag
  const valor=n=>atributos.match(new RegExp('(?:^|\\s)(?:android:)?'+n+'\\s*=\\s*["\\x27]([\\w.$]+)["\\x27]'))?.[1]
  if(clase==='activity'||clase==='activity-alias'){
   filtro=null
   actual=fin||/\/\s*$/.test(atributos)?null:{nombre:valor(clase==='activity'?'name':'targetActivity'),linea:lineas(tag.index)}
  }else if(actual&&clase==='intent-filter'){
   if(fin&&filtro?.main&&filtro?.launcher&&actual.nombre)apps.push(actual)
   filtro=fin?null:{}
  }else if(actual&&filtro&&!fin){
   if(clase==='action'&&valor('name')==='android.intent.action.MAIN')filtro.main=true
   if(clase==='category'&&['android.intent.category.LAUNCHER','android.intent.category.LEANBACK_LAUNCHER'].includes(valor('name')))filtro.launcher=true
  }
 }
 return {paquete,apps}
}
function opcionesJS(p){
 const posibles=[p]
 if(!ruta.extname(p)){
  for(const ext of ['js','jsx','ts','tsx','mjs','mts','cjs','cts','json']){
   posibles.push(p+'.'+ext,ruta.join(p,'index.'+ext))
  }
 }else if(/\.[cm]?js$/.test(p))posibles.push(p.replace(/js$/,'ts'),p.replace(/js$/,'tsx'))
 return posibles
}
function raizAndroid(p){
 const i=p.lastIndexOf('/src/')
 return i>=0?p.slice(0,i):/^src\//.test(p)?'.':ruta.dirname(p)
}
const pruebasDePantalla=[
 [/\b(?:WebView|WebViewClient|WebChromeClient|WKWebView)\b/,'Vista web'],
 [/\b(?:addJavascriptInterface|JavascriptInterface|evaluateJavascript|postWebMessage|WebMessagePort)\b/,'Interfaz entre el código nativo y la vista web'],
 [/\b(?:ProcessBuilder|Popen|spawnSync|spawn|execFile|execFileSync|startProcess)\s*\(/,'Proceso local'],
 [/\b(?:X11|XServer|XWindow|VncClient|VncView|RfbClient|QTextBrowser|QApplication|X11Activity|VNC|QTabWidget|DesktopView)\b/i,'Pantalla de escritorio'],
 [/\b(?:PtyProcess|PtyService|TerminalSession|TerminalView|TerminalEmulator|PseudoTerminal|TermuxService|openpty|forkpty)\b/,'Terminal'],
 [/\b(?:addMethodCallHandler|setMethodCallHandler|MethodChannel)\b/,'Canal entre Dart y código nativo']
]
function tipoError(texto){
 for(const [patron,tipo] of [
  [/unresolved reference|cannot find symbol|NameError\b|ReferenceError\b|is not defined/i,'Nombre o referencia sin resolver'],
  [/ModuleNotFoundError|ERR_MODULE_NOT_FOUND|Cannot find module|ImportError\b|cannot resolve|could not resolve/i,'Módulo o dependencia sin resolver'],
  [/SyntaxError|unexpected token|expecting (?:an? |[\x27"])|IndentationError/i,'Sintaxis o sangría'],
  [/TypeError|type mismatch|incompatible types/i,'Tipos incompatibles'],
  [/NullPointerException/i,'Referencia nula'],
  [/IndexError|IndexOutOfBoundsException/i,'Índice fuera de rango'],
  [/ZeroDivisionError|division by zero/i,'División entre cero'],
  [/AssertionError|assertion failed/i,'Comprobación fallida'],
  [/ENOENT|FileNotFound/i,'Archivo no encontrado'],
  [/Permission denied|EACCES|PermissionError/i,'Permiso denegado'],
  [/manifest merger failed/i,'Conflicto de manifiesto Android'],
  [/^Caused by:|^FATAL EXCEPTION/i,'Excepción registrada']
 ])if(patron.test(texto))return tipo
 return ''
}

// Solo se emiten rutas de la copia de trabajo. Nunca se incorpora el trozo de
// texto del registro que contiene la ruta de la máquina de origen.
function analizarRegistro(registro,archivos,tiposJVM,lineas,fallo,avisar){
 if(typeof registro!=='string'||Buffer.byteLength(registro)>512*1024)throw Error('El registro debe ser texto de hasta 512 KiB.')
 if(!registro.trim())return
 const porNombre=new Map()
 for(const p of archivos.keys()){
  const nombre=ruta.basename(p)
  if(!porNombre.has(nombre))porNombre.set(nombre,[])
  porNombre.get(nombre).push(p)
 }
 const filas=registro.replace(/\x1b\[[\d;]*m/g,'').split(/\r?\n/)
 let ultima='',detectados=0,intentos=0
 for(let k=0;k<filas.length;k++){
  const s=filas[k].slice(0,4096).replaceAll('\\','/')
  if(!s.trim()){ultima='';continue}
  const tipo=tipoError(s)
  if(tipo)ultima=tipo
  const m=s.match(/\bFile\s+["']([^"']+)["'],\s+line\s+(\d+)/)
  const simple=m||s.match(/^(.+?\.(?:[cm]?[jt]sx?|kt|kts|java|py|xml|gradle|json|dart|cpp|cc|rs|sh|css|html|h|c))(?::\s*(?:\(\s*)?|\()(\d+)(?=[\s):,]|$)/i)
  const groovy=!simple&&s.match(/(?:Build|Settings) file ['"]([^"']+)['"] line:\s*(\d+)/i)
  const hallado=simple||groovy
  if(!hallado)continue
  const reportada=Number(hallado[2])
  if(!Number.isSafeInteger(reportada)||reportada<1)continue
  if(++intentos>160){avisar('Se procesaron las primeras 160 ubicaciones del registro.');break}
  let prefijo=hallado[1]
  try{prefijo=decodeURIComponent(prefijo)}catch{}
  const clase=s.match(/\bat ([\w.$]+)\.[\w$<>]+\(([^()/:]+):\d+\)/)
  const textos=clase?tiposJVM.get(clase[1].split('$')[0]):null
  let candidatas=textos?.filter(p=>ruta.basename(p)===clase[2])||[]
  if(!candidatas.length){
   const componentes=prefijo.split('/')
   const final=componentes.pop().split(/[( "<]/).at(-1)
   const candidatasPorNombre=porNombre.get(final)||[]
   const elegir=lista=>{
    let alto=0,coinciden=[]
    for(const p of lista){
     const partes=p.split('/')
     let n=0
     for(let j=partes.length-1;j>=0;j--){
      const pref=partes.slice(j).join('/')
      if(prefijo.endsWith(pref)&&(!prefijo.slice(0,-pref.length)||/[\\/("'\s:]$/.test(prefijo.slice(0,-pref.length))))n=partes.length-j
      else break
     }
     if(n>alto){alto=n;coinciden=[p]}
     else if(n&&n===alto)coinciden.push(p)
    }
    return coinciden
   }
   candidatas=elegir(candidatasPorNombre)
   if(!candidatas.length&&/ /.test(prefijo))candidatas=elegir([...archivos.keys()].filter(p=>ruta.basename(p).includes(' ')))
  }
  let detalle=tipo||ultima
  if(m||!detalle)for(let j=k+1;j<Math.min(k+5,filas.length);j++){
   if(/^\s*File ["']|^\s*at /.test(filas[j]))break
   const sig=tipoError(filas[j].slice(0,4096))
   if(sig){detalle=sig;break}
  }
  detalle||='Ubicación citada en el registro'
  detectados++
  if(!candidatas.length){
   fallo({ruta:'',linea:null,reportada,estado:'sin archivo',origen:'registro',detalle:detalle+'. No pude vincular la ruta con la copia.'})
  }else if(candidatas.length>1){
   fallo({ruta:'',linea:null,reportada,candidatas:candidatas.slice(0,6),estado:'ambiguo',origen:'registro',detalle:detalle+'. Coinciden varias rutas. Necesito el nombre de la carpeta.'})
  }else{
   const p=candidatas[0]
   const valida=reportada<=lineas.get(p)
   fallo({ruta:p,linea:valida?reportada:null,reportada,estado:valida?'ubicado':'fuera de rango',origen:'registro',
    detalle:detalle+(valida?'.':'. La línea indicada no existe en esta copia. Comprueba la revisión.')})
  }
 }
 if(!detectados){
  if(ultima)fallo({ruta:'',linea:null,origen:'registro',estado:'sin archivo',detalle:ultima+'. Falta una ubicación que pueda cotejar.'})
  else avisar('No identifiqué una ubicación de error en el registro.')
 }
}
export function mapa66(obj,registro=''){
 const {archivos,omitidos}=preparar(obj)
 const lenguajes=new Set(),entradas=new Set(),pruebas=new Set(),hallazgos=[],tareas=new Set(),avisos=new Set()
 const fallos=[],enlaces=[],puentes=[]
 const tiposJVM=new Map(),lineas=new Map(),espacios=new Map(),referencias=[],vistos=new Set()
 const avisar=m=>{if(avisos.size<32)avisos.add(m)}
 const error=e=>{
  if(fallos.length>=96){avisar('El informe muestra hasta 96 incidencias.');return}
  const id=JSON.stringify(e)
  if(!vistos.has(id)){vistos.add(id);fallos.push(e)}
 }
 function conectar(desde,hacia,linea,tipo){
  if(enlaces.length>=768){avisar('El mapa muestra hasta 768 enlaces.');return}
  if(desde!==hacia)enlaces.push({desde,hacia,linea,tipo})
 }
 function nota(msg){if(hallazgos.length<24)hallazgos.push(msg)}
 const pendiente=(p,n,tipo,dato)=>{
  if(referencias.length<8192)referencias.push({p,n,tipo,dato})
  else avisar('El inventario de importaciones quedó parcial.')
 }
 const gradles=[],manifiestos=[],paquetes=[]
 let nDetalle=0
 for(const [p,contenido] of archivos){
  const nombre=ruta.basename(p),ext=ruta.extname(p).slice(1).toLowerCase()
  const tipo=tipos.get(ext)
  if(tipo)lenguajes.add(tipo)
  if(esPrueba(p))pruebas.add(p)
  if(gradle.test(p)){gradles.push(p);lenguajes.add('Gradle')}
  if(manifest.test(p))manifiestos.push(p)
  if(nombre==='package.json')paquetes.push(p)
  const js=fuenteJS.test(p),jvm=fuenteJVM.test(p),py=ext==='py'
  if(!esPrueba(p)&&/^(?:index\.html?|__main__\.py|main\.(?:py|[cm]?js|[jt]sx?|dart)|app\.py)$/.test(nombre))entradas.add(p)
  const necesita=js||jvm||py||gradle.test(p)||ext==='dart'
  let n=0,estado='',paquete='',jsAntes=''
  const puntos=new Set()
  let cuenta=contenido.endsWith('\n')||!contenido?0:1
  for(let i=contenido.indexOf('\n');i!==-1;i=contenido.indexOf('\n',i+1))cuenta++
  lineas.set(p,cuenta)
  if(ext==='html'||ext==='htm')recursosHTML(p,contenido,archivos,conectar,avisar)
  if(!necesita)continue
  const caben=Math.max(0,220000-nDetalle)
  if(cuenta>caben)avisar('El análisis detallado se limitó a 220 000 líneas de código.')
  for(const linea of contenido.split('\n',Math.min(caben,cuenta))){
   ++n
   nDetalle++
   if(linea.length>8192)avisar('Las líneas de más de 8192 caracteres se analizaron parcialmente.')
   const r=lex(linea.slice(0,8192),p,estado)
   estado=r.estado
   const c=r.codigo
   if(!c.trim())continue
   for(const [patron,tipo] of pruebasDePantalla)if(!puntos.has(tipo)&&patron.test(c)&&!/^\s*import\b/.test(c)){
    puntos.add(tipo)
    if(puentes.length<96)puentes.push({ruta:p,linea:n,tipo})
   }
   if(jvm){
    paquete=c.match(/^\s*package\s+([\w.]+)/)?.[1]||paquete
    const clase=c.match(/\b(?:class|interface|object|enum|record)\s+([A-Za-z_$][\w$]*)/)
    if(clase){
     const completa=(paquete?paquete+'.':'')+clase[1]
     if(!tiposJVM.has(completa))tiposJVM.set(completa,[])
     if(!tiposJVM.get(completa).includes(p))tiposJVM.get(completa).push(p)
    }
    const imp=c.match(/^\s*import\s+(?:static\s+)?([\w.$]+)/)
    if(imp)pendiente(p,n,'jvm',imp[1])
    if(!esPrueba(p)&&/\b(?:fun|void)\s+main\s*\(/.test(c))entradas.add(p)
   }
   if(py){
    if(!esPrueba(p)&&/^\s*if\s+__name__\s*==/.test(c)&&r.literales.some(a=>a.valor==='__main__'))entradas.add(p)
    const desde=c.match(/^\s*from\s+([\w.]+)\s+import\s+([A-Za-z_]\w*|\*)/)
    if(desde)pendiente(p,n,'python',desde.slice(1))
    const importar=c.match(/^\s*import\s+([\w., \t]+)/)
    if(importar)for(const z of importar[1].split(','))pendiente(p,n,'python',[z.trim().split(/\s/)[0],''])
   }
   if(js){
    for(const a of r.literales){
     if(!/^\.\.?\//.test(a.valor)||/[\\#$?]/.test(a.valor))continue
     const previo=(a.inicio<180?jsAntes+' ':'')+c.slice(Math.max(0,a.inicio-180),a.inicio)
     if(/(?:\b(?:require|import)\s*\(\s*|\bimport\s*|\bfrom\s*)$/.test(previo))pendiente(p,n,'js',a.valor)
    }
    jsAntes=c.slice(-24)
   }
   for(const a of r.literales){
    if(gradle.test(p)&&/\bnamespace\s*=?\s*$/.test(c.slice(Math.max(0,a.inicio-180),a.inicio))&&/^[\w.]+$/.test(a.valor))espacios.set(ruta.dirname(p),a.valor)
    if(!puntos.has('Entorno Linux')&&/(?:^|[\/ ])(?:proot(?:-distro)?|ubuntu|termux-x11|Xvfb|startxfce4)(?:$|[\/ ])/i.test(a.valor)){
     puntos.add('Entorno Linux')
     if(puentes.length<96)puentes.push({ruta:p,linea:n,tipo:'Entorno Linux'})
    }
   }
  }
 }
 analizarRegistro(registro,archivos,tiposJVM,lineas,error,avisar)

 function incidencia(p,n,detalle){
  error({ruta:p,linea:n,detalle,origen:'análisis',estado:'ubicado'})
 }
 function candidatos(p,n,rs,tipo,obligatorio=false){
  const opciones=[...new Set(rs)].filter(q=>archivos.has(q))
  if(opciones.length===1)conectar(p,opciones[0],n,tipo)
  else if(opciones.length>1)avisar('Varias rutas podrían satisfacer una referencia en '+p+':'+n+'.')
  else if(obligatorio)incidencia(p,n,'Referencia local de '+tipo+' sin destino en la copia. Revisa la ruta o la generación de archivos.')
 }
 for(const p of manifiestos){
  const {apps,paquete}=lanzadores(archivos.get(p))
  const raiz=raizAndroid(p),ns=espacios.get(raiz)||paquete
  nota('Manifiesto Android en '+p+'.')
  if(!apps.length)avisar('Sin lanzador explícito en '+p+'. Puede ser una biblioteca o requerir la combinación de manifiestos.')
  for(const {nombre,linea} of apps){
   const simple=nombre.split('.').at(-1)
   const completa=nombre.startsWith('.')?ns&&ns+nombre:nombre.includes('.')?nombre:ns&&ns+'.'+nombre
   const global=completa?tiposJVM.get(completa)||[]:[...tiposJVM].filter(([k])=>k.split('.').at(-1)===simple).flatMap(([,v])=>v)
   const cercanas=global.filter(q=>raizAndroid(q)===raiz&&!esPrueba(q))
   const lista=cercanas.length?cercanas:global.filter(q=>!esPrueba(q))
   if(lista.length===1){
    entradas.add(lista[0]);conectar(p,lista[0],linea,'lanzador Android')
    nota('Lanzador declarado en '+p+':'+linea+' → '+lista[0]+'.')
   }else if(lista.length>1)avisar('Lanzador ambiguo en '+p+'. Revisa las variantes de compilación.')
   else avisar('No hallé la clase de inicio declarada en '+p+':'+linea+'. Puede estar en una dependencia.')
  }
 }
 for(const p of paquetes){
  let pkg
  try{pkg=JSON.parse(archivos.get(p))}catch{incidencia(p,null,'package.json no contiene JSON válido.');continue}
  if(!pkg||Array.isArray(pkg)||typeof pkg!=='object'){incidencia(p,null,'Se esperaba un objeto en package.json.');continue}
  const dir=ruta.dirname(p)
  for(const k of ['main','module']){
   const s=pkg[k]
   if(typeof s!=='string'||s.length>512||/^[a-z]+:|^\//i.test(s))continue
   const archivosCandidatos=opcionesJS(ruta.join(dir,s)).filter(q=>archivos.has(q))
   if(archivosCandidatos.length===1){
    entradas.add(archivosCandidatos[0])
    conectar(p,archivosCandidatos[0],null,'entrada de paquete')
   }else if(!archivosCandidatos.length)avisar('La entrada '+k+' de '+p+' no está en la copia. Comprueba si se genera al compilar.')
  }
  const scripts=pkg.scripts
  if(scripts&&typeof scripts==='object'){
   for(const k of ['test','lint','build','typecheck'])if(typeof scripts[k]==='string'&&scripts[k].trim()){
    tareas.add('Revisar el script '+k+' en '+p+' antes de considerar npm run '+k+'.')
   }
  }
 }
 for(const {p,n,tipo,dato} of referencias){
  const dir=ruta.dirname(p)
  if(tipo==='jvm'){
   if(dato.length>512)continue
   const partes=dato.split('.')
   while(partes.length){
    const r=tiposJVM.get(partes.join('.'))
    if(r){candidatos(p,n,r,'Kotlin o Java');break}
    partes.pop()
   }
  }else if(tipo==='js'){
   const u=ruta.join(dir,dato)
   if(u.startsWith('../')||u==='..'){avisar('Hay una referencia fuera del inventario en '+p+':'+n+'.');continue}
   if(archivos.has(u))conectar(p,u,n,'JavaScript o TypeScript')
   else candidatos(p,n,opcionesJS(u),'JavaScript o TypeScript',!ruta.extname(u)||fuenteJS.test(u)||u.endsWith('.json'))
  }else{
   const [modulo,simbolo]=dato
   const nivel=modulo.match(/^\.+/)?.[0].length||0
   const sufijo=modulo.slice(nivel).replaceAll('.','/')
   const base=nivel?ruta.join(dir,'../'.repeat(nivel-1)):dir
   const posible=x=>[x+'.py',ruta.join(x,'__init__.py'),x+'.pyi']
   const bases=nivel?[base]:[base,'.','src']
   const nombres=bases.map(b=>ruta.join(b,sufijo))
   if(nivel&&nombres[0].startsWith('../')){avisar('Importación fuera del inventario en '+p+':'+n+'.');continue}
   const sub=simbolo&&simbolo!=='*'?nombres.flatMap(x=>posible(ruta.join(x,simbolo))):[]
   const rutas=sub.some(x=>archivos.has(x))?sub:nombres.flatMap(posible)
   candidatos(p,n,rutas,'Python',!!nivel&&!!sufijo)
  }
 }
 if(gradles.length){
  const wrapper=[...archivos.keys()].find(p=>ruta.basename(p)==='gradlew')
  const comando=wrapper?'./gradlew':'gradle'
  tareas.add('Revisar los módulos y las variantes declaradas en Gradle antes de considerar '+comando+' tasks.')
  if(manifiestos.length){
   tareas.add('Si el módulo Android ofrece la variante debug, verificar '+comando+' testDebugUnitTest y después '+comando+' assembleDebug.')
   if([...pruebas].some(p=>p.includes('/androidTest/')))tareas.add('Las pruebas androidTest requieren un dispositivo de prueba.')
  }
 }
 if([...pruebas].some(p=>p.endsWith('.py')))tareas.add('Revisar los casos Python y el ejecutor definido en el proyecto.')
 if([...pruebas].some(p=>fuenteJS.test(p)))tareas.add('Identificar el ejecutor de las pruebas JavaScript y TypeScript antes de correrlas.')
 if(fallos.length)tareas.add('Reproducir el primer fallo localizado en una copia, corregir lo mínimo y repetir también los controles anteriores.')
 if(omitidos)avisar('Omití '+cantidad(omitidos,'archivo fuera del alcance','archivos fuera del alcance')+'.')
 if(puentes.length)nota('Indicios de integración · '+[...new Set(puentes.map(x=>x.tipo))].join(', ')+'. No confirman que la conexión funcione.')
 if(!entradas.size)avisar('No hay un punto de entrada inequívoco entre los patrones reconocidos.')
 if(!tareas.size)tareas.add('Definir una prueba observable antes de proponer cambios.')
 const resumen='Revisé '+cantidad(archivos.size,'archivo','archivos')+'. Encontré '+cantidad(entradas.size,'posible entrada','posibles entradas')+', '+cantidad(enlaces.length,'enlace local','enlaces locales')+' y '+cantidad(fallos.length,'incidencia para cotejar','incidencias para cotejar')+'. No ejecuté el proyecto.'
 return {resumen,hallazgos,lenguajes:[...lenguajes].sort(),entradas:[...entradas].sort(),tareas:[...tareas].slice(0,48),fallos,enlaces,puentes,
  pruebas:[...pruebas].sort(),avisos:[...avisos].slice(0,32),total:archivos.size,omitidos}
}
