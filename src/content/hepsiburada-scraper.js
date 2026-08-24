/**
 * PazarYeri Analytics - Hepsiburada Scraping Engine
 * Hepsiburada ürün detay, JSON-LD, Meta ve yorum alanları için tam kapsamlı veri çıkarıcı.
 */

window.HepsiburadaScraper = {
  isHepsiburada() {
    return window.location.hostname.includes('hepsiburada.com');
  },

  isProductPage() {
    if (!this.isHepsiburada()) return false;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('-p-') || path.includes('-pm-') || path.includes('-yorumlari') || path.includes('/p/')) {
      return true;
    }
    // Sayfa içindeki ürün işaretçileri
    return !!document.querySelector('h1#product-name, [data-test-id="product-name"], [data-test-id="price-current-price"], [data-test-id="addToCart"], meta[property="product:price:amount"]');
  },

  getProductData() {
    if (!this.isProductPage()) return null;

    const DOM = window.PazarYeriDOM;
    const jsonLd = DOM.getJSONLDProduct();
    const nextData = DOM.getNextData();
    const productProps = nextData?.props?.pageProps?.product || nextData?.props?.pageProps?.productModel;

    // 1. BAŞLIK
    let title = DOM.getMetaContent(['meta[property="og:title"]', 'meta[name="twitter:title"]']);
    if (title && title.includes(' - Hepsiburada')) {
      title = title.replace(' - Hepsiburada', '').trim();
    }
    if (!title) {
      title = jsonLd?.name || productProps?.name || '';
    }
    if (!title) {
      const titleEl = DOM.querySelectorFallback([
        'h1#product-name',
        'h1[data-test-id="product-name"]',
        '[data-test-id="product-name"]',
        'h1[class*="product-name"]',
        'h1'
      ]);
      title = DOM.cleanText(titleEl?.innerText || document.title.replace(' - Hepsiburada', ''));
    }

    // 2. MARKA
    let brand = DOM.getMetaContent(['meta[property="product:brand"]', 'meta[itemprop="brand"]']);
    if (!brand) {
      brand = jsonLd?.brand?.name || (typeof jsonLd?.brand === 'string' ? jsonLd.brand : '') || productProps?.brand?.name || '';
    }
    if (!brand) {
      const brandEl = DOM.querySelectorFallback([
        '[data-test-id="brand-name"] a',
        '[data-test-id="brand-name"]',
        '.brand-name a',
        '[class*="brand-name"]',
        'span.brand'
      ]);
      brand = DOM.cleanText(brandEl?.innerText || '');
    }

    // 3. FİYAT (Çoklu Katman)
    let price = 0;
    // A. Meta Tag Fiyatı (En Hızlı ve Doğru)
    const metaPriceStr = DOM.getMetaContent([
      'meta[property="product:price:amount"]',
      'meta[itemprop="price"]',
      'meta[property="og:price:amount"]'
    ]);
    if (metaPriceStr) {
      price = DOM.extractNumber(metaPriceStr);
    }

    // B. JSON-LD Fiyatı
    if (!price && jsonLd?.offers) {
      const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers[0] : jsonLd.offers;
      price = DOM.extractNumber(offers.price || offers.lowPrice || 0);
    }

    // C. Next.js State Fiyatı
    if (!price && productProps?.price) {
      price = DOM.extractNumber(productProps.price.discountedPrice || productProps.price.currentPrice || productProps.price);
    }

    // D. DOM Fiyat Seçicileri
    if (!price) {
      const priceEl = DOM.querySelectorFallback([
        '[data-test-id="price-current-price"]',
        '[data-test-id="default-price"]',
        '[data-test-id="price"]',
        'div[data-test-id="price-current-price"] span',
        'span[class*="price"]',
        'div[class*="price-current"]',
        '.extra-discount-price',
        '#offering-price',
        '.price-wrapper'
      ]);
      price = DOM.extractNumber(priceEl?.innerText || '0');
    }

    // 4. DEĞERLENDİRME PUANI
    let rating = DOM.extractNumber(DOM.getMetaContent(['meta[itemprop="ratingValue"]']));
    if (!rating) {
      rating = DOM.extractNumber(jsonLd?.aggregateRating?.ratingValue || productProps?.rating || 0);
    }
    if (!rating) {
      const ratingEl = DOM.querySelectorFallback([
        '[data-test-id="rating-score"]',
        'div[class*="ratingStar"]',
        '[class*="rating-star"]',
        '.product-rating-score'
      ]);
      rating = DOM.extractRating(ratingEl);
    }

    // 5. TOPLAM YORUM SAYISI
    let totalReviews = DOM.getMetaContent(['meta[itemprop="reviewCount"]']);
    if (!totalReviews) {
      totalReviews = jsonLd?.aggregateRating?.reviewCount || productProps?.reviewCount || '';
    }
    if (!totalReviews) {
      const reviewCountEl = DOM.querySelectorFallback([
        '[data-test-id="review-count"]',
        'a[href*="-yorumlari"]',
        '[class*="comment-count"]',
        '.review-count'
      ]);
      totalReviews = DOM.cleanText(reviewCountEl?.innerText || '');
    }

    // 6. SATICI MAĞAZA (BuyBox Sahibi - Başlık altındaki ana satıcı)
    let seller = '';
    
    // A. "Satıcı:" etiketini taşıyan ana başlık altındaki bölümü ara
    if (typeof document !== 'undefined') {
      const allTextNodes = Array.from(document.querySelectorAll('div, span, p'));
      const sellerLabelEl = allTextNodes.find(el => {
        const t = el.innerText || '';
        return t.includes('Satıcı:') && t.length < 80 && !el.closest('.other-merchants-container') && !el.closest('[data-test-id="merchant-box"]');
      });

      if (sellerLabelEl) {
        const link = sellerLabelEl.querySelector('a');
        if (link) {
          seller = DOM.cleanText(link.innerText);
        } else {
          const match = sellerLabelEl.innerText.match(/Satıcı:\s*([^\n\r|]+)/i);
          if (match) {
            seller = DOM.cleanText(match[1].replace(/\d+([.,]\d+)?\s*$/, '').trim());
          }
        }
      }
    }

    // B. DOM Fallback (Sadece ana ürün alanındakiler)
    if (!seller) {
      const sellerEl = DOM.querySelectorFallback([
        '[data-test-id="seller-name"] a',
        '[data-test-id="seller-name"]',
        'span[class*="sellerName"] a',
        'span[class*="seller-name"] a',
        'div[class*="seller"] a[href*="/magaza/"]',
        'a[href*="/magaza/"]'
      ]);
      if (sellerEl) seller = DOM.cleanText(sellerEl.innerText);
    }

    if (!seller) {
      seller = productProps?.merchant?.name || jsonLd?.offers?.seller?.name || 'Hepsiburada';
    }

    // 7. TEKNİK NİTELİKLER (Specs)
    const specEls = DOM.querySelectorAllFallback([
      '#productTechSpecContainer tr',
      '[class*="technical-specifications"] tr',
      '[data-test-id="specifications-item"]',
      '.tech-spec-item',
      '.spec-item'
    ]);
    let specs = specEls.map(el => DOM.cleanText(el.innerText)).filter(Boolean).join(' | ');
    if (!specs) {
      specs = DOM.getMetaContent(['meta[property="og:description"]', 'meta[name="description"]']);
    }

    return {
      platform: 'Hepsiburada',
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
   * Hepsiburada Diğer Satıcı Teklifleri & BuyBox İstihbaratı
   */
  getCompetitorOffers() {
    const DOM = window.PazarYeriDOM;
    const offers = [];

    // 1. BuyBox Kazananı Ana Satıcı
    const mainProduct = this.getProductData();
    if (mainProduct && mainProduct.seller) {
      offers.push({
        seller: mainProduct.seller,
        price: mainProduct.price,
        rating: mainProduct.rating ? `${mainProduct.rating}/5` : 'Hepsiburada Satıcısı',
        isBuybox: true,
        shippingInfo: 'HepsiJET / Hızlı Kargo'
      });
    }

    // 2. "Ürüne git" Butonlu Kartlar Üzerinden Diğer Satıcıları Bul (En Güvenilir Yöntem)
    if (typeof document !== 'undefined') {
      const allButtons = Array.from(document.querySelectorAll('button, a'));
      const gotoButtons = allButtons.filter(el => {
        const t = (el.innerText || '').trim().toLowerCase();
        return t === 'ürüne git' || t === 'urune git' || t.includes('ürüne git');
      });

      gotoButtons.forEach(btn => {
        const card = btn.closest('div[class*="merchant"], div[class*="seller"], div[class*="item"], div:not(body)') || btn.parentElement;
        if (!card) return;

        // Mağaza Adı
        const storeLink = DOM.querySelectorFallback(['a[href*="/magaza/"]', 'a[href*="/satici/"]', '[class*="name"]', 'a', 'strong', 'span'], card);
        let sName = DOM.cleanText(storeLink?.innerText || '');
        if (sName.includes('Ürüne git')) sName = sName.replace('Ürüne git', '').trim();

        // Fiyat
        const allSpans = Array.from(card.querySelectorAll('span, div'));
        const priceEl = allSpans.find(el => {
          const txt = el.innerText || '';
          return txt.includes('TL') && /[\d.,]+\s*TL/.test(txt);
        }) || DOM.querySelectorFallback(['[data-test-id="price-current-price"]', '[class*="price"]', 'span'], card);

        const oPrice = DOM.extractNumber(priceEl?.innerText || 0);

        // Puan
        const scoreEl = DOM.querySelectorFallback(['[data-test-id="merchant-rating"]', '[class*="rating"]', '[class*="score"]'], card);
        const sScore = DOM.cleanText(scoreEl?.innerText || 'Mağaza Puanı');

        if (sName && oPrice > 0 && sName.toLowerCase() !== mainProduct?.seller?.toLowerCase() && !offers.some(o => o.seller.toLowerCase() === sName.toLowerCase())) {
          offers.push({
            seller: sName,
            price: oPrice,
            rating: sScore,
            isBuybox: false,
            shippingInfo: 'Standart Teslimat'
          });
        }
      });
    }

    // 3. Next.js State Üzerinden Diğer Satıcılar
    const nextData = DOM.getNextData();
    const productProps = nextData?.props?.pageProps?.product || nextData?.props?.pageProps?.productModel;
    const otherMerchants = productProps?.otherMerchants || productProps?.allMerchants || productProps?.listings || [];

    if (Array.isArray(otherMerchants) && otherMerchants.length > 0) {
      otherMerchants.forEach(m => {
        const name = m.merchantName || m.merchant?.name || m.name || '';
        const price = DOM.extractNumber(m.price?.discountedPrice || m.price?.currentPrice || m.price || 0);
        const rating = m.merchantRating ? `${m.merchantRating}/10` : 'Mağaza Puanı Aktif';

        if (name && price > 0 && name.toLowerCase() !== mainProduct?.seller?.toLowerCase() && !offers.some(o => o.seller.toLowerCase() === name.toLowerCase())) {
          offers.push({
            seller: name,
            price: price,
            rating: rating,
            isBuybox: false,
            shippingInfo: 'Standart Teslimat'
          });
        }
      });
    }

    // 4. Standart DOM Seçicileri
    const otherMerchantEls = DOM.querySelectorAllFallback([
      '[data-test-id="merchant-box"]',
      '.merchant-list-item',
      '.other-merchants-container > div',
      '[class*="MerchantBox"]',
      'table.merchant-list tbody tr',
      '[class*="merchantList"] > div',
      '[class*="merchantCard"]',
      '[data-test-id="other-merchant-item"]'
    ]);

    otherMerchantEls.forEach(el => {
      const sellerNameEl = DOM.querySelectorFallback([
        '[data-test-id="merchant-name"] a',
        '[data-test-id="merchant-name"]',
        '.merchant-name a',
        '.merchant-name',
        'a[href*="/magaza/"]',
        'a[href*="/satici/"]',
        'a'
      ], el);

      const priceEl = DOM.querySelectorFallback([
        '[data-test-id="price-current-price"]',
        '.price-current-price',
        '.price',
        'span[class*="price"]',
        '[class*="discountPrice"]'
      ], el);

      const scoreEl = DOM.querySelectorFallback([
        '[data-test-id="merchant-rating"]',
        '.merchant-rating',
        '.rating-score',
        '[class*="rating"]'
      ], el);

      const sellerName = DOM.cleanText(sellerNameEl?.innerText || '');
      const offerPrice = DOM.extractNumber(priceEl?.innerText || 0);
      const score = DOM.cleanText(scoreEl?.innerText || 'Mağaza Puanı');

      if (sellerName && offerPrice > 0 && sellerName.toLowerCase() !== mainProduct?.seller?.toLowerCase() && !offers.some(o => o.seller.toLowerCase() === sellerName.toLowerCase())) {
        offers.push({
          seller: sellerName,
          price: offerPrice,
          rating: score,
          isBuybox: false,
          shippingInfo: 'Standart Teslimat'
        });
      }
    });

    return offers;
  },

  /**
   * Müşteri yorumlarını sayfadan, JSON-LD'den ve DOM kartlarından çeker.
   */
  async getReviews(limit = 100) {
    const DOM = window.PazarYeriDOM;
    const reviews = [];

    // 1. JSON-LD içindeki yorumlar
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
      '[data-test-id="review-card"]',
      '[class*="hermes-ReviewCard"]',
      '[class*="ReviewCard"]',
      '[class*="review-item"]',
      '[itemprop="review"]',
      '.comment-item',
      '.review-card',
      '[class*="user-review"]',
      'div[class*="reviewContent"]'
    ]);

    for (const el of reviewEls) {
      if (reviews.length >= limit) break;

      const textEl = DOM.querySelectorFallback([
        '[itemprop="description"]',
        '[class*="review-text"]',
        'span[class*="comment"]',
        'p[class*="content"]',
        'p'
      ], el) || el;

      const text = DOM.cleanText(textEl.innerText);
      if (!text || text.length < 3) continue;

      const starEl = DOM.querySelectorFallback([
        '[class*="star"]',
        '[class*="rating"]'
      ], el);
      const rating = DOM.extractRating(starEl || el) || 5;

      const dateEl = DOM.querySelectorFallback([
        '[class*="date"]',
        'span[class*="time"]'
      ], el);
      const date = DOM.cleanText(dateEl?.innerText || '');

      reviews.push({ text, rating, date });
    }

    return reviews;
  }
};
