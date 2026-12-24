import test from 'node:test'; import assert from 'node:assert/strict';
import { applicationSchema, statusLookupSchema, loginSchema, adminUpdateSchema, listQuerySchema } from '../src/lib/validators.js';
const good = { name: ' Asha Rao ', email: ' Asha@Example.COM ', phone: '98765 43210', college: 'Test College', domain: 'web-development', plan: 'pro', why: '', feeUnderstood: true, privacy: true };
test('application is cleaned', () => { const r = applicationSchema.parse(good); assert.equal(r.name, 'Asha Rao'); assert.equal(r.email, 'asha@example.com'); assert.equal(r.phone, '9876543210'); });
test('unknown keys are dropped', () => assert.equal('status' in applicationSchema.parse({ ...good, status: 'completed' }), false));
test('why may be missing', () => { const { why, ...x } = good; assert.equal(applicationSchema.parse(x).why, ''); });
for (const [k, v] of [['name', ''], ['name', 'x'.repeat(101)], ['email', 'nope'], ['phone', '12345'], ['phone', '1234567890'], ['college', ''], ['domain', 'law'], ['plan', 'free'], ['why', 'x'.repeat(501)], ['feeUnderstood', false], ['privacy', false], ['email', { $gt: '' }]])
  test(`rejects ${k}=${JSON.stringify(v).slice(0, 20)}`, () => assert.equal(applicationSchema.safeParse({ ...good, [k]: v }).success, false));
test('status lookup is normalised', () => assert.deepEqual(statusLookupSchema.parse({ reference: ' wow-abcdefghjk ', email: 'A@B.CO' }), { reference: 'WOW-ABCDEFGHJK', email: 'a@b.co' }));
test('status lookup rejects objects', () => assert.equal(statusLookupSchema.safeParse({ reference: { $ne: 1 }, email: 'a@b.co' }).success, false));
test('login', () => { assert.equal(loginSchema.parse({ email: 'A@B.co', password: ' p ' }).password, ' p '); assert.equal(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success, false); assert.equal(loginSchema.safeParse({ email: 'a@b.co', password: 'x'.repeat(201) }).success, false); });
test('admin update', () => { assert.deepEqual(adminUpdateSchema.parse({ status: 'offered' }), { status: 'offered' }); assert.equal(adminUpdateSchema.safeParse({}).success, false); assert.equal(adminUpdateSchema.safeParse({ status: 'zzz' }).success, false); assert.equal(adminUpdateSchema.safeParse({ note: 'x'.repeat(2001) }).success, false); });
test('list query', () => { assert.deepEqual(listQuerySchema.parse({}), { page: 1 }); assert.deepEqual(listQuerySchema.parse({ status: '', q: ' ', page: '3' }), { page: 3 }); assert.equal(listQuerySchema.safeParse({ page: '0' }).success, false); assert.equal(listQuerySchema.safeParse({ status: 'zzz' }).success, false); });
