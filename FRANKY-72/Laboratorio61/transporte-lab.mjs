// Solo laboratorio. Una única dirección pública, sin cookies ni redirecciones.
// Usa el canal HTTPS predeterminado de Node y el proxy del entorno, cuando
// existe. No verifica aquí la resolución DNS directa de la aplicación.
import https from 'node:https';
import {crearTransporte61,cabeceras61} from '../codigo37/app/red61.mjs';
const unica='https://chatgpt.com/';
const soloRaiz=crearTransporte61({
  redirecciones:0,
  abrir(u,signal) {
    return new Promise((resolve,reject)=>{
      if (u.href!==unica) return reject(new Error('Destino distinto de la portada.'));
      const req=https.get(unica,{method:'GET',headers:cabeceras61(),maxHeaderSize:32768,
        rejectUnauthorized:true,signal},resolve);
      req.once('error',reject);
      req.once('upgrade',(_r,s)=>{s.destroy(); reject(new Error('Protocolo distinto.'));});
    });
  }
});
export async function solicitarLab61(url) {
  if (String(url)!==unica) throw new Error('Esta prueba solo acepta la portada HTTPS de chatgpt.com.');
  return soloRaiz(unica);
}
