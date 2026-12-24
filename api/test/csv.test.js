import test from 'node:test'; import assert from 'node:assert/strict'; import { toCsv } from '../src/lib/csv.js';
test('header and rows', () => assert.equal(toCsv([{ a: 1, b: 'x' }], ['a', 'b']), 'a,b\r\n1,x\r\n'));
test('empty', () => assert.equal(toCsv([], ['a']), 'a\r\n'));
test('quotes, commas, newlines', () => assert.equal(toCsv([{ a: 'x,"y"\nz' }], ['a']), 'a\r\n"x,""y""\nz"\r\n'));
test('null, undefined, dates', () => assert.equal(toCsv([{ a: null, c: new Date('2026-01-02T03:04:05Z') }], ['a', 'b', 'c']), 'a,b,c\r\n,,2026-01-02T03:04:05.000Z\r\n'));
for (const c of ['=', '+', '-', '@', '\t']) test(`formula ${JSON.stringify(c)} is made safe`, () => assert.equal(toCsv([{ a: `${c}1` }], ['a']), `a\r\n'${c}1\r\n`));
test('formula with comma is safe and quoted', () => assert.equal(toCsv([{ a: '=A(1,2)' }], ['a']), 'a\r\n"\'=A(1,2)"\r\n'));
