/**
 * PazarYeri Analytics - Amazon.com.tr Scraping Engine
 * Amazon Türkiye ürün detay, çok katmanlı JSON-LD, BuyBox teklifleri ve müşteri yorumları çıkarıcı.
 */

window.AmazonScraper = {
  isAmazon() {
    return window.location.hostname.includes('amazon.com.tr') || window.location.hostname.includes('amazon.');
  },

  isProductPage() {
    if (!this.isAmazon()) return false;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('/dp/') || path.includes('/gp/product/') || path.includes('/d/') || path.includes('/product-reviews/')) {
      return true;
    }
    return !!document.querySelector('#productTitle, #dp, #centerCol, #corePriceDisplay_desktop_feature_div, #bylineInfo');
  },

  getProductData() {
    if (!this.isProductPage()) return null;

    const DOM = window.PazarYeriDOM;
    const jsonLd = DOM.getJSONLDProduct();

    // 1. BAŞLIK
    let title = DOM.querySelectorFallback(['#productTitle', '#title', 'h1#title span'])?.innerText || '';
    title = DOM.cleanText(title);

    if (!title) {
      title = DOM.getMetaContent(['meta[property="og:title"]', 'meta[name="title"]', 'meta[name="twitter:title"]']);
      if (title && title.includes(' : Amazon.com.tr:')) {
        title = title.split(' : Amazon.com.tr:')[0].trim();
      }
    }

    if (!title) {
      title = jsonLd?.name || document.title.replace(/ : Amazon\.com\.tr.*$/, '').trim();
    }

    // 2. MARKA
    let brand = DOM.querySelectorFallback([
      '#bylineInfo',
      'a#bylineInfo',
      '#brand',
      'tr.po-brand .po-break-word',
      '.po-brand span.a-size-base',
      '#productOverview_feature_div tr.po-brand td.a-span9 span'
    ])?.innerText || '';
    
    brand = DOM.cleanText(brand.replace(/^(Marka|Brand|Ziyaret Et:|Mağazayı Ziyaret Et:)\s*/i, ''));
    if (!brand) {
      brand = DOM.getMetaContent(['meta[property="product:brand"]', 'meta[name="brand"]']);
    }
    if (!brand && jsonLd?.brand) {
      brand = jsonLd.brand?.name || (typeof jsonLd.brand === 'string' ? jsonLd.brand : '');
    }

    // 3. FİYAT
    let price = 0;
    const priceEl = DOM.querySelectorFallback([
      '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen',
      '#corePrice_feature_div .a-price .a-offscreen',
      '.apexPriceToPay .a-offscreen',
      '#priceblock_ourprice',
      '#priceblock_dealprice',
      '#price_inside_buybox',
      '.priceToPay .a-offscreen',
      '#tp_price_block_total_price_ww .a-offscreen',
      '#corePriceDisplay_desktop_feature_div .a-price-whole'
    ]);

    if (priceEl) {
      price = DOM.extractNumber(priceEl.innerText || priceEl.textContent);
    }

    if (!price) {
      const metaPrice = DOM.getMetaContent(['meta[property="product:price:amount"]', 'meta[name="price"]']);
      if (metaPrice) price = DOM.extractNumber(metaPrice);
    }

    if (!price && jsonLd?.offers) {
      const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers[0] : jsonLd.offers;
      price = DOM.extractNumber(offers.price || offers.lowPrice || 0);
    }

    // 4. DEĞERLENDİRME PUANI
    let rating = 0;
    const ratingEl = DOM.querySelectorFallback([
      '#acrPopover span.a-icon-alt',
      'span[data-hook="rating-out-of-text"]',
      '#averageCustomerReviews .a-icon-alt',
      '#cm-cr-dp-review-header .a-icon-alt'
    ]);
    if (ratingEl) {
      rating = DOM.extractRating(ratingEl);
    }

    if (!rating) {
      rating = DOM.extractNumber(jsonLd?.aggregateRating?.ratingValue || 0);
    }

    // 5. TOPLAM YORUM SAYISI
    let totalReviews = '';
    const reviewCountEl = DOM.querySelectorFallback([
      '#acrCustomerReviewText',
      '#averageCustomerReviews #acrCustomerReviewText',
      '[data-hook="total-review-count"]',
      '#cm-cr-dp-review-header'
    ]);
    if (reviewCountEl) {
      totalReviews = DOM.cleanText(reviewCountEl.innerText);
    }

    if (!totalReviews && jsonLd?.aggregateRating?.reviewCount) {
      totalReviews = String(jsonLd.aggregateRating.reviewCount);
    }

    // 6. SATICI MAĞAZA (BuyBox Sahibi)
    let seller = '';
    const sellerEl = DOM.querySelectorFallback([
      '#sellerProfileTriggerId',
      '#tabular-buybox .tabular-buybox-text a',
      '#merchant-info a',
      '#merchant-info',
      '#tabular-buybox .tabular-buybox-text',
      '#shipsFromSoldBy_feature_div'
    ]);
    if (sellerEl) {
      seller = DOM.cleanText(sellerEl.innerText);
      if (seller.includes('Satıcı:')) {
        seller = DOM.cleanText(seller.split('Satıcı:')[1]?.split('Gönderici:')[0] || seller);
      }
    }
    if (!seller) seller = 'Amazon.com.tr';

    // 7. TEKNİK NİTELİKLER (Bullet points & Specs)
    const bulletEls = DOM.querySelectorAllFallback([
      '#feature-bullets ul li span.a-list-item',
      '#productOverview_feature_div tr',
      '#technicalSpecifications_section_1 tr'
    ]);
    let specs = bulletEls.map(el => DOM.cleanText(el.innerText)).filter(t => t.length > 3).slice(0, 8).join(' | ');
    if (!specs) {
      specs = DOM.getMetaContent(['meta[property="og:description"]', 'meta[name="description"]']);
    }

    return {
      platform: 'Amazon.com.tr',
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
   * Rakip Satıcı Teklifleri & BuyBox İstihbaratı
   */
  getCompetitorOffers() {
    const DOM = window.PazarYeriDOM;
    const offers = [];

    // BuyBox Kazananı
    const mainProduct = this.getProductData();
    if (mainProduct && mainProduct.seller) {
      offers.push({
        seller: mainProduct.seller,
        price: mainProduct.price,
        rating: mainProduct.rating ? `${mainProduct.rating}/5` : '5.0',
        isBuybox: true,
        shippingInfo: 'Amazon Lojistik / Prime Uyumlu'
      });
    }

    // Diğer Satıcılar (Amazon BuyBox Altı veya OLP)
    const otherSellersEls = DOM.querySelectorAllFallback([
      '#olpLinkWidget_feature_div .a-box',
      '#moreBuyingChoices_feature_div .a-box',
      '#mbc-all-offers .a-box',
      '.all-offers-display .a-section',
      '#aod-offer-list .aod-offer',
      '#aod-offer',
      '#olp-upd-new-used .a-box',
      'div[id*="olpLinkWidget"]'
    ]);

    otherSellersEls.forEach(el => {
      const sellerNameEl = DOM.querySelectorFallback([
        '#aod-offer-soldBy a',
        '.a-size-small.a-color-base',
        '.mbcMerchantName',
        'a[href*="seller="]',
        'span.a-size-small',
        'a'
      ], el);

      const priceOfferEl = DOM.querySelectorFallback([
        '.a-price .a-offscreen',
        'span.a-price-whole',
        '.a-color-price',
        '.a-price'
      ], el);

      const sellerName = DOM.cleanText(sellerNameEl?.innerText || 'Diğer Amazon Satıcısı');
      const offerPrice = DOM.extractNumber(priceOfferEl?.innerText || priceOfferEl?.textContent || 0);

      if (sellerName && offerPrice > 0 && !offers.some(o => o.seller.toLowerCase() === sellerName.toLowerCase())) {
        offers.push({
          seller: sellerName,
          price: offerPrice,
          rating: 'Puan Belirtilmedi',
          isBuybox: false,
          shippingInfo: 'Standart Teslimat'
        });
      }
    });

    // Eğer DOM'da kartlar henüz açılmadıysa ama OLP widget'ında diğer satıcı özeti varsa
    if (offers.length === 1) {
      const olpWidgetText = DOM.querySelectorFallback(['#olpLinkWidget_feature_div', '#moreBuyingChoices_feature_div'])?.innerText || '';
      const matchOffers = olpWidgetText.match(/(\d+)\s*(?:yeni|farklı)\s*teklif/i);
      const matchPrice = olpWidgetText.match(/([\d.,]+)\s*TL/i);
      if (matchOffers && matchPrice) {
        const count = matchOffers[1];
        const minPrice = DOM.extractNumber(matchPrice[1]);
        offers.push({
          seller: `Diğer Mağazalar (${count} Teklif)`,
          price: minPrice,
          rating: 'Piyasa Teklifi',
          isBuybox: false,
          shippingInfo: 'Pazar Yeri Gönderimi'
        });
      }
    }

    return offers;
  },

  /**
   * Amazon Müşteri Yorumlarını Toplar.
   */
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

    // 2. DOM Yorum Kartları
    const reviewEls = DOM.querySelectorAllFallback([
      '#cm-cr-dp-review-list .review',
      'div[data-hook="review"]',
      '.review-views .review',
      '#customerReviews .review'
    ]);

    for (const el of reviewEls) {
      if (reviews.length >= limit) break;

      const textEl = DOM.querySelectorFallback([
        'span[data-hook="review-body"] span',
        '.review-text-content span',
        '.review-text',
        '[data-hook="review-collapsed"]'
      ], el) || el;

      const text = DOM.cleanText(textEl.innerText);
      if (!text || text.length < 3) continue;

      const starEl = DOM.querySelectorFallback([
        'i[data-hook="review-star-rating"] span.a-icon-alt',
        'i[data-hook="cmps-review-star-rating"] span.a-icon-alt',
        '.a-icon-alt'
      ], el);
      const rating = DOM.extractRating(starEl || el) || 5;

      const dateEl = DOM.querySelectorFallback([
        'span[data-hook="review-date"]',
        '.review-date'
      ], el);
      const date = DOM.cleanText(dateEl?.innerText || '');

      reviews.push({ text, rating, date });
    }

    return reviews;
  }
};
