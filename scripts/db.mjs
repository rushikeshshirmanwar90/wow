import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), d = path.join(R, '.data/db'); fs.mkdirSync(d, { recursive: true });
spawn(path.join(R, '.mongodb/bin/mongod'), ['--dbpath', d, '--bind_ip', '127.0.0.1', '--port', '27017', '--quiet', '--logpath', path.join(R, '.data/mongod.log')], { stdio: 'inherit' }).on('exit', (c) => process.exit(c ?? 0));
