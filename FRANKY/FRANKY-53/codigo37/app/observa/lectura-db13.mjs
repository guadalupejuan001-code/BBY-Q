// Solo SELECT. La sesión ya fue elegida por una marca de usuario única.
// Proyecta los campos públicos en SQLite, nunca exporta el JSON nativo del proveedor.
export const tablesSql="SELECT name FROM sqlite_master WHERE type='table' AND name IN ('session_v2','session_message','session_part','session','message','part')";
export function formats(db){
 const tables=new Set(db.all(tablesSql).map(x=>x.name));
 return [[1,'session','message','part'],[2,'session_v2','session_message']].filter(a=>a.slice(1).every(k=>tables.has(k))).map(a=>a[0])
}
const kind="json_extract(p.data,'$.type')";
const visible="coalesce(json_extract(p.data,'$.synthetic'),0)=0 AND coalesce(json_extract(p.data,'$.ignored'),0)=0 AND coalesce(json_extract(p.data,'$.hidden'),0)=0 AND coalesce(json_extract(p.data,'$.redacted'),0)=0";
export const validPrompt=kind+"='text' AND "+visible;
function project(type){
 return "CASE WHEN length(p.data)<=262144 THEN json_object('type',"+type+",'text',CASE WHEN "+type+"='text' THEN json_extract(p.data,'$.text') END,'tool',json_extract(p.data,'$.tool'),'name',json_extract(p.data,'$.name'),'state',CASE WHEN "+type+"='tool' THEN json_object('status',json_extract(p.data,'$.state.status'),'input',json_extract(p.data,'$.state.input'),'output',json_extract(p.data,'$.state.output'),'content',json_extract(p.data,'$.state.content'),'error',json_extract(p.data,'$.state.error'),'metadata',json_object('exitCode',json_extract(p.data,'$.state.metadata.exitCode'),'exit',json_extract(p.data,'$.state.metadata.exit'))) END) ELSE NULL END"
}
export function partsReader(db,v2,tables){
 const part=v2?'session_part':'part',table=v2?'session_message':'message';
 const columns=tables.has(part)?db.all("PRAGMA table_info("+part+")").map(v=>v.name):[];
 const separate=columns.includes('type'),hasSeq=v2&&db.all('PRAGMA table_info(session_message)').some(v=>v.name==='seq');
 const order=hasSeq?'m.seq':'m.rowid';
 const type=separate?'coalesce(p.type,'+kind+')':kind;
 const where="m.session_id=? AND "+order+" BETWEEN ? AND ? "+(v2?" AND m.type='assistant' ":"");
 const valid=type+" IN ('tool','text') AND "+visible+(separate?" AND ("+kind+" IS NULL OR "+kind+"="+type+")":"");
 const external="SELECT p.message_id mid,"+(v2?'p.ordinal':'p.id')+" pid,"+project(type)+" data FROM "+part+" p JOIN "+table+" m ON m.id=p.message_id AND m.session_id=p.session_id WHERE "+where+" AND "+valid+" ORDER BY "+order+","+(v2?'p.ordinal':'p.rowid')+" LIMIT 257";
 // En V2 parte o toda la respuesta puede quedar en content dentro de session_message.
 const inline="WITH pub(mid,pid,n,data) AS (SELECT m.id,j.key,"+order+",j.value FROM session_message m JOIN json_each(m.data,'$.content') j WHERE "+where+" AND json_type(m.data,'$.content')='array' AND j.type='object') SELECT mid,pid,"+project(kind)+" data FROM pub p WHERE "+kind+" IN ('tool','text') AND "+visible+" ORDER BY n,pid LIMIT 257";
 const externalName=separate?'columnas y JSON':'JSON';
 function get(sid,start,end){
   const args=[sid,start,end],a=tables.has(part)?db.all(external,...args):[],b=v2?db.all(inline,...args):[];
   if(a.length>256||b.length>256||a.some(x=>!x.data)||b.some(x=>!x.data))return {reject:true};
   // Los fragmentos persistidos son el prefijo. Si una réplica conserva ese
   // mismo prefijo dentro del mensaje no se contabiliza dos veces.
   const parts=[...a];
   for(const id of new Set(b.map(x=>x.mid))){
     const p=a.filter(x=>x.mid===id),q=b.filter(x=>x.mid===id);
     let overlap=Math.min(p.length,q.length);
     while(overlap&&!p.slice(-overlap).every((item,j)=>item.data===q[j].data))overlap--;
     if(!overlap&&p.length&&q.length&&p.some(item=>q.some(y=>y.data===item.data)))return {reject:true};
     parts.push(...q.slice(overlap))
   }
   return {parts,form:b.length?(a.length?'mixto':'integrado'):'por partes',external:a.length,inline:b.length}
 }
 return {get,order,description:v2?(tables.has(part)?externalName+' + contenido integrado':'contenido integrado'):'partes V1'}
}
