/**
 * PazarYeri Analytics - In-Page Floating HUD Assistant
 * Ürün sayfalarında izole Shadow DOM ile sağ altta hızlı BuyBox ve istihbarat widget'ı.
 */

window.PazarYeriHUD = {
  container: null,
  shadowRoot: null,
  isMinimized: false,

  init() {
    // Sayfa açılışında ve SPA geçişlerinde enjekte et
    setTimeout(() => {
      this.checkAndInject();
    }, 1000);

    // SPA URL Değişim Dinleyicisi
    let lastUrl = location.href;
    new MutationObserver(() => {
      const currentUrl = location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        setTimeout(() => this.checkAndInject(), 1200);
      }
    }).observe(document, { subtree: true, childList: true });

    // Runtime Mesaj Dinleyicisi
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.action === 'PAGE_NAVIGATED') {
        setTimeout(() => this.checkAndInject(), 1200);
      }
    });
  },

  checkAndInject() {
    let productData = null;
    let offers = [];

    if (window.TrendyolScraper && window.TrendyolScraper.isProductPage()) {
      productData = window.TrendyolScraper.getProductData();
      offers = window.TrendyolScraper.getCompetitorOffers ? window.TrendyolScraper.getCompetitorOffers() : [];
    } else if (window.HepsiburadaScraper && window.HepsiburadaScraper.isProductPage()) {
      productData = window.HepsiburadaScraper.getProductData();
      offers = window.HepsiburadaScraper.getCompetitorOffers ? window.HepsiburadaScraper.getCompetitorOffers() : [];
    } else if (window.AmazonScraper && window.AmazonScraper.isProductPage()) {
      productData = window.AmazonScraper.getProductData();
      offers = window.AmazonScraper.getCompetitorOffers ? window.AmazonScraper.getCompetitorOffers() : [];
    } else if (window.N11Scraper && window.N11Scraper.isProductPage()) {
      productData = window.N11Scraper.getProductData();
      offers = window.N11Scraper.getCompetitorOffers ? window.N11Scraper.getCompetitorOffers() : [];
    }

    if (!productData || !productData.price) {
      if (this.container) {
        this.container.remove();
        this.container = null;
      }
      return;
    }

    this.renderHUD(productData, offers);
  },

  renderHUD(productData, offers) {
    const existing = document.getElementById('pazaryeri-hud-host');
    if (existing) {
      existing.remove();
    }

    this.container = document.createElement('div');
    this.container.id = 'pazaryeri-hud-host';
    this.container.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    this.shadowRoot = this.container.attachShadow({ mode: 'open' });

    const otherSellersCount = offers.length > 1 ? offers.length - 1 : 0;
    const buyboxOffer = offers.find(o => o.isBuybox) || { seller: productData.seller, price: productData.price };

    const style = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      .hud-card {
        width: 280px;
        background: #0f172a;
        color: #ffffff;
        border-radius: 12px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
        border: 1px solid #334155;
        overflow: hidden;
        animation: slideUp 0.25s ease-out;
        font-size: 12px;
      }
      @keyframes slideUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .hud-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        background: #1e293b;
        border-bottom: 1px solid #334155;
      }
      .brand-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .brand-badge {
        background: #2563eb;
        color: #fff;
        font-weight: 800;
        font-size: 10px;
        padding: 2px 5px;
        border-radius: 4px;
      }
      .brand-title {
        font-size: 11.5px;
        font-weight: 700;
        color: #f8fafc;
      }
      .hud-actions {
        display: flex;
        gap: 4px;
      }
      .btn-hud-icon {
        background: transparent;
        border: none;
        color: #94a3b8;
        cursor: pointer;
        font-size: 13px;
        padding: 2px 5px;
        border-radius: 4px;
      }
      .btn-hud-icon:hover {
        background: #334155;
        color: #fff;
      }
      .hud-body {
        padding: 12px;
      }
      .buybox-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .price-big {
        font-size: 18px;
        font-weight: 800;
        color: #38bdf8;
      }
      .buybox-badge {
        background: #065f46;
        color: #6ee7b7;
        font-size: 10px;
        font-weight: 700;
        padding: 3px 6px;
        border-radius: 4px;
        border: 1px solid #059669;
      }
      .seller-text {
        font-size: 11.5px;
        color: #cbd5e1;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .competitor-info {
        background: #1e293b;
        padding: 6px 8px;
        border-radius: 6px;
        font-size: 11px;
        color: #94a3b8;
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;
      }
      .btn-open-panel {
        width: 100%;
        background: #2563eb;
        color: #fff;
        border: none;
        padding: 8px;
        border-radius: 6px;
        font-weight: 600;
        font-size: 11.5px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background 0.15s;
      }
      .btn-open-panel:hover {
        background: #1d4ed8;
      }
      .hud-pill {
        background: #0f172a;
        color: #38bdf8;
        border: 1px solid #334155;
        border-radius: 20px;
        padding: 8px 14px;
        font-weight: 700;
        font-size: 12px;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .hud-pill:hover {
        background: #1e293b;
      }
    `;

    this.shadowRoot.innerHTML = `
      <style>${style}</style>
      <div id="hud-full" class="hud-card" style="display: ${this.isMinimized ? 'none' : 'block'};">
        <div class="hud-header">
          <div class="brand-row">
            <span class="brand-badge">PA</span>
            <span class="brand-title">PazarYeri Analytics</span>
          </div>
          <div class="hud-actions">
            <button id="btn-minimize" class="btn-hud-icon" title="Küçült">−</button>
            <button id="btn-close" class="btn-hud-icon" title="Kapat">×</button>
          </div>
        </div>
        <div class="hud-body">
          <div class="buybox-row">
            <span class="price-big">${productData.price ? `${productData.price.toLocaleString('tr-TR')} TL` : '-- TL'}</span>
            <span class="buybox-badge">🏆 BuyBox Sahibi</span>
          </div>
          <div class="seller-text">
            <span>Mağaza:</span>
            <strong style="color:#fff;">${buyboxOffer.seller || productData.seller || 'Mevcut Satıcı'}</strong>
          </div>
          <div class="competitor-info">
            <span>Diğer Teklifler:</span>
            <strong style="color:${otherSellersCount > 0 ? '#f59e0b' : '#34d399'};">
              ${otherSellersCount > 0 ? `${otherSellersCount} Rakip Mağaza` : 'Tek Satıcı (Özel)'}
            </strong>
          </div>
          <button id="btn-open-sidepanel" class="btn-open-panel">
            <span>📊 İstihbarat Panelini Aç</span>
          </button>
        </div>
      </div>
      <div id="hud-pill" class="hud-pill" style="display: ${this.isMinimized ? 'flex' : 'none'};">
        <span>📊 PA: ${productData.price ? `${productData.price.toLocaleString('tr-TR')} TL` : 'Analiz'}</span>
      </div>
    `;

    document.body.appendChild(this.container);

    // Olay Dinleyicileri
    const fullCard = this.shadowRoot.getElementById('hud-full');
    const pill = this.shadowRoot.getElementById('hud-pill');
    const btnMinimize = this.shadowRoot.getElementById('btn-minimize');
    const btnClose = this.shadowRoot.getElementById('btn-close');
    const btnOpen = this.shadowRoot.getElementById('btn-open-sidepanel');

    btnMinimize?.addEventListener('click', () => {
      fullCard.style.display = 'none';
      pill.style.display = 'flex';
      this.isMinimized = true;
    });

    pill?.addEventListener('click', () => {
      pill.style.display = 'none';
      fullCard.style.display = 'block';
      this.isMinimized = false;
    });

    btnClose?.addEventListener('click', () => {
      this.container.remove();
      this.container = null;
    });

    btnOpen?.addEventListener('click', () => {
      chrome.runtime.sendMessage({ action: 'OPEN_SIDEPANEL' }, () => {});
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.PazarYeriHUD.init());
} else {
  window.PazarYeriHUD.init();
}
