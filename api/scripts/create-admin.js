// npm run create-admin   Asks for the email and password, so neither is saved in shell history.
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import mongoose from 'mongoose';
import { Admin, Session } from '../src/models/Admin.js';
import { hashPassword } from '../src/lib/security.js';
let hide = false;
const rl = readline.createInterface({ input: process.stdin, output: new Writable({ write(c, _e, cb) { if (!hide) process.stdout.write(c); cb(); } }), terminal: true });
const email = (await rl.question('Admin email: ')).trim().toLowerCase();
process.stdout.write('Password (12 or more characters, hidden while you type): '); hide = true;
const password = await rl.question(''); hide = false; rl.close(); console.log();
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12) { console.error('Use a valid email and a password of at least 12 characters.'); process.exit(1); }
await mongoose.connect(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/wow');
const a = await Admin.findOneAndUpdate({ email }, { $set: { passwordHash: await hashPassword(password) } }, { upsert: true, returnDocument: 'after' });
await Session.deleteMany({ admin: a._id });
console.log(`Admin ready: ${email}`); await mongoose.disconnect();
