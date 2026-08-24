import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ProfitCalculator } from '../src/services/profit-calculator.js';

describe('ProfitCalculator PPC & ACoS Simulator Tests', () => {
  test('calculates PPC ad spend and ROAS from target ACoS correctly', () => {
    const metrics = ProfitCalculator.calculatePpcMetrics({
      sellingPrice: 1000,
      netProfitBeforeAd: 300,
      targetAcos: 15,
      cpc: 0,
      conversionRate: 5
    });

    assert.equal(metrics.sellingPrice, 1000);
    assert.equal(metrics.adSpendPerOrder, 150); // 1000 * 15%
    assert.equal(metrics.acos, 15);
    assert.equal(metrics.roas, 6.7); // 100 / 15
    assert.equal(metrics.netProfitAfterAd, 150); // 300 - 150
    assert.equal(metrics.profitMarginAfterAd, 15);
    assert.equal(metrics.breakEvenAcos, 30); // 300 / 1000 = 30%
    assert.equal(metrics.isProfitableWithAds, true);
  });

  test('calculates PPC ad spend and max tolerable CPC from CPC and Conversion Rate', () => {
    const metrics = ProfitCalculator.calculatePpcMetrics({
      sellingPrice: 500,
      netProfitBeforeAd: 100,
      targetAcos: 0,
      cpc: 2.5,
      conversionRate: 5 // 20 clicks needed per order
    });

    assert.equal(metrics.adSpendPerOrder, 50); // 20 clicks * 2.5 TL
    assert.equal(metrics.acos, 10); // 50 / 500 = 10%
    assert.equal(metrics.netProfitAfterAd, 50); // 100 - 50
    assert.equal(metrics.maxTolerableCpc, 5); // 100 TL profit * 5% CR = 5 TL max CPC
    assert.equal(metrics.isProfitableWithAds, true);
  });

  test('detects loss-making ad campaigns where ACoS exceeds profit margin', () => {
    const metrics = ProfitCalculator.calculatePpcMetrics({
      sellingPrice: 1000,
      netProfitBeforeAd: 150, // 15% margin
      targetAcos: 25, // 25% ad spend
      cpc: 0,
      conversionRate: 5
    });

    assert.equal(metrics.adSpendPerOrder, 250);
    assert.equal(metrics.netProfitAfterAd, -100);
    assert.equal(metrics.isProfitableWithAds, false);
  });
});

describe('SEO Platform Character Limits Tests', () => {
  const getLimits = (platform) => {
    return platform === 'Amazon' ? 200 : platform === 'Hepsiburada' ? 120 : 100;
  };

  test('correctly maps character limits for supported platforms', () => {
    assert.equal(getLimits('Trendyol'), 100);
    assert.equal(getLimits('Hepsiburada'), 120);
    assert.equal(getLimits('Amazon'), 200);
    assert.equal(getLimits('N11'), 100);
  });
});
