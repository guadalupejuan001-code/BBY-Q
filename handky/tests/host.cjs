'use strict';

const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

function desktop(home) {
  const child = spawn(process.execPath, [path.resolve(__dirname, '../desktop/host.cjs')], {
    env: {...process.env, FRANKY_HOME: home},
    stdio: ['pipe', 'pipe', 'inherit']
  });
  const requests = new Map(), events = [], states = [];
  let next = 0, ask;
  const closed = new Promise(resolve => child.once('close', (code, signal) => {
    resolve({code, signal});
    for (const resolveRequest of requests.values()) resolveRequest({error: 'IPC cerrado'});
  }));
  readline.createInterface({input: child.stdout}).on('line', line => {
    const m = JSON.parse(line);
    if (m.type === 'event') events.push(m.event);
    else if (m.type === 'state') states.push(m.state);
    else if (m.type === 'approveRestore') {
      assert.ok(ask, 'El escritorio debe esperar una petición de permiso');
      ask(m);
      ask = null;
    } else {
      assert.ok(requests.has(m.id), 'Respuesta inesperada ' + line);
      requests.get(m.id)(m);
      requests.delete(m.id);
    }
  });
  function raw(id, line) {
    return new Promise(resolve => {
      requests.set(id, resolve);
      child.stdin.write(line + '\n');
    });
  }
  const send = (op, args = {}) => raw(++next, JSON.stringify({id: next, op, ...args}));
  async function ok(op, args) {
    const m = await send(op, args);
    assert.equal(m.ok, true, m.error);
    return m.result;
  }
  function challenge() { return new Promise(resolve => { ask = resolve; }); }
  return {child, closed, raw, send, ok, events, states, challenge};
}

(async function main() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'handky-ipc-'));
  const home = path.join(base, 'Estado');
  const project = path.join(base, 'Proyecto #1');
  const source = 'prueba.txt';
  const file = path.join(project, source);
  const original = 'Archivo anterior';
  const change = 'Cambio externo';
  const expected_sha256 = createHash('sha256').update(change).digest('hex');
  const undo = {tool:'restore', hand:3, action:'undo', source, expected_sha256};
  const request = {tool:'notebook', hand:1, action:'list', kind:'progress'};
  const apps = [];
  const timer = setTimeout(() => {
    for (const app of apps) app.child.kill('SIGTERM');
    throw Error('Tiempo agotado en la prueba de IPC');
  }, 120000);
  try {
    fs.mkdirSync(project);
    fs.writeFileSync(file, original);
    const a = desktop(home);
    apps.push(a);
    assert.equal((await a.raw(null, 'roto')).ok, false);
    assert.equal((await a.raw(null, 'x'.repeat(2097153))).ok, false);
    assert.equal((await a.ok('state')).status, 'closed');
    assert.equal(fs.existsSync(home), false);
    assert.equal((await a.send('open', {project:'../'})).ok, false);
    assert.equal((await a.ok('open', {project})).status, 'idle');
    assert.equal((await a.ok('catalog')).tools.length, 13);
    assert.equal((await a.send('read', {request:{...request, action:'append'}})).ok, false);
    assert.equal((await a.send('submit', {tasks:[{tool:'terminal', action:'test', source:'a.c'}]})).ok, false);
    assert.equal((await a.send('submit', {tasks:[{...undo,confirm:true}]})).ok, false);
    assert.equal((await a.send('submit', {tasks:[undo],allowExec:'false'})).ok, false);

    const text = 'Prueba de escritorio 🧤\nFin';
    const tasks = [
      {...request, action:'append', text},
      {tool:'restore', hand:3, action:'save', source}
    ];
    const receipt = await a.ok('submit', {tasks});
    assert.equal(receipt.code, 0);
    assert.equal(receipt.reviewed, 2);
    assert.deepEqual(a.events.filter(e=>e.event==='task_verified').map(e=>e.tool).sort(), ['notebook', 'restore']);
    assert.ok(a.states.some(s=>s.status==='working' && s.hands.length===4));
    assert.equal(a.states.at(-1).status, 'idle');
    fs.writeFileSync(file, change);

    for (const decision of ['deny', 'cancel', 'approve']) {
      const challenge = a.challenge();
      const mission = a.send('submit', {tasks:[undo]});
      const {token, change:details} = await challenge;
      assert.deepEqual(details, {project, hand:3, source, action:'undo', expected_sha256});
      assert.equal((await a.ok('state')).status, 'working');
      assert.equal((await a.send('close')).ok, false);
      assert.equal((await a.send('submit', {tasks})).ok, false);
      assert.equal((await a.ok('read', {request})).entries[0].text, text);
      assert.equal((await a.send('approveRestore', {token:'caducado', approved:true})).ok, false);
      if (decision==='cancel') assert.equal(await a.ok('cancel'), true);
      else assert.equal(await a.ok('approveRestore', {token, approved:decision==='approve'}), true);
      const reply = await mission;
      assert.equal(reply.ok, decision==='approve');
      if (reply.ok) assert.equal(reply.result.code, 0);
      assert.equal((await a.send('approveRestore', {token, approved:true})).ok, false);
      assert.equal(fs.readFileSync(file, 'utf8'), decision==='approve' ? original : change);
    }
    assert.equal((await a.ok('close')).status, 'closed');
    assert.equal(await a.ok('quit'), true);
    assert.deepEqual(await a.closed, {code:0,signal:null});

    const b = desktop(home);
    apps.push(b);
    fs.writeFileSync(file, change);
    await b.ok('open', {project});
    const challenge = b.challenge();
    const mission = b.send('submit', {tasks:[undo]});
    const {token} = await challenge;
    // A write interrupted before the newline must never be taken as consent.
    b.child.stdin.end(JSON.stringify({id:99, op:'approveRestore', token, approved:true}));
    assert.equal((await mission).ok, false);
    assert.deepEqual(await b.closed, {code:0,signal:null});
    assert.equal(fs.readFileSync(file, 'utf8'), change);
    console.log('Escritorio · IPC privado, 13 herramientas, misión F1/F3, lectura activa, consentimiento, cancelación y desconexión · PASS');
  } finally {
    clearTimeout(timer);
    for (const a of apps) if (a.child.exitCode===null) a.child.kill('SIGTERM');
    await Promise.all(apps.map(a=>a.closed));
    fs.rmSync(base, {recursive:true, force:true});
  }
})().catch(error=>{ console.error(error); process.exitCode = 1; });
