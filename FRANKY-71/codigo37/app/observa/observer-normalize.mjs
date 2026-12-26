import {visibleOnly} from './visible.mjs';
import { Buffer } from 'node:buffer';
const MAX_TEXT = 16000;
const secret = /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9_]{12,}|github_pat_[A-Za-z0-9_]{12,}|AKIA[A-Z0-9]{16})\b|\b(?:authorization\s*:\s*bearer|(?:api[_ -]?key|access[_ -]?token|password|secret)\s*[:=])\s*\S+|(?:^|[\s/])\.env(?:[.\s/]|$)|\/\.ssh\/|\/\.aws\/|(?:^|\s)(?:printenv|env|set)(?:\s|$))/i;
const tools = new Set(['bash','write','edit','read']);
const ident = s => typeof s === 'string' && /^[A-Za-z0-9_.:/-]{1,180}$/.test(s);
const sensitive = /(?:\b(?:bearer|basic)\s+[a-z0-9+_.~=-]{8,}|[a-z]+:\/\/[^\s\/]+:[^\s\/]+@|(?:^|[\s"'{,])(?:[\w-]*(?:token|secret|passwd|password|api[-_]?key|credential|authorization|cookie|contraseña))["']?\s*[:=]|(?:^|[\s\/])(?:auth\.json|id_rsa|id_ed25519|\.npmrc|\.netrc|\.git-credentials|\.env)(?:\b|$)|\b(?:xox[a-z]-|AIza|eyJ)[a-z0-9_.-]{15,}|\b(?:env|printenv|set)\b\s*[|>]|(?:^|[\s/])\.reverse-observer(?:[./\s]|$))/i;
function safe(s) {
  return typeof s === 'string' && Buffer.byteLength(s) <= MAX_TEXT && !secret.test(s) && !sensitive.test(s);
}
export function normalize(raw) {
  if (!raw || raw.v !== 1 || raw.source !== 'opencode' ||
      ![raw.session,raw.message,raw.part].every(ident) ||
      !['user','assistant'].includes(raw.role)) return null;
  const e = {v:1,source:'opencode',session:raw.session,message:raw.message,part:raw.part,role:raw.role};
  if(raw.kind==="gap")return {...e,kind:"gap"};
  for (const k of ['provider','model']) {
    if (raw[k] != null) { if (!ident(raw[k])) return null; e[k]=raw[k]; }
  }
  if (raw.kind === 'dialogue') {
    const text=raw.role==='assistant'?visibleOnly(raw.text):raw.text;
    if (!safe(text)||!text.trim())return null;
    return {...e,kind:'dialogue',text};
  }
  if (raw.kind !== 'tool' || raw.role !== 'assistant' || !tools.has(raw.tool) ||
      !['completed','error'].includes(raw.status) || !raw.input ||
      typeof raw.input !== 'object' || Array.isArray(raw.input) || !safe(raw.output)) return null;
  const keys = raw.tool === 'read' ? ['filePath'] : raw.tool === 'bash' ? ['command','workdir'] :
    raw.tool === 'write' ? ['filePath','content'] : ['filePath','oldString','newString'];
  const required = raw.tool === 'bash' ? ['command'] : keys;
  if (required.some(k => typeof raw.input[k] !== 'string')) return null;
  const input = {};
  for (const k of keys) {
    if (raw.input[k] == null) continue;
    if (!safe(raw.input[k])) return null;
    input[k] = raw.input[k];
  }
  // The model/tool's reported completion is not proof that the user's task succeeded.
  return {...e,kind:'tool',tool:raw.tool,status:raw.status,input,output:raw.output,
    exitCode:Number.isInteger(raw.exitCode) ? raw.exitCode : null};
}
function step(base, name, s, output) {
  const tool = name==='shell'?'bash':name;
  const input={...s.input};
  if(['read','write','edit'].includes(tool))input.filePath??=input.path;
  if(tool==='bash') {input.workdir??=input.cwd;input.command??=input.script}
  if(tool==='edit'){input.oldString??=input.oldText;input.newString??=input.newText}
  if(tool==='write')input.content??=input.text;
  return normalize({...base,kind:'tool',tool,status:s.status,input,output,
    exitCode:s.metadata?.exitCode??s.metadata?.exit});
}
export function fromV1(messages, session,mark=false) {
  if (!Array.isArray(messages) || !ident(session)) return [];
  const result = [];
  for (const m of messages) {
    const i = m?.info;
    if (!i || i.sessionID !== session || !ident(i.id) || i.summary===true || (i.role==='assistant'&&i.summary) ||
        !['user','assistant'].includes(i.role) || !Array.isArray(m.parts)) continue;
    if (i.role === 'assistant' && !Number.isFinite(i.time?.completed)) continue;
    for (const p of m.parts) {
      if (!p || p.synthetic || p.ignored || p.hidden || p.redacted || p.sessionID !== session ||
          p.messageID !== i.id || !ident(p.id)) continue;
      const base = {v:1,source:'opencode',session,message:i.id,part:p.id,role:i.role,
        provider:i.providerID ?? i.model?.providerID,model:i.modelID ?? i.model?.modelID};
      let event;
      if (p.type === 'text') event = normalize({...base,kind:'dialogue',text:p.text});
      else if (p.type === 'tool' && p.state) {
        const s = p.state;
        event = step(base,p.tool,s,s.status==='error'?s.error:s.output);
      }
      // No reasoning, attachments, raw metadata, system prompts, headers or environment dumps.
      if (event) result.push(event);
      else if(mark&&(p.type==='text'||p.type==='tool'))result.push({...base,kind:'gap'});
    }
  }
  return result;
}

 // V2 Session.Message.Info; schema distinct from V1. Only completed assistant
 // messages and final tools are admitted. Do not read native/provider payloads.
 export function fromV2(messages, session,mark=false) {
   if (!Array.isArray(messages) || !ident(session)) return [];
   // A moved session can contain history from another workspace. Fail closed.
   if (messages.some(m=>m?.type==='location-switched')) return [];
   const result=[];
   for(const m of messages) {
     if(!m || !ident(m.id)) continue;
     if(m.type==='user') {
       const e=normalize({v:1,source:'opencode',session,message:m.id,part:'v2-user',role:'user',kind:'dialogue',text:m.text});
       if(e)result.push(e);
       else if(mark)result.push({v:1,source:'opencode',session,message:m.id,part:'v2-user',role:'user',kind:'gap'});
     } else if(m.type==='assistant' && typeof m.finish==='string' && Array.isArray(m.content)) {
       for(const [index,p] of m.content.entries()) {
         if(!p||p.synthetic||p.ignored||p.hidden||p.redacted)continue;
         const base={v:1,source:'opencode',session,message:m.id,part:'v2-'+index,role:'assistant',
           provider:m.model?.providerID,model:m.model?.id};
         let e;
         if(p.type==='text')e=normalize({...base,kind:'dialogue',text:p.text});
         else if(p.type==='tool' && p.state) {
           const s=p.state;
           if(!['completed','error'].includes(s.status)){if(mark)result.push({...base,kind:'gap'});continue;}
           const parts=s.content??[];
           if(!Array.isArray(parts)||parts.some(c=>c?.type!=='text'||typeof c.text!=='string')){if(mark)result.push({...base,kind:'gap'});continue;}
           const output=s.status==='error'?[s.error?.message,...parts.map(c=>c.text)].filter(x=>typeof x==='string').join('\n'):parts.map(c=>c.text).join('\n');
           e=step(base,p.name,s,output);
         }
         if(e)result.push(e);
         else if(mark&&(p.type==='text'||p.type==='tool'))result.push({...base,kind:'gap'});
       }
     }
   }
   return result;
 }
