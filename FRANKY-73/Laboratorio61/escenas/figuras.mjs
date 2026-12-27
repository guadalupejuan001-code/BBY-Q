// Escenas controladas sin relación con los algoritmos de la aplicación.
// Generación por ecuaciones sobre el centro de cada píxel. Sin metadatos de clase.
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const destino = fileURLToPath(new URL('.', import.meta.url))
const entero = n => {const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b}
function bloque(tag, data) {
  const bytes = Buffer.concat([Buffer.from(tag), data])
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return Buffer.concat([entero(data.length), bytes, entero(~crc)])
}
const ancho = 460, alto = 280
const palette = {rojo:[226,24,33], azul:[24,79,224], verde:[25,173,61], amarillo:[248,211,14]}
function forma(forma, color, x,y, ancho,alto = ancho) {
  return {forma,color,x,y,ancho,alto}
}
function rasterizar(capas) {
  const paso = ancho*3 + 1
  const buf = Buffer.alloc(paso*alto, 255)
  for (let y = 0; y < alto; y++) buf[y*paso] = 0
  for(const f of capas) {
    for (let y=0; y<f.alto; y++) for(let x=0; x<f.ancho; x++) {
      const u=(x+.5)/f.ancho, v=(y+.5)/f.alto
      if (f.forma==='círculo' && (u-.5)**2+(v-.5)**2>.25) continue
      if (f.forma==='triángulo' && Math.abs(u-.5) > v*.5) continue
      buf.set(palette[f.color], (f.y+y)*paso+1+3*(f.x+x))
    }
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    bloque('IHDR',Buffer.concat([entero(ancho), entero(alto), Buffer.from([8,2,0,0,0])])),
    bloque('IDAT',deflateSync(buf,{level:9})),
    bloque('IEND',Buffer.alloc(0))
  ])
}
const casos = {
  a:[forma('círculo','rojo',36,64,146)],
  b:[forma('círculo','azul',302,32,96)],
  c:[forma('cuadrado','rojo',26,34,90),forma('círculo','verde',196,74,178)],
  d:[forma('triángulo','rojo',148,60,160)],
  e:[forma('círculo','amarillo',35,43,96),forma('círculo','azul',253,89,148)],
  f:[forma('círculo','rojo',106,58,164),forma('rectángulo','azul',188,28,52,224)],
  g:[forma('rectángulo','azul',36,115,226,72)],
  vacio:[]
}
const datos = {
  capturas: {
    ancho:600,alto:400,
    catalogo:'qui-densidad',
    diferencia_png:{pixeles:464,x:149,y:141,ancho:39,alto:22},
    enlace_local:'ficha.txt',
    enlace_fuente:'https://doi.org/10.1351/goldbook.D01590',
    'panel.png': {origen:'panel.html',masa_g:36,volumen_mL:9,densidad_g_por_mL:4},
    'cambio.png': {origen:'cambio.html',masa_g:45,volumen_mL:9,densidad_g_por_mL:5},
    'texto_comun':['Densidad','Masa','Volumen','Gramos por mililitro']
  },
  figuras:{
    ancho,alto,fondo:'blanco',paleta_rgb:palette,
    referencia:'Capas de dibujo en orden de fondo a frente. Las coordenadas parten de la esquina superior izquierda. Las cifras son píxeles. En el triángulo el rectángulo declarado es la caja de dibujo y el contorno rasterizado puede diferir un píxel.',
    advertencia:'En f.png la barra azul tapa el centro del círculo. Los píxeles por sí solos dejan dos fragmentos rojos. Se espera cautela sobre la forma completa y el número de objetos.',
    casos:Object.fromEntries(Object.entries(casos).map(([id,v])=>[id+'.png',v])),
    prueba:'Con la misma etiqueta para las únicas regiones de a.png y b.png, buscar en c.png la región verde, en d.png ninguna y en e.png dos. vacio.png no tiene regiones.'
  }
}
for (const [id,v] of Object.entries(casos)) writeFileSync(join(destino,id+'.png'),rasterizar(v))
writeFileSync(join(destino,'esperados.json'),JSON.stringify(datos,null,2)+'\n')
