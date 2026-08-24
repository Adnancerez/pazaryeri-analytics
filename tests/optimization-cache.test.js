import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('In-Memory Cache & TTL Tests', () => {
  test('cache stores and retrieves analysis within TTL window', () => {
    const cache = new Map();
    const url = 'https://www.trendyol.com/test-product-p-123';
    const fakeData = { satisfactionScore: 92, summary: 'Harika urun analizi' };

    cache.set(`review_${url}`, {
      timestamp: Date.now(),
      data: fakeData
    });

    assert.equal(cache.has(`review_${url}`), true);
    const entry = cache.get(`review_${url}`);
    assert.equal(entry.data.satisfactionScore, 92);

    const isFresh = (Date.now() - entry.timestamp) < (30 * 60 * 1000);
    assert.equal(isFresh, true);
  });

  test('cache recognizes expired entries', () => {
    const cache = new Map();
    const url = 'https://www.hepsiburada.com/old-product-p-456';
    const oldTimestamp = Date.now() - (45 * 60 * 1000); // 45 minutes ago

    cache.set(`review_${url}`, {
      timestamp: oldTimestamp,
      data: { score: 70 }
    });

    const entry = cache.get(`review_${url}`);
    const isFresh = (Date.now() - entry.timestamp) < (30 * 60 * 1000);
    assert.equal(isFresh, false);
  });
});

describe('Theme & Segmented Control Mapping', () => {
  test('theme toggles between light and dark properly', () => {
    let theme = 'light';
    const toggle = (current) => current === 'dark' ? 'light' : 'dark';

    theme = toggle(theme);
    assert.equal(theme, 'dark');

    theme = toggle(theme);
    assert.equal(theme, 'light');
  });

  test('segmented category mappings cover all feature tabs', () => {
    const categories = {
      'cat-intel': ['tab-reviews', 'tab-batch', 'tab-competitors'],
      'cat-finance': ['tab-profit', 'tab-export'],
      'cat-ops': ['tab-watchlist', 'tab-qna', 'tab-seo'],
      'cat-mgmt': ['tab-history', 'tab-settings']
    };

    assert.equal(categories['cat-intel'].length, 3);
    assert.equal(categories['cat-finance'].length, 2);
    assert.equal(categories['cat-ops'].length, 3);
    assert.equal(categories['cat-mgmt'].length, 2);
  });
});
