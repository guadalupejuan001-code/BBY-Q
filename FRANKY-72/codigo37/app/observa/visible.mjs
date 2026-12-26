// Solo se conserva la parte pública. Las marcas de contenido interno no se analizan.
export function visibleOnly(value){
  if(typeof value!=='string')return '';
  const marker=/<(\/?)(think|thinking|reasoning|analysis|redacted_thinking)\b[^>]*>/gi;
  let result='',last=0,depth=0,found=false;
  for(const m of value.matchAll(marker)){
    found=true;
    if(!depth&&!m[1])result+=value.slice(last,m.index);
    if(m[1]){if(depth>0)depth--;else result=''}
    else depth++;
    last=m.index+m[0].length;
    if(!depth)result+='\n';
  }
  if(!found)return value;
  if(!depth)result+=value.slice(last);
  return result.trim();
}
