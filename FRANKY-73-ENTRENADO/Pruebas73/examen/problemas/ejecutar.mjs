import {readFileSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
assert.equal(process.argv[2], 'B');
execFileSync('sha256sum',['--check','SELLO.sha256']);
const entradas = JSON.parse(readFileSync('problemas.json','utf8'));
const {problema73} = await import('../../../codigo37/app/resolverEnunciado73.mjs');
const salidas = [];
for (const [id,texto] of entradas) {
  try {
    const {estado, valor, tema, unidad, confianza, supuestos} = problema73(texto);
    salidas.push({id,estado,valor,tema,unidad,confianza,supuestos});
  } catch (e) {
    salidas.push({id,excepcion:e.name});
  }
}
writeFileSync('salidas-B.json', JSON.stringify(salidas,null,2)+'\n');
