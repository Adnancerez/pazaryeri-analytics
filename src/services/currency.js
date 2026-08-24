/**
 * PazarYeri Analytics - E-İhracat ve Para Birimi Servisi
 * TRY, USD, EUR, GBP, AED ve SAR kurları ile çoklu pazar yeri fiyatlama motoru.
 */

export const DEFAULT_RATES = {
  TRY: 1.0,
  USD: 38.50,
  EUR: 41.80,
  GBP: 49.20,
  AED: 10.48,
  SAR: 10.26
};

export const CurrencyService = {
  rates: { ...DEFAULT_RATES },

  getRates() {
    return this.rates;
  },

  setRate(currency, rate) {
    if (this.rates[currency] && rate > 0) {
      this.rates[currency] = Number(rate);
    }
  },

  convertFromTRY(amountInTRY, targetCurrency = 'USD') {
    const tryVal = Number(amountInTRY) || 0;
    const rate = this.rates[targetCurrency] || this.rates.USD;
    if (targetCurrency === 'TRY') return tryVal;
    return Math.round((tryVal / rate) * 100) / 100;
  },

  convertToTRY(foreignAmount, sourceCurrency = 'USD') {
    const val = Number(foreignAmount) || 0;
    const rate = this.rates[sourceCurrency] || this.rates.USD;
    if (sourceCurrency === 'TRY') return val;
    return Math.round((val * rate) * 100) / 100;
  },

  format(amount, currency = 'USD') {
    const symbols = {
      TRY: '₺',
      USD: '$',
      EUR: '€',
      GBP: '£',
      AED: 'AED',
      SAR: 'SAR'
    };
    const symbol = symbols[currency] || currency;
    const formattedNum = Number(amount || 0).toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${symbol} ${formattedNum}`;
  }
};
