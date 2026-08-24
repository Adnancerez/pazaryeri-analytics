import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Set up mock window and location
globalThis.window = {
  location: {
    hostname: '',
    pathname: '',
    href: ''
  }
};
globalThis.document = {
  querySelector: () => null,
  querySelectorAll: () => []
};

await import('../src/utils/dom-helpers.js');
await import('../src/content/trendyol-scraper.js');
await import('../src/content/hepsiburada-scraper.js');
await import('../src/content/amazon-scraper.js');
await import('../src/content/n11-scraper.js');

const { TrendyolScraper, HepsiburadaScraper, AmazonScraper, N11Scraper } = globalThis.window;

describe('Multi-Marketplace Scrapers Tests', () => {
  test('TrendyolScraper URL pattern recognition', () => {
    globalThis.window.location.hostname = 'www.trendyol.com';
    globalThis.window.location.pathname = '/apple/iphone-15-128gb-p-7654321';
    assert.equal(TrendyolScraper.isTrendyol(), true);
    assert.equal(TrendyolScraper.isProductPage(), true);

    globalThis.window.location.pathname = '/butik/liste/1/kadin';
    assert.equal(TrendyolScraper.isProductPage(), false);
  });

  test('HepsiburadaScraper URL pattern recognition including -pm- and -yorumlari', () => {
    globalThis.window.location.hostname = 'www.hepsiburada.com';
    globalThis.window.location.pathname = '/samsung-galaxy-s24-256-gb-pm-HBC00005N370Q';
    assert.equal(HepsiburadaScraper.isHepsiburada(), true);
    assert.equal(HepsiburadaScraper.isProductPage(), true);

    globalThis.window.location.pathname = '/samsung-galaxy-s24-256-gb-yorumlari';
    assert.equal(HepsiburadaScraper.isProductPage(), true);

    globalThis.window.location.pathname = '/kampanyalar';
    assert.equal(HepsiburadaScraper.isProductPage(), false);
  });

  test('AmazonScraper URL pattern recognition for /dp/ and /gp/product/', () => {
    globalThis.window.location.hostname = 'www.amazon.com.tr';
    globalThis.window.location.pathname = '/Sony-WH-1000XM5-Kablosuz-Kulaklik/dp/B09XS7JWHH';
    assert.equal(AmazonScraper.isAmazon(), true);
    assert.equal(AmazonScraper.isProductPage(), true);

    globalThis.window.location.pathname = '/gp/product/B09XS7JWHH';
    assert.equal(AmazonScraper.isProductPage(), true);

    globalThis.window.location.pathname = '/bestsellers';
    assert.equal(AmazonScraper.isProductPage(), false);
  });

  test('N11Scraper URL pattern recognition for /urun/ and -p-', () => {
    globalThis.window.location.hostname = 'www.n11.com';
    globalThis.window.location.pathname = '/urun/apple-macbook-air-m3-16gb-512gb-136-uzay-grisi-5231456';
    assert.equal(N11Scraper.isN11(), true);
    assert.equal(N11Scraper.isProductPage(), true);

    globalThis.window.location.pathname = '/magaza/super-magaza';
    assert.equal(N11Scraper.isProductPage(), false);
  });
});
