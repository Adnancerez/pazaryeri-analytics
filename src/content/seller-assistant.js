/**
 * PazarYeri Analytics - Satıcı Paneli Müşteri Temsilcisi Enjektörü
 * Trendyol Satıcı Paneli (partner.trendyol.com) ve Hepsiburada Satıcı Merkezinde
 * müşteri sorularının yanına kurumsal yanıt hazırlama butonlarını entegre eder.
 */

window.PazarYeriSellerAssistant = {
  init() {
    if (!window.location.hostname.includes('partner.trendyol.com') && 
        !window.location.hostname.includes('merchant.hepsiburada.com') &&
        !window.location.hostname.includes('sellercentral.amazon.com.tr') &&
        !window.location.hostname.includes('so.n11.com')) {
      return;
    }

    const observer = new MutationObserver(() => {
      this.injectReplyButtons();
    });

    observer.observe(document.body, { childList: true, subtree: true });
    this.injectReplyButtons();
  },

  injectReplyButtons() {
    const DOM = window.PazarYeriDOM;
    if (!DOM) return;

    const textareas = DOM.querySelectorAllFallback([
      'textarea[placeholder*="Cevap"]',
      'textarea[placeholder*="cevap"]',
      'textarea[placeholder*="Yanıt"]',
      'textarea[class*="answer"]',
      'textarea[class*="reply"]',
      '.question-answer-container textarea',
      '.qa-reply-box textarea'
    ]);

    textareas.forEach(textarea => {
      if (textarea.dataset.pazaryeriInjected === 'true') return;
      textarea.dataset.pazaryeriInjected = 'true';

      const parent = textarea.parentElement;
      if (!parent) return;

      const btnContainer = document.createElement('div');
      btnContainer.className = 'pazaryeri-quick-actions';
      btnContainer.style.cssText = `
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
        margin-bottom: 6px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 11px;
      `;

      const titleSpan = document.createElement('span');
      titleSpan.innerText = '⚡ PA Yanıtla:';
      titleSpan.style.cssText = 'font-weight: 700; color: #2563eb; font-size: 11px;';
      btnContainer.appendChild(titleSpan);

      const tones = [
        { label: 'Kurumsal', key: 'professional', bg: '#0f172a' },
        { label: 'Satış Odaklı', key: 'sales', bg: '#16a34a' },
        { label: 'Öz / Net', key: 'concise', bg: '#475569' }
      ];

      tones.forEach(t => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.innerText = t.label;
        btn.style.cssText = `
          background: ${t.bg};
          color: #ffffff;
          border: none;
          border-radius: 4px;
          padding: 4px 8px;
          font-size: 10.5px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.15s;
        `;

        btn.addEventListener('click', async (e) => {
          e.preventDefault();
          const origText = btn.innerText;
          btn.innerText = '...';
          btn.disabled = true;

          try {
            const questionEl = DOM.querySelectorFallback([
              '.question-text',
              '[class*="question-content"]',
              '.customer-question',
              '[class*="question-body"]'
            ], parent.closest('.question-item') || parent.closest('[class*="question"]') || document.body);

            const questionText = DOM.cleanText(questionEl?.innerText || '');
            const productTitle = document.title;

            chrome.runtime.sendMessage({
              action: 'GENERATE_QUICK_REPLY',
              data: {
                question: questionText,
                productTitle: productTitle,
                tone: t.key
              }
            }, (response) => {
              btn.innerText = origText;
              btn.disabled = false;

              if (response && response.reply) {
                textarea.value = response.reply;
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
                textarea.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          } catch (err) {
            console.error('[PazarYeri Analytics] Hata:', err);
            btn.innerText = origText;
            btn.disabled = false;
          }
        });

        btnContainer.appendChild(btn);
      });

      parent.insertBefore(btnContainer, textarea.nextSibling);
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.PazarYeriSellerAssistant.init());
} else {
  window.PazarYeriSellerAssistant.init();
}
