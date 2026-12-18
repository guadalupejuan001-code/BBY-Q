import {rehearse,suggest} from '../../app/observa/cambios.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const before='function suma(a, b { return a + b; }',after='function suma(a, b) { return a + b; }';
test('Ensayo de cierre con referencia, controles y un ejemplo externo',()=>{
  const r=rehearse({before,after,id:'synthetic',receipts:[]});
  assert.equal(r.passed,12);assert.equal(r.controls,18);
  assert.equal(suggest(r.rule,'function calcular(x, y { return x + y; }'),'function calcular(x, y) { return x + y; }');
  assert.equal(suggest(r.rule,after),null);
  assert.equal(suggest(r.rule,'function z("abc") {return 0;}'),null);
});
test('Descarta texto añadido arbitrario y una regla incorrecta',()=>{
  assert.throws(()=>rehearse({before,after:after+' otra();'}));
  assert.throws(()=>rehearse({before,after:after.replace(')',']')}));
});
