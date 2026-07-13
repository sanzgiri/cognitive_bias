import assert from 'node:assert/strict';
import test from 'node:test';

import { filterBiases } from '../lib/filterBiases.js';
import { getBiasData, getSortedBiasesData } from '../lib/biases.js';
import robots from '../app/robots.js';
import sitemap from '../app/sitemap.js';

const biases = getSortedBiasesData();

test('content index is populated, unique, and sorted', () => {
  assert.ok(biases.length >= 230);
  assert.equal(new Set(biases.map((bias) => bias.id)).size, biases.length);
  assert.deepEqual(
    biases.map((bias) => bias.title),
    biases.map((bias) => bias.title).toSorted((a, b) => a.localeCompare(b)),
  );
});

test('unknown bias returns null instead of throwing', async () => {
  assert.equal(await getBiasData('does-not-exist'), null);
  assert.equal((await getBiasData('confirmation_bias')).title, 'Confirmation Bias');
});

test('search and filters find expected records', () => {
  assert.ok(filterBiases(biases, { query: 'anchoring' }).some((bias) => bias.id === 'anchoring_bias'));
  assert.ok(filterBiases(biases, { category: 'Memory' }).every((bias) => bias.category === 'Memory'));
  assert.ok(filterBiases(biases, { domain: 'finance' }).every((bias) => String(bias.domain_tags).includes('finance')));
  assert.equal(filterBiases(biases, { query: 'not-a-real-bias-xyz' }).length, 0);
});

test('sitemap has one canonical entry per article plus home', () => {
  const entries = sitemap();
  assert.equal(entries.length, biases.length + 1);
  assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
  assert.ok(entries.some((entry) => entry.url.endsWith('/confirmation_bias')));
});

test('robots advertises the sitemap', () => {
  const policy = robots();
  assert.match(policy.sitemap, /\/sitemap\.xml$/);
  assert.equal(policy.rules.allow, '/');
});
