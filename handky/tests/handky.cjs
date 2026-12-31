'use strict';

// Integration with the bundled FRANKY 88 engine. Keep the user's projects and
// profiles untouched, including when this test is run from an existing session.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {createHandky, manifest} = require('../bridge/handky.cjs');

async function testHandky() {
  assert.equal(manifest.name, 'Handky');
  assert.equal(manifest.host, 'FRANKY');
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'franky-handky-'));
  const home = path.join(base, 'estado');
  const project = path.join(base, 'Proyecto de prueba');
  const other = path.join(base, 'Segundo proyecto');
  const states = [];
  const events = [];
  const note = 'F1 · Observación de Handky guardada para la próxima sesión.';
  const task = {tool: 'notebook', action: 'append', hand: 1, text: note};
  const query = {tool: 'notebook', action: 'list', hand: 1, kind: 'knowledge'};
  try {
    fs.mkdirSync(project);
    fs.mkdirSync(other);
    const x = createHandky({
      home,
      onChange: state => states.push(state.status),
      onEvent: event => events.push(event.event)
    });
    assert.equal(x.state().status, 'closed');
    await assert.rejects(x.submit([task]));
    await assert.rejects(x.read(query));
    assert.equal(fs.existsSync(home), false, 'Handky debe esperar a que FRANKY lo abra');

    x.open(project);
    assert.equal(x.state().status, 'idle');
    const tools = x.catalog().tools;
    assert.equal(tools.length, 13);
    assert.equal(new Set(tools.map(t => t.tool)).size, 13);
    assert.equal(x.cancel(), false);
    const receipt = await x.submit([task]);
    assert.equal(receipt.code, 0);
    assert.equal(receipt.reviewed, 1);
    assert.equal(x.state().status, 'idle');
    assert.equal(x.cancel(), false);
    assert.ok(states.includes('working'), 'La interfaz debe recibir el estado de trabajo');
    assert.ok(states.lastIndexOf('idle') > states.indexOf('working'));
    for (const name of ['brain_contract', 'task_verified', 'brain_review']) {
      assert.ok(events.includes(name), 'Falta el evento de FRANKY ' + name);
    }

    x.close();
    assert.equal(x.state().status, 'closed');
    await assert.rejects(x.read(query));
    await assert.rejects(x.submit([task]));
    x.open(project);
    assert.equal(x.state().status, 'idle');
    assert.deepEqual((await x.read(query)).entries.map(entry => entry.text), [note]);
    assert.deepEqual((await x.read({...query, hand: 2})).entries, []);
    x.close();
    x.open(other);
    assert.deepEqual((await x.read(query)).entries, []);
    x.close();
    assert.equal(x.state().status, 'closed');
    console.log('Handky · apertura desde FRANKY, 13 herramientas, misión real, reposo, cierre y cuaderno persistente aislado por mano y proyecto · PASS');
  } finally {
    fs.rmSync(base, {recursive: true, force: true});
  }
}

testHandky().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
