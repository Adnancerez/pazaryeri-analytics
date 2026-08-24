/**
 * PazarYeri Analytics - DOM Helper & Universal E-Commerce Scraper
 * Trendyol, Hepsiburada, Amazon ve N11 için çok katmanlı (Meta, JSON-LD, Next.js, DOM) veri çıkarma motoru.
 */

const PazarYeriDOM = {
  /**
   * Birden fazla CSS seçiciyi sırayla dener, ilk eşleşeni döner.
   */
  querySelectorFallback(selectors, context) {
    const ctx = context || (typeof document !== 'undefined' ? document : null);
    if (!ctx) return null;
    if (typeof selectors === 'string') selectors = [selectors];
    for (const sel of selectors) {
      try {
        const el = ctx.querySelector(sel);
        if (el) return el;
      } catch (e) {}
    }
    return null;
  },

  /**
   * Birden fazla CSS seçiciyi dener, tüm eşleşen elemanları dizi olarak döner.
   */
  querySelectorAllFallback(selectors, context) {
    const ctx = context || (typeof document !== 'undefined' ? document : null);
    if (!ctx) return [];
    if (typeof selectors === 'string') selectors = [selectors];
    for (const sel of selectors) {
      try {
        const els = ctx.querySelectorAll(sel);
        if (els && els.length > 0) return Array.from(els);
      } catch (e) {}
    }
    return [];
  },

  /**
   * Metni temizler (fazla boşlukları, satır sonlarını normalize eder).
   */
  cleanText(text) {
    if (!text) return '';
    return text
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  },

  /**
   * Meta etiketinden 'content' veya 'value' değerini okur.
   */
  getMetaContent(selectors) {
    const el = this.querySelectorFallback(selectors);
    if (!el) return '';
    return el.getAttribute('content') || el.getAttribute('value') || el.innerText || '';
  },

  /**
   * Türkiye ve Uluslararası formatlardaki fiyat metinlerini hatasız sayıya dönüştürür.
   * Örn: "14.999 TL" -> 14999, "3.899,90 TL" -> 3899.9, "14999" -> 14999, "1,499.00 USD" -> 1499.00
   */
  extractNumber(str) {
    if (typeof str === 'number') return str;
    if (!str) return 0;
    if (typeof str !== 'string') str = String(str);

    let clean = str.replace(/[^\d.,]/g, '').trim();
    if (!clean) return 0;

    // Hem nokta hem virgül varsa (Örn: 3.899,90 veya 3,899.90)
    if (clean.includes('.') && clean.includes(',')) {
      if (clean.lastIndexOf(',') > clean.lastIndexOf('.')) {
        // Türkçe format: 3.899,90 -> 3899.90
        clean = clean.replace(/\./g, '').replace(',', '.');
      } else {
        // İngilizce format: 3,899.90 -> 3899.90
        clean = clean.replace(/,/g, '');
      }
    } else if (clean.includes('.')) {
      const parts = clean.split('.');
      // Eğer noktadan sonra 3 basamak varsa binlik ayracıdır (Örn: 14.999 -> 14999)
      if (parts.length > 1 && parts[parts.length - 1].length === 3) {
        clean = clean.replace(/\./g, '');
      }
    } else if (clean.includes(',')) {
      // Virgül varsa ondalık kabul et (Örn: 3899,90 -> 3899.90)
      clean = clean.replace(',', '.');
    }

    return parseFloat(clean) || 0;
  },

  /**
   * Sayfadaki Schema.org JSON-LD yapılandırılmış verisini okur.
   */
  getJSONLDProduct() {
    if (typeof document === 'undefined') return null;
    try {
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      for (const script of scripts) {
        const raw = script.textContent || '';
        if (!raw.includes('Product') && !raw.includes('offers') && !raw.includes('price')) continue;

        const json = JSON.parse(raw);
        const list = Array.isArray(json) ? json : [json];

        for (const item of list) {
          if (item['@type'] === 'Product' || item.offers || item.aggregateRating) {
            return item;
          }
          if (item['@graph']) {
            const found = item['@graph'].find(g => g['@type'] === 'Product' || g.offers);
            if (found) return found;
          }
        }
      }
    } catch (e) {}
    return null;
  },

  /**
   * Next.js __NEXT_DATA__ veya dahili sayfa durumunu tarar.
   */
  getNextData() {
    if (typeof document === 'undefined') return null;
    try {
      const el = document.getElementById('__NEXT_DATA__');
      if (el) {
        return JSON.parse(el.textContent || '{}');
      }
    } catch (e) {}
    return null;
  },

  /**
   * Sayfa içindeki gömülü JS script taglerinden JSON objesi arar.
   */
  getEmbeddedJSON(keyword) {
    if (typeof document === 'undefined') return null;
    try {
      const scripts = document.querySelectorAll('script:not([src])');
      for (const s of scripts) {
        const text = s.textContent || '';
        if (keyword && !text.includes(keyword)) continue;

        // window.__STATE__ = { ... } formatı
        const match = text.match(/=\s*({[\s\S]*?});?$/m) || text.match(/({[\s\S]*"otherMerchants"[\s\S]*})/);
        if (match) {
          try {
            return JSON.parse(match[1]);
          } catch (e) {}
        }
      }
    } catch (e) {}
    return null;
  },

  /**
   * Yıldız puanını (1-5) CSS class, text veya attribute üzerinden çıkarır.
   */
  extractRating(element) {
    if (!element) return 0;
    
    // Style width kontrolü (örn: width: 80% -> 4 yıldız)
    const styleWidth = element.getAttribute ? (element.getAttribute('style') || '') : '';
    const widthMatch = styleWidth.match(/width:\s*(\d+)%/i);
    if (widthMatch) {
      return (parseInt(widthMatch[1], 10) / 20);
    }

    // Text içindeki sayı kontrolü (örn: "4.8", "5 Yıldız")
    const text = element.innerText || element.textContent || '';
    const match = text.match(/([1-5](?:[.,]\d+)?)/);
    if (match) {
      return parseFloat(match[1].replace(',', '.'));
    }

    // Full star class sayımı
    if (element.querySelectorAll) {
      const fullStars = element.querySelectorAll('[class*="full"], [class*="filled"], [class*="active"]');
      if (fullStars.length > 0) return fullStars.length;
    }

    return 0;
  }
};

if (typeof window !== 'undefined') {
  window.PazarYeriDOM = PazarYeriDOM;
} else if (typeof globalThis !== 'undefined') {
  globalThis.PazarYeriDOM = PazarYeriDOM;
}
