'use strict';
// The FRANKY host owns the session, permissions, project and lifetime.
const fs = require('node:fs');
const manifest = Object.freeze(require('../handky.json'));

function createHandky({home, onChange=()=>{}, onEvent=()=>{}, approveRestore}={}) {
  let controller=null, project=null, status='closed', pendingReads=0;
  function state(){
    const body=controller?.state() ?? {busy:false,mission:'idle',hands:[],history:[],order:0};
    return {...body,id:manifest.id,name:manifest.name,host:manifest.host,status,project};
  }
  const notify=()=>{const s=state();onChange(s);return s;};
  function requireOpen(){
    if(!controller)throw Error('Abre Handky en FRANKY y elige un proyecto');
    return controller;
  }
  function open(selected){
    if(typeof selected!=='string'||!selected)throw Error('Selecciona una carpeta de trabajo');
    const absolute=fs.realpathSync(selected);
    if(!fs.statSync(absolute).isDirectory())throw Error('Selecciona una carpeta de trabajo');
    if(controller&&absolute===project)return state();
    if(status==='working'||pendingReads)throw Error('Handky está ocupado');
    const {install}=require('./franky.cjs');
    const {createController}=require('./controller.cjs');
    const key=install(home);
    const next=createController({project:absolute,home,key,approveRestore,
      onChange:()=>notify(),onEvent:e=>onEvent({...e,module:manifest.id})});
    controller=next;project=absolute;status='idle';
    return notify();
  }
  function close(){
    if(status==='working'||pendingReads)throw Error('Espera a que Handky termine o cancela la misión antes de cerrar');
    controller=null;project=null;status='closed';return notify();
  }
  async function submit(plan,options={}){
    const c=requireOpen();
    if(status!=='idle')throw Error('Handky ya tiene una misión activa');
    status='working';
    try{notify();return await c.submit(plan,{allowExec:options.allowExec===true});}
    finally{status='idle';notify();}
  }
  async function read(request){
    const c=requireOpen();++pendingReads;
    try{return await c.read(request);}finally{--pendingReads;}
  }
  return Object.freeze({
    manifest,open,close,submit,read,state,
    cancel:()=>controller?.cancel()??false,
    catalog:()=>({...requireOpen().catalog(),name:manifest.name,host:manifest.host,module:manifest.id})
  });
}
module.exports={manifest,createHandky};
