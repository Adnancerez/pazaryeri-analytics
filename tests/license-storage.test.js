import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock localStorage in memory for node environment
const memoryStore = new Map();
globalThis.localStorage = {
  getItem: (k) => memoryStore.get(k) || null,
  setItem: (k, v) => memoryStore.set(k, String(v)),
  removeItem: (k) => memoryStore.delete(k),
  clear: () => memoryStore.clear()
};

import { StorageService, STORAGE_KEYS } from '../src/utils/storage.js';
import { LicenseService } from '../src/services/license.js';

describe('LicenseService & StorageService Tests', () => {
  beforeEach(() => {
    memoryStore.clear();
  });

  test('License checksum verification for demo and pro formats', () => {
    assert.equal(LicenseService._verifyLicenseChecksum('DEMOPRO'), true);
    assert.equal(LicenseService._verifyLicenseChecksum('PAZARYERI-PRO-2026'), true);
    assert.equal(LicenseService._verifyLicenseChecksum('PAZAR-1234-5678-PRO'), true);
    assert.equal(LicenseService._verifyLicenseChecksum('INVALID-KEY'), false);
    assert.equal(LicenseService._verifyLicenseChecksum(''), false);
  });

  test('License activation activates PRO status in storage', async () => {
    const res = await LicenseService.activateLicense('PAZAR-ABCD-EFGH-PRO');
    assert.equal(res.success, true);
    assert.equal(res.isPro, true);

    const licenseInfo = await StorageService.getLicenseInfo();
    assert.equal(licenseInfo.isPro, true);
    assert.equal(licenseInfo.licenseKey, 'PAZAR-ABCD-EFGH-PRO');
  });

  test('Free tier limit enforcement and quota recording', async () => {
    // Initial state: 0 used
    let check = await LicenseService.canPerformAnalysis();
    assert.equal(check.allowed, true);
    assert.equal(check.isPro, false);
    assert.equal(check.remaining, 3);

    // Record 3 analyses
    await LicenseService.recordAnalysis();
    await LicenseService.recordAnalysis();
    await LicenseService.recordAnalysis();

    check = await LicenseService.canPerformAnalysis();
    assert.equal(check.allowed, false);
    assert.equal(check.remaining, 0);
  });

  test('StorageService saveAnalysisToHistory, deleteHistoryItem, and clearHistory', async () => {
    const entry1 = await StorageService.saveAnalysisToHistory({
      platform: 'Trendyol',
      title: 'Monitör 165Hz',
      price: 4500,
      analysisType: 'review',
      analysisResult: { satisfactionScore: 90 }
    });

    const entry2 = await StorageService.saveAnalysisToHistory({
      platform: 'Amazon.com.tr',
      title: 'Kablosuz Kulaklık',
      price: 1200,
      analysisType: 'competitor',
      competitorData: { buyboxStatus: 'Kazanılıyor' }
    });

    let history = await StorageService.getAnalysisHistory();
    assert.equal(history.length, 2);
    assert.equal(history[0].title, 'Kablosuz Kulaklık'); // Latest first

    // Delete item 1
    await StorageService.deleteHistoryItem(entry1.id);
    history = await StorageService.getAnalysisHistory();
    assert.equal(history.length, 1);
    assert.equal(history[0].id, entry2.id);

    // Clear all
    await StorageService.clearHistory();
    history = await StorageService.getAnalysisHistory();
    assert.equal(history.length, 0);
  });
});
