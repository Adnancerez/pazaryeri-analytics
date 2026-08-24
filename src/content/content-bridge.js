/**
 * PazarYeri Analytics - Content Bridge
 * SidePanel ile sayfa içerik kazıyıcıları (Trendyol, Hepsiburada, Amazon, N11) arasındaki mesajlaşma köprüsü.
 */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { action, data } = message;

  if (action === 'PING') {
    sendResponse({ status: 'PONG', ready: true });
    return true;
  }

  // 1. Ürün Verilerini Al
  if (action === 'GET_PAGE_DATA') {
    let productData = null;

    if (window.TrendyolScraper && window.TrendyolScraper.isProductPage()) {
      productData = window.TrendyolScraper.getProductData();
    } else if (window.HepsiburadaScraper && window.HepsiburadaScraper.isProductPage()) {
      productData = window.HepsiburadaScraper.getProductData();
    } else if (window.AmazonScraper && window.AmazonScraper.isProductPage()) {
      productData = window.AmazonScraper.getProductData();
    } else if (window.N11Scraper && window.N11Scraper.isProductPage()) {
      productData = window.N11Scraper.getProductData();
    }

    // Eğer özel kazıyıcılar tetiklenmediyse genel meta katmanından çek
    if (!productData || !productData.price) {
      const DOM = window.PazarYeriDOM;
      const jsonLd = DOM ? DOM.getJSONLDProduct() : null;

      let title = DOM ? DOM.getMetaContent(['meta[property="og:title"]', 'meta[name="twitter:title"]']) : '';
      if (!title) title = document.title;

      let price = DOM ? DOM.extractNumber(DOM.getMetaContent([
        'meta[property="product:price:amount"]',
        'meta[itemprop="price"]',
        'meta[property="og:price:amount"]'
      ])) : 0;

      if (!price && jsonLd?.offers) {
        const offers = Array.isArray(jsonLd.offers) ? jsonLd.offers[0] : jsonLd.offers;
        price = DOM ? DOM.extractNumber(offers.price || offers.lowPrice || 0) : 0;
      }

      let brand = DOM ? DOM.getMetaContent(['meta[property="product:brand"]', 'meta[itemprop="brand"]']) : '';
      if (!brand && jsonLd?.brand) {
        brand = jsonLd.brand?.name || (typeof jsonLd.brand === 'string' ? jsonLd.brand : '');
      }

      let rating = DOM ? DOM.extractNumber(DOM.getMetaContent(['meta[itemprop="ratingValue"]'])) : 0;
      if (!rating && jsonLd?.aggregateRating) {
        rating = DOM ? DOM.extractNumber(jsonLd.aggregateRating.ratingValue || 0) : 0;
      }

      let totalReviews = DOM ? DOM.getMetaContent(['meta[itemprop="reviewCount"]']) : '';
      if (!totalReviews && jsonLd?.aggregateRating) {
        totalReviews = jsonLd.aggregateRating.reviewCount ? String(jsonLd.aggregateRating.reviewCount) : '';
      }

      let specs = DOM ? DOM.getMetaContent(['meta[property="og:description"]', 'meta[name="description"]']) : '';

      const hostname = window.location.hostname;
      const platform = hostname.includes('amazon') ? 'Amazon.com.tr' :
                       hostname.includes('n11') ? 'N11' :
                       hostname.includes('hepsiburada') ? 'Hepsiburada' :
                       hostname.includes('trendyol') ? 'Trendyol' : 'Pazar Yeri';

      productData = {
        platform: productData?.platform || platform,
        url: window.location.href,
        title: productData?.title || title,
        brand: productData?.brand || brand,
        price: price || productData?.price || 0,
        rating: rating || productData?.rating || 0,
        totalReviews: totalReviews || productData?.totalReviews || '',
        seller: productData?.seller || '',
        specs: productData?.specs || specs
      };
    }

    sendResponse({ success: true, productData });
    return true;
  }

  // 2. Rakip Satıcı Teklifleri ve Fiyat Karşılaştırması
  if (action === 'GET_COMPETITOR_DATA') {
    let offers = [];

    if (window.TrendyolScraper && window.TrendyolScraper.isProductPage() && window.TrendyolScraper.getCompetitorOffers) {
      offers = window.TrendyolScraper.getCompetitorOffers();
    } else if (window.HepsiburadaScraper && window.HepsiburadaScraper.isProductPage() && window.HepsiburadaScraper.getCompetitorOffers) {
      offers = window.HepsiburadaScraper.getCompetitorOffers();
    } else if (window.AmazonScraper && window.AmazonScraper.isProductPage() && window.AmazonScraper.getCompetitorOffers) {
      offers = window.AmazonScraper.getCompetitorOffers();
    } else if (window.N11Scraper && window.N11Scraper.isProductPage() && window.N11Scraper.getCompetitorOffers) {
      offers = window.N11Scraper.getCompetitorOffers();
    }

    sendResponse({ success: true, offers, count: offers.length });
    return true;
  }

  // 3. Müşteri Yorumlarını Topla
  if (action === 'SCRAPE_REVIEWS') {
    const limit = data?.limit || 100;

    (async () => {
      let reviews = [];
      if (window.TrendyolScraper && window.TrendyolScraper.isProductPage()) {
        reviews = await window.TrendyolScraper.getReviews(limit);
      } else if (window.HepsiburadaScraper && window.HepsiburadaScraper.isProductPage()) {
        reviews = await window.HepsiburadaScraper.getReviews(limit);
      } else if (window.AmazonScraper && window.AmazonScraper.isProductPage()) {
        reviews = await window.AmazonScraper.getReviews(limit);
      } else if (window.N11Scraper && window.N11Scraper.isProductPage()) {
        reviews = await window.N11Scraper.getReviews(limit);
      }

      // Genel DOM arama yedeği
      if (reviews.length === 0 && window.PazarYeriDOM) {
        const DOM = window.PazarYeriDOM;
        const fallbackCards = DOM.querySelectorAllFallback([
          '[class*="review-item"]',
          '[class*="ReviewCard"]',
          '[class*="comment"]',
          '[data-test-id*="review"]',
          '[itemprop="review"]',
          'div[data-hook="review"]'
        ]);

        for (const el of fallbackCards) {
          if (reviews.length >= limit) break;
          const text = DOM.cleanText(el.innerText);
          if (text && text.length > 5 && !text.includes('Yorum Yap')) {
            const rating = DOM.extractRating(el) || 5;
            reviews.push({ text, rating, date: '' });
          }
        }
      }

      sendResponse({ success: true, reviews, count: reviews.length });
    })();

    return true;
  }

  // 4. Kategori & Arama Listeleme Ürünlerini Topla (Toplu Karşılaştırma)
  if (action === 'GET_CATEGORY_PRODUCTS') {
    const limit = data?.limit || 10;
    let products = [];

    if (window.CategoryScraper && window.CategoryScraper.isListingPage()) {
      products = window.CategoryScraper.getListingProducts(limit);
    }

    sendResponse({
      success: true,
      isListing: window.CategoryScraper ? window.CategoryScraper.isListingPage() : false,
      products,
      count: products.length
    });
    return true;
  }

  return false;
});
