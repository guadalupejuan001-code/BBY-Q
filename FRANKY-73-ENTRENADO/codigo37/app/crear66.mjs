// FRANKY · Taller de calculadoras. Solo se ejecutan los módulos emitidos a partir
// de este código de confianza. La verificación regenera el proyecto completo.
import {execFile} from 'node:child_process'
import {mkdtemp,rm,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {promisify,types} from 'node:util'
const lanzar=promisify(execFile)
const base={titulo:'Calculadora',tema:'oscuro',historial:true,porcentaje:true}

function plano(obj,limite){
 if(!obj||typeof obj!=='object'||types.isProxy(obj)||![Object.prototype,null].includes(Object.getPrototypeOf(obj)))throw Error('Necesito un objeto de datos simple.')
 const claves=Reflect.ownKeys(obj)
 if(claves.length>limite)throw Error('El proyecto contiene campos o archivos adicionales.')
 const copia=Object.create(null)
 for(const k of claves){
  const d=Object.getOwnPropertyDescriptor(obj,k)
  if(typeof k!=='string'||!d.enumerable||!Object.hasOwn(d,'value'))throw Error('Solo admito campos de datos explícitos.')
  copia[k]=d.value
 }
 return copia
}
function validar(opciones){
 const datos=plano(opciones,4)
 for(const k of Object.keys(datos))if(!Object.hasOwn(base,k))throw Error('Opción desconocida de la calculadora.')
 const o={...base,...datos}
 if(typeof o.titulo!=='string'||![...o.titulo].length||[...o.titulo].length>48||!o.titulo.trim()||/[\p{C}\p{Zl}\p{Zp}]/u.test(o.titulo))throw Error('Usa un título de 1 a 48 caracteres visibles.')
 o.titulo=o.titulo.trim().normalize('NFC')
 if([...o.titulo].length>48)throw Error('El título normalizado supera los 48 caracteres.')
 if(!['claro','oscuro'].includes(o.tema))throw Error('El tema debe ser claro u oscuro.')
 if(typeof o.historial!=='boolean'||typeof o.porcentaje!=='boolean')throw Error('Indica si quieres historial y porcentaje con valores booleanos.')
 return o
}

// Esta función se emite sin referencias al entorno de FRANKY.
function calculadora(porcentaje,historial){
 'use strict'
 const abs=x=>x<0n?-x:x
 function fraccion(n,d=1n){
  if(d===0n)throw Error('No se puede dividir entre cero.')
  if(d<0n){n=-n;d=-d}
  let a=abs(n),b=d
  while(b)[a,b]=[b,a%b]
  n/=a;d/=a
  if(abs(n).toString().length>144||d.toString().length>144)throw Error('La operación excede la precisión disponible.')
  return {n,d}
 }
 function formato({n,d}){
  const signo=n<0n?'-':'',m=abs(n),escala=10n**24n
  if(m/d>=10n**36n)throw Error('Resultado de más de 36 cifras enteras.')
  const exacto=m*escala,resto=exacto%d
  const redondeo=exacto/d+(resto*2n>=d?1n:0n)
  if(!redondeo&&m)throw Error('Resultado demasiado pequeño para mostrarlo.')
  if(redondeo/escala>=10n**36n)throw Error('Resultado de más de 36 cifras enteras.')
  const dec=(redondeo%escala).toString().padStart(24,'0').replace(/0+$/,'')
  return {resultado:signo+(redondeo/escala).toString()+(dec?'.'+dec:''),aproximado:resto!==0n}
 }
 function operar(a,signo,b){
  if(signo==='*')return fraccion(a.n*b.n,a.d*b.d)
  if(signo==='/')return fraccion(a.n*b.d,a.d*b.n)
  if(b.pct)b=operar(a,'*',b)
  return fraccion(a.n*b.d+(signo==='+'?1n:-1n)*b.n*a.d,a.d*b.d)
 }
 function analizar(texto,ans){
  if(typeof texto!=='string'||!texto.trim())throw Error('Escribe una operación.')
  if(texto.length>180)throw Error('Límite de 180 caracteres.')
  const s=texto.replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')
  const t=s.match(/Ans|\d+\.?\d*|\.\d+|[^\s]/gu)||[]
  let i=0
  function factor(nivel){
   if(nivel>16)throw Error('Demasiados paréntesis.')
   let negativo=false
   if(t[i]==='-'||t[i]==='+')negativo=t[i++]==='-'
   const actual=t[i++]
   let valor
   if(actual==='('){
    valor=expresion(nivel+1)
    if(t[i++]!==')')throw Error('Falta cerrar un paréntesis.')
   }else if(actual==='Ans'){
    if(!ans)throw Error('Aún no hay un resultado guardado.')
    valor={n:ans.n,d:ans.d}
   }else if(/^(?:\d+\.?\d*|\.\d+)$/.test(actual||'')){
    const [enteros,decimales='']=actual.split('.')
    if(enteros.length>36||decimales.length>24)throw Error('Usa hasta 36 cifras enteras y 24 decimales.')
    valor=fraccion(BigInt(enteros+decimales),10n**BigInt(decimales.length))
   }else throw Error('Falta un número o un paréntesis.')
   if(negativo)valor={...valor,n:-valor.n}
   if(t[i]==='%'){
    if(!porcentaje)throw Error('Esta calculadora no usa porcentajes.')
    i++
    valor={...fraccion(valor.n,valor.d*100n),pct:true}
   }
   return valor
  }
  function producto(nivel){
   let x=factor(nivel)
   while(t[i]==='*'||t[i]==='/')x=operar(x,t[i++],factor(nivel))
   return x
  }
  function expresion(nivel){
   let x=producto(nivel)
   while(t[i]==='+'||t[i]==='-')x=operar(x,t[i++],producto(nivel))
   return x
  }
  const valor=expresion(0)
  if(i!==t.length)throw Error('Revisa la operación y sus signos.')
  return valor
 }
 function calcular(expresion){return formato(analizar(expresion)).resultado}
 function sesion(){
  let entrada='',previa='',ultimo=null,error='',confirmado=false
  const lista=[]
  function vista(){
   let resultado=entrada?'…':'0',aproximado=false
   try{
    if(confirmado||entrada)({resultado,aproximado}=formato(confirmado?ultimo:analizar(entrada,ultimo)))
   }catch{}
   return {entrada:confirmado?previa:entrada,resultado,aproximado,error,confirmado,memoria:!!ultimo,
    historial:lista.map(({rotulo,resultado,aproximado})=>({rotulo,resultado,aproximado}))}
  }
  function pulsar(k){
   error=''
   if(k==='AC'){entrada='';previa='';confirmado=false;return vista()}
   if(k==='vaciar'){
    lista.length=0;ultimo=null;entrada='';previa='';confirmado=false;return vista()
   }
   if(k==='='){
    if(!entrada||confirmado)return vista()
    try{
     const valor=analizar(entrada,ultimo),f=formato(valor)
     previa=entrada
     if(ultimo&&entrada.includes('Ans')){
      const antes=formato(ultimo)
      previa=entrada.replace(/Ans/g,'('+(antes.aproximado?'≈':'')+antes.resultado+')')
     }
     ultimo=valor;confirmado=true
     if(historial){lista.unshift({rotulo:previa,valor,...f});lista.length=Math.min(20,lista.length)}
    }catch(e){error=e.message}
    return vista()
   }
   if(typeof k==='number'&&Number.isInteger(k)&&lista[k]){
    ultimo=lista[k].valor;previa=lista[k].rotulo;entrada='';confirmado=true
    return vista()
   }
   if(k==='borrar'){
    if(confirmado)entrada=''
    else entrada=entrada.endsWith('Ans')?entrada.slice(0,-3):entrada.slice(0,-1)
    confirmado=false;return vista()
   }
   if(typeof k!=='string'||!/^(?:[0-9().%+*/-]|Ans|signo)$/.test(k)||(!porcentaje&&k==='%'))return vista()
   if(k==='Ans'&&!ultimo){error='Calcula un resultado antes de usar Ans.';return vista()}
   if(confirmado){entrada=/^[+*/%-]$/.test(k)||k==='signo'?'Ans':'';confirmado=false}
   let s=entrada
   const acaba=/(\d|\.|Ans|\)|%)$/.test(s)
   if(k==='signo'){
    // Cambia el signo del último operando, incluso si está entre paréntesis.
    let pos=s.endsWith('%')?s.length-1:s.length
    const operando=s.slice(0,pos).match(/(?:Ans|[\d.]+)$/)
    if(operando)pos-=operando[0].length
    else if(s[pos-1]===')'){
     let profundidad=1;pos--
     while(pos>0&&profundidad){
      const c=s[--pos]
      if(c===')')profundidad++
      if(c==='(')profundidad--
     }
     if(profundidad)return vista()
    }
    const unario=s[pos-1]==='-'&&(pos===1||/[+*/(-]/.test(s[pos-2]))
    s=s.slice(0,unario?pos-1:pos)+(unario?'':'-')+s.slice(pos)
   }else if(k===')'){
    if(!acaba||(s.match(/\(/g)||[]).length<=(s.match(/\)/g)||[]).length)return vista()
    s+=k
   }else if(k==='%'){
    if(!acaba||s.endsWith('%'))return vista()
    s+=k
   }else if(/[+*/-]/.test(k)){
    if(!acaba){
     if(k==='-'&&!/(?:^|[+*/(-])-$/.test(s))s+=k
     else if(/[+*/-]$/.test(s)&&!/(^|\()[-+]$/.test(s))s=s.replace(/[+*/-]-?$/,k)
     else return vista()
    }else s+=k
   }else{
    if(acaba&&(k==='('||k==='Ans'||/(?:Ans|\)|%)$/.test(s)))s+='*'
    if(k==='.'){
     if(/\.\d*$/.test(s))return vista()
     if(!/\d$/.test(s))s+='0'
    }else if(/^\d$/.test(k)&&/(?:^|[+*/(-])0$/.test(s))s=s.slice(0,-1)
    s+=k
   }
   if(s.length>180)error='Límite de 180 caracteres.'
   else entrada=s
   return vista()
  }
  return {pulsar,vista}
 }
 return Object.freeze({calcular,sesion})
}

function interfaz(){
 'use strict'
 const $=id=>document.getElementById(id)
 const sesion=globalThis.CalculadoraFRANKY.sesion()
 const traducir=s=>s.replace(/\//g,'÷').replace(/\*/g,'×').replace(/-/g,'−')
 const fila=$('expresion'),pantalla=$('resultado'),aviso=$('aviso')
 const historial=$('historial')
 let conTab=false
 function dibujar(v){
  fila.textContent=v.entrada?traducir(v.entrada)+(v.confirmado?' =':''):'\u00a0'
  fila.scrollLeft=fila.scrollWidth
  pantalla.textContent=(v.aproximado?'≈ ':'')+traducir(v.resultado)
  pantalla.dataset.largo=v.resultado.length>16?'largo':v.resultado.length>9?'medio':'corto'
  pantalla.scrollLeft=pantalla.scrollWidth
  aviso.textContent=v.error||(v.aproximado?'Vista redondeada. Ans conserva el valor exacto.':'\u00a0')
  aviso.classList.toggle('error',!!v.error)
  $('ans').disabled=!v.memoria
  if(historial){
   const filas=v.historial
   $('contador').textContent=String(filas.length)
   $('vacio').hidden=!!filas.length
   $('vaciar').disabled=!filas.length&&!v.memoria
   if(historial.replaceChildren)historial.replaceChildren()
   else historial.textContent=''
   filas.forEach((h,i)=>{
    const li=document.createElement('li'),b=document.createElement('button')
    b.type='button';b.dataset.indice=String(i);b.title='Volver a usar este resultado'
    const a=document.createElement('span'),r=document.createElement('strong')
    a.textContent=traducir(h.rotulo)
    r.textContent=(h.aproximado?'≈ ':'')+traducir(h.resultado)
    b.append(a,r);li.append(b);historial.append(li)
   })
  }
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(b.id==='tema'){
   document.documentElement.dataset.tema=document.documentElement.dataset.tema==='oscuro'?'claro':'oscuro'
   b.setAttribute('aria-pressed',String(document.documentElement.dataset.tema==='oscuro'))
   return
  }
  if(b.dataset.indice!==undefined){dibujar(sesion.pulsar(Number(b.dataset.indice)));return}
  if(b.dataset.tecla)dibujar(sesion.pulsar(b.dataset.tecla))
 })
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
  if(e.key==='Tab'){conTab=true;return}
  if(e.key==='Enter'&&conTab&&e.target?.matches('button'))return
  const mapa={Enter:'=',Escape:'AC',Backspace:'borrar',Delete:'AC',',':'.','−':'-','×':'*','÷':'/',x:'*',X:'*',a:'Ans',A:'Ans',F9:'signo'}
  const k=mapa[e.key]||e.key
  if(!/^(?:[0-9().%+*/=-]|Ans|AC|borrar|signo)$/.test(k))return
  e.preventDefault();conTab=false
  dibujar(sesion.pulsar(k))
 })
 dibujar(sesion.vista())
}

const css=String.raw`*{box-sizing:border-box}
:root{color-scheme:dark;--bg:#0e1718;--panel:#152225;--tinta:#f3f5ed;--sub:#aabbb9;--linea:#314043;--boton:#223235;--func:#2e4141;--oper:#34483e;--marca:#c3f58a;--cifra:#142715;--error:#ffb19e;--rojo:#4a3132;--sombra:#07111250}
:root[data-tema=claro]{color-scheme:light;--bg:#edeee9;--panel:#fcfdf8;--tinta:#142928;--sub:#4a6563;--linea:#dbe1da;--boton:#edf1ea;--func:#e1e7de;--oper:#d7efd7;--marca:#226345;--cifra:#fcffef;--error:#993123;--rojo:#ffddd2;--sombra:#34453614}
body{margin:0;min-height:100vh;min-height:100dvh;background:var(--bg);color:var(--tinta);font:16px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,"DejaVu Sans",sans-serif;display:grid;align-content:center}
button{font:inherit;color:inherit;cursor:pointer;border:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
button:focus-visible{outline:3px solid var(--marca);outline-offset:2px}
button:disabled{opacity:.45;cursor:default}
button:active:not(:disabled){transform:translateY(1px);filter:brightness(.91)}
button:hover:not(:disabled){box-shadow:inset 0 0 0 2px var(--marca)}
main{margin:auto;width:min(920px,100%);padding:clamp(12px,3.2vw,32px)}
main.solo{max-width:516px}
header,.grupo,.lateral,.cabeza,.marca{display:flex;align-items:center;gap:12px}
header,.cabeza{justify-content:space-between}
header{padding-bottom:20px}
.marca{font-size:.71rem;font-weight:750;color:var(--marca);letter-spacing:.16em;gap:7px}
.marca svg{width:20px;height:20px}
h1,h2,p{margin:0}
h1{font-size:clamp(1.45rem,4vw,2rem);font-weight:630;line-height:1.12;letter-spacing:-.036em;overflow-wrap:anywhere;margin-top:3px}
h2{font-size:1.14rem;font-weight:610;letter-spacing:-.018em}
svg{display:block;width:23px;height:23px}
#tema{background:var(--panel);border:1px solid var(--linea);display:grid;place-items:center;flex:0 0 44px;height:44px;border-radius:50%}
[data-tema=oscuro] .luna,[data-tema=claro] .sol{display:none}
.paneles{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px}
.solo .paneles{grid-template-columns:minmax(0,1fr)}
section,aside{min-width:0;padding:clamp(12px,2.4vw,22px);background:var(--panel);border-radius:26px;border:1px solid var(--linea);box-shadow:0 19px 55px var(--sombra)}
.visor{background:transparent;padding:8px 5px 13px;text-align:right;min-width:0;font-variant-numeric:tabular-nums}
#expresion,#resultado{display:block;white-space:nowrap;overflow-x:auto;scrollbar-width:thin}
#expresion{color:var(--sub);font-size:1.14rem;letter-spacing:.045em}
#resultado{font-size:clamp(3.15rem,8vw,4.6rem);font-weight:500;letter-spacing:-.045em;line-height:1.23;min-height:1.23em}
#resultado[data-largo=medio]{font-size:clamp(1.8rem,5vw,2.65rem);line-height:2;min-height:1.85em}
#resultado[data-largo=largo]{font-size:1.5rem;line-height:3.2;min-height:2.55em}
#aviso{font-size:.8rem;color:var(--sub);min-height:1.6em;padding-top:3px}
#aviso.error{color:var(--error)}
.teclas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(7px,1.7vw,10px)}
.teclas button{display:grid;place-items:center;background:var(--boton);border-radius:17px;height:clamp(49px,7.6vh,69px);font-size:1.44rem;font-weight:520;font-variant-numeric:tabular-nums;line-height:1}
.teclas .func{background:var(--func);font-size:1.18rem}
.teclas .op{background:var(--oper);color:var(--marca);font-size:1.73rem}
.teclas .ac{background:var(--rojo);color:var(--error);font-size:1.14rem;font-weight:640}
.teclas .igual{background:var(--marca);color:var(--cifra);grid-column:span 2;font-size:1.94rem;font-weight:660}
.teclas .ancha{grid-column:span 3}
aside{display:flex;flex-direction:column;padding:22px}
.cabeza{border-bottom:1px solid var(--linea);padding:0 0 14px;gap:8px}
.grupo{gap:0}
#contador{margin-left:8px;background:var(--boton);font-size:.75rem;padding:3px 9px;border-radius:20px}
#vaciar{background:none;font-size:.84rem;border-radius:8px;color:var(--marca);padding:9px}
#vacio{margin:auto;text-align:center;max-width:235px;padding:28px 16px}
#vacio svg{width:41px;height:41px;margin:0 auto 14px;color:var(--marca)}
#vacio b{font-size:1.02rem}
#vacio p,footer{font-size:.87rem;color:var(--sub)}
#vacio p{margin-top:7px}
ol{list-style:none;padding:0;margin:0;flex:1 0 0;overflow:auto}
ol:empty{display:none}
li+li{border-top:1px solid var(--linea)}
li button{padding:14px 9px;display:grid;gap:4px;text-align:right;width:100%;overflow-wrap:anywhere;background:none;border-radius:12px}
li span{font-size:.93rem;color:var(--sub)}
li strong{font-size:1.32rem;font-weight:550}
footer{margin-top:16px;text-align:center}
@media(max-width:720px){body{align-content:start}main{max-width:495px}.paneles{grid-template-columns:minmax(0,1fr);gap:13px}header{padding-bottom:13px}.teclas button{height:clamp(48px,8vh,67px)}aside{padding:15px}ol{flex:0 1 auto;max-height:300px}section,aside{border-radius:20px}.teclas button{border-radius:14px}footer{font-size:.79rem}#vacio{padding-block:18px}}
@media(max-height:620px){main{padding-block:8px}header{padding-bottom:8px}.teclas button{height:44px}.visor{padding-block:0 7px}#resultado{font-size:2.3rem}#resultado[data-largo]{line-height:1.2;min-height:1.3em}.teclas{gap:6px}}
`

function pruebas(porcentaje,historial){
 'use strict'
 const assert=require('node:assert/strict')
 require('./motor.js')
 const {calcular,sesion}=globalThis.CalculadoraFRANKY
 let n=0
 function igual(a,b){assert.equal(a,b);n++}
 function falla(texto){assert.throws(()=>calcular(texto));n++}
 for(const [expr,resultado]of [
  ['2+3*4','14'],['(2+3)*4','20'],['8/4/2','1'],['-2*(-3)','6'],['10--3','13'],
  ['0.1+0.2','0.3'],['-1,75 + 2,75','1'],['1/3*3','1'],['12.5 ÷ 0.5','25'],
  ['100000000000000001 + 1','100000000000000002'],['7 × (5 − 7)','-14'],
  ['1/3','0.'+'3'.repeat(24)],['2/3','0.'+'6'.repeat(23)+'7'],['(-3+3)/6','0']
 ])igual(calcular(expr),resultado)
 for(const t of ['1/0','9/(2-2)','3+','--1','3.2.3','2 8','1a','1e100','(1+2','1;7','Ans','2×()','()','1'.repeat(37)])falla(t)
 if(porcentaje){
  for(const [e,r]of [['30%','0.3'],['20*25%','5'],['100-12%','88'],['250+20%','300'],['100+10%+10%','121']])igual(calcular(e),r)
  falla('5%%')
 }else falla('50%')
 let s=sesion()
 function teclear(...valores){for(const t of valores)s.pulsar(t);return s.vista()}
 igual(teclear(...'1/3=').aproximado,true)
 igual(teclear(...'*3=').resultado,'1')
 igual(teclear(...'2+3=').resultado,'5')
 igual(teclear('AC','Ans','signo','=').resultado,'-5')
 igual(teclear(...'9/0=').error.includes('cero'),true)
 igual(teclear('borrar','3','=').resultado,'3')
 igual(teclear('AC',...'2(5+3)=').resultado,'16')
 igual(teclear('AC',...'5--2=').resultado,'7')
 igual(teclear('AC',...'2+',...'5','signo','=').resultado,'-3')
 igual(teclear('AC','0','.','.','5','=').resultado,'0.5')
 igual(teclear('AC',...'8*','-','2','=').resultado,'-16')
 igual(s.vista().historial.length,historial?10:0)
 if(historial){
  igual(teclear(1).resultado,'0.5')
  for(let i=0;i<25;i++)teclear('AC',...String(i),'=')
  igual(s.vista().historial.length,20)
 }
 igual(teclear('vaciar').memoria,false)
 igual(s.vista().historial.length,0)
 for(let i=1;i<=24;i++){
  igual(calcular('('+i+'/13)*13'),String(i))
  igual(calcular(i+'*'+(i+3)+'-'+i),String(i*(i+2)))
 }
 console.log('OK '+n)
}
const h=s=>s.replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const svg=s=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>'
function html(o){
 const marca=svg('<path d="M4 3h16l-3 5H9v3h7l-3 5H9v4l-5 2Z" fill="currentColor" stroke="none"/>')
 const reloj=svg('<path d="M3 11a9 9 0 1 1 2.4 7.2M12 7v5l3 2M3 5v6h6"/>')
 const borrar=svg('<path d="m2 12 6-8h14v16H8zM12 9l6 6m-6 0 6-6"/>')
 const tema=svg('<g class="sol"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g><path class="luna" d="M21 14a9 9 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z"/>')
 const tecla=(k,texto=k,clase='',nombre=texto)=>'<button type="button" class="'+clase+'" data-tecla="'+k+'" aria-label="'+nombre+'"'+(k==='Ans'?' id="ans" disabled':'')+'>'+texto+'</button>'
 const digitos=s=>[...s].map(x=>tecla(x)).join('')
 const teclas=[
  tecla('AC','AC','ac','Limpiar cálculo'),tecla('(','(','func','Abrir paréntesis'),tecla(')',')','func','Cerrar paréntesis'),tecla('borrar',borrar,'func','Borrar un carácter'),
  digitos('789'),tecla('/','÷','op','Dividir'),digitos('456'),tecla('*','×','op','Multiplicar'),
  digitos('123'),tecla('-','−','op','Restar'),tecla('signo','±','func','Cambiar signo'),tecla('0'),tecla('.','.','','Punto decimal'),tecla('+','+','op','Sumar'),
  tecla('Ans','Ans','func','Insertar resultado anterior'),o.porcentaje?tecla('%','%','func','Porcentaje'):'',tecla('=','=',o.porcentaje?'igual':'igual ancha','Calcular')
 ].join('\n')
 const tabla='<aside aria-label="Historial"><div class="cabeza"><div class="grupo"><h2>Historial</h2><span id="contador">0</span></div>'+
 '<button type="button" id="vaciar" data-tecla="vaciar" disabled aria-label="Borrar historial, resultado y memoria">Borrar todo</button></div>'+
 '<div id="vacio">'+reloj+'<b>Aquí verás tus resultados</b><p>Pulsa = para guardar una operación. Toca un resultado para usarlo otra vez.</p></div><ol id="historial"></ol></aside>'
 return [
  '<!doctype html>','<html lang="es" data-tema="'+o.tema+'">','<head>','<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="author" content="FRANKY">',
  '<title>'+h(o.titulo)+' · FRANKY</title>','<link rel="stylesheet" href="estilos.css">','</head>','<body>',
  '<main'+(o.historial?'':' class="solo"')+'>','<header><div><div class="marca">'+marca+' FRANKY</div><h1>'+h(o.titulo)+'</h1></div>',
  '<button type="button" id="tema" aria-label="Tema oscuro" aria-pressed="'+(o.tema==='oscuro')+'" title="Cambiar tema">'+tema+'</button></header>',
  '<div class="paneles"><section aria-label="Calculadora"><div class="visor">',
  '<div id="expresion" aria-label="Operación"></div>',
  '<output id="resultado" aria-live="polite" aria-label="Resultado">0</output><p id="aviso" role="status"></p></div>',
  '<div class="teclas">'+teclas+'</div></section>',o.historial?tabla:'','</div>',
  '<footer>Enter para calcular · Esc para limpiar · A para usar Ans</footer>','</main>',
  '<script src="motor.js"></script>','<script src="interfaz.js"></script>','</body>','</html>',''
 ].join('\n')
}
function fuentes(o){
 const flags=String(o.porcentaje)+','+String(o.historial)
 const ejecutar=f=>'('+f.toString()+')('+flags+');\n'
 const docs=[
  '# Calculadora de FRANKY','',
  'Abre index.html con los demás archivos en la misma carpeta. Funciona sin conexión. Puedes cambiar el tema con el botón superior.','',
  'Pulsa las teclas de la pantalla o escribe operaciones con el teclado. Usa punto o coma como separador decimal. Enter confirma, Esc limpia la entrada, Retroceso borra el último símbolo y F9 cambia el signo. A inserta Ans, el último resultado.','',
  o.historial?'El historial guarda hasta 20 entradas durante la sesión. Toca una para recuperar su valor completo. Borrar todo limpia el historial, la operación y Ans.':'Esta edición conserva únicamente el resultado activo en Ans.',
  'La memoria se pierde al volver a abrir la página. AC conserva Ans.','',
  o.porcentaje?'En una suma o resta con un porcentaje directo, 200 + 10% da 220. En una multiplicación, 200 × 10% da 20. El porcentaje aislado equivale a dividir entre 100.':'El porcentaje está desactivado en esta edición.','',
  'El motor conserva fracciones exactas entre operaciones. La pantalla muestra hasta 24 decimales y marca los resultados redondeados con ≈. Ans reutiliza la fracción exacta. Los cálculos admiten hasta 180 caracteres, 16 niveles de paréntesis, literales de 36 cifras enteras y 24 decimales, y fracciones intermedias de 144 cifras por componente.','',
  'Con Node.js 18 o posterior, ejecuta `node pruebas.cjs` en esta carpeta para comprobar el motor y los estados del teclado. No hace falta instalar paquetes.',''
 ]
 return {'index.html':html(o),'estilos.css':css,'motor.js':"'use strict';\nglobalThis.CalculadoraFRANKY="+ejecutar(calculadora),
  'interfaz.js':'('+interfaz.toString()+')();\n','pruebas.cjs':ejecutar(pruebas),
  'opciones.json':JSON.stringify(o,null,2)+'\n',
  'package.json':JSON.stringify({name:'calculadora-franky',private:true,type:'commonjs',scripts:{test:'node pruebas.cjs'}},null,2)+'\n',
  'LEEME.md':docs.join('\n')}
}
async function ejecutarPropio(archivos){
 const dir=await mkdtemp(join(tmpdir(),'franky66-calculo-'))
 const opciones={cwd:dir,env:{LANG:'C.UTF-8',HOME:dir,TMPDIR:dir},timeout:8000,maxBuffer:65536,shell:false}
 for(const k of ['PREFIX','ANDROID_ROOT','ANDROID_DATA','LD_LIBRARY_PATH','SYSTEMROOT'])if(process.env[k])opciones.env[k]=process.env[k]
 try{
  for(const k of ['motor.js','interfaz.js','package.json','pruebas.cjs'])await writeFile(join(dir,k),archivos[k],{flag:'wx',mode:0o600})
  await lanzar(process.execPath,['--check','interfaz.js'],opciones)
  const {stdout}=await lanzar(process.execPath,['pruebas.cjs'],opciones)
  const m=stdout.trim().match(/^OK ([1-9]\d*)$/)
  if(!m)throw Error('Falta confirmar las pruebas de cálculo.')
  return Number(m[1])
 }finally{await rm(dir,{recursive:true,force:true})}
}
export async function crear66(opciones={}){
 const o=validar(opciones)
 const archivos=fuentes(o)
 const pruebas=await ejecutarPropio(archivos)
 return {archivos,opciones:o,pruebas,resumen:'Creé una calculadora local con tema '+o.tema+', '+(o.historial?'con historial':'sin historial')+' y '+(o.porcentaje?'con porcentaje':'sin porcentaje')+'. Las '+pruebas+' pruebas del motor y del teclado pasaron en Node. Abre index.html.'}
}
export async function verificar66(archivos){
 let proyecto
 try{
  const datos=plano(archivos,8)
  if(typeof datos['opciones.json']!=='string'||datos['opciones.json'].length>1024)throw Error()
  proyecto=fuentes(validar(JSON.parse(datos['opciones.json'])))
  if(!Object.keys(proyecto).every(k=>datos[k]===proyecto[k]))throw Error()
 }catch{
  return {ok:false,pruebas:0,resumen:'Los archivos no coinciden con una calculadora completa generada por FRANKY. No ejecuté su contenido.'}
 }
 try{
  const pruebas=await ejecutarPropio(proyecto)
  return {ok:true,pruebas,resumen:'Los ocho archivos coinciden con la generación local. Repetí '+pruebas+' pruebas con los módulos regenerados.'}
 }catch{return {ok:false,pruebas:0,resumen:'El proyecto coincide, pero no pude completar las pruebas locales.'}}
}
