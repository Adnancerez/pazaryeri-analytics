/**
 * PazarYeri AI - Storage Utility
 * chrome.storage.local için güvenli, tip korumalı sarmalayıcı, analiz arşivi ve ürün izleme listesi (Watchlist).
 */

const STORAGE_KEYS = {
  GEMINI_API_KEY: 'pazaryeri_gemini_api_key',
  LICENSE_KEY: 'pazaryeri_license_key',
  IS_PRO: 'pazaryeri_is_pro',
  PRO_EXPIRES_AT: 'pazaryeri_pro_expires_at',
  DAILY_USAGE: 'pazaryeri_daily_usage',
  SETTINGS: 'pazaryeri_settings',
  SAVED_ANALYSES: 'pazaryeri_saved_analyses',
  WATCHLIST: 'pazaryeri_watchlist'
};

const DEFAULT_SETTINGS = {
  model: 'gemini-3.6-flash',
  language: 'tr',
  autoInjectReplies: true,
  maxReviewsToAnalyze: 150,
  replyTone: 'professional' // 'professional', 'warm', 'persuasive'
};

export const StorageService = {
  async get(key, defaultValue = null) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        const result = await chrome.storage.local.get([key]);
        return result[key] !== undefined ? result[key] : defaultValue;
      }
      if (typeof localStorage !== 'undefined') {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      }
      return defaultValue;
    } catch (err) {
      console.error(`[StorageService.get] Error reading ${key}:`, err);
      return defaultValue;
    }
  },

  async set(key, value) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        await chrome.storage.local.set({ [key]: value });
        return true;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      }
      return false;
    } catch (err) {
      console.error(`[StorageService.set] Error writing ${key}:`, err);
      return false;
    }
  },

  async remove(key) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        await chrome.storage.local.remove([key]);
        return true;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
        return true;
      }
      return false;
    } catch (err) {
      console.error(`[StorageService.remove] Error removing ${key}:`, err);
      return false;
    }
  },

  // API Key Metotları
  async getApiKey() {
    return (await this.get(STORAGE_KEYS.GEMINI_API_KEY, '')).trim();
  },

  async setApiKey(key) {
    return await this.set(STORAGE_KEYS.GEMINI_API_KEY, key.trim());
  },

  // Lisans & Pro Durumu
  async getLicenseInfo() {
    const isPro = await this.get(STORAGE_KEYS.IS_PRO, false);
    const licenseKey = await this.get(STORAGE_KEYS.LICENSE_KEY, '');
    const expiresAt = await this.get(STORAGE_KEYS.PRO_EXPIRES_AT, null);
    return { isPro, licenseKey, expiresAt };
  },

  async setLicense(key, isPro = true, expiresAt = null) {
    await this.set(STORAGE_KEYS.LICENSE_KEY, key);
    await this.set(STORAGE_KEYS.IS_PRO, isPro);
    await this.set(STORAGE_KEYS.PRO_EXPIRES_AT, expiresAt);
  },

  // Günlük Kota Takibi (Free Tier: Günde 3 Analiz)
  async getDailyUsage() {
    const today = new Date().toISOString().split('T')[0];
    const data = await this.get(STORAGE_KEYS.DAILY_USAGE, { date: today, count: 0 });
    
    if (data.date !== today) {
      return { date: today, count: 0 };
    }
    return data;
  },

  async incrementDailyUsage() {
    const today = new Date().toISOString().split('T')[0];
    const current = await this.getDailyUsage();
    const newUsage = {
      date: today,
      count: (current.date === today ? current.count : 0) + 1
    };
    await this.set(STORAGE_KEYS.DAILY_USAGE, newUsage);
    return newUsage;
  },

  // Ayarlar
  async getSettings() {
    const settings = await this.get(STORAGE_KEYS.SETTINGS, {});
    return { ...DEFAULT_SETTINGS, ...settings };
  },

  async updateSettings(newSettings) {
    const current = await this.getSettings();
    const merged = { ...current, ...newSettings };
    await this.set(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  // Analiz Geçmişi & Arşivleme (History Archive)
  async getAnalysisHistory() {
    const history = await this.get(STORAGE_KEYS.SAVED_ANALYSES, []);
    return Array.isArray(history) ? history : [];
  },

  async saveAnalysisToHistory(record) {
    try {
      const history = await this.getAnalysisHistory();
      const newEntry = {
        id: record.id || `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: record.timestamp || Date.now(),
        dateFormatted: record.dateFormatted || new Date().toLocaleString('tr-TR'),
        platform: record.platform || record.productData?.platform || 'Pazar Yeri',
        title: record.title || record.productData?.title || 'Ürün Analizi',
        brand: record.brand || record.productData?.brand || '',
        price: record.price || record.productData?.price || 0,
        rating: record.rating || record.productData?.rating || 'N/A',
        analysisType: record.analysisType || 'review', // 'review' | 'competitor'
        analysisResult: record.analysisResult || null,
        productData: record.productData || null,
        competitorData: record.competitorData || null
      };

      // En son yapılan en başa gelsin, maksimum 50 kayıt tutulsun
      const updated = [newEntry, ...history.filter(h => h.id !== newEntry.id)].slice(0, 50);
      await this.set(STORAGE_KEYS.SAVED_ANALYSES, updated);
      return newEntry;
    } catch (err) {
      console.error('[StorageService.saveAnalysisToHistory] Hata:', err);
      return null;
    }
  },

  async deleteHistoryItem(id) {
    const history = await this.getAnalysisHistory();
    const filtered = history.filter(h => h.id !== id);
    await this.set(STORAGE_KEYS.SAVED_ANALYSES, filtered);
    return filtered;
  },

  async clearHistory() {
    await this.set(STORAGE_KEYS.SAVED_ANALYSES, []);
    return [];
  },

  // Ürün İzleme Listesi & Fiyat Takipçisi (Watchlist)
  async getWatchlist() {
    const list = await this.get(STORAGE_KEYS.WATCHLIST, []);
    return Array.isArray(list) ? list : [];
  },

  async isProductInWatchlist(url) {
    if (!url) return false;
    const list = await this.getWatchlist();
    return list.some(item => item.url === url);
  },

  async addToWatchlist(product) {
    if (!product || !product.url) return null;
    const list = await this.getWatchlist();
    const existing = list.find(item => item.url === product.url);

    const price = Number(product.price || 0);
    const initialHistory = [{
      timestamp: Date.now(),
      dateFormatted: new Date().toLocaleString('tr-TR'),
      price: price,
      seller: product.seller || '',
      isBuybox: true
    }];

    if (existing) {
      return existing;
    }

    const newItem = {
      id: `watch_${Date.now()}_${Math.random().toString(36).substr(2, 7)}`,
      url: product.url,
      title: product.title || 'İzlenen Ürün',
      brand: product.brand || '',
      platform: product.platform || 'Pazar Yeri',
      currentPrice: price,
      initialPrice: price,
      minPrice: price,
      maxPrice: price,
      seller: product.seller || '',
      rating: product.rating || 'N/A',
      addedAt: new Date().toLocaleString('tr-TR'),
      priceHistory: initialHistory
    };

    const updated = [newItem, ...list];
    await this.set(STORAGE_KEYS.WATCHLIST, updated);
    return newItem;
  },

  async updateWatchlistPrice(url, currentPrice, currentSeller, isBuybox = true) {
    if (!url) return null;
    const list = await this.getWatchlist();
    const idx = list.findIndex(item => item.url === url);
    if (idx === -1) return null;

    const item = list[idx];
    const newPrice = Number(currentPrice || item.currentPrice);
    const minPrice = Math.min(item.minPrice || newPrice, newPrice);
    const maxPrice = Math.max(item.maxPrice || newPrice, newPrice);

    const history = item.priceHistory || [];
    history.push({
      timestamp: Date.now(),
      dateFormatted: new Date().toLocaleString('tr-TR'),
      price: newPrice,
      seller: currentSeller || item.seller,
      isBuybox
    });

    item.currentPrice = newPrice;
    item.minPrice = minPrice;
    item.maxPrice = maxPrice;
    item.seller = currentSeller || item.seller;
    item.priceHistory = history.slice(-30); // son 30 kayıt

    list[idx] = item;
    await this.set(STORAGE_KEYS.WATCHLIST, list);
    return item;
  },

  async removeFromWatchlist(idOrUrl) {
    const list = await this.getWatchlist();
    const filtered = list.filter(item => item.id !== idOrUrl && item.url !== idOrUrl);
    await this.set(STORAGE_KEYS.WATCHLIST, filtered);
    return filtered;
  },

  async clearWatchlist() {
    await this.set(STORAGE_KEYS.WATCHLIST, []);
    return [];
  },

  // Veri Yedekleme ve Geri Yükleme (Backup & Restore)
  async exportBackupData() {
    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      timestamp: Date.now(),
      apiKey: await this.getApiKey(),
      settings: await this.getSettings(),
      license: await this.getLicenseInfo(),
      history: await this.getAnalysisHistory(),
      watchlist: await this.getWatchlist()
    };
    return backup;
  },

  async importBackupData(jsonStringOrObject) {
    try {
      const data = typeof jsonStringOrObject === 'string'
        ? JSON.parse(jsonStringOrObject)
        : jsonStringOrObject;

      if (!data || typeof data !== 'object') {
        throw new Error('Geçersiz yedek dosyası formatı.');
      }

      if (data.apiKey) await this.setApiKey(data.apiKey);
      if (data.settings?.apiKey) await this.setApiKey(data.settings.apiKey);
      if (data.settings) await this.set(STORAGE_KEYS.SETTINGS, data.settings);
      if (data.license) {
        if (data.license.licenseKey) await this.set(STORAGE_KEYS.LICENSE_KEY, data.license.licenseKey);
        if (data.license.isPro !== undefined) await this.set(STORAGE_KEYS.IS_PRO, data.license.isPro);
        if (data.license.expiresAt !== undefined) await this.set(STORAGE_KEYS.PRO_EXPIRES_AT, data.license.expiresAt);
      }
      if (Array.isArray(data.history)) await this.set(STORAGE_KEYS.SAVED_ANALYSES, data.history);
      if (Array.isArray(data.watchlist)) await this.set(STORAGE_KEYS.WATCHLIST, data.watchlist);

      return { success: true, count: (data.history?.length || 0) + (data.watchlist?.length || 0) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
};

export { STORAGE_KEYS, DEFAULT_SETTINGS };
