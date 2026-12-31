'use strict';

// Private, newline-delimited IPC. Only FRANKY's desktop process owns these
// pipes. Never connect a model or an untrusted JSON file to this channel.
const {randomUUID} = require('node:crypto');
const {isAbsolute} = require('node:path');
const {createHandky} = require('../bridge/handky.cjs');
const {stdin, stdout} = process;
const pending = new Map();
let stopped = false;
let approval = null;
let cancelling = false;

function send(message) {
  if (stdout.writable && !stdout.destroyed) stdout.write(JSON.stringify(message) + '\n');
}

function approveRestore(change) {
  if (stopped || cancelling || approval) return false;
  if (typeof change.source !== 'string' || !change.source ||
      typeof change.expected_sha256 !== 'string' || !/^[0-9a-f]{64}$/i.test(change.expected_sha256))
    throw Error('Faltan el archivo o la huella actual para restaurar');
  return new Promise(resolve => {
    const token = randomUUID();
    approval = {token, resolve};
    send({type: 'approveRestore', token, change});
  });
}

const body = createHandky({
  onChange: state => send({type: 'state', state}),
  onEvent: event => send({type: 'event', event}),
  approveRestore
});

function cancel() {
  cancelling = body.cancel();
  if (approval) {
    approval.resolve(false);
    approval = null;
  }
  return cancelling;
}

function stop() {
  if (stopped) return;
  stopped = true;
  stdin.destroy();
  cancel();
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateTask(t) {
  if (!object(t) || typeof t.tool !== 'string' ||
      (t.action !== undefined && typeof t.action !== 'string') ||
      Object.keys(t).some(k => k.includes('\0')))
    throw Error('Tarea no válida');
  if (Object.hasOwn(t, 'confirm') || Object.hasOwn(t, 'allowExec'))
    throw Error('Los permisos se confirman exclusivamente en la interfaz');
}

async function handle(m) {
  switch (m.op) {
    case 'open':
      if (typeof m.project !== 'string' || !isAbsolute(m.project))
        throw Error('Elige una ruta de proyecto absoluta');
      return body.open(m.project);
    case 'state': return body.state();
    case 'catalog': return body.catalog();
    case 'read':
      validateTask(m.request);
      return body.read(m.request);
    case 'submit':
      if (!Array.isArray(m.tasks) || !m.tasks.length || m.tasks.length > 64)
        throw Error('Se requieren entre 1 y 64 tareas');
      if (m.allowExec !== undefined && typeof m.allowExec !== 'boolean')
        throw Error('Permiso de ejecución inválido');
      m.tasks.forEach(validateTask);
      if (body.state().status === 'working') throw Error('Handky ya tiene una misión activa');
      cancelling = false;
      return body.submit(m.tasks, {allowExec: m.allowExec === true});
    case 'approveRestore':
      if (!approval || m.token !== approval.token || typeof m.approved !== 'boolean')
        throw Error('Confirmación inválida o caducada');
      approval.resolve(m.approved);
      approval = null;
      return true;
    case 'cancel': return cancel();
    case 'close': return body.close();
    case 'quit':
      stop();
      await Promise.allSettled([...pending.values()]);
      body.close();
      return true;
    default: throw Error('Operación de escritorio desconocida');
  }
}

function fail(id, error) {
  send({id, ok: false, error: error.message || String(error)});
}

function dispatch(line) {
  let m;
  try { m = JSON.parse(line); }
  catch { return fail(null, 'JSON no válido'); }
  if (!object(m) || !(Number.isSafeInteger(m.id) ||
      (typeof m.id === 'string' && m.id.length > 0 && m.id.length <= 128)))
    return fail(null, 'Se necesita un identificador de solicitud');
  const {id} = m;
  if (pending.has(id)) return fail(null, 'Identificador de solicitud repetido');
  // Never await a mission in the input loop: cancel, approvals and read-only
  // panel queries must be serviced while a mission is running.
  const request = handle(m).then(
    result => send({id, ok: true, result}),
    error => fail(id, error)
  ).finally(() => pending.delete(id));
  pending.set(id, request);
}

// Frame before parsing. Discard oversized lines and torn writes on EOF. The
// native bridge checks the separate 1 MiB limit on the normalized plan.
const limit = 2 * 1024 * 1024;
let buffer = '', oversized = false;
stdin.setEncoding('utf8');
stdin.on('data', chunk => {
  let start = 0;
  while (start < chunk.length && !stopped) {
    const end = chunk.indexOf('\n', start);
    const piece = chunk.slice(start, end < 0 ? undefined : end);
    if (!oversized && buffer.length + piece.length > limit) {
      oversized = true;
      buffer = '';
      fail(null, 'Solicitud demasiado grande');
    }
    if (!oversized) buffer += piece;
    if (end < 0) break;
    if (!oversized) dispatch(buffer);
    buffer = '';
    oversized = false;
    start = end + 1;
  }
});

stdin.on('end', stop);
stdin.on('error', stop);
stdout.on('error', stop);
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
