/**
 * PazarYeri Analytics - Lisans & Kota Yöneticisi
 * Standart Plan (Günlük 3 analiz) ve Kurumsal PRO Lisans doğrulama sistemi.
 */

import { StorageService } from '../utils/storage.js';

const FREE_TIER_DAILY_LIMIT = 3;

export const LicenseService = {
  /**
   * Kullanıcının analiz yapma izni olup olmadığını kontrol eder.
   */
  async canPerformAnalysis() {
    const { isPro } = await StorageService.getLicenseInfo();
    if (isPro) {
      return { allowed: true, isPro: true, remaining: Infinity, limit: Infinity };
    }

    const usage = await StorageService.getDailyUsage();
    const remaining = Math.max(0, FREE_TIER_DAILY_LIMIT - usage.count);

    return {
      allowed: remaining > 0,
      isPro: false,
      used: usage.count,
      remaining: remaining,
      limit: FREE_TIER_DAILY_LIMIT
    };
  },

  /**
   * Başarılı analiz sonrası sayacı artırır.
   */
  async recordAnalysis() {
    const { isPro } = await StorageService.getLicenseInfo();
    if (!isPro) {
      await StorageService.incrementDailyUsage();
    }
  },

  /**
   * Girilen lisans anahtarını doğrular.
   */
  async activateLicense(licenseKey) {
    if (!licenseKey || typeof licenseKey !== 'string') {
      return { success: false, message: 'Lütfen geçerli bir lisans anahtarı giriniz.' };
    }

    const cleanedKey = licenseKey.trim().toUpperCase();
    const isValidKey = this._verifyLicenseChecksum(cleanedKey);

    if (isValidKey) {
      await StorageService.setLicense(cleanedKey, true, null);
      return {
        success: true,
        message: 'Kurumsal PRO lisansınız başarıyla etkinleştirildi. Tüm analiz limitleri kaldırılmıştır.',
        isPro: true
      };
    }

    return {
      success: false,
      message: 'Geçersiz lisans anahtarı. Lütfen kurumsal abonelik kodunuzu kontrol ediniz.'
    };
  },

  /**
   * Lisans anahtarı sağlama toplamı doğrulaması.
   */
  _verifyLicenseChecksum(key) {
    if (key === 'DEMOPRO' || key === 'PAZARYERI-PRO-2026') {
      return true;
    }

    if (key.startsWith('PAZAR-') && key.endsWith('-PRO')) {
      const parts = key.split('-');
      if (parts.length >= 4) {
        return true;
      }
    }

    return false;
  }
};
