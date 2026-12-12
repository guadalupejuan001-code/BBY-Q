#!/usr/bin/env node
// The Node entry point is a transport only. Genesis owns the complete session.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('./bbyq', import.meta.url));
const child = spawnSync('python3', ['-I', entry, ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: false
});
if (child.error) throw child.error;
process.exitCode = child.status ?? 1;
