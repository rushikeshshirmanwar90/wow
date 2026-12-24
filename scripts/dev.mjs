// npm run dev -> database, API (4000) and website (3100) together
import { spawn } from 'node:child_process'; import net from 'node:net'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), kids = [];
const up = (port) => new Promise((ok) => { const s = net.connect(port, '127.0.0.1', () => { s.destroy(); ok(true); }).on('error', () => ok(false)); });
const go = (cmd, args, cwd = R) => { const k = spawn(cmd, args, { cwd, stdio: 'inherit' }); kids.push(k); k.on('exit', stop); };
let stopping = false; function stop() { if (stopping) return; stopping = true; kids.forEach((k) => k.kill('SIGTERM')); }
process.on('SIGINT', stop); process.on('SIGTERM', stop);
if (!(await up(27017))) { go('node', ['scripts/db.mjs']); for (let i = 0; i < 60 && !(await up(27017)); i++) await new Promise((r) => setTimeout(r, 250)); }
go('npm', ['run', 'dev', '-w', './api']); go('npm', ['run', 'dev', '-w', 'web']);
