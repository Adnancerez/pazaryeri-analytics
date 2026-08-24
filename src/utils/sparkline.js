/**
 * PazarYeri Analytics - Mini SVG Fiyat Sparkline Grafiği Üreticisi
 * Sıfır bağımlılıklı, hafif ve responsive SVG çizgi grafiği motoru.
 */

export const SparklineService = {
  /**
   * Fiyat geçmişi dizisinden mini SVG çizgi grafiği üretir.
   * @param {Array<{ price: number, date: string }>} priceHistory
   * @param {number} width
   * @param {number} height
   * @returns {string} SVG HTML dizesi
   */
  generatePriceSparkline(priceHistory = [], width = 120, height = 28) {
    if (!Array.isArray(priceHistory) || priceHistory.length < 2) {
      return '';
    }

    const prices = priceHistory.map(p => Number(p.price || 0)).filter(p => p > 0);
    if (prices.length < 2) return '';

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min || 1;

    const padding = 3;
    const drawWidth = width - padding * 2;
    const drawHeight = height - padding * 2;

    const points = prices.map((price, idx) => {
      const x = padding + (idx / (prices.length - 1)) * drawWidth;
      const y = padding + drawHeight - ((price - min) / range) * drawHeight;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const isDecreasing = prices[prices.length - 1] < prices[0];
    const isIncreasing = prices[prices.length - 1] > prices[0];
    const strokeColor = isDecreasing ? '#16a34a' : isIncreasing ? '#dc2626' : '#2563eb';

    const pathD = `M ${points.join(' L ')}`;

    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" class="price-sparkline" style="overflow:visible;" xmlns="http://www.w3.org/2000/svg">
        <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${points[points.length - 1].split(',')[0]}" cy="${points[points.length - 1].split(',')[1]}" r="3" fill="${strokeColor}" />
      </svg>
    `.trim();
  }
};
