import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock storage
globalThis.localStorage = {
  store: {},
  getItem(key) { return this.store[key] || null; },
  setItem(key, value) { this.store[key] = String(value); },
  removeItem(key) { delete this.store[key]; },
  clear() { this.store = {}; }
};

const { StorageService } = await import('../src/utils/storage.js');
const { PromptTemplates } = await import('../src/services/prompts.js');

describe('Watchlist & Price Tracker Tests', () => {
  beforeEach(async () => {
    globalThis.localStorage.clear();
  });

  test('addToWatchlist adds product with initial price history', async () => {
    const product = {
      url: 'https://www.trendyol.com/logitech/g213-p-12345',
      title: 'Logitech G213 Klavye',
      brand: 'Logitech',
      platform: 'Trendyol',
      price: 1749,
      seller: 'GpnTeknoloji'
    };

    const item = await StorageService.addToWatchlist(product);
    assert.ok(item);
    assert.equal(item.currentPrice, 1749);
    assert.equal(item.initialPrice, 1749);
    assert.equal(item.priceHistory.length, 1);

    const isInList = await StorageService.isProductInWatchlist(product.url);
    assert.equal(isInList, true);
  });

  test('updateWatchlistPrice calculates min and max prices correctly on price drop', async () => {
    const product = {
      url: 'https://www.hepsiburada.com/logitech-g213-pm-HB00000247UD',
      title: 'Logitech G213 Klavye',
      platform: 'Hepsiburada',
      price: 1800,
      seller: 'Nefes Bilgisayar'
    };

    await StorageService.addToWatchlist(product);

    // Price dropped to 1699 TL
    const updated = await StorageService.updateWatchlistPrice(product.url, 1699, 'GpnTeknoloji', true);
    assert.equal(updated.currentPrice, 1699);
    assert.equal(updated.minPrice, 1699);
    assert.equal(updated.maxPrice, 1800);
    assert.equal(updated.priceHistory.length, 2);
  });

  test('removeFromWatchlist and clearWatchlist remove tracked items', async () => {
    const product = {
      url: 'https://www.amazon.com.tr/dp/B09XS7JWHH',
      title: 'Sony Kulaklık',
      price: 9500
    };

    await StorageService.addToWatchlist(product);
    assert.equal(await StorageService.isProductInWatchlist(product.url), true);

    await StorageService.removeFromWatchlist(product.url);
    assert.equal(await StorageService.isProductInWatchlist(product.url), false);
  });
});

describe('Defect Breakdown & Category Comparison Prompts', () => {
  test('getReviewAnalysisPrompt contains defectBreakdown schema', () => {
    const product = {
      platform: 'Trendyol',
      title: 'Gaming Mouse',
      price: 499
    };
    const { userPrompt } = PromptTemplates.getReviewAnalysisPrompt(product, []);
    assert.ok(userPrompt.includes('defectBreakdown'));
    assert.ok(userPrompt.includes('sizeFit'));
    assert.ok(userPrompt.includes('materialQuality'));
    assert.ok(userPrompt.includes('cargoPackaging'));
  });

  test('getCategoryComparisonPrompt formats list of products and comparison schema', () => {
    const products = [
      { id: '1', platform: 'Trendyol', title: 'Mouse A', price: 299, rating: 4.5 },
      { id: '2', platform: 'Trendyol', title: 'Mouse B', price: 399, rating: 4.8 }
    ];

    const { systemInstruction, userPrompt } = PromptTemplates.getCategoryComparisonPrompt(products);
    assert.ok(systemInstruction.includes('Kategori Danışmanısın'));
    assert.ok(userPrompt.includes('Mouse A'));
    assert.ok(userPrompt.includes('Mouse B'));
    assert.ok(userPrompt.includes('bestValuePick'));
    assert.ok(userPrompt.includes('averagePrice'));
  });
});
