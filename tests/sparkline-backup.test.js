import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { SparklineService } from '../src/utils/sparkline.js';
import { StorageService, STORAGE_KEYS } from '../src/utils/storage.js';

// Setup Mock chrome.storage.local
const storageMock = {};
globalThis.chrome = {
  storage: {
    local: {
      get: async (keys) => {
        if (typeof keys === 'string') {
          return { [keys]: storageMock[keys] };
        }
        if (Array.isArray(keys)) {
          const res = {};
          keys.forEach(k => { res[k] = storageMock[k]; });
          return res;
        }
        return { ...storageMock };
      },
      set: async (items) => {
        Object.assign(storageMock, items);
      },
      remove: async (keys) => {
        const keyList = Array.isArray(keys) ? keys : [keys];
        keyList.forEach(k => delete storageMock[k]);
      },
      clear: async () => {
        Object.keys(storageMock).forEach(k => delete storageMock[k]);
      }
    }
  }
};

describe('SparklineService Tests', () => {
  test('returns empty string for insufficient data points', () => {
    assert.equal(SparklineService.generatePriceSparkline([]), '');
    assert.equal(SparklineService.generatePriceSparkline([{ price: 100 }]), '');
  });

  test('generates valid SVG with green stroke on price drop', () => {
    const history = [
      { price: 500, date: '2026-08-01' },
      { price: 450, date: '2026-08-02' },
      { price: 399, date: '2026-08-03' }
    ];

    const svg = SparklineService.generatePriceSparkline(history, 120, 24);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('stroke="#16a34a"')); // Green for price drop
    assert.ok(svg.includes('<circle'));
  });

  test('generates valid SVG with red stroke on price rise', () => {
    const history = [
      { price: 300, date: '2026-08-01' },
      { price: 350, date: '2026-08-02' },
      { price: 420, date: '2026-08-03' }
    ];

    const svg = SparklineService.generatePriceSparkline(history, 120, 24);
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('stroke="#dc2626"')); // Red for price rise
  });
});

describe('StorageService Backup & Restore Tests', () => {
  beforeEach(async () => {
    await chrome.storage.local.clear();
  });

  test('exportBackupData extracts full storage payload', async () => {
    await StorageService.setApiKey('AIzaSyTestKey123');
    await StorageService.addToWatchlist({
      url: 'https://www.trendyol.com/brand/prod-p-1',
      title: 'Watchlist Ürünü',
      price: 199
    });

    const backup = await StorageService.exportBackupData();
    assert.equal(backup.version, '1.0.0');
    assert.equal(backup.apiKey, 'AIzaSyTestKey123');
    assert.equal(backup.watchlist.length, 1);
    assert.equal(backup.watchlist[0].title, 'Watchlist Ürünü');
  });

  test('importBackupData restores data safely', async () => {
    const mockBackup = {
      version: '1.0.0',
      settings: { apiKey: 'AIzaSyRestoredKey', model: 'gemini-3.6-flash' },
      license: { isPro: true, licenseKey: 'PAZAR-XXXX-XXXX-PRO' },
      history: [
        { id: 'h1', title: 'Geçmiş Ürünü', platform: 'Trendyol' }
      ],
      watchlist: [
        { id: 'w1', title: 'İzlenen Ürün', price: 299 }
      ]
    };

    const result = await StorageService.importBackupData(JSON.stringify(mockBackup));
    assert.equal(result.success, true);
    assert.equal(result.count, 2);

    const restoredApiKey = await StorageService.getApiKey();
    assert.equal(restoredApiKey, 'AIzaSyRestoredKey');

    const restoredHistory = await StorageService.getAnalysisHistory();
    assert.equal(restoredHistory.length, 1);
    assert.equal(restoredHistory[0].title, 'Geçmiş Ürünü');

    const restoredWatchlist = await StorageService.getWatchlist();
    assert.equal(restoredWatchlist.length, 1);
    assert.equal(restoredWatchlist[0].title, 'İzlenen Ürün');
  });

  test('importBackupData handles malformed payload gracefully', async () => {
    const result = await StorageService.importBackupData('INVALID_JSON{{{');
    assert.equal(result.success, false);
  });
});
