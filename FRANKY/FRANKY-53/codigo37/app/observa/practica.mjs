// Profesor programado para reproducir una lectura fallida, la corrección y una tabla.
// Solo opera sobre dos nombres fijos dentro de un proyecto de prueba nuevo.
import {createServer} from 'node:http';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
export function samples(n) {
  let seed=873251+n;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%33-16}
  const rows=[],keys=new Set();
  while(rows.length<72){
    const a=rows.length<8?rows.length-4:rand(),b=rows.length<8?a:rand();
    if(keys.has(a+','+b))continue;
    keys.add(a+','+b);
    rows.push([a,b,[a+b,a-b,a*b,Math.abs(a-b),Math.min(a,b),Math.max(a,b),a*a+b*b][n-1]]);
  }
  return {rows:rows.slice(0,24),exam:rows.slice(24,40),transfer:rows.slice(40)};
}
export async function example(dir,v2,n) {
  const data=samples(n),token=randomBytes(32).toString('hex');
  const table=JSON.stringify({rows:data.rows});
  writeFileSync(join(dir,'datos.txt'),table+'\n',{mode:0o600,flag:'wx'});
  const model='ejercicio-'+n, name='Ejercicio local',id='ejemplo/'+model;
  const stats={requests:0,delivered:false};
  const server=createServer(async(req,res)=>{
    try{
      if(req.method!=='POST'||req.url!=='/v1/chat/completions'||req.headers.authorization!=='Bearer '+token)return res.writeHead(401).end();
      const pieces=[];let count=0;
      for await (const chunk of req){if((count+=chunk.length)>2000000)return res.writeHead(413).end();pieces.push(chunk)}
      const b=JSON.parse(Buffer.concat(pieces).toString('utf8'));
      if(b.model!==model||++stats.requests>12)return res.writeHead(400).end();
      const tools=b.messages.filter(m=>m.role==='tool');
      const canRead=b.tools?.some(t=>t.function?.name==='read');
      let msg,finish='stop';
      if(tools.length<2&&canRead){
        const file=tools.length===0?'intento.txt':'datos.txt';
        const args=v2?{path:file}:{filePath:join(dir,file)};
        msg={tool_calls:[{id:'call_'+stats.requests,type:'function',function:{name:'read',arguments:JSON.stringify(args)}}]};
        finish='tool_calls';
      }else{
        const answer=tools.at(-1)?.content;
        if(typeof answer==='string'&&answer.includes(table)){
          stats.delivered=true;
          msg={content:answer.slice(answer.indexOf(table),answer.indexOf(table)+table.length)};
        } else msg={content:'El ejercicio no pudo recuperar la tabla.'};
      }
      const info={id:'chatcmpl-'+randomBytes(8).toString('hex'),created:Math.floor(Date.now()/1000),model};
      if(b.stream){
        res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store'});
        const chunk=(delta,end=null)=>res.write('data: '+JSON.stringify({...info,object:'chat.completion.chunk',choices:[{index:0,delta,finish_reason:end}]})+'\n\n');
        chunk({role:'assistant',content:''});
        if(msg.tool_calls)msg.tool_calls[0].index=0;
        chunk(msg);chunk({},finish);res.end('data: [DONE]\n\n');
      }else{
        res.writeHead(200,{'content-type':'application/json'});
        res.end(JSON.stringify({...info,object:'chat.completion',choices:[{index:0,message:{role:'assistant',...msg},finish_reason:finish}]}));
      }
    }catch{if(!res.headersSent)res.writeHead(400);res.end()}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const baseURL='http://127.0.0.1:'+server.address().port+'/v1';
  const settings={baseURL,apiKey:'{env:REVERSE_DEMO_KEY}'};
  const base={name,env:['REVERSE_DEMO_KEY']},limit={context:32768,output:1024};
  const cfg={model:id,small_model:id,enabled_providers:['ejemplo'],share:'disabled',autoupdate:false,permission:{'*':'deny',read:{'*':'deny','*intento.txt':'allow','*datos.txt':'allow'}}};
  if(v2)cfg.providers={ejemplo:{...base,package:'@opencode/ai/providers/openai-compatible',settings,models:{[model]:{name,capabilities:{tools:true},limit}}}};
  else cfg.provider={ejemplo:{...base,npm:'@ai-sdk/openai-compatible',options:settings,models:{[model]:{name,tool_call:true,limit}}}};
  return {cfg,id,token,data,table,server,stats,model};
}
