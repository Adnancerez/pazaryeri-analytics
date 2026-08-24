/**
 * PazarYeri Analytics - Komisyon, Reklam (PPC) ve Net Kâr Marjı Hesaplayıcı
 * Trendyol, Hepsiburada, Amazon ve N11 kategori komisyonları, ACoS/ROAS ve finansal simülasyon motoru.
 */

export const MARKETPLACE_COMMISSIONS = {
  'Elektronik & Bilgisayar': 12,
  'Ev & Yaşam / Mobilya': 18,
  'Moda & Tekstil / Giyim': 21,
  'Kozmetik & Kişisel Bakım': 18,
  'Anne & Bebek / Oyuncak': 16,
  'Spor & Outdoor': 17,
  'Oto & Motosiklet Aksesuar': 18,
  'Kitap, Kırtasiye & Hobi': 15,
  'Süpermarket & Gıda': 14,
  'Diğer / Genel Kategori': 17
};

export const ProfitCalculator = {
  /**
   * Finansal kâr ve marj analizini gerçekleştirir.
   */
  calculateProfit({
    sellingPrice = 0,
    costPrice = 0,
    shippingCost = 45,
    commissionRate = 18,
    vatRate = 20,
    packagingCost = 10
  }) {
    const sPrice = Number(sellingPrice) || 0;
    const cPrice = Number(costPrice) || 0;
    const sCost = Number(shippingCost) || 0;
    const cRate = Number(commissionRate) || 0;
    const vRate = Number(vatRate) || 20;
    const pCost = Number(packagingCost) || 0;

    // 1. Pazar Yeri Komisyon Tutarı (KDV Dahil)
    const commissionAmount = sPrice * (cRate / 100);

    // 2. KDV Hesabı (Satış KDV - Alış/Maliyet KDV Farkı)
    const salesVat = sPrice - (sPrice / (1 + vRate / 100));
    const costVat = cPrice - (cPrice / (1 + vRate / 100));
    const netVatPayable = Math.max(0, salesVat - costVat);

    // 3. Toplam Maliyet & Net Kâr
    const totalExpenses = cPrice + sCost + pCost + commissionAmount + (netVatPayable * 0.5);
    const netProfit = sPrice - totalExpenses;
    const profitMargin = sPrice > 0 ? (netProfit / sPrice) * 100 : 0;
    const roi = cPrice > 0 ? (netProfit / cPrice) * 100 : 0;

    // 4. Başabaş (Zarar Etmeme) Satış Fiyatı
    const costBase = cPrice + sCost + pCost;
    const commissionFactor = cRate / 100;
    const taxFactor = 0.05; // Yaklaşık stopaj & KDV yük katsayısı
    const divider = Math.max(0.1, 1 - commissionFactor - taxFactor);
    const breakEvenPrice = Math.round(costBase / divider);

    // 5. %20 ve %35 Kâr Marjı İçin Önerilen Fiyatlar
    const target20Price = Math.round((costBase * 1.20) / divider);
    const target35Price = Math.round((costBase * 1.35) / divider);

    return {
      sellingPrice: sPrice,
      costPrice: cPrice,
      shippingCost: sCost,
      packagingCost: pCost,
      commissionRate: cRate,
      commissionAmount: Math.round(commissionAmount * 100) / 100,
      netVatPayable: Math.round(netVatPayable * 100) / 100,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      profitMargin: Math.round(profitMargin * 10) / 10,
      roi: Math.round(roi * 10) / 10,
      breakEvenPrice,
      target20Price,
      target35Price,
      isProfitable: netProfit > 0
    };
  },

  /**
   * Sponsorlu Reklam (PPC) ve ACoS / ROAS Kârlılık Simülasyonu
   */
  calculatePpcMetrics({
    sellingPrice = 0,
    netProfitBeforeAd = 0,
    targetAcos = 15,
    cpc = 0,
    conversionRate = 5
  }) {
    const sPrice = Number(sellingPrice) || 0;
    const profitBefore = Number(netProfitBeforeAd) || 0;
    const acos = Number(targetAcos) || 0;
    const costPerClick = Number(cpc) || 0;
    const convRate = Number(conversionRate) || 5;

    // Reklam Harcaması Hesabı
    let adSpendPerOrder = 0;
    if (costPerClick > 0 && convRate > 0) {
      // TBM ve Dönüşüm Oranına göre sipariş başı tahmini reklam maliyeti
      const clicksPerOrder = 100 / convRate;
      adSpendPerOrder = clicksPerOrder * costPerClick;
    } else if (acos > 0 && sPrice > 0) {
      // Hedef ACoS yüzdesine göre sipariş başı reklam maliyeti
      adSpendPerOrder = sPrice * (acos / 100);
    }

    const calculatedAcos = sPrice > 0 ? (adSpendPerOrder / sPrice) * 100 : acos;
    const roas = calculatedAcos > 0 ? 100 / calculatedAcos : 0;

    // Reklam Sonrası Net Kâr
    const netProfitAfterAd = profitBefore - adSpendPerOrder;
    const profitMarginAfterAd = sPrice > 0 ? (netProfitAfterAd / sPrice) * 100 : 0;

    // Başabaş ACoS (Reklamdan zarar etmeme sınırı = Reklamsız Kâr Marjı)
    const breakEvenAcos = sPrice > 0 ? (profitBefore / sPrice) * 100 : 0;
    const maxTolerableCpc = convRate > 0 ? (profitBefore * (convRate / 100)) : 0;

    return {
      sellingPrice: sPrice,
      adSpendPerOrder: Math.round(adSpendPerOrder * 100) / 100,
      acos: Math.round(calculatedAcos * 10) / 10,
      roas: Math.round(roas * 10) / 10,
      netProfitAfterAd: Math.round(netProfitAfterAd * 100) / 100,
      profitMarginAfterAd: Math.round(profitMarginAfterAd * 10) / 10,
      breakEvenAcos: Math.round(breakEvenAcos * 10) / 10,
      maxTolerableCpc: Math.round(maxTolerableCpc * 100) / 100,
      isProfitableWithAds: netProfitAfterAd > 0
    };
  }
};
