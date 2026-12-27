import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {mapa66} from '../codigo37/app/mapa66.mjs'

const inicio='app/src/main/kotlin/mx/barco/Inicio.kt',puente='app/src/main/java/mx/barco/Web.java',manifiesto='app/src/main/AndroidManifest.xml'
const filtro='<intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>'
const apk={
 'gradlew':'echo NO_EJECUTAR',
 'settings.gradle.kts':'include(":app")',
 'app/build.gradle.kts':'android {\n    namespace = "mx.barco"\n}',
 [manifiesto]:'<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n<application>\n<activity android:name=".Inicio">'+filtro+'</activity></application></manifest>',
 [inicio]:'package mx.barco\nimport mx.barco.Web\nclass Inicio : Activity() {\n val terminal = TerminalView(this)\n val programa = ProcessBuilder("proot-distro","login","ubuntu")\n}',
 [puente]:'package mx.barco;\nclass Web {\n WebView ui;\n void abrir(){ui.addJavascriptInterface(this,"Bridge");}\n}',
 'app/src/androidTest/java/mx/barco/WebTest.java':'class WebTest {}'
}
test('Android Kotlin y Java, desde el manifiesto hasta las dos interfaces',()=>{
 const m=mapa66(Object.freeze(apk))
 assert.equal(m.total,7)
 assert.deepEqual(m.entradas,[inicio])
 assert.deepEqual(m.lenguajes,['Gradle','Java','Kotlin','XML'])
 assert.ok(m.enlaces.some(e=>e.desde===manifiesto&&e.hacia===inicio&&e.linea===3))
 assert.ok(m.enlaces.some(e=>e.desde===inicio&&e.hacia===puente&&e.linea===2))
 assert.deepEqual(m.puentes.map(x=>x.tipo).sort(),['Terminal','Proceso local','Entorno Linux','Vista web','Interfaz entre el código nativo y la vista web'].sort())
 assert.ok(m.tareas.some(t=>t.includes('./gradlew assembleDebug')))
 assert.ok(m.tareas.some(t=>t.includes('androidTest')))
 assert.equal(m.fallos.length,0)
 assert.doesNotMatch(JSON.stringify(m),/NO_EJECUTAR/)
})
test('Un alias Android requiere acción y categoría dentro del mismo filtro',()=>{
 const falso='<activity android:name=".Web">'+filtro.replace('<category','</intent-filter><intent-filter><category')+'</activity>'
 const m=mapa66({...apk,[manifiesto]:'<!--<activity android:name=".Web">'+filtro+'</activity>-->'+falso+'<activity-alias android:name=".Otra" android:targetActivity=".Inicio">'+filtro+'</activity-alias>'})
 assert.deepEqual(m.entradas,[inicio])
 const ajeno=mapa66({...apk,[manifiesto]:falso})
 assert.deepEqual(ajeno.entradas,[])
 assert.ok(ajeno.avisos.some(x=>x.includes('lanzador')))
})
test('Python relativo y TypeScript con importación diferida y extensión emitida',()=>{
 const m=mapa66({
 'api/__main__.py':'from .datos import leer\nfrom . import lector\nfrom flask import Flask\nimport math, tempfile',
 'api/datos.py':'def leer(): return 0','api/lector.py':'from .datos import leer',
 'ts/main.ts':'import {x} from "./archivo.js"\nconst t = await import("./fichas")\nconst c=require("../noesta.cjs")',
 'ts/archivo.ts':'export const x=1','ts/fichas/index.ts':'export const y=9',
 'package.json':JSON.stringify({main:'ts/main.ts',scripts:{test:'NODE_ENV=secreto echo abc',start:'evitar'}})
 })
 assert.equal(m.enlaces.length,6)
 assert.deepEqual(m.entradas,['api/__main__.py','ts/main.ts'])
 assert.deepEqual(m.fallos.map(x=>[x.ruta,x.linea]),[['ts/main.ts',3]])
 assert.ok(m.tareas.some(t=>t.includes('npm run test')))
 assert.doesNotMatch(JSON.stringify(m),/secreto|evitar/)
})
test('No interpretar comentarios, contenido de cadenas, cuentas o metadatos de acceso',()=>{
 let invocada=false
 const f={'a.js':'// require("./x.js")\n/* import "./otra.js";\nrequire("./algo") */\nconst a = "import nombre from \'./malo.js\'"\nconst b = "\\x3cstrong\\x3e";',
 'a.py':'# from .x import y\n"""\nfrom .imaginada import abc\n"""\nif __name__=="__main__": main()',
 'package.json':'{"password": irrelevante}', 'secreto\\foo':'a', '../fuera.js':'a','private/.env.local':'clave','credentials.json':'clave',
 'token.pem':'clave','mal\narchivo.py':'a','/ruta.py':'x', 'falso.kt':'/* class Falso */\nval p="WebView()"'}
 Object.defineProperty(f,'peligro.js',{enumerable:true,get(){invocada=true}})
 const m=mapa66(f,'Un error de prueba. Usuario pepe@mail.local. PRIVATE_TOKEN=oculto')
 assert.ok(!invocada)
 assert.deepEqual(m.entradas,['a.py'])
 assert.equal(m.total,4)
 assert.equal(m.fallos.length,1)
 assert.equal(m.fallos[0].ruta,'package.json')
 assert.equal(m.puentes.length,0)
 assert.doesNotMatch(JSON.stringify(m),/password|irrelevante|pepe|oculto|malo|env\.local|token\.pem/)
})
test('Registros de Kotlin, Logcat, TypeScript y Gradle conservan solo ubicaciones presentes',()=>{
 const datos={...apk,'other/Inicio.kt':'class Inicio {}','src/a.ts':'const x=0\nlet a\n'}
 const m=mapa66(datos,[
  'e: file:///home/mi-cuenta/work/'+inicio+':4:22 Unresolved reference: terminalPrivada',
  'java.lang.NullPointerException: token=oculto',
  '  at mx.barco.Web.abrir(Web.java:4)',
  'src/a.ts(2,4): error TS2322: Type mismatch',
  "Build file '/tmp/copia/app/build.gradle.kts' line: 2",
 ].join('\n'))
 assert.deepEqual(m.fallos.map(x=>[x.ruta,x.linea]),[[inicio,4],[puente,4],['src/a.ts',2],['app/build.gradle.kts',2]])
 assert.match(m.fallos[0].detalle,/resolver/)
 assert.match(m.fallos[1].detalle,/nula/)
 assert.doesNotMatch(JSON.stringify(m),/mi-cuenta|oculto|tmp\/copia|terminalPrivada/)
})
test('Distingue un nombre ambiguo, una ruta ausente y números fuera de rango',()=>{
 const m=mapa66({'uno/archivo.py':'x = 0','dos/archivo.py':'x = 1'},[
  '  File "archivo.py", line 1, in <module>',
  '  File "otra.py", line 1, in <module>',
  '  File "/tmp/path/uno/archivo.py", line 512, in <module>',
  'ZeroDivisionError: division by zero',
 ].join('\n'))
 assert.deepEqual(m.fallos.map(x=>x.estado),['ambiguo','sin archivo','fuera de rango'])
 assert.deepEqual(m.fallos[0].candidatas,['dos/archivo.py','uno/archivo.py'])
 assert.equal(m.fallos[2].linea,null)
 assert.equal(m.fallos[2].reportada,512)
 assert.match(m.fallos[2].detalle,/División/)
 assert.doesNotMatch(JSON.stringify(m),/otra\.py|tmp\/path/)
})
test('Mesa real de FRANKY 65 y error local introducido sobre una copia en memoria',()=>{
 const r=Object.fromEntries(['qt65.py','qt65.mjs','navegador65.mjs','panel65.mjs','fuentes65.mjs','red61.mjs'].map(p=>[p,readFileSync(new URL('../codigo37/app/'+p,import.meta.url),'utf8')]))
 const base=mapa66(r)
 assert.equal(base.fallos.length,0)
 assert.deepEqual(base.entradas,['qt65.py'])
 assert.ok(base.puentes.some(p=>p.tipo==='Proceso local'&&p.ruta==='qt65.mjs'))
 assert.ok(base.puentes.some(p=>p.tipo==='Pantalla de escritorio'&&p.ruta==='qt65.py'))
 const e=base.enlaces.find(x=>x.desde==='navegador65.mjs'&&x.hacia==='panel65.mjs')
 assert.ok(e)
 delete r['panel65.mjs']
 const m=mapa66(r,'Error [ERR_MODULE_NOT_FOUND]: proveedor omitido\n    at async actualizar (file:///tmp/app/navegador65.mjs:'+e.linea+':2)')
 assert.deepEqual(m.fallos.map(x=>[x.ruta,x.linea]),[[e.desde,e.linea],[e.desde,e.linea]])
 assert.deepEqual(m.fallos.map(x=>x.origen),['registro','análisis'])
})
test('Nombres, rutas y líneas nuevas en 384 proyectos sin ejecutar ninguna entrada',()=>{
 const plantillas=[
  (ruta,n)=>'File "/tmp/una carpeta/'+ruta+'", line '+n+', in revisar',
  (ruta,n)=>'e: file:///src/'+encodeURI(ruta)+':'+n+':61 Unresolved reference',
  (ruta,n)=>'at captura (C:\\Users\\prueba\\'+ruta.replaceAll('/','\\')+':'+n+':11)',
  (ruta,n)=>ruta+'('+n+',2): error TS1111'
 ]
 for(let i=0;i<384;i++){
  const archivo='dato'+i+'.'+['py','kt','js','ts'][i%4]
  const ruta='módulo '+(i%11)+'/src/'+archivo
  const linea=i%41+1,otro='control/src/'+archivo
  const m=mapa66({[ruta]:'\n'.repeat(linea-1)+'// dato',[otro]:'// control'},plantillas[i%4](ruta,linea))
  assert.equal(m.fallos.length,1)
  assert.deepEqual([m.fallos[0].ruta,m.fallos[0].linea],[ruta,linea])
 }
})
test('Límites y referencias del registro que no son ubicaciones',()=>{
 assert.throws(()=>mapa66(null))
 assert.throws(()=>mapa66({},'a'.repeat(512*1024+1)))
 assert.throws(()=>mapa66(Object.fromEntries(Array.from({length:2049},(_,i)=>[i+'.py','']))))
 const m=mapa66({'nuevo.js':'main()'},'FATAL EXCEPTION: Mensaje desconocido')
 assert.equal(m.fallos[0].linea,null)
 assert.equal(m.fallos[0].ruta,'')
 assert.doesNotMatch(JSON.stringify(m),/Mensaje desconocido/)
})


test('Reconoce los recursos locales de la calculadora, el archivo de pruebas y su línea',()=>{
 const m=mapa66({
  'ui/index.html':'<!-- <script src="falso.js"></script> -->\n<link rel="stylesheet" href="./estilos.css?v=5">\n<script src="../motor.js"></script>\n<script defer src="panel.js"></script><script src="https://ejemplo.invalid/otro.js"></script>',
  'ui/estilos.css':'','ui/panel.js':'','motor.js':'','ui/falso.js':'','pruebas.cjs':'require("./motor.js")'
 })
 assert.deepEqual(m.pruebas,['pruebas.cjs'])
 assert.deepEqual(m.enlaces.filter(x=>x.desde==='ui/index.html').map(x=>[x.hacia,x.linea]),[['ui/estilos.css',2],['motor.js',3],['ui/panel.js',4]])
 assert.equal(m.avisos.length,0)
 assert.deepEqual(mapa66({'index.html':'<script src="no.js"></script>'}).avisos.length,1)
})
