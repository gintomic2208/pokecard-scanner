import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog, numberKey, SCALE } from '../src/core/catalog.ts';
import { DIM } from '../src/core/models.ts';
import { detectLanguage, kanaShare } from '../src/core/ocr.ts';
import { photoIssues, pickCard } from '../src/core/quality.ts';
import { numberEvidence, numberTokens, rank, score } from '../src/core/recognize.ts';

const catalog = new Catalog({
  built: '2026-12-23', sets: { 'english/base-set': { name: 'Base Set', type: 'expansion' }, 'german/base-set': { name: 'Grundset', type: 'expansion' }, 'english/2004-world-championships-deck-x': { name: 'WM-Deck', type: 'deck' } },
  rows: [['english/base-set', '4', 'Charizard', '', '4/102', 'Rare', 'p1'], ['german/base-set', '4', 'Glurak', 'Charizard', '4/102', 'Rare', 'p1'], ['english/base-set', '58', 'Pikachu', '', '58/102', 'Common', 'p2'], ['english/2004-world-championships-deck-x', '4', 'Charizard', '', '4/102', '', 'p3']],
});
const card = (key: string) => catalog.get(key)!;

test('Nummern werden unabhängig von Schreibweise verglichen', () => {
  assert.equal(numberKey('004/102'), numberKey('4 / 102'));
  assert.equal(numberKey('TG05/TG30'), 'TG5/TG30');
  assert.ok(numberTokens(['Illus. X 030/196']).has('30/196'));
  assert.equal(numberEvidence('4/102', ['4/102 *']), 1);
  assert.equal(numberEvidence('4/102', ['64/102']), 0, '64/102 ist nicht 4/102');
});

test('Sicher nur mit mehreren Belegen und Abstand', () => {
  const good = { similarity: 0.7, number: 1, name: 1, code: 0 };
  assert.equal(rank([score(card('english/base-set/4'), good), score(card('english/base-set/58'), { similarity: 0.3, number: 0, name: 0, code: 0 })]).sure, true);
  assert.equal(rank([score(card('english/base-set/4'), good), score(card('english/base-set/58'), good)]).sure, false, 'Gleichstand');
  assert.equal(rank([score(card('english/base-set/4'), good), score(card('german/base-set/4'), { ...good, similarity: 0.45 })]).sure, false, 'gleicher Text in zwei Sets');
  assert.equal(rank([score(card('english/base-set/4'), { ...good, number: 0, name: 0 })]).sure, false, 'Bild allein reicht nicht');
  assert.equal(rank([score(card('english/2004-world-championships-deck-x/4'), good)]).sure, false, 'Nachdruck');
  assert.equal(rank([]).sure, false);
});

test('Sprache aus dem Kartentext', () => {
  assert.equal(detectLanguage('Schwäche Resistenz Rückzugskosten Entferne 2 auf Glurak abgelegte Energiekarten')?.language, 'de');
  assert.equal(detectLanguage('weakness resistance retreat cost Your opponent switches the Defending')?.language, 'en');
  assert.equal(detectLanguage('100 HP'), null);
  assert.ok(kanaShare('ポケモンのワザ') > 0.35);
});

test('Katalog: Sprachen, Suche und Bildvergleich', () => {
  assert.equal(catalog.inLanguage(card('english/base-set/4'), 'de')?.name, 'Glurak');
  assert.equal(catalog.search('Glurak 4/102')[0]?.key, 'german/base-set/4');
  assert.deepEqual(catalog.search('gibtsnicht'), []);
  const v = new Int8Array(3 * DIM), at = (row: number, d: number) => { v[row * DIM + d] = 100; };
  at(0, 1); at(1, 2); at(2, 3);
  catalog.setVectors(['p1', 'p2', 'p3'], v);
  const q = new Float32Array(DIM); q[2] = 100 / SCALE;
  const s = catalog.similarities(q);
  assert.ok(s[1]! > 0.99 && s[0]! < 0.1);
  assert.equal(catalog.nearest(s, 1)[0]?.key, 'english/base-set/58');
});

test('Schlechte Fotos bekommen einen Hinweis', () => {
  const img = { width: 1000, height: 1400 }, quad = [[100, 100], [900, 100], [900, 1217], [100, 1217]] as [number, number][] as never, ok = { sharpness: 50, glare: 0 };
  const codes = (q: never, c = ok, n = 1) => photoIssues(img, q, c, n).map(i => i.code);
  assert.deepEqual(codes(quad), []);
  assert.deepEqual(codes(quad, { sharpness: 2, glare: 0.2 }, 2), ['unscharf', 'spiegelung', 'mehrere']);
  assert.ok(codes([[0, 100], [800, 100], [800, 1217], [0, 1217]] as never).includes('angeschnitten'));
  assert.ok(codes([[200, 100], [800, 100], [900, 1217], [100, 1217]] as never).includes('schraeg'));
  assert.ok(codes([[400, 400], [600, 400], [600, 680], [400, 680]] as never).includes('zu-klein'));
  assert.equal(pickCard([], img), undefined);
});
