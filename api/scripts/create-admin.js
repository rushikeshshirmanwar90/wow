// npm run create-admin   Asks for the email and password, so neither is saved in shell history.
import mongoose from 'mongoose';
import { Admin, Session } from '../src/models/Admin.js';
import { dbOptions } from '../src/lib/db.js';
import { hashPassword } from '../src/lib/security.js';
import { prompter } from './prompt.js';
const p = prompter();
const email = (await p.ask('Admin email: ')).toLowerCase();
const password = await p.askHidden('Password (12 or more characters, hidden while you type): '); p.close();
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12) { console.error('Use a valid email and a password of at least 12 characters.'); process.exit(1); }
const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/wow';
await mongoose.connect(uri, dbOptions(uri));
const a = await Admin.findOneAndUpdate({ email }, { $set: { passwordHash: await hashPassword(password) } }, { upsert: true, returnDocument: 'after' });
await Session.deleteMany({ admin: a._id });
console.log(`Admin ready: ${email}`); await mongoose.disconnect();
