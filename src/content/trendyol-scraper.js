/**
 * PazarYeri Analytics - Trendyol Scraping Engine
 * Trendyol ürün detay, JSON-LD, Meta etiketleri ve yorum sayfaları için tam kapsamlı veri çıkarıcı.
 */

window.TrendyolScraper = {
  isTrendyol() {
    return window.location.hostname.includes('trendyol.com');
  },

  isProductPage() {
    if (!this.isTrendyol()) return false;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('-p-') || path.includes('/p/') || path.includes('-yorumlari') || path.includes('/yorumlar')) {
      return true;
    }
    return !!document.querySelector('h1.pr-new-br, .product-price-container, .add-to-basket, [class*="product-name"], meta[property="product:price:amount"]');
  },

  isSellerCenter() {
    return window.location.hostname.includes('partner.trendyol.com');
  },

  getProductData() {
    if (!this.isProductPage()) return null;

    const DOM = window.PazarYeriDOM;
    const jsonLd = DOM.getJSONLDProduct();

    // 1. BAŞLIK
    let title = DOM.getMetaContent(['meta[property="og:title"]', 'meta[name="twitter:title"]']);
    if (title && title.includes(' - Trendyol')) {
      title = title.replace(' - Trendyol', '').trim();
    }
    if (!title) {
      title = jsonLd?.name || '';
    }
    if (!title) {
      const titleEl = DOM.querySelectorFallback([
        'h1.pr-new-br span:last-child',
        'h1.pr-new-br',
        '.product-name',
        'h1[class*="product-name"]',
        'h1'
      ]);
      title = DOM.cleanText(titleEl?.innerText || document.title.replace(' - Trendyol', ''));
    }

    // 2. MARKA
    let brand = DOM.getMetaContent(['meta[property="product:brand"]', 'meta[itemprop="brand"]']);
    if (!brand) {
      brand = jsonLd?.brand?.name || (typeof jsonLd?.brand === 'string' ? jsonLd.brand : '') || '';
    }
    if (!brand) {
      const brandEl = DOM.querySelectorFallback([
        'h1.pr-new-br a',
        '.product-brand-name',
        '[class*="brand-name"]',
        '.pr-new-br span:first-child'
      ]);
      brand = DOM.cleanText(brandEl?.innerText || '');
    }

    // 3. FİYAT
    let price = 0;
    const metaPriceStr = DOM.getMetaContent([
      'meta[property="product:price:amount"]',
      'meta[itemprop="price"]',
      'meta[property="og:price:amount"]'
    ]);
    if (metaPriceStr) {
      price = DOM.extractNumber(metaPriceStr);
    }

    if (!price && jsonLd?.offers) {
      const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers[0] : jsonLd.offers;
      price = DOM.extractNumber(offers.price || offers.lowPrice || 0);
    }

    if (!price) {
      const priceEl = DOM.querySelectorFallback([
        '.prc-dsc',
        '.featured-prices .prc-dsc',
        '.product-price-container span',
        '.price-box .prc-dsc',
        '[class*="discounted-price"]',
        '.product-price',
        '.ps-price'
      ]);
      price = DOM.extractNumber(priceEl?.innerText || '0');
    }

    // 4. DEĞERLENDİRME PUANI
    let rating = DOM.extractNumber(DOM.getMetaContent(['meta[itemprop="ratingValue"]']));
    if (!rating) {
      rating = DOM.extractNumber(jsonLd?.aggregateRating?.ratingValue || 0);
    }
    if (!rating) {
      const ratingEl = DOM.querySelectorFallback([
        '.pr-r-w .rating-score',
        '.rvw-cnt span',
        '[class*="total-rating-count"]',
        '.ratings-container'
      ]);
      rating = DOM.extractRating(ratingEl);
    }

    // 5. TOPLAM YORUM SAYISI
    let totalReviews = DOM.getMetaContent(['meta[itemprop="reviewCount"]']);
    if (!totalReviews) {
      totalReviews = jsonLd?.aggregateRating?.reviewCount || '';
    }
    if (!totalReviews) {
      const reviewCountEl = DOM.querySelectorFallback([
        '.total-review-count',
        '.rvw-cnt',
        'a[href*="yorumlar"]',
        '[class*="review-count"]'
      ]);
      totalReviews = DOM.cleanText(reviewCountEl?.innerText || '');
    }

    // 6. SATICI MAĞAZA
    const sellerEl = DOM.querySelectorFallback([
      '.merchant-box-wrapper .merchant-text a',
      '.seller-name a',
      '[class*="merchant-name"]'
    ]);
    const seller = DOM.cleanText(sellerEl?.innerText || 'Trendyol');

    // 7. ÖZELLİKLER
    const specEls = DOM.querySelectorAllFallback([
      '.detail-border .detail-attr-item',
      '.attributes-list li',
      '[class*="attribute-item"]',
      '.product-description'
    ]);
    let specs = specEls.map(el => DOM.cleanText(el.innerText)).filter(Boolean).join(' | ');
    if (!specs) {
      specs = DOM.getMetaContent(['meta[property="og:description"]', 'meta[name="description"]']);
    }

    return {
      platform: 'Trendyol',
      url: window.location.href,
      title: title || document.title,
      brand,
      price,
      rating,
      totalReviews: totalReviews ? String(totalReviews) : '',
      seller,
      specs
    };
  },

  /**
   * Trendyol Diğer Satıcı Teklifleri & BuyBox İstihbaratı
   */
  getCompetitorOffers() {
    const DOM = window.PazarYeriDOM;
    const offers = [];

    // 1. BuyBox Sahibi Ana Satıcı
    const mainProduct = this.getProductData();
    if (mainProduct && mainProduct.seller) {
      offers.push({
        seller: mainProduct.seller,
        price: mainProduct.price,
        rating: mainProduct.rating ? `${mainProduct.rating}/5` : 'Trendyol Onaylı',
        isBuybox: true,
        shippingInfo: 'Hızlı Teslimat / Kargo Bedava'
      });
    }

    // 2. Gömülü State / Redux Üzerinden Diğer Satıcıları Çek
    const state = DOM.getEmbeddedJSON('otherMerchants');
    const stateMerchants = state?.product?.otherMerchants || state?.otherMerchants || [];
    if (Array.isArray(stateMerchants) && stateMerchants.length > 0) {
      stateMerchants.forEach(m => {
        const name = m.merchant?.name || m.name || m.sellerName || '';
        const price = DOM.extractNumber(m.price?.discountedPrice?.value || m.price?.sellingPrice?.value || m.price || 0);
        const rating = m.merchant?.sellerScore ? `${m.merchant.sellerScore}/10` : 'Mağaza Puanı Aktif';

        if (name && price > 0 && !offers.some(o => o.seller.toLowerCase() === name.toLowerCase())) {
          offers.push({
            seller: name,
            price: price,
            rating: rating,
            isBuybox: false,
            shippingInfo: 'Trendyol Lojistik / Standart'
          });
        }
      });
    }

    // 3. Çok Katmanlı DOM Seçicileri
    const otherMerchantEls = DOM.querySelectorAllFallback([
      '.omc-cnt .omc-item',
      '.other-merchants-box .merchant-item',
      '.pr-om-cn .pr-om-it',
      '[data-drroot="other-merchants"] > div',
      '[data-drroot="other-merchants"] .omc-item',
      '.other-merchants li',
      '.merchant-list-item',
      '.other-merchants-wrapper > div',
      '[class*="other-merchants"] > div',
      '[class*="otherMerchant"]',
      '.pr-om-cn > div'
    ]);

    otherMerchantEls.forEach(el => {
      const sellerNameEl = DOM.querySelectorFallback([
        '.omc-m-n a',
        '.omc-m-n span',
        '.merchant-name',
        '.seller-name',
        'a[href*="/magaza/"]',
        'a[href*="/satici/"]',
        'a'
      ], el);

      const priceEl = DOM.querySelectorFallback([
        '.omc-prc',
        '.prc-dsc',
        '.price',
        '[class*="discounted-price"]',
        '[class*="price"]'
      ], el);

      const scoreEl = DOM.querySelectorFallback([
        '.sl-pn',
        '.seller-score',
        '.rating-score',
        '[class*="seller-score"]'
      ], el);

      const sellerName = DOM.cleanText(sellerNameEl?.innerText || '');
      const offerPrice = DOM.extractNumber(priceEl?.innerText || 0);
      const score = DOM.cleanText(scoreEl?.innerText || 'Mağaza Puanı');

      if (sellerName && offerPrice > 0 && !offers.some(o => o.seller.toLowerCase() === sellerName.toLowerCase())) {
        offers.push({
          seller: sellerName,
          price: offerPrice,
          rating: score,
          isBuybox: false,
          shippingInfo: 'Standart Kargo'
        });
      }
    });

    return offers;
  },

  async getReviews(limit = 100) {
    const DOM = window.PazarYeriDOM;
    const reviews = [];

    // 1. JSON-LD Yorumları
    const jsonLd = DOM.getJSONLDProduct();
    if (jsonLd?.review && Array.isArray(jsonLd.review)) {
      jsonLd.review.forEach(r => {
        const text = r.reviewBody || r.description || '';
        const rating = r.reviewRating?.ratingValue || 5;
        const date = r.datePublished || '';
        if (text && text.length > 3) {
          reviews.push({ text: DOM.cleanText(text), rating, date });
        }
      });
      if (reviews.length >= 5) return reviews.slice(0, limit);
    }

    // 2. DOM Yorumları
    const commentEls = DOM.querySelectorAllFallback([
      '.rnr-com-w',
      '.comment-text',
      '.comment',
      '[class*="review-item"]',
      '[class*="comment-info"]',
      '.user-review-item',
      '.reviews-wrapper > div'
    ]);

    for (const el of commentEls) {
      if (reviews.length >= limit) break;

      const textEl = DOM.querySelectorFallback([
        '.comment-text p',
        '.comment-text',
        '.rnr-com-tx',
        '[class*="comment-text"]',
        'p'
      ], el) || el;

      const text = DOM.cleanText(textEl.innerText);
      if (!text || text.length < 3) continue;

      const starEl = DOM.querySelectorFallback([
        '.star-w',
        '.rnr-str',
        '[class*="rating-star"]',
        '.full'
      ], el);
      const rating = DOM.extractRating(starEl || el) || 5;

      const dateEl = DOM.querySelectorFallback([
        '.rnr-com-d',
        '.comment-date',
        '[class*="date"]'
      ], el);
      const date = DOM.cleanText(dateEl?.innerText || '');

      reviews.push({ text, rating, date });
    }

    return reviews;
  }
};
