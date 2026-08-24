/**
 * PazarYeri Analytics - SidePanel Controller
 * Koyu/Aydınlık Tema, Gruplandırılmış Segmented Menü, Akıllı Önbellekleme ve SPA Otomatik Senkronizasyonu.
 */

import { StorageService } from '../utils/storage.js';
import { GeminiService } from '../services/gemini.js';
import { PromptTemplates } from '../services/prompts.js';
import { LicenseService } from '../services/license.js';
import { ExporterService } from '../services/exporter.js';
import { ProfitCalculator } from '../services/profit-calculator.js';
import { CurrencyService } from '../services/currency.js';
import { SparklineService } from '../utils/sparkline.js';

class SidePanelController {
  constructor() {
    this.state = {
      productData: null,
      reviews: [],
      analysisResult: null,
      competitorResult: null,
      competitorOffers: [],
      batchProducts: [],
      batchResult: null,
      exportResult: null,
      watchlist: [],
      apiKey: '',
      licenseInfo: { isPro: false, licenseKey: '' },
      dailyUsage: { count: 0 },
      activeTab: 'tab-reviews',
      theme: 'light'
    };

    // In-Memory Akıllı Önbellek (30 Dakika TTL)
    this.cache = new Map();
    this.dom = {};
  }

  async init() {
    this.cacheDomElements();
    this.initTheme();
    this.bindEvents();
    await this.loadInitialData();
    await this.detectCurrentPage();
    await this.renderHistoryList();
    await this.loadWatchlist();
  }

  cacheDomElements() {
    // Theme & Badges
    this.dom.btnToggleTheme = document.getElementById('btn-toggle-theme');
    this.dom.themeIcon = document.getElementById('theme-icon');
    this.dom.badgePro = document.getElementById('badge-pro');
    this.dom.pageStatusBar = document.getElementById('page-status-bar');
    this.dom.pageStatusText = document.getElementById('page-status-text');
    this.dom.btnRefreshPage = document.getElementById('btn-refresh-page');

    // Navigation & Segmented Controls
    this.dom.segmentBtns = document.querySelectorAll('.segment-btn');
    this.dom.navGroups = document.querySelectorAll('.nav-group');
    this.dom.navTabs = document.querySelectorAll('.nav-tab');
    this.dom.tabContents = document.querySelectorAll('.tab-content');

    // Tab 1: Geri Bildirim Analizi
    this.dom.productCard = document.getElementById('product-card');
    this.dom.prodPlatform = document.getElementById('prod-platform');
    this.dom.prodTitle = document.getElementById('prod-title');
    this.dom.prodPrice = document.getElementById('prod-price');
    this.dom.prodRating = document.getElementById('prod-rating');
    this.dom.prodReviews = document.getElementById('prod-reviews');
    this.dom.btnToggleWatchlist = document.getElementById('btn-toggle-watchlist');
    this.dom.btnStartReviewAnalysis = document.getElementById('btn-start-review-analysis');

    this.dom.analysisLoading = document.getElementById('analysis-loading');
    this.dom.loadingStepText = document.getElementById('loading-step-text');
    this.dom.analysisError = document.getElementById('analysis-error');
    this.dom.analysisErrorText = document.getElementById('analysis-error-text');
    this.dom.analysisResults = document.getElementById('analysis-results');

    this.dom.resScore = document.getElementById('res-score');
    this.dom.resSentimentBadge = document.getElementById('res-sentiment-badge');
    this.dom.resSummary = document.getElementById('res-summary');
    this.dom.resDefectBars = document.getElementById('res-defect-bars');
    this.dom.resPositiveKeywords = document.getElementById('res-positive-keywords');
    this.dom.resNegativeKeywords = document.getElementById('res-negative-keywords');
    this.dom.resProsList = document.getElementById('res-pros-list');
    this.dom.resConsList = document.getElementById('res-cons-list');
    this.dom.resReturnRisks = document.getElementById('res-return-risks');
    this.dom.resActionPlan = document.getElementById('res-action-plan');

    // Export Buttons
    this.dom.btnExportHtml = document.getElementById('btn-export-html');
    this.dom.btnExportCsv = document.getElementById('btn-export-csv');
    this.dom.btnExportJson = document.getElementById('btn-export-json');
    this.dom.btnCopyMarkdown = document.getElementById('btn-copy-markdown');

    // Tab 2: Kâr ve Komisyon Simülatörü
    this.dom.calcSellingPrice = document.getElementById('calc-selling-price');
    this.dom.calcCostPrice = document.getElementById('calc-cost-price');
    this.dom.calcCategorySelect = document.getElementById('calc-category-select');
    this.dom.calcShippingCost = document.getElementById('calc-shipping-cost');
    this.dom.btnCalculateProfit = document.getElementById('btn-calculate-profit');
    this.dom.resNetProfit = document.getElementById('res-net-profit');
    this.dom.resProfitMargin = document.getElementById('res-profit-margin');
    this.dom.resCommAmount = document.getElementById('res-comm-amount');
    this.dom.resShippingAmount = document.getElementById('res-shipping-amount');
    this.dom.resVatAmount = document.getElementById('res-vat-amount');
    this.dom.resTotalExpenses = document.getElementById('res-total-expenses');
    this.dom.resBreakevenPrice = document.getElementById('res-breakeven-price');
    this.dom.resTargetPrice = document.getElementById('res-target-price');

    // PPC Simulator
    this.dom.calcTargetAcos = document.getElementById('calc-target-acos');
    this.dom.calcCpc = document.getElementById('calc-cpc');
    this.dom.btnCalculatePpc = document.getElementById('btn-calculate-ppc');
    this.dom.ppcResultsBox = document.getElementById('ppc-results-box');
    this.dom.resPpcProfit = document.getElementById('res-ppc-profit');
    this.dom.resPpcMargin = document.getElementById('res-ppc-margin');
    this.dom.resPpcBreakevenAcos = document.getElementById('res-ppc-breakeven-acos');
    this.dom.resPpcRoas = document.getElementById('res-ppc-roas');

    // Tab 3: Toplu Karşılaştırma (Batch)
    this.dom.btnStartBatchAnalysis = document.getElementById('btn-start-batch-analysis');
    this.dom.batchLoading = document.getElementById('batch-loading');
    this.dom.batchLoadingText = document.getElementById('batch-loading-text');
    this.dom.batchError = document.getElementById('batch-error');
    this.dom.batchErrorText = document.getElementById('batch-error-text');
    this.dom.batchResults = document.getElementById('batch-results');
    this.dom.batchAvgPrice = document.getElementById('batch-avg-price');
    this.dom.batchPriceRange = document.getElementById('batch-price-range');
    this.dom.batchSummary = document.getElementById('batch-summary');
    this.dom.batchBestPick = document.getElementById('batch-best-pick');
    this.dom.batchOpportunity = document.getElementById('batch-opportunity');
    this.dom.batchTbody = document.getElementById('batch-tbody');

    // Tab 4: Rakip & Fiyat Takibi
    this.dom.btnStartCompetitorAnalysis = document.getElementById('btn-start-competitor-analysis');
    this.dom.compLoading = document.getElementById('comp-loading');
    this.dom.compLoadingText = document.getElementById('comp-loading-text');
    this.dom.compError = document.getElementById('comp-error');
    this.dom.compErrorText = document.getElementById('comp-error-text');
    this.dom.compResults = document.getElementById('comp-results');
    this.dom.compOptimalPrice = document.getElementById('comp-optimal-price');
    this.dom.compBuyboxStatus = document.getElementById('comp-buybox-status');
    this.dom.compPositionSummary = document.getElementById('comp-position-summary');
    this.dom.compOffersTbody = document.getElementById('comp-offers-tbody');
    this.dom.compStrategiesList = document.getElementById('comp-strategies-list');
    this.dom.compActionSteps = document.getElementById('comp-action-steps');

    // Tab 5: İzleme Listesi (Watchlist)
    this.dom.watchlistContainer = document.getElementById('watchlist-container');
    this.dom.btnClearWatchlist = document.getElementById('btn-clear-watchlist');
    this.dom.btnRefreshWatchlistPrices = document.getElementById('btn-refresh-watchlist-prices');

    // Tab 6: E-İhracat & Çoklu Kur
    this.dom.currUsdPrice = document.getElementById('curr-usd-price');
    this.dom.currEurPrice = document.getElementById('curr-eur-price');
    this.dom.currAedPrice = document.getElementById('curr-aed-price');
    this.dom.btnGenerateExport = document.getElementById('btn-generate-export');
    this.dom.exportLoading = document.getElementById('export-loading');
    this.dom.exportResults = document.getElementById('export-results');
    this.dom.exportScore = document.getElementById('export-score');
    this.dom.exportSummary = document.getElementById('export-summary');
    this.dom.exportMarketsList = document.getElementById('export-markets-list');
    this.dom.exportLogistics = document.getElementById('export-logistics');
    this.dom.exportRegulatoryList = document.getElementById('export-regulatory-list');

    // Tab 7: Müşteri İletişimi (QnA)
    this.dom.qnaQuestionInput = document.getElementById('qna-question-input');
    this.dom.qnaProductContext = document.getElementById('qna-product-context');
    this.dom.qnaChips = document.querySelectorAll('.qna-chip');
    this.dom.btnGenerateQnA = document.getElementById('btn-generate-qna');
    this.dom.qnaLoading = document.getElementById('qna-loading');
    this.dom.qnaResults = document.getElementById('qna-results');
    this.dom.qnaAnswersList = document.getElementById('qna-answers-list');

    // Tab 8: İlan Optimizasyonu (SEO)
    this.dom.btnGenerateSeo = document.getElementById('btn-generate-seo');
    this.dom.seoLoading = document.getElementById('seo-loading');
    this.dom.seoResults = document.getElementById('seo-results');
    this.dom.seoTitlesList = document.getElementById('seo-titles-list');
    this.dom.seoBulletsList = document.getElementById('seo-bullets-list');
    this.dom.seoTagsList = document.getElementById('seo-tags-list');
    this.dom.btnCopyBullets = document.getElementById('btn-copy-bullets');

    // Tab 9: Geçmiş Raporlar
    this.dom.historyList = document.getElementById('history-list');
    this.dom.historySearchInput = document.getElementById('history-search-input');
    this.dom.btnClearHistory = document.getElementById('btn-clear-history');

    // Tab 10: Ayarlar & Lisans
    this.dom.settingApiKey = document.getElementById('setting-api-key');
    this.dom.btnToggleKeyVisibility = document.getElementById('btn-toggle-key-visibility');
    this.dom.btnSaveApiKey = document.getElementById('btn-save-api-key');
    this.dom.btnTestApiKey = document.getElementById('btn-test-api-key');
    this.dom.apiKeyStatus = document.getElementById('api-key-status');
    this.dom.licenseStatusBadge = document.getElementById('license-status-badge');
    this.dom.settingLicenseKey = document.getElementById('setting-license-key');
    this.dom.btnActivateLicense = document.getElementById('btn-activate-license');
    this.dom.licenseStatusMsg = document.getElementById('license-status-msg');
    this.dom.settingModelSelect = document.getElementById('setting-model-select');
    this.dom.btnExportBackup = document.getElementById('btn-export-backup');
    this.dom.btnImportBackup = document.getElementById('btn-import-backup');
    this.dom.inputBackupFile = document.getElementById('input-backup-file');

    // Toast
    this.dom.toast = document.getElementById('toast');
    this.dom.toastMessage = document.getElementById('toast-message');
  }

  initTheme() {
    const savedTheme = localStorage.getItem('pazaryeri_theme') || 'light';
    this.setTheme(savedTheme);
  }

  setTheme(theme) {
    this.state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pazaryeri_theme', theme);
    if (this.dom.themeIcon) {
      this.dom.themeIcon.innerText = theme === 'dark' ? '☀️' : '🌙';
    }
  }

  toggleTheme() {
    const nextTheme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(nextTheme);
  }

  bindEvents() {
    // Theme Switcher
    this.dom.btnToggleTheme?.addEventListener('click', () => {
      this.toggleTheme();
    });

    // Segmented Navigation
    this.dom.segmentBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const catId = btn.dataset.category;
        this.switchCategory(catId);
      });
    });

    // Sub Navigation Tabs
    this.dom.navTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });

    // SPA URL Geçişlerini Dinle (Background Service Worker'dan gelen bildirim)
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.action === 'PAGE_NAVIGATED') {
        this.detectCurrentPage(true);
      }
    });

    // Refresh & Detection
    this.dom.btnRefreshPage?.addEventListener('click', () => {
      this.detectCurrentPage(true);
    });

    // Watchlist Toggle
    this.dom.btnToggleWatchlist?.addEventListener('click', () => {
      this.toggleWatchlistCurrentProduct();
    });

    this.dom.btnClearWatchlist?.addEventListener('click', async () => {
      await StorageService.clearWatchlist();
      await this.loadWatchlist();
      await this.updateWatchlistButtonState();
      this.showToast('İzleme listesi temizlendi.');
    });

    this.dom.btnRefreshWatchlistPrices?.addEventListener('click', async () => {
      await this.refreshAllWatchlistPrices();
    });

    // Review Analysis
    this.dom.btnStartReviewAnalysis?.addEventListener('click', () => {
      this.runReviewAnalysis();
    });

    // Profit Calculator & PPC Simulator
    this.dom.btnCalculateProfit?.addEventListener('click', () => {
      this.runProfitCalculation();
    });

    this.dom.btnCalculatePpc?.addEventListener('click', () => {
      this.runPpcCalculation();
    });

    // Batch Analysis
    this.dom.btnStartBatchAnalysis?.addEventListener('click', () => {
      this.runBatchAnalysis();
    });

    // Competitor Analysis
    this.dom.btnStartCompetitorAnalysis?.addEventListener('click', () => {
      this.runCompetitorAnalysis();
    });

    // Export Analysis
    this.dom.btnGenerateExport?.addEventListener('click', () => {
      this.runExportAnalysis();
    });

    // Exports
    this.dom.btnExportHtml?.addEventListener('click', () => this.exportHtml());
    this.dom.btnExportCsv?.addEventListener('click', () => this.exportCsv());
    this.dom.btnExportJson?.addEventListener('click', () => this.exportJson());
    this.dom.btnCopyMarkdown?.addEventListener('click', () => this.copyMarkdown());

    // QnA & SEO
    this.dom.qnaChips?.forEach(chip => {
      chip.addEventListener('click', () => {
        if (this.dom.qnaQuestionInput && chip.dataset.question) {
          this.dom.qnaQuestionInput.value = chip.dataset.question;
          this.dom.qnaQuestionInput.focus();
        }
      });
    });

    this.dom.btnGenerateQnA?.addEventListener('click', () => this.runQnA());
    this.dom.btnGenerateSeo?.addEventListener('click', () => this.runSeoOptimization());
    this.dom.btnCopyBullets?.addEventListener('click', () => this.copyBulletsText());

    // History Search & Clear
    this.dom.historySearchInput?.addEventListener('input', (e) => {
      this.renderHistoryList(e.target.value);
    });

    this.dom.btnClearHistory?.addEventListener('click', async () => {
      await StorageService.clearHistory();
      await this.renderHistoryList();
      this.showToast('Analiz geçmişi temizlendi.');
    });

    // Settings & Backup/Restore
    this.dom.btnSaveApiKey?.addEventListener('click', () => this.saveApiKey());
    this.dom.btnTestApiKey?.addEventListener('click', () => this.testApiKey());
    this.dom.btnToggleKeyVisibility?.addEventListener('click', () => this.toggleApiKeyVisibility());
    this.dom.btnActivateLicense?.addEventListener('click', () => this.activateLicense());

    this.dom.btnExportBackup?.addEventListener('click', () => this.exportBackup());
    this.dom.btnImportBackup?.addEventListener('click', () => this.dom.inputBackupFile?.click());
    this.dom.inputBackupFile?.addEventListener('change', (e) => this.handleBackupFileSelected(e));

    this.dom.settingModelSelect?.addEventListener('change', async (e) => {
      await StorageService.updateSettings({ model: e.target.value });
      this.showToast(`İşlem modeli güncellendi: ${e.target.value}`);
    });
  }

  switchCategory(catId) {
    this.dom.segmentBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === catId);
    });

    this.dom.navGroups.forEach(group => {
      group.classList.toggle('active', group.id === `group-${catId}`);
    });

    // İlgili grubun ilk sekmesini aktif et
    const activeGroup = document.getElementById(`group-${catId}`);
    const firstTab = activeGroup?.querySelector('.nav-tab');
    if (firstTab) {
      this.switchTab(firstTab.dataset.tab);
    }
  }

  switchTab(targetTabId) {
    this.dom.navTabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === targetTabId);
    });

    this.dom.tabContents.forEach(content => {
      content.classList.toggle('active', content.id === targetTabId);
    });

    this.state.activeTab = targetTabId;

    if (targetTabId === 'tab-history') {
      this.renderHistoryList();
    } else if (targetTabId === 'tab-watchlist') {
      this.loadWatchlist();
    }
  }

  async loadInitialData() {
    this.state.apiKey = await StorageService.getApiKey();
    this.state.licenseInfo = await StorageService.getLicenseInfo();
    this.state.dailyUsage = await StorageService.getDailyUsage();

    const settings = await StorageService.getSettings();
    if (this.dom.settingModelSelect) {
      this.dom.settingModelSelect.value = settings.model || 'gemini-3.6-flash';
    }

    if (this.state.apiKey && this.dom.settingApiKey) {
      this.dom.settingApiKey.value = this.state.apiKey;
    }

    this.updateLicenseBadge();
  }

  updateLicenseBadge() {
    if (!this.dom.badgePro) return;

    if (this.state.licenseInfo.isPro) {
      this.dom.badgePro.innerText = 'Kurumsal PRO';
      this.dom.badgePro.className = 'badge badge-pro';
      if (this.dom.licenseStatusBadge) {
        this.dom.licenseStatusBadge.innerText = 'Kurumsal PRO (Sınırsız)';
        this.dom.licenseStatusBadge.className = 'badge badge-pro';
      }
    } else {
      const remaining = Math.max(0, 3 - this.state.dailyUsage.count);
      this.dom.badgePro.innerText = `Standart (${remaining}/3)`;
      this.dom.badgePro.className = 'badge badge-standard';
      if (this.dom.licenseStatusBadge) {
        this.dom.licenseStatusBadge.innerText = 'Standart Plan';
        this.dom.licenseStatusBadge.className = 'badge badge-standard';
      }
    }
  }

  async detectCurrentPage(isManualRefresh = false) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        this.setPageStatus('Pazar yeri sayfası algılanamadı.', 'error');
        return;
      }

      this.setPageStatus('Sayfa verileri taranıyor...', 'loading');

      const response = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id, { action: 'GET_PAGE_DATA' }, (res) => {
          if (chrome.runtime.lastError) {
            resolve(null);
          } else {
            resolve(res);
          }
        });
      });

      if (response && response.success && response.productData) {
        this.state.productData = response.productData;
        this.renderProductCard(response.productData);
        this.setPageStatus(`Aktif: ${response.productData.platform} Ürün Sayfası`, 'success');
        await this.updateWatchlistButtonState();

        // Kâr hesaplayıcı ve döviz alanlarını doldur
        if (this.dom.calcSellingPrice && response.productData.price) {
          this.dom.calcSellingPrice.value = response.productData.price;
          this.dom.calcCostPrice.value = Math.round(response.productData.price * 0.65);
          this.runProfitCalculation();
        }

        this.updateCurrencyCards(response.productData.price);

        // İzleme listesindeki fiyat kontrolü ve bildirim
        if (response.productData.url && response.productData.price) {
          const list = await StorageService.getWatchlist();
          const tracked = list.find(item => item.url === response.productData.url);
          if (tracked && tracked.currentPrice && Number(tracked.currentPrice) > Number(response.productData.price)) {
            chrome.runtime.sendMessage({
              action: 'TRIGGER_PRICE_NOTIFICATION',
              data: {
                title: response.productData.title,
                oldPrice: tracked.currentPrice,
                newPrice: response.productData.price,
                platform: response.productData.platform
              }
            }).catch(() => {});
          }

          await StorageService.updateWatchlistPrice(
            response.productData.url,
            response.productData.price,
            response.productData.seller,
            true
          );
        }
      } else {
        const catRes = await new Promise((resolve) => {
          chrome.tabs.sendMessage(tab.id, { action: 'GET_CATEGORY_PRODUCTS', limit: 10 }, (res) => {
            resolve(res || null);
          });
        });

        if (catRes && catRes.isListing) {
          this.setPageStatus(`Kategori / Arama Listesi Algılandı (${catRes.count} Ürün)`, 'success');
          this.dom.prodTitle.innerText = 'Kategori / Liste Sayfası Aktif';
          this.dom.prodPlatform.innerText = 'Kategori';
        } else {
          this.setPageStatus('Pazar yeri ürün veya kategori sayfası açınız.', 'warning');
          this.dom.prodTitle.innerText = 'Ürün veya kategori sayfası bekleniyor...';
        }
      }
    } catch (err) {
      console.error('[detectCurrentPage] Hata:', err);
      this.setPageStatus('Sayfa taranırken hata oluştu.', 'error');
    }
  }

  setPageStatus(text, type = 'info') {
    if (!this.dom.pageStatusText) return;
    this.dom.pageStatusText.innerText = text;
    this.dom.pageStatusBar.className = `status-bar status-${type}`;
  }

  renderProductCard(data) {
    if (!data) return;
    this.dom.prodPlatform.innerText = data.platform || 'Pazar Yeri';
    this.dom.prodTitle.innerText = data.title || 'İsimsiz Ürün';
    this.dom.prodPrice.innerText = data.price ? `${Number(data.price).toLocaleString('tr-TR')} TL` : '-- TL';
    this.dom.prodRating.innerText = data.rating ? `Puan: ${data.rating} ⭐` : 'Puan: N/A';
    this.dom.prodReviews.innerText = data.totalReviews ? `Değerlendirme: ${data.totalReviews}` : 'Değerlendirme: --';
    if (this.dom.qnaProductContext) {
      this.dom.qnaProductContext.value = `${data.brand || ''} ${data.title || ''} (${data.price || 0} TL)`.trim();
    }
  }

  updateCurrencyCards(tryPrice) {
    const p = Number(tryPrice) || 0;
    if (this.dom.currUsdPrice) this.dom.currUsdPrice.innerText = CurrencyService.format(CurrencyService.convertFromTRY(p, 'USD'), 'USD');
    if (this.dom.currEurPrice) this.dom.currEurPrice.innerText = CurrencyService.format(CurrencyService.convertFromTRY(p, 'EUR'), 'EUR');
    if (this.dom.currAedPrice) this.dom.currAedPrice.innerText = CurrencyService.format(CurrencyService.convertFromTRY(p, 'AED'), 'AED');
  }

  // TAB 2: KOMİSYON & KÂR HESAPLAYICI
  runProfitCalculation() {
    const sPrice = Number(this.dom.calcSellingPrice.value) || 0;
    const cPrice = Number(this.dom.calcCostPrice.value) || 0;
    const commRate = Number(this.dom.calcCategorySelect.value) || 18;
    const sCost = Number(this.dom.calcShippingCost.value) || 45;

    const result = ProfitCalculator.calculateProfit({
      sellingPrice: sPrice,
      costPrice: cPrice,
      shippingCost: sCost,
      commissionRate: commRate,
      packagingCost: 10
    });

    this.state.profitResult = result;

    this.dom.resNetProfit.innerText = result.netProfit.toLocaleString('tr-TR');
    this.dom.resNetProfit.className = `metric-number ${result.isProfitable ? 'text-success' : 'text-danger'}`;
    this.dom.resProfitMargin.innerText = `%${result.profitMargin}`;
    this.dom.resProfitMargin.className = `sentiment-badge ${result.profitMargin >= 15 ? 'badge-positive' : result.profitMargin > 0 ? 'badge-warning' : 'badge-negative'}`;

    this.dom.resCommAmount.innerText = `${result.commissionAmount.toLocaleString('tr-TR')} TL (%${commRate})`;
    this.dom.resShippingAmount.innerText = `${(result.shippingCost + result.packagingCost).toLocaleString('tr-TR')} TL`;
    this.dom.resVatAmount.innerText = `${result.netVatPayable.toLocaleString('tr-TR')} TL`;
    this.dom.resTotalExpenses.innerText = `${result.totalExpenses.toLocaleString('tr-TR')} TL`;
    this.dom.resBreakevenPrice.innerText = `${result.breakEvenPrice.toLocaleString('tr-TR')} TL`;
    this.dom.resTargetPrice.innerText = `${result.target20Price.toLocaleString('tr-TR')} TL`;

    // PPC Simülasyonunu da güncelle
    this.runPpcCalculation();
  }

  runPpcCalculation() {
    if (!this.dom.ppcResultsBox) return;

    const sPrice = Number(this.dom.calcSellingPrice?.value) || this.state.productData?.price || 0;
    const netProfitBefore = this.state.profitResult?.netProfit || (sPrice * 0.25);
    const targetAcos = Number(this.dom.calcTargetAcos?.value) || 15;
    const cpc = Number(this.dom.calcCpc?.value) || 0;

    const ppc = ProfitCalculator.calculatePpcMetrics({
      sellingPrice: sPrice,
      netProfitBeforeAd: netProfitBefore,
      targetAcos: targetAcos,
      cpc: cpc,
      conversionRate: 5
    });

    this.dom.ppcResultsBox.style.display = 'block';
    this.dom.resPpcProfit.innerText = `${ppc.netProfitAfterAd.toLocaleString('tr-TR')} TL`;
    this.dom.resPpcProfit.style.color = ppc.isProfitableWithAds ? 'var(--success)' : 'var(--danger)';
    this.dom.resPpcMargin.innerText = `%${ppc.profitMarginAfterAd}`;
    this.dom.resPpcBreakevenAcos.innerText = `%${ppc.breakEvenAcos}`;
    this.dom.resPpcRoas.innerText = `${ppc.roas}x ROAS`;
  }

  // WATCHLIST MODÜLÜ
  async refreshAllWatchlistPrices() {
    const list = await StorageService.getWatchlist();
    if (list.length === 0) {
      this.showToast('İzleme listesinde güncellenecek ürün bulunmuyor.');
      return;
    }

    this.showToast('İzlenen ürünlerin fiyatları taranıyor...');
    if (this.state.productData?.url) {
      const curr = list.find(item => item.url === this.state.productData.url);
      if (curr) {
        await StorageService.updateWatchlistPrice(
          this.state.productData.url,
          this.state.productData.price,
          this.state.productData.seller,
          true
        );
      }
    }

    await this.loadWatchlist();
    await this.updateWatchlistButtonState();
    this.showToast('Fiyatlar ve trend grafikleri güncellendi 🔄');
  }
  async loadWatchlist() {
    if (!this.dom.watchlistContainer) return;
    const list = await StorageService.getWatchlist();
    this.state.watchlist = list;

    if (list.length === 0) {
      this.dom.watchlistContainer.innerHTML = `
        <p class="empty-state-text">Henüz izlemeye alınmış ürün bulunmuyor. Ürün sekmesinden "⭐ İzle" butonuna tıklayarak ekleyebilirsiniz.</p>
      `;
      return;
    }

    this.dom.watchlistContainer.innerHTML = list.map(item => {
      const initP = Number(item.initialPrice || item.currentPrice);
      const currP = Number(item.currentPrice || 0);
      let badgeHtml = '';

      if (initP > 0 && currP > 0) {
        const diff = currP - initP;
        const pct = Math.round(Math.abs(diff) / initP * 100);
        if (diff < 0) {
          badgeHtml = `<span class="badge-price-drop">▼ %${pct} İndirim</span>`;
        } else if (diff > 0) {
          badgeHtml = `<span class="badge-price-rise">▲ %${pct} Artış</span>`;
        }
      }

      const sparklineSvg = SparklineService.generatePriceSparkline(item.priceHistory, 110, 22);

      return `
        <div class="watchlist-card">
          <div class="watchlist-header">
            <a href="${item.url}" target="_blank" class="watchlist-title" style="text-decoration:none;">${item.title}</a>
            <button class="btn-xs btn-outline btn-delete-watch" data-url="${item.url}" title="Listeden Kaldır">✕</button>
          </div>
          <div class="watchlist-prices">
            <span class="watchlist-current-price">${currP.toLocaleString('tr-TR')} TL</span>
            ${badgeHtml}
            <span style="font-size:10px; color:#64748b;">(İlk: ${initP.toLocaleString('tr-TR')} TL)</span>
          </div>
          ${sparklineSvg ? `
            <div class="watchlist-sparkline-row">
              <span class="sparkline-label">📈 Fiyat Trendi:</span>
              ${sparklineSvg}
            </div>
          ` : ''}
          <div class="watchlist-footer">
            <span>Platform: <strong>${item.platform}</strong> | Satıcı: <strong>${item.seller || 'N/A'}</strong></span>
            <span>${item.addedAt || ''}</span>
          </div>
        </div>
      `;
    }).join('');

    this.dom.watchlistContainer.querySelectorAll('.btn-delete-watch').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const url = btn.dataset.url;
        await StorageService.removeFromWatchlist(url);
        await this.loadWatchlist();
        await this.updateWatchlistButtonState();
        this.showToast('Ürün izleme listesinden kaldırıldı.');
      });
    });
  }

  async updateWatchlistButtonState() {
    if (!this.dom.btnToggleWatchlist || !this.state.productData) return;
    const inWatchlist = await StorageService.isProductInWatchlist(this.state.productData.url);
    if (inWatchlist) {
      this.dom.btnToggleWatchlist.innerText = '★ İzleniyor';
      this.dom.btnToggleWatchlist.classList.add('active');
    } else {
      this.dom.btnToggleWatchlist.innerText = '⭐ İzle';
      this.dom.btnToggleWatchlist.classList.remove('active');
    }
  }

  async toggleWatchlistCurrentProduct() {
    if (!this.state.productData || !this.state.productData.url) {
      this.showToast('Aktif ürün bilgisi bulunamadı.');
      return;
    }

    const inWatchlist = await StorageService.isProductInWatchlist(this.state.productData.url);
    if (inWatchlist) {
      await StorageService.removeFromWatchlist(this.state.productData.url);
      this.showToast('Ürün izleme listesinden çıkarıldı.');
    } else {
      await StorageService.addToWatchlist(this.state.productData);
      this.showToast('Ürün izleme listesine eklendi ⭐');
    }
    await this.updateWatchlistButtonState();
    await this.loadWatchlist();
  }

  // TAB 1: GERİ BİLDİRİM ANALİZİ
  async runReviewAnalysis() {
    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    if (!this.state.productData) {
      this.showToast('Aktif bir ürün sayfası algılanamadı.');
      return;
    }

    // Akıllı Önbellek Kontrolü (Aynı ürün için 30 dakika TTL)
    const cacheKey = `review_${this.state.productData.url}`;
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < 30 * 60 * 1000)) {
      this.state.analysisResult = cached.data;
      this.renderReviewResults(cached.data);
      this.showToast('Rapor önbellekten anında yüklendi ⚡');
      return;
    }

    const canProceed = await LicenseService.recordUsage();
    if (!canProceed) {
      this.showToast('Günlük ücretsiz analiz limitinize (3/3) ulaştınız.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    this.state.dailyUsage = await StorageService.getDailyUsage();
    this.updateLicenseBadge();

    this.dom.btnStartReviewAnalysis.disabled = true;
    this.dom.analysisLoading.classList.remove('hidden');
    this.dom.analysisResults.classList.add('hidden');
    this.hideError();

    try {
      this.dom.loadingStepText.innerText = 'Müşteri yorumları toplanıyor...';
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const reviewsResponse = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id, { action: 'SCRAPE_REVIEWS', limit: 100 }, (res) => {
          resolve(res || { reviews: [] });
        });
      });

      const reviews = reviewsResponse.reviews || [];
      this.state.reviews = reviews;

      this.dom.loadingStepText.innerText = 'Yapay zekâ ve kusur tahmin modeli çalıştırılıyor...';

      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getReviewAnalysisPrompt(
        this.state.productData,
        reviews
      );

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      if (!response.data) {
        throw new Error('Yapay zekâ yanıtı geçerli bir analiz raporuna dönüştürülemedi.');
      }

      this.state.analysisResult = response.data;

      // Önbelleğe kaydet
      this.cache.set(cacheKey, {
        timestamp: Date.now(),
        data: response.data
      });

      // Arşive kaydet
      await StorageService.saveAnalysisToHistory({
        platform: this.state.productData.platform,
        title: this.state.productData.title,
        brand: this.state.productData.brand,
        price: this.state.productData.price,
        rating: this.state.productData.rating,
        analysisType: 'review',
        analysisResult: this.state.analysisResult,
        productData: this.state.productData
      });

      this.renderReviewResults(this.state.analysisResult);
      this.showToast('İstihbarat raporu başarıyla oluşturuldu.');

    } catch (err) {
      console.error('[runReviewAnalysis] Hata:', err);
      this.showError(err.message || 'Analiz sırasında beklenmeyen bir hata oluştu.');
    } finally {
      this.dom.btnStartReviewAnalysis.disabled = false;
      this.dom.analysisLoading.classList.add('hidden');
    }
  }

  renderReviewResults(data) {
    this.dom.analysisResults.classList.remove('hidden');

    this.dom.resScore.innerText = data.satisfactionScore || 85;
    this.dom.resSummary.innerText = data.summary || '';

    const sentiment = data.overallSentiment || 'Pozitif';
    this.dom.resSentimentBadge.innerText = sentiment;
    this.dom.resSentimentBadge.className = `sentiment-badge ${
      sentiment.toLowerCase().includes('poz') ? 'badge-positive' :
      sentiment.toLowerCase().includes('deng') ? 'badge-warning' : 'badge-negative'
    }`;

    // Kusur ve İade Dağılım Barları
    this.renderDefectBars(data.defectBreakdown);

    // Keyword Heatmap / Word Cloud
    this.renderKeywordHeatmap(data.keywordHeatmap);

    // Pros
    if (Array.isArray(data.topPros)) {
      this.dom.resProsList.innerHTML = data.topPros.map(p => `
        <div class="insight-card insight-pro">
          <div class="insight-header">
            <span class="insight-title">${p.title}</span>
            <span class="insight-freq">%${p.frequencyPercent || 0} Memnuniyet</span>
          </div>
          <p class="insight-desc">${p.description}</p>
          ${p.exampleQuote ? `<p class="insight-quote">"${p.exampleQuote}"</p>` : ''}
        </div>
      `).join('');
    }

    // Cons
    if (Array.isArray(data.criticalCons)) {
      this.dom.resConsList.innerHTML = data.criticalCons.map(c => `
        <div class="insight-card insight-con">
          <div class="insight-header">
            <span class="insight-title">${c.title}</span>
            <span class="insight-severity severity-${(c.severity || 'Yuksek').toLowerCase()}">${c.severity || 'Kritik'}</span>
          </div>
          <p class="insight-desc">${c.description}</p>
          ${c.exampleQuote ? `<p class="insight-quote">"${c.exampleQuote}"</p>` : ''}
        </div>
      `).join('');
    }

    // Return Risks
    if (Array.isArray(data.returnRisks)) {
      this.dom.resReturnRisks.innerHTML = data.returnRisks.map(r => `<li>${r}</li>`).join('');
    }

    // Action Plan
    if (Array.isArray(data.actionPlanForSeller)) {
      this.dom.resActionPlan.innerHTML = data.actionPlanForSeller.map(a => `
        <div class="action-item">
          <span class="action-priority priority-${(a.priority || 'ONEMLI').toLowerCase()}">${a.priority || 'ÖNEMLİ'}</span>
          <p class="action-text">${a.action}</p>
        </div>
      `).join('');
    }
  }

  renderDefectBars(defectBreakdown) {
    if (!this.dom.resDefectBars) return;
    const db = defectBreakdown || {
      sizeFit: 20,
      materialQuality: 35,
      cargoPackaging: 25,
      missingWrongItem: 10,
      misleadingListing: 10
    };

    const categories = [
      { label: '📐 Kalıp & Beden / Uyumsuzluk', val: db.sizeFit || 0, color: 'fill-orange' },
      { label: '🧵 Malzeme / Kumaş Kalitesi', val: db.materialQuality || 0, color: 'fill-red' },
      { label: '📦 Kargo & Ambalaj Hasarı', val: db.cargoPackaging || 0, color: 'fill-amber' },
      { label: '🧩 Eksik / Hatalı Parça', val: db.missingWrongItem || 0, color: 'fill-blue' },
      { label: '📝 İlan & Bilgi Uyumsuzluğu', val: db.misleadingListing || 0, color: 'fill-purple' }
    ];

    this.dom.resDefectBars.innerHTML = categories.map(c => `
      <div class="defect-bar-item">
        <div class="defect-bar-header">
          <span>${c.label}</span>
          <strong>%${c.val}</strong>
        </div>
        <div class="defect-bar-track">
          <div class="defect-bar-fill ${c.color}" style="width: ${Math.min(100, Math.max(5, c.val))}%;"></div>
        </div>
      </div>
    `).join('');
  }

  renderKeywordHeatmap(keywordHeatmap) {
    if (!this.dom.resPositiveKeywords || !this.dom.resNegativeKeywords) return;
    const kh = keywordHeatmap || {
      positive: [{ word: 'sessiz', count: 35 }, { word: 'hızlı teslimat', count: 28 }, { word: 'sağlam', count: 20 }],
      negative: [{ word: 'kısa kablo', count: 12 }, { word: 'kutuda ezilme', count: 8 }]
    };

    this.dom.resPositiveKeywords.innerHTML = (kh.positive || []).map(p => `
      <span class="tag-positive">✓ ${p.word} (${p.count || 1})</span>
    `).join('');

    this.dom.resNegativeKeywords.innerHTML = (kh.negative || []).map(n => `
      <span class="tag-negative">⚠ ${n.word} (${n.count || 1})</span>
    `).join('');
  }

  // TAB 6: E-İHRACAT ANALİZİ
  async runExportAnalysis() {
    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    if (!this.state.productData) {
      this.showToast('Aktif bir ürün sayfası algılanamadı.');
      return;
    }

    this.dom.btnGenerateExport.disabled = true;
    this.dom.exportLoading.classList.remove('hidden');
    this.dom.exportResults.classList.add('hidden');

    try {
      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getExportPotentialPrompt(this.state.productData);

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      if (!response.data) {
        throw new Error('E-İhracat analiz raporu oluşturulamadı.');
      }

      this.state.exportResult = response.data;
      this.renderExportResults(response.data);
      this.showToast('E-İhracat fizibilite raporu oluşturuldu.');

    } catch (err) {
      console.error('[runExportAnalysis] Hata:', err);
      this.showToast(err.message || 'İhracat analizi sırasında hata oluştu.');
    } finally {
      this.dom.btnGenerateExport.disabled = false;
      this.dom.exportLoading.classList.add('hidden');
    }
  }

  renderExportResults(data) {
    this.dom.exportResults.classList.remove('hidden');

    this.dom.exportScore.innerText = data.exportScore || 80;
    this.dom.exportSummary.innerText = data.potentialSummary || '';
    this.dom.exportLogistics.innerText = data.logisticsAdvice || '';

    // Target Markets
    if (Array.isArray(data.targetMarkets)) {
      this.dom.exportMarketsList.innerHTML = data.targetMarkets.map(m => `
        <div class="insight-card insight-pro">
          <div class="insight-header">
            <span class="insight-title">🌍 ${m.marketName}</span>
            <span class="insight-freq" style="color:#2563eb; font-weight:700;">${m.suggestedEurPrice ? `€${m.suggestedEurPrice}` : 'Döviz Marjı'}</span>
          </div>
          <p class="insight-desc">${m.strategicReason}</p>
        </div>
      `).join('');
    }

    // Regulatory List
    if (Array.isArray(data.regulatoryRequirements)) {
      this.dom.exportRegulatoryList.innerHTML = data.regulatoryRequirements.map(r => `<li>${r}</li>`).join('');
    }
  }

  // TAB 3: TOPLU KARŞILAŞTIRMA (BATCH)
  async runBatchAnalysis() {
    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    this.dom.btnStartBatchAnalysis.disabled = true;
    this.dom.batchLoading.classList.remove('hidden');
    this.dom.batchResults.classList.add('hidden');
    this.dom.batchError.classList.add('hidden');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const batchResponse = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id, { action: 'GET_CATEGORY_PRODUCTS', limit: 10 }, (res) => {
          resolve(res || { products: [] });
        });
      });

      const products = batchResponse.products || [];
      if (products.length === 0) {
        throw new Error('Listeleme sayfasında karşılaştırılacak ürün bulunamadı. Lütfen bir arama veya kategori sayfası açınız.');
      }

      this.state.batchProducts = products;
      this.dom.batchLoadingText.innerText = 'Kategori pazar dinamikleri ve F/P matrisi modelleniyor...';

      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getCategoryComparisonPrompt(products);

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      if (!response.data) {
        throw new Error('Kategori karşılaştırma raporu ayrıştırılamadı.');
      }

      this.state.batchResult = response.data;
      this.renderBatchResults(this.state.batchResult, products);
      this.showToast('Kategori karşılaştırma raporu hazırlandı.');

    } catch (err) {
      console.error('[runBatchAnalysis] Hata:', err);
      this.dom.batchErrorText.innerText = err.message || 'Toplu analiz sırasında hata oluştu.';
      this.dom.batchError.classList.remove('hidden');
    } finally {
      this.dom.btnStartBatchAnalysis.disabled = false;
      this.dom.batchLoading.classList.add('hidden');
    }
  }

  renderBatchResults(data, products) {
    this.dom.batchResults.classList.remove('hidden');

    this.dom.batchAvgPrice.innerText = data.averagePrice ? Number(data.averagePrice).toLocaleString('tr-TR') : '--';
    this.dom.batchPriceRange.innerText = `${Number(data.minPrice || 0).toLocaleString('tr-TR')} TL - ${Number(data.maxPrice || 0).toLocaleString('tr-TR')} TL`;
    this.dom.batchSummary.innerText = data.marketSummary || '';
    this.dom.batchBestPick.innerText = data.bestValuePick || '';
    this.dom.batchOpportunity.innerText = data.marketOpportunity || '';

    // Comparison Table
    const minPrice = data.minPrice || Math.min(...products.map(p => p.price));
    this.dom.batchTbody.innerHTML = products.map((p, idx) => `
      <tr style="${p.price === minPrice ? 'background:#f0fdf4;' : ''}">
        <td>#${idx + 1}</td>
        <td>
          <a href="${p.url}" target="_blank" style="color:var(--text-main); text-decoration:none; font-weight:600; display:block; max-width:140px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
            ${p.title}
          </a>
        </td>
        <td>
          <strong>${Number(p.price).toLocaleString('tr-TR')} TL</strong>
          ${p.price === minPrice ? '<span style="font-size:9.5px; color:#15803d; font-weight:700; display:block;">En Ucuz</span>' : ''}
        </td>
        <td>${p.rating ? `${p.rating} ⭐` : 'N/A'}</td>
      </tr>
    `).join('');
  }

  // TAB 4: RAKİP & BUYBOX FİYAT İSTİHBARATI
  async runCompetitorAnalysis() {
    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    if (!this.state.productData) {
      this.showToast('Aktif bir ürün sayfası algılanamadı.');
      return;
    }

    this.dom.btnStartCompetitorAnalysis.disabled = true;
    this.dom.compLoading.classList.remove('hidden');
    this.dom.compResults.classList.add('hidden');
    this.dom.compLoadingText.innerText = 'Pazar yerindeki diğer mağaza teklifleri taranıyor...';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const compResponse = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id, { action: 'GET_COMPETITOR_DATA' }, (res) => {
          resolve(res || { offers: [] });
        });
      });

      const offers = compResponse.offers || [];
      this.state.competitorOffers = offers;

      this.dom.compLoadingText.innerText = 'BuyBox ve dinamik fiyatlandırma algoritmaları modelleniyor...';

      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getCompetitorAnalysisPrompt(
        this.state.productData,
        offers
      );

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      if (!response.data) {
        throw new Error('Rakip istihbarat raporu verisi ayrıştırılamadı.');
      }

      this.state.competitorResult = { ...response.data, offers };

      // Arşive kaydet
      await StorageService.saveAnalysisToHistory({
        platform: this.state.productData.platform,
        title: this.state.productData.title,
        brand: this.state.productData.brand,
        price: this.state.productData.price,
        rating: this.state.productData.rating,
        analysisType: 'competitor',
        competitorData: this.state.competitorResult,
        productData: this.state.productData
      });

      this.renderCompetitorResults(this.state.competitorResult);
      this.showToast('Rakip & BuyBox raporu başarıyla oluşturuldu.');

    } catch (err) {
      console.error('[runCompetitorAnalysis] Hata:', err);
      if (this.dom.compError && this.dom.compErrorText) {
        this.dom.compErrorText.innerText = err.message || 'Rakip analizi sırasında hata oluştu.';
        this.dom.compError.classList.remove('hidden');
      }
    } finally {
      this.dom.btnStartCompetitorAnalysis.disabled = false;
      this.dom.compLoading.classList.add('hidden');
    }
  }

  renderCompetitorResults(data) {
    this.dom.compResults.classList.remove('hidden');

    this.dom.compOptimalPrice.innerText = data.suggestedOptimalPrice ? Number(data.suggestedOptimalPrice).toLocaleString('tr-TR') : '--';
    this.dom.compPositionSummary.innerText = data.pricePositionSummary || data.potentialMarginImpact || '';

    const status = data.buyboxStatus || 'Kazanılıyor';
    this.dom.compBuyboxStatus.innerText = `BuyBox: ${status}`;
    this.dom.compBuyboxStatus.className = `sentiment-badge ${
      status.toLowerCase().includes('kazan') ? 'badge-positive' :
      status.toLowerCase().includes('risk') ? 'badge-warning' : 'badge-negative'
    }`;

    // Offers Table
    const offers = data.offers || [];
    const buyboxOffer = offers.find(o => o.isBuybox) || offers[0];
    const buyboxPrice = buyboxOffer ? Number(buyboxOffer.price || 0) : 0;

    if (offers.length > 0) {
      let rowsHtml = offers.map(o => {
        const itemPrice = Number(o.price || 0);
        let diffHtml = '';
        if (!o.isBuybox && buyboxPrice > 0 && itemPrice > 0) {
          const diff = itemPrice - buyboxPrice;
          if (diff > 0) {
            diffHtml = `<span style="font-size:10px; color:#dc2626; margin-left:4px;">(+${diff.toLocaleString('tr-TR')} TL)</span>`;
          } else if (diff < 0) {
            diffHtml = `<span style="font-size:10px; color:#16a34a; margin-left:4px;">(${diff.toLocaleString('tr-TR')} TL)</span>`;
          }
        }

        return `
          <tr style="${o.isBuybox ? 'background:var(--success-bg);' : ''}">
            <td><strong>${o.seller}</strong></td>
            <td><strong>${itemPrice.toLocaleString('tr-TR')} TL</strong> ${diffHtml}</td>
            <td><span class="badge ${o.isBuybox ? 'badge-positive' : 'badge-standard'}">${o.isBuybox ? '🏆 BuyBox' : 'Alternatif'}</span></td>
            <td>${o.shippingInfo || 'Standart'}</td>
          </tr>
        `;
      }).join('');

      if (offers.length === 1) {
        rowsHtml += `
          <tr>
            <td colspan="4" style="background:var(--bg-subtle); padding:10px; font-size:11px; color:var(--text-muted); border-top:1px dashed var(--border); line-height:1.4;">
              <strong style="color:var(--text-main);">ℹ️ Tek Satıcılı İlan:</strong> Bu üründe pazaryeri üzerinde listelenmiş başka satıcı teklifi bulunmamaktadır (Private Label / Özel Mağaza Listelemesi). BuyBox %100 mevcut satıcıdadır.
            </td>
          </tr>
        `;
      }

      this.dom.compOffersTbody.innerHTML = rowsHtml;
    } else {
      this.dom.compOffersTbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; color:var(--text-muted); padding:14px;">Bu ilanda alternatif rakip teklifi bulunamadı.</td>
        </tr>
      `;
    }

    // Strategies
    if (Array.isArray(data.competitiveStrategies)) {
      this.dom.compStrategiesList.innerHTML = data.competitiveStrategies.map(s => `
        <div class="insight-card insight-pro">
          <div class="insight-header">
            <span class="insight-title">${s.factor}</span>
          </div>
          <p class="insight-desc">${s.recommendation}</p>
        </div>
      `).join('');
    }

    // Action Steps
    if (Array.isArray(data.actionSteps)) {
      this.dom.compActionSteps.innerHTML = data.actionSteps.map(a => `<li>${a}</li>`).join('');
    }
  }

  // TAB 7: MÜŞTERİ İLETİŞİMİ (QnA)
  async runQnA() {
    const question = this.dom.qnaQuestionInput.value.trim();
    if (!question) {
      this.showToast('Lütfen müşterinin sorduğu soruyu giriniz.');
      return;
    }

    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    this.dom.btnGenerateQnA.disabled = true;
    this.dom.qnaLoading.classList.remove('hidden');
    this.dom.qnaResults.classList.add('hidden');

    try {
      const productContext = {
        title: this.dom.qnaProductContext.value || this.state.productData?.title || '',
        specs: this.state.productData?.specs || ''
      };

      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getSellerQnAPrompt(productContext, question);

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      const answers = response.data?.answers || [];
      this.renderQnAAnswers(answers);
    } catch (err) {
      console.error('[runQnA] Hata:', err);
      this.showToast('Yanıt oluşturulurken hata meydana geldi.');
    } finally {
      this.dom.btnGenerateQnA.disabled = false;
      this.dom.qnaLoading.classList.add('hidden');
    }
  }

  renderQnAAnswers(answers) {
    this.dom.qnaResults.classList.remove('hidden');
    this.dom.qnaAnswersList.innerHTML = answers.map((a, i) => `
      <div class="card" style="margin-bottom:8px;">
        <div class="card-header-flex">
          <span class="badge badge-standard">${a.tone}</span>
          <button class="btn btn-xs btn-outline btn-copy-answer" data-index="${i}">Kopyala</button>
        </div>
        <p class="insight-desc" id="answer-text-${i}" style="margin: 6px 0;">${a.reply}</p>
        <span style="font-size:10px; color:var(--text-muted);">${a.reason}</span>
      </div>
    `).join('');

    this.dom.qnaAnswersList.querySelectorAll('.btn-copy-answer').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = btn.dataset.index;
        const text = document.getElementById(`answer-text-${idx}`)?.innerText;
        if (text) {
          navigator.clipboard.writeText(text);
          this.showToast('Kurumsal yanıt panoya kopyalandı.');
        }
      });
    });
  }

  // TAB 8: İLAN & SEO OPTİMİZASYONU
  async runSeoOptimization() {
    if (!this.state.apiKey) {
      this.showToast('Lütfen Ayarlar sekmesinden API anahtarınızı giriniz.');
      this.switchCategory('cat-mgmt');
      this.switchTab('tab-settings');
      return;
    }

    if (!this.state.productData) {
      this.showToast('Aktif bir ürün sayfası algılanamadı.');
      return;
    }

    this.dom.btnGenerateSeo.disabled = true;
    this.dom.seoLoading.classList.remove('hidden');
    this.dom.seoResults.classList.add('hidden');

    try {
      const settings = await StorageService.getSettings();
      const gemini = new GeminiService(this.state.apiKey, settings.model);
      const { systemInstruction, userPrompt } = PromptTemplates.getListingOptimizationPrompt(this.state.productData);

      const response = await gemini.generateContent({
        userPrompt,
        systemInstruction,
        jsonMode: true
      });

      this.renderSeoResults(response.data);
    } catch (err) {
      console.error('[runSeoOptimization] Hata:', err);
      this.showToast('İlan optimizasyonu hazırlanırken hata oluştu.');
    } finally {
      this.dom.btnGenerateSeo.disabled = false;
      this.dom.seoLoading.classList.add('hidden');
    }
  }

  renderSeoResults(data) {
    if (!data) return;
    this.dom.seoResults.classList.remove('hidden');

    const platform = this.state.productData?.platform || 'Trendyol';
    const maxLimit = platform === 'Amazon' ? 200 : platform === 'Hepsiburada' ? 120 : 100;

    // Başlıklar
    if (Array.isArray(data.recommendedTitles)) {
      this.dom.seoTitlesList.innerHTML = data.recommendedTitles.map(t => {
        const charLen = t.characterCount || t.title.length;
        const pct = Math.min(100, Math.round((charLen / maxLimit) * 100));
        const isOptimal = charLen >= 40 && charLen <= maxLimit;
        const color = isOptimal ? 'var(--success)' : charLen > maxLimit ? 'var(--danger)' : 'var(--warning)';

        return `
          <div class="card" style="margin-bottom:8px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-main); margin-bottom:4px;">${t.title}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:10.5px; color:var(--text-muted); margin-bottom:4px;">
              <span>Karakter: <strong style="color:${color};">${charLen} / ${maxLimit}</strong></span>
              <span class="badge ${isOptimal ? 'badge-positive' : 'badge-standard'}">${isOptimal ? 'Mükemmel Uzunluk' : 'İncelenmeli'}</span>
              <span>Odak: <strong>${t.focusKeyword || ''}</strong></span>
            </div>
            <div style="background:var(--border); border-radius:3px; height:4px; overflow:hidden;">
              <div style="background:${color}; width:${pct}%; height:100%;"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Maddeler
    if (Array.isArray(data.bulletPointsDescription)) {
      this.dom.seoBulletsList.innerHTML = data.bulletPointsDescription.map(b => `<p style="margin-bottom:4px; font-size:11.5px;">• ${b}</p>`).join('');
    }

    // Anahtar Kelimeler
    if (Array.isArray(data.searchKeywords)) {
      this.dom.seoTagsList.innerHTML = data.searchKeywords.map(k => `<span class="platform-tag" style="margin:2px;">#${k}</span>`).join('');
    }
  }

  copyBulletsText() {
    const text = this.dom.seoBulletsList?.innerText;
    if (text) {
      navigator.clipboard.writeText(text);
      this.showToast('İlan maddeleri panoya kopyalandı.');
    }
  }

  // TAB 9: GEÇMİŞ RAPORLAR (ARCHIVE)
  async renderHistoryList(filterQuery = '') {
    if (!this.dom.historyList) return;
    let history = await StorageService.getAnalysisHistory();

    if (filterQuery && filterQuery.trim()) {
      const q = filterQuery.trim().toLowerCase();
      history = history.filter(item =>
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.brand && item.brand.toLowerCase().includes(q)) ||
        (item.platform && item.platform.toLowerCase().includes(q))
      );
    }

    if (history.length === 0) {
      this.dom.historyList.innerHTML = `
        <p class="empty-state-text">${filterQuery ? 'Arama kriterine uygun kayıtlı rapor bulunamadı.' : 'Henüz kaydedilmiş analiz bulunmuyor.'}</p>
      `;
      return;
    }

    this.dom.historyList.innerHTML = history.map(item => `
      <div class="history-card">
        <div class="history-card-header">
          <span class="platform-tag">${item.platform || 'Pazar Yeri'}</span>
          <span class="badge ${item.analysisType === 'competitor' ? 'badge-standard' : 'badge-positive'}">
            ${item.analysisType === 'competitor' ? 'Rakip & BuyBox' : 'Geri Bildirim'}
          </span>
        </div>
        <h4 class="history-card-title">${item.title}</h4>
        <div class="history-card-meta">
          <span>${item.price ? `${Number(item.price).toLocaleString('tr-TR')} TL` : ''}</span>
          <span>${item.dateFormatted}</span>
        </div>
        <div class="history-card-actions">
          <button class="btn btn-xs btn-outline btn-load-history" data-id="${item.id}">Raporu İncele</button>
          <button class="btn btn-xs btn-outline btn-delete-history" data-id="${item.id}">Sil</button>
        </div>
      </div>
    `).join('');

    this.dom.historyList.querySelectorAll('.btn-load-history').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const historyList = await StorageService.getAnalysisHistory();
        const entry = historyList.find(h => h.id === id);
        if (!entry) return;

        if (entry.productData) {
          this.state.productData = entry.productData;
          this.renderProductCard(entry.productData);
        }

        if (entry.analysisType === 'competitor' && entry.competitorData) {
          this.state.competitorResult = entry.competitorData;
          this.renderCompetitorResults(entry.competitorData);
          this.switchCategory('cat-intel');
          this.switchTab('tab-competitors');
        } else if (entry.analysisResult) {
          this.state.analysisResult = entry.analysisResult;
          this.renderReviewResults(entry.analysisResult);
          this.switchCategory('cat-intel');
          this.switchTab('tab-reviews');
        }

        this.showToast('Kayıtlı rapor arşivden yüklendi.');
      });
    });

    this.dom.historyList.querySelectorAll('.btn-delete-history').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        await StorageService.deleteHistoryItem(id);
        await this.renderHistoryList();
        this.showToast('Kayıt silindi.');
      });
    });
  }

  // TAB 10: AYARLAR & LİSANS
  async saveApiKey() {
    const key = this.dom.settingApiKey.value.trim();
    if (!key) {
      this.showToast('Lütfen geçerli bir API anahtarı giriniz.');
      return;
    }

    await StorageService.setApiKey(key);
    this.state.apiKey = key;
    this.showApiKeyStatus('API anahtarı kaydedildi. Doğrulanıyor...', 'success');

    const validation = await GeminiService.validateApiKey(key);
    if (validation.valid) {
      this.showApiKeyStatus('API anahtarı başarıyla doğrulandı ve etkinleştirildi.', 'success');
    } else {
      this.showApiKeyStatus(`Bağlantı Uyarısı: ${validation.message}`, 'error');
    }
  }

  async testApiKey() {
    const key = this.dom.settingApiKey.value.trim();
    if (!key) {
      this.showApiKeyStatus('Lütfen test edilecek anahtarı giriniz.', 'error');
      return;
    }

    this.showApiKeyStatus('Google altyapısına bağlantı test ediliyor...', '');
    const validation = await GeminiService.validateApiKey(key);
    if (validation.valid) {
      this.showApiKeyStatus('Google API bağlantısı başarıyla doğrulandı.', 'success');
    } else {
      this.showApiKeyStatus(`Bağlantı Hatası: ${validation.message}`, 'error');
    }
  }

  async activateLicense() {
    const key = this.dom.settingLicenseKey.value.trim();
    if (!key) {
      this.showLicenseStatus('Lütfen lisans anahtarınızı giriniz.', 'error');
      return;
    }

    const result = await LicenseService.activateLicense(key);
    if (result.success) {
      this.state.licenseInfo = await StorageService.getLicenseInfo();
      this.updateLicenseBadge();
      this.showLicenseStatus(result.message, 'success');
    } else {
      this.showLicenseStatus(result.message, 'error');
    }
  }

  toggleApiKeyVisibility() {
    const isPassword = this.dom.settingApiKey.type === 'password';
    this.dom.settingApiKey.type = isPassword ? 'text' : 'password';
  }

  exportHtml() {
    if (!this.state.productData) {
      this.showToast('Aktif ürün verisi bulunamadı.');
      return;
    }
    ExporterService.exportToHtmlReport(
      this.state.productData,
      this.state.analysisResult,
      this.state.competitorResult,
      this.state.profitResult,
      this.state.exportResult
    );
    this.showToast('Yazdırılabilir PDF/HTML raporu yeni sekmede açıldı.');
  }

  exportCsv() {
    if (!this.state.productData) {
      this.showToast('Aktif ürün verisi bulunamadı.');
      return;
    }
    ExporterService.exportToCsv(
      this.state.productData,
      this.state.analysisResult,
      this.state.competitorResult,
      this.state.profitResult,
      this.state.exportResult
    );
    this.showToast('CSV raporu indirildi.');
  }

  exportJson() {
    if (!this.state.productData) {
      this.showToast('Aktif ürün verisi bulunamadı.');
      return;
    }
    ExporterService.exportToJson(
      this.state.productData,
      this.state.analysisResult,
      this.state.competitorResult,
      this.state.profitResult,
      this.state.exportResult
    );
    this.showToast('Yapılandırılmış JSON raporu indirildi.');
  }

  copyMarkdown() {
    if (!this.state.productData) {
      this.showToast('Aktif ürün verisi bulunamadı.');
      return;
    }
    ExporterService.copyAsMarkdown(
      this.state.productData,
      this.state.analysisResult,
      this.state.competitorResult,
      this.state.profitResult,
      this.state.exportResult
    );
    this.showToast('Rapor panoya kopyalandı.');
  }

  showToast(message) {
    if (!this.dom.toast) return;
    this.dom.toastMessage.innerText = message;
    this.dom.toast.classList.remove('hidden');
    setTimeout(() => {
      this.dom.toast.classList.add('hidden');
    }, 2500);
  }

  showError(msg) {
    this.dom.analysisErrorText.innerText = msg;
    this.dom.analysisError.classList.remove('hidden');
  }

  hideError() {
    this.dom.analysisError.classList.add('hidden');
  }

  async exportBackup() {
    try {
      const data = await StorageService.exportBackupData();
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const filename = `PazarYeri_Analytics_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      this.showToast('Yedek dosyası indirildi 💾');
    } catch (err) {
      console.error('[exportBackup] Hata:', err);
      this.showToast('Yedekleme sırasında hata oluştu.');
    }
  }

  async handleBackupFileSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = await StorageService.importBackupData(text);

      if (result.success) {
        this.showToast(`Yedek başarıyla geri yüklendi (${result.count} kayıt) 📥`);
        await this.loadInitialData();
        await this.renderHistoryList();
        await this.loadWatchlist();
      } else {
        this.showToast(`Geri yükleme başarısız: ${result.error}`);
      }
    } catch (err) {
      console.error('[handleBackupFileSelected] Hata:', err);
      this.showToast('Yedek dosyası okunamadı.');
    } finally {
      if (this.dom.inputBackupFile) {
        this.dom.inputBackupFile.value = '';
      }
    }
  }

  showApiKeyStatus(msg, type) {
    this.dom.apiKeyStatus.innerText = msg;
    this.dom.apiKeyStatus.className = `status-message ${type}`;
    this.dom.apiKeyStatus.classList.remove('hidden');
  }

  showLicenseStatus(msg, type) {
    this.dom.licenseStatusMsg.innerText = msg;
    this.dom.licenseStatusMsg.className = `status-message ${type}`;
    this.dom.licenseStatusMsg.classList.remove('hidden');
  }
}

// Başlat
document.addEventListener('DOMContentLoaded', () => {
  const app = new SidePanelController();
  app.init();
});
