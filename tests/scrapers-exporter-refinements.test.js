import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ExporterService } from '../src/services/exporter.js';

describe('Multi-Module ExporterService Tests', () => {
  const mockProduct = {
    platform: 'Trendyol',
    title: 'Gaming Kulaklık 7.1 Surround',
    brand: 'HyperX',
    price: 2499,
    seller: 'Teknoloji Dünyası'
  };

  const mockAnalysis = {
    satisfactionScore: 88,
    overallSentiment: 'Pozitif',
    summary: 'Mükemmel ses kalitesi ve dayanıklı malzeme.',
    defectBreakdown: {
      sizeFit: 10,
      materialQuality: 20,
      cargoPackaging: 15,
      missingWrongItem: 5,
      misleadingListing: 5
    },
    topPros: [{ title: 'Net Mikrofon', frequencyPercent: 75, description: 'Yayıncı kalitesinde net ses.' }],
    criticalCons: [{ title: 'Kablo Uzunluğu', frequencyPercent: 20, severity: 'Orta', description: 'Kablo 1.2 metre.' }],
    actionPlanForSeller: [{ priority: 'ÖNEMLİ', action: 'Kablo uzunluğunu başlıkta belirtin.' }]
  };

  const mockProfit = {
    sellingPrice: 2499,
    netProfit: 620,
    profitMargin: 24.8,
    breakEvenPrice: 1750,
    totalExpenses: 1879
  };

  const mockExport = {
    exportScore: 85,
    potentialSummary: 'Avrupa ve Körfez pazarında güçlü talep.',
    logisticsAdvice: 'Hafif desi avantajı.'
  };

  test('copyAsMarkdown generates complete multi-module markdown report', () => {
    const md = ExporterService.copyAsMarkdown(mockProduct, mockAnalysis, null, mockProfit, mockExport);
    assert.ok(md.includes('Gaming Kulaklık 7.1 Surround'));
    assert.ok(md.includes('Finansal Kâr & Komisyon'));
    assert.ok(md.includes('24.8'));
    assert.ok(md.includes('E-İhracat ve Uluslararası Uygunluk'));
    assert.ok(md.includes('Kronik Kusur ve İade Dağılımı'));
  });

  test('exportToJson constructs full analytics payload', () => {
    const payload = ExporterService.exportToJson(mockProduct, mockAnalysis, null, mockProfit, mockExport);
    assert.ok(payload);
    assert.equal(payload.product.title, 'Gaming Kulaklık 7.1 Surround');
    assert.equal(payload.profitSimulation.netProfit, 620);
    assert.equal(payload.exportIntelligence.exportScore, 85);
  });
});

describe('History Search Filter Tests', () => {
  const historyList = [
    { id: '1', title: 'Logitech G213 Klavye', brand: 'Logitech', platform: 'Trendyol' },
    { id: '2', title: 'Sony WH-1000XM5 Kulaklık', brand: 'Sony', platform: 'Hepsiburada' },
    { id: '3', title: 'Razer DeathAdder Mouse', brand: 'Razer', platform: 'Amazon' }
  ];

  test('filters history by brand or title query correctly', () => {
    const query = 'sony';
    const filtered = historyList.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.brand.toLowerCase().includes(query)
    );

    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].brand, 'Sony');
  });

  test('filters history by platform correctly', () => {
    const query = 'amazon';
    const filtered = historyList.filter(item =>
      item.platform.toLowerCase().includes(query)
    );

    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].title, 'Razer DeathAdder Mouse');
  });
});
