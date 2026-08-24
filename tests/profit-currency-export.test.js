import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ProfitCalculator, MARKETPLACE_COMMISSIONS } from '../src/services/profit-calculator.js';
import { CurrencyService } from '../src/services/currency.js';
import { PromptTemplates } from '../src/services/prompts.js';

describe('ProfitCalculator Tests', () => {
  test('calculateProfit computes commission, expenses, and net profit correctly', () => {
    const result = ProfitCalculator.calculateProfit({
      sellingPrice: 1000,
      costPrice: 600,
      shippingCost: 50,
      commissionRate: 15,
      packagingCost: 10
    });

    // Commission = 1000 * 0.15 = 150 TL
    assert.equal(result.commissionAmount, 150);
    // Net profit should be positive
    assert.ok(result.netProfit > 0);
    assert.ok(result.profitMargin > 0);
    assert.ok(result.breakEvenPrice > 600);
    assert.ok(result.target20Price > result.breakEvenPrice);
    assert.equal(result.isProfitable, true);
  });

  test('calculateProfit handles loss making products correctly', () => {
    const result = ProfitCalculator.calculateProfit({
      sellingPrice: 500,
      costPrice: 550,
      shippingCost: 60,
      commissionRate: 20
    });

    assert.ok(result.netProfit < 0);
    assert.equal(result.isProfitable, false);
  });

  test('MARKETPLACE_COMMISSIONS contains standard categories', () => {
    assert.ok(MARKETPLACE_COMMISSIONS['Elektronik & Bilgisayar'] > 0);
    assert.ok(MARKETPLACE_COMMISSIONS['Moda & Tekstil / Giyim'] > 0);
  });
});

describe('CurrencyService Tests', () => {
  test('convertFromTRY converts accurately with standard rates', () => {
    // 385 TRY / 38.50 = 10 USD
    const usd = CurrencyService.convertFromTRY(385, 'USD');
    assert.equal(usd, 10);

    const formatted = CurrencyService.format(usd, 'USD');
    assert.ok(formatted.includes('$'));
  });

  test('format handles EUR and AED properly', () => {
    assert.ok(CurrencyService.format(100, 'EUR').includes('€'));
    assert.ok(CurrencyService.format(100, 'AED').includes('AED'));
  });
});

describe('Export Potential Prompt Tests', () => {
  test('getExportPotentialPrompt generates complete cross-border analysis prompt', () => {
    const product = {
      title: 'Gaming Klavye RGB Mekanik',
      brand: 'Logitech',
      price: 1749
    };

    const { systemInstruction, userPrompt } = PromptTemplates.getExportPotentialPrompt(product);
    assert.ok(systemInstruction.includes('Dış Ticaret Danışmanısın'));
    assert.ok(userPrompt.includes('Gaming Klavye RGB Mekanik'));
    assert.ok(userPrompt.includes('exportScore'));
    assert.ok(userPrompt.includes('targetMarkets'));
    assert.ok(userPrompt.includes('regulatoryRequirements'));
  });
});
