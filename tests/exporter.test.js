import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ExporterService } from '../src/services/exporter.js';

describe('ExporterService Tests', () => {
  const sampleProduct = {
    platform: 'Trendyol',
    title: 'Gaming Mouse RGB 16000 DPI',
    brand: 'Logitech',
    price: 999,
    rating: 4.8,
    totalReviews: '1.250',
    seller: 'Resmi Mağaza'
  };

  const sampleAnalysis = {
    summary: 'Ürün yüksek hassasiyetiyle öne çıkarken kablo esnekliği geliştirilebilir.',
    overallSentiment: 'Pozitif',
    satisfactionScore: 92,
    topPros: [
      { title: 'Sensör Hassasiyeti', frequencyPercent: 80, description: 'Gecikmesiz tepki süresi' }
    ],
    criticalCons: [
      { title: 'Yazılım Kurulumu', frequencyPercent: 15, severity: 'Düşük', description: 'RGB senkronizasyon adımları' }
    ],
    actionPlanForSeller: [
      { priority: 'TAVSİYE', action: 'Kutu içine Türkçe hızlı kurulum kılavuzu eklenmeli.' }
    ]
  };

  const sampleCompetitor = {
    buyboxStatus: 'Kazanılıyor',
    suggestedOptimalPrice: 989,
    pricePositionSummary: 'Piyasadaki en rekabetçi 2. fiyat.',
    offers: [
      { seller: 'Resmi Mağaza', price: 999, isBuybox: true, rating: '9.8' },
      { seller: 'Rakip Teknoloji', price: 1049, isBuybox: false, rating: '9.1' }
    ]
  };

  test('copyAsMarkdown generates complete markdown report with all sections', () => {
    const md = ExporterService.copyAsMarkdown(sampleProduct, sampleAnalysis, sampleCompetitor);

    assert.ok(md.includes('Pazar ve Müşteri İstihbarat Raporu'));
    assert.ok(md.includes('Gaming Mouse RGB 16000 DPI'));
    assert.ok(md.includes('Memnuniyet Endeksi'));
    assert.ok(md.includes('%92'));
    assert.ok(md.includes('Sensör Hassasiyeti'));
    assert.ok(md.includes('Rakip ve BuyBox Fiyat İstihbaratı'));
    assert.ok(md.includes('Önerilen Optimal Fiyat'));
    assert.ok(md.includes('989 TL'));
    assert.ok(md.includes('Resmi Mağaza'));
  });

  test('copyAsMarkdown handles null analysis gracefully', () => {
    const md = ExporterService.copyAsMarkdown(sampleProduct, null, sampleCompetitor);
    assert.ok(md.includes('Rakip ve BuyBox Fiyat İstihbaratı'));
    assert.ok(!md.includes('Memnuniyet Endeksi'));
  });
});
