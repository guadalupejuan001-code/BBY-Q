// Extractos breves de cuatro lecturas consultadas el 21 de diciembre de 2026.
// Solo para comprobar el escritorio sin depender de la red. Los títulos son rótulos locales.
export const muestras65=[
 [
  "https://es.ids-imaging.com/technical-articles-details/whitepaper-depth-information-3d-images.html",
  "Profundidad en visión estéreo",
  "La percepción de la profundidad en la visión estéreo se basa en el principio de triangulación."
 ],
 [
  "https://www.ultralytics.com/es/glossary/stereo-vision",
  "Cámaras y visión artificial",
  "La visión estereoscópica, también conocida como visión estereoscópica, es una técnica de visión artificial utilizada para extraer información de profundidad 3D de imágenes digitales."
 ],
 [
  "https://sociedadoftalmologicademadrid.com/revistas/revista-2010/m2010-06.htm",
  "La imagen binocular",
  "Los diferentes puntos de vista permiten al cerebro juzgar la profundidad y la distancia."
 ],
 [
  "https://www.e-medida.es/numero-9/metrologia-de-objetos-extensos-en-el-cd6-reconstruccion-estereoscopica-e-imagen-lidar/",
  "Reconstrucción y estereoscopía",
  "correlaciones entre las dos imágenes que pueden interpretarse como una triangulación entre los puntos correspondientes de las imágenes captadas"
 ]
]
export async function reproducir65(url,{signal}={}){
 const fila=muestras65.find(m=>m[0]===url)
 if(!fila||signal?.aborted)throw new Error('Fuera de la reproducción local.')
 const [,titulo,fragmento]=fila
 const html='<!doctype html><html lang="es"><head><title>'+titulo+'</title></head><body><main><article><p>'+fragmento+'</p></article></main></body></html>'
 return {url,html,tipo:'text/html'}
}
