import test from 'node:test'; import assert from 'node:assert/strict'; import { dbOptions } from '../src/lib/db.js';
test('uses "wow" only when the connection string names no database', () => {
  for (const u of ['mongodb+srv://u:p@h.example.test', 'mongodb+srv://u:p@h.example.test/', 'mongodb+srv://u:p@h.example.test/?w=majority']) assert.equal(dbOptions(u).dbName, 'wow');
  for (const u of ['mongodb://127.0.0.1:27017/other', 'mongodb+srv://u:p@h.example.test/other?w=majority']) assert.equal(dbOptions(u).dbName, undefined);
});
