/**
 * PazarYeri Analytics - Category & Search Listing Batch Scraper
 * Trendyol, Hepsiburada, Amazon ve N11 arama / kategori sayfalarında ilk 10 ürünü toplu çeker.
 */

window.CategoryScraper = {
  isListingPage() {
    const DOM = window.PazarYeriDOM;
    if (!DOM) return false;

    const hostname = window.location.hostname;
    const path = window.location.pathname.toLowerCase();
    const search = window.location.search.toLowerCase();

    if (hostname.includes('trendyol.com')) {
      if (search.includes('q=') || path.includes('/sr') || path.includes('/butik') || path.includes('-kategori') || path.includes('-x-')) return true;
      return !!document.querySelector('.p-card-wrppr, .prdct-cntnr-wrppr, [data-id]');
    }

    if (hostname.includes('hepsiburada.com')) {
      if (search.includes('q=') || path.includes('/ara') || path.includes('-c-') || path.includes('/kategori/')) return true;
      return !!document.querySelector('[data-test-id="product-card-item"], li[class*="productListContent"], ul[class*="product-list"]');
    }

    if (hostname.includes('amazon.com.tr') || hostname.includes('amazon.')) {
      if (search.includes('k=') || path.includes('/s') || path.includes('/b/') || path.includes('bestsellers')) return true;
      return !!document.querySelector('div[data-component-type="s-search-result"], .s-result-item');
    }

    if (hostname.includes('n11.com')) {
      if (search.includes('q=') || path.includes('/arama') || path.includes('/kategori/')) return true;
      return !!document.querySelector('.columnContent, ul.list-ul, .pro');
    }

    return false;
  },

  getListingProducts(limit = 10) {
    const DOM = window.PazarYeriDOM;
    const products = [];
    const hostname = window.location.hostname;

    // 1. TRENDYOL
    if (hostname.includes('trendyol.com')) {
      const cardEls = DOM.querySelectorAllFallback([
        '.p-card-wrppr',
        '.prdct-cntnr-wrppr .p-card-chldrn-cntnr',
        'div[data-id]'
      ]);

      for (const el of cardEls) {
        if (products.length >= limit) break;

        const titleEl = DOM.querySelectorFallback(['.prdct-desc-cntnr-name', '.product-desc-sub-text', 'span.name', 'a'], el);
        const brandEl = DOM.querySelectorFallback(['.prdct-desc-cntnr-ttl', 'span.brand', 'strong'], el);
        const priceEl = DOM.querySelectorFallback(['.prc-box-dscntd', '.prc-box-sllng', '.discounted-price', '[class*="price"]'], el);
        const ratingEl = DOM.querySelectorFallback(['.rating-score', '.total-review-count', '[class*="rating"]'], el);
        const linkEl = DOM.querySelectorFallback(['a[href*="-p-"]', 'a'], el);

        const title = DOM.cleanText(titleEl?.innerText || '');
        const brand = DOM.cleanText(brandEl?.innerText || '');
        const price = DOM.extractNumber(priceEl?.innerText || 0);
        const rating = DOM.extractRating(ratingEl || el) || 0;
        const href = linkEl?.getAttribute('href') || '';
        const url = href.startsWith('http') ? href : `https://www.trendyol.com${href}`;

        if ((title || brand) && price > 0) {
          products.push({
            id: `ty_${products.length + 1}`,
            platform: 'Trendyol',
            title: brand ? `${brand} ${title}` : title,
            brand,
            price,
            rating,
            url
          });
        }
      }
    }

    // 2. HEPSİBURADA
    else if (hostname.includes('hepsiburada.com')) {
      const cardEls = DOM.querySelectorAllFallback([
        '[data-test-id="product-card-item"]',
        'li[class*="productListContent"]',
        'article[class*="product-card"]',
        'div[data-test-id="product-card-container"]'
      ]);

      for (const el of cardEls) {
        if (products.length >= limit) break;

        const titleEl = DOM.querySelectorFallback(['[data-test-id="product-card-name"]', 'h3', 'h2', 'a[title]'], el);
        const priceEl = DOM.querySelectorFallback(['[data-test-id="price-current-price"]', 'div[class*="price"]', 'span[class*="price"]'], el);
        const ratingEl = DOM.querySelectorFallback(['[data-test-id="product-card-rating"]', '[class*="rating"]', 'span[class*="star"]'], el);
        const linkEl = DOM.querySelectorFallback(['a[href*="-p-"]', 'a[href*="-pm-"]', 'a'], el);

        const title = DOM.cleanText(titleEl?.innerText || titleEl?.getAttribute('title') || '');
        const price = DOM.extractNumber(priceEl?.innerText || 0);
        const rating = DOM.extractRating(ratingEl || el) || 0;
        const href = linkEl?.getAttribute('href') || '';
        const url = href.startsWith('http') ? href : `https://www.hepsiburada.com${href}`;

        if (title && price > 0) {
          products.push({
            id: `hb_${products.length + 1}`,
            platform: 'Hepsiburada',
            title,
            brand: '',
            price,
            rating,
            url
          });
        }
      }
    }

    // 3. AMAZON.COM.TR
    else if (hostname.includes('amazon.')) {
      const cardEls = DOM.querySelectorAllFallback([
        'div[data-component-type="s-search-result"]',
        '.s-result-item[data-asin]'
      ]);

      for (const el of cardEls) {
        if (products.length >= limit) break;
        if (el.getAttribute('data-asin') === '') continue;

        const titleEl = DOM.querySelectorFallback(['h2 span', 'h2 a span', 'h2'], el);
        const priceEl = DOM.querySelectorFallback(['.a-price .a-offscreen', 'span.a-price-whole', '.a-price'], el);
        const ratingEl = DOM.querySelectorFallback(['.a-icon-alt', 'i[class*="star"]'], el);
        const linkEl = DOM.querySelectorFallback(['h2 a', 'a.a-link-normal'], el);

        const title = DOM.cleanText(titleEl?.innerText || '');
        const price = DOM.extractNumber(priceEl?.innerText || priceEl?.textContent || 0);
        const rating = DOM.extractRating(ratingEl || el) || 0;
        const href = linkEl?.getAttribute('href') || '';
        const url = href.startsWith('http') ? href : `https://www.amazon.com.tr${href}`;

        if (title && price > 0) {
          products.push({
            id: `amz_${products.length + 1}`,
            platform: 'Amazon.com.tr',
            title,
            brand: '',
            price,
            rating,
            url
          });
        }
      }
    }

    // 4. N11
    else if (hostname.includes('n11.com')) {
      const cardEls = DOM.querySelectorAllFallback([
        '.columnContent .pro',
        'ul.list-ul li.column',
        '.columnContent'
      ]);

      for (const el of cardEls) {
        if (products.length >= limit) break;

        const titleEl = DOM.querySelectorFallback(['.productName', 'h3.productName', 'a.plink'], el);
        const priceEl = DOM.querySelectorFallback(['.newPrice ins', '.priceDetail ins', 'ins'], el);
        const ratingEl = DOM.querySelectorFallback(['.ratingScore', '.rating-star', '[class*="rating"]'], el);
        const linkEl = DOM.querySelectorFallback(['a.plink', 'a[href*="/urun/"]', 'a'], el);

        const title = DOM.cleanText(titleEl?.innerText || '');
        const price = DOM.extractNumber(priceEl?.innerText || 0);
        const rating = DOM.extractRating(ratingEl || el) || 0;
        const href = linkEl?.getAttribute('href') || '';
        const url = href.startsWith('http') ? href : `https://www.n11.com${href}`;

        if (title && price > 0) {
          products.push({
            id: `n11_${products.length + 1}`,
            platform: 'N11',
            title,
            brand: '',
            price,
            rating,
            url
          });
        }
      }
    }

    return products;
  }
};
