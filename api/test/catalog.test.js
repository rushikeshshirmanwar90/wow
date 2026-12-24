import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { DOMAINS, PLANS } from '../src/lib/catalog.js';
const j = (f) => JSON.parse(fs.readFileSync(new URL(`../../web/content/${f}.json`, import.meta.url)));
test('website and API offer the same domains and prices', () => { assert.deepEqual(Object.fromEntries(j('domains').domains.map((d) => [d.slug, d.name])), DOMAINS); assert.deepEqual(Object.fromEntries(j('site').plans.map((p) => [p.id, { name: p.name, months: p.months, price: p.price }])), PLANS); });
