import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
await import('../src/utils/dom-helpers.js');
const { PazarYeriDOM } = globalThis;

describe('PazarYeriDOM - Helper Utilities', () => {
  test('cleanText should normalize whitespaces and trim', () => {
    const raw = '  \t  Merhaba \n\n   Dunya  \t ';
    assert.equal(PazarYeriDOM.cleanText(raw), 'Merhaba Dunya');
    assert.equal(PazarYeriDOM.cleanText(''), '');
    assert.equal(PazarYeriDOM.cleanText(null), '');
  });

  test('extractNumber handles Turkish format with thousands dot and decimal comma', () => {
    assert.equal(PazarYeriDOM.extractNumber('14.999 TL'), 14999);
    assert.equal(PazarYeriDOM.extractNumber('3.899,90 TL'), 3899.9);
    assert.equal(PazarYeriDOM.extractNumber('125.450,50 TL'), 125450.5);
    assert.equal(PazarYeriDOM.extractNumber('99,99'), 99.99);
    assert.equal(PazarYeriDOM.extractNumber('1.250 TL'), 1250);
  });

  test('extractNumber handles International format with comma separator', () => {
    assert.equal(PazarYeriDOM.extractNumber('1,499.00 USD'), 1499);
    assert.equal(PazarYeriDOM.extractNumber('25.50 EUR'), 25.5);
    assert.equal(PazarYeriDOM.extractNumber('$12,500.75'), 12500.75);
  });

  test('extractNumber handles direct numeric types and raw strings', () => {
    assert.equal(PazarYeriDOM.extractNumber(450), 450);
    assert.equal(PazarYeriDOM.extractNumber('450'), 450);
    assert.equal(PazarYeriDOM.extractNumber(''), 0);
    assert.equal(PazarYeriDOM.extractNumber('Ücretsiz'), 0);
  });

  test('extractRating parses style width percentage', () => {
    const mockEl1 = {
      getAttribute: (attr) => (attr === 'style' ? 'width: 80%;' : ''),
      innerText: ''
    };
    assert.equal(PazarYeriDOM.extractRating(mockEl1), 4);

    const mockEl2 = {
      getAttribute: (attr) => (attr === 'style' ? 'width: 100%' : ''),
      innerText: ''
    };
    assert.equal(PazarYeriDOM.extractRating(mockEl2), 5);
  });

  test('extractRating parses direct text ratings', () => {
    const mockEl = {
      getAttribute: () => '',
      innerText: '4.8 (120 Değerlendirme)'
    };
    assert.equal(PazarYeriDOM.extractRating(mockEl), 4.8);
  });
});
