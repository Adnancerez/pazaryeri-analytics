import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { PromptTemplates } from '../src/services/prompts.js';

describe('PromptTemplates Tests', () => {
  const sampleProduct = {
    platform: 'Amazon.com.tr',
    title: 'Akıllı Saat GPS + Kalp Ritmi',
    brand: 'TechBrand',
    price: 3299,
    rating: 4.5,
    totalReviews: '450',
    seller: 'TechStore',
    specs: 'Suya Dayanıklı | 7 Gün Pil'
  };

  test('getReviewAnalysisPrompt creates valid prompt and schema instruction with reviews', () => {
    const reviews = [
      { text: 'Pili gerçekten çok iyi gidiyor.', rating: 5, date: '10 Ağustos 2026' }
    ];
    const { systemInstruction, userPrompt } = PromptTemplates.getReviewAnalysisPrompt(sampleProduct, reviews);

    assert.ok(systemInstruction.includes('İş Zekası Danışmanısın'));
    assert.ok(userPrompt.includes('Akıllı Saat GPS + Kalp Ritmi'));
    assert.ok(userPrompt.includes('Pili gerçekten çok iyi gidiyor.'));
    assert.ok(userPrompt.includes('"satisfactionScore"'));
  });

  test('getCompetitorAnalysisPrompt creates valid prompt with competitor offers', () => {
    const offers = [
      { seller: 'TechStore', price: 3299, isBuybox: true, shippingInfo: 'Prime' },
      { seller: 'AlternativeShop', price: 3199, isBuybox: false, shippingInfo: 'Standart' }
    ];
    const { systemInstruction, userPrompt } = PromptTemplates.getCompetitorAnalysisPrompt(sampleProduct, offers);

    assert.ok(systemInstruction.includes('Gelir Yönetimi'));
    assert.ok(userPrompt.includes('TechStore | Fiyat: 3299 TL | BuyBox: KAZANAN'));
    assert.ok(userPrompt.includes('AlternativeShop | Fiyat: 3199 TL | BuyBox: Diğer Teklif'));
    assert.ok(userPrompt.includes('"buyboxStatus"'));
  });

  test('getSellerQnAPrompt creates valid 3-tone QnA prompt', () => {
    const question = 'Bu ürün iPhone 15 ile tam uyumlu mu?';
    const { systemInstruction, userPrompt } = PromptTemplates.getSellerQnAPrompt(sampleProduct, question);

    assert.ok(systemInstruction.includes('Müşteri İlişkileri Temsilcisisin'));
    assert.ok(userPrompt.includes(question));
    assert.ok(userPrompt.includes('"toneKey": "professional"'));
  });

  test('getListingOptimizationPrompt creates valid SEO prompt', () => {
    const { systemInstruction, userPrompt } = PromptTemplates.getListingOptimizationPrompt(sampleProduct);

    assert.ok(systemInstruction.includes('E-Ticaret Yöneticisisin'));
    assert.ok(userPrompt.includes('"recommendedTitles"'));
    assert.ok(userPrompt.includes('"bulletPointsDescription"'));
  });
});
