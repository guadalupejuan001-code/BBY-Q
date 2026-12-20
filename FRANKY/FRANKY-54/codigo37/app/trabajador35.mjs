// Este hilo no recibe controles, nombres de tarea, comandos ni el perfil de X.
import {parentPort,threadId} from 'node:worker_threads';
import {resolver35} from './estrategias35.mjs';
parentPort.on('message',({metodo,ajuste,biblioteca,archivo})=>{
 const inicio=performance.now();
 try{
  const resultado=resolver35(metodo,ajuste,biblioteca,archivo);
  parentPort.postMessage({...resultado,metodo,hilo:threadId,inicio,fin:performance.now()})
 }catch(e){parentPort.postMessage({error:e.message})}
});
