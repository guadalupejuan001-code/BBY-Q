import {corpus,familias} from './reserva.mjs'
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const datos=[...corpus()]
const contenido=datos.map(x=>JSON.stringify(x)).join('\n')+'\n'
writeFileSync('casos.ndjson.gz',gzipSync(contenido,{level:9}))
writeFileSync('huella.txt',createHash('sha256').update(contenido).digest('hex')+'  casos.ndjson\n')
console.log(datos.length, Object.fromEntries(Object.keys(familias).map(f=>[f,datos.filter(x=>x.f===f).length])))
