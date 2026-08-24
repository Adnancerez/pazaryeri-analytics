/**
 * PazarYeri Analytics - N11 Scraping Engine
 * N11 ürün detay, JSON-LD, diğer satıcı teklifleri ve müşteri yorumları çıkarıcı.
 */

window.N11Scraper = {
  isN11() {
    return window.location.hostname.includes('n11.com');
  },

  isProductPage() {
    if (!this.isN11()) return false;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('/urun/') || path.includes('-p-') || path.includes('/p/')) {
      return true;
    }
    return !!document.querySelector('h1.proName, .unf-p-title, .nameHolder, .unf-p-detail-price, meta[property="product:price:amount"]');
  },

  getProductData() {
    if (!this.isProductPage()) return null;

    const DOM = window.PazarYeriDOM;
    const jsonLd = DOM.getJSONLDProduct();

    // 1. BAŞLIK
    let title = DOM.querySelectorFallback([
      'h1.proName',
      '.unf-p-title',
      '.nameHolder h1',
      'h1[class*="product-name"]',
      'h1'
    ])?.innerText || '';
    title = DOM.cleanText(title);

    if (!title) {
      title = DOM.getMetaContent(['meta[property="og:title"]', 'meta[name="twitter:title"]']);
      if (title && title.includes(' - n11.com')) {
        title = title.replace(' - n11.com', '').trim();
      }
    }

    if (!title) {
      title = jsonLd?.name || document.title.replace(' - n11.com', '').trim();
    }

    // 2. MARKA
    let brand = DOM.querySelectorFallback([
      '.brandName a',
      '.brandName',
      '.unf-p-detail-brand',
      '[class*="brand-name"]'
    ])?.innerText || '';
    brand = DOM.cleanText(brand);

    if (!brand) {
      brand = DOM.getMetaContent(['meta[property="product:brand"]', 'meta[itemprop="brand"]']);
    }
    if (!brand && jsonLd?.brand) {
      brand = jsonLd.brand?.name || (typeof jsonLd.brand === 'string' ? jsonLd.brand : '');
    }

    // 3. FİYAT
    let price = 0;
    const priceEl = DOM.querySelectorFallback([
      '.newPrice ins',
      '.unf-p-detail-price',
      '.priceDetail .newPrice',
      'ins[itemprop="price"]',
      '.ins-price',
      '.priceContainer .newPrice'
    ]);

    if (priceEl) {
      price = DOM.extractNumber(priceEl.innerText || priceEl.textContent);
    }

    if (!price) {
      const metaPrice = DOM.getMetaContent(['meta[property="product:price:amount"]', 'meta[itemprop="price"]']);
      if (metaPrice) price = DOM.extractNumber(metaPrice);
    }

    if (!price && jsonLd?.offers) {
      const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers[0] : jsonLd.offers;
      price = DOM.extractNumber(offers.price || offers.lowPrice || 0);
    }

    // 4. DEĞERLENDİRME PUANI
    let rating = 0;
    const ratingEl = DOM.querySelectorFallback([
      '.ratingScore',
      '.ratingHolder .rating',
      '.unf-p-rating-score',
      '.rating-stars'
    ]);
    if (ratingEl) {
      rating = DOM.extractRating(ratingEl);
    }

    if (!rating) {
      rating = DOM.extractNumber(DOM.getMetaContent(['meta[itemprop="ratingValue"]']));
    }
    if (!rating && jsonLd?.aggregateRating?.ratingValue) {
      rating = DOM.extractNumber(jsonLd.aggregateRating.ratingValue);
    }

    // 5. TOPLAM YORUM SAYISI
    let totalReviews = '';
    const reviewCountEl = DOM.querySelectorFallback([
      '.reviewNum',
      '.rating-count',
      'a[href*="#comments"]',
      '.unf-p-comment-count',
      '.total-reviews'
    ]);
    if (reviewCountEl) {
      totalReviews = DOM.cleanText(reviewCountEl.innerText.replace(/[()]/g, ''));
    }

    if (!totalReviews && jsonLd?.aggregateRating?.reviewCount) {
      totalReviews = String(jsonLd.aggregateRating.reviewCount);
    }

    // 6. SATICI MAĞAZA
    let seller = '';
    const sellerEl = DOM.querySelectorFallback([
      '.merchant-name a',
      '.unf-p-seller-name a',
      '.sallerInfo .sallerName a',
      '.sallerName',
      '.seller-name'
    ]);
    if (sellerEl) {
      seller = DOM.cleanText(sellerEl.innerText);
    }
    if (!seller) seller = 'N11 Mağazası';

    // 7. TEKNİK NİTELİKLER
    const specEls = DOM.querySelectorAllFallback([
      '.unf-prop-list-item',
      '.unf-prop-list li',
      '#unf-info tr',
      '.tabPanel table tr',
      '.attributes-list li'
    ]);
    let specs = specEls.map(el => DOM.cleanText(el.innerText)).filter(t => t.length > 2).slice(0, 8).join(' | ');
    if (!specs) {
      specs = DOM.getMetaContent(['meta[property="og:description"]', 'meta[name="description"]']);
    }

    return {
      platform: 'N11',
      url: window.location.href,
      title: title || document.title,
      brand,
      price,
      rating,
      totalReviews: totalReviews || '',
      seller,
      specs
    };
  },

  /**
   * Diğer Mağaza Teklifleri (Buybox / Alternative Offers)
   */
  getCompetitorOffers() {
    const DOM = window.PazarYeriDOM;
    const offers = [];

    // Ana Satıcı
    const mainProduct = this.getProductData();
    if (mainProduct && mainProduct.seller) {
      offers.push({
        seller: mainProduct.seller,
        price: mainProduct.price,
        rating: mainProduct.rating ? `${mainProduct.rating}/5` : 'N11 Mağazası',
        isBuybox: true,
        shippingInfo: 'Ücretsiz / Hızlı Kargo'
      });
    }

    // Diğer Mağazalar Tablosu
    const otherSellersEls = DOM.querySelectorAllFallback([
      '.other-merchants .merchant-item',
      '.shopList tr',
      '.unf-p-other-shops .shop-item',
      '.otherShopsContent tr'
    ]);

    otherSellersEls.forEach(el => {
      const sellerNameEl = DOM.querySelectorFallback([
        '.shop-name',
        '.saller-name a',
        '.seller a',
        'td.merchant',
        'a[class*="shop"]'
      ], el);

      const priceOfferEl = DOM.querySelectorFallback([
        '.price',
        '.shop-price',
        'td.price',
        'ins'
      ], el);

      const sellerName = DOM.cleanText(sellerNameEl?.innerText || '');
      const offerPrice = DOM.extractNumber(priceOfferEl?.innerText || 0);

      if (sellerName && offerPrice > 0 && !offers.some(o => o.seller.toLowerCase() === sellerName.toLowerCase())) {
        offers.push({
          seller: sellerName,
          price: offerPrice,
          rating: 'Mağaza Puanı Aktif',
          isBuybox: false,
          shippingInfo: 'Standart Teslimat'
        });
      }
    });

    return offers;
  },

  /**
   * Müşteri Yorumları
   */
  async getReviews(limit = 100) {
    const DOM = window.PazarYeriDOM;
    const reviews = [];

    // 1. JSON-LD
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

    // 2. DOM Yorum Kartları
    const reviewEls = DOM.querySelectorAllFallback([
      '.comment-item',
      '.review-item',
      '.userReview',
      '.unf-p-comment-item',
      'li.comment'
    ]);

    for (const el of reviewEls) {
      if (reviews.length >= limit) break;

      const textEl = DOM.querySelectorFallback([
        '.comment-text',
        '.comment-content',
        '.review-text',
        'p'
      ], el) || el;

      const text = DOM.cleanText(textEl.innerText);
      if (!text || text.length < 3) continue;

      const starEl = DOM.querySelectorFallback([
        '.rating-stars',
        '.star-holder',
        '[class*="star"]'
      ], el);
      const rating = DOM.extractRating(starEl || el) || 5;

      const dateEl = DOM.querySelectorFallback([
        '.comment-date',
        '.date',
        'span.time'
      ], el);
      const date = DOM.cleanText(dateEl?.innerText || '');

      reviews.push({ text, rating, date });
    }

    return reviews;
  }
};
