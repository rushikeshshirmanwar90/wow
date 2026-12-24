// npm run setup-db   Creates the WOW collections and indexes, then an admin login. Nothing you paste is saved or shown.
import mongoose from 'mongoose';
import { Admin, Session } from '../src/models/Admin.js';
import { Application } from '../src/models/Application.js';
import { Certificate } from '../src/models/Certificate.js';
import { RateLimit } from '../src/lib/rate-store.js';
import { dbOptions } from '../src/lib/db.js';
import { hashPassword } from '../src/lib/security.js';
import { prompter } from './prompt.js';

const p = prompter();
const fail = async (message) => { p.close(); console.error(`\n${message}`); await mongoose.disconnect(); process.exit(1); };

const uri = (await p.askHidden('Paste the MongoDB connection string (hidden), then press Return: ')).trim();
if (!/^mongodb(\+srv)?:\/\//.test(uri)) await fail('That is not a MongoDB connection string. It starts with mongodb+srv://');
if (/[<>]|NEW_PASSWORD/.test(uri)) await fail('Replace the password placeholder with your real password first.');
try { await mongoose.connect(uri, dbOptions(uri)); } catch (e) {
  await fail(/auth/i.test(e.message) ? 'MongoDB refused the username or password.' : 'Could not reach MongoDB. In Atlas, check Network Access, then try again.');
}
for (const model of [Application, Certificate, Admin, Session, RateLimit]) {
  await model.createCollection(); await model.createIndexes();
  console.log(`Ready: ${model.collection.name}`);
}
console.log(`Database "${mongoose.connection.name}" is set up.\n`);

const email = (await p.ask('Admin email (leave empty to skip): ')).toLowerCase();
if (email) {
  if (!/^\S+@\S+\.\S+$/.test(email)) await fail('That email is not valid. Run the command again.');
  const password = await p.askHidden('Admin password, 12 or more characters (hidden): ');
  if (password.length < 12) await fail('The password needs at least 12 characters. Run the command again.');
  const a = await Admin.findOneAndUpdate({ email }, { $set: { passwordHash: await hashPassword(password) } }, { upsert: true, returnDocument: 'after' });
  await Session.deleteMany({ admin: a._id });
  console.log(`Admin ready: ${email}`);
}
p.close(); await mongoose.disconnect();
