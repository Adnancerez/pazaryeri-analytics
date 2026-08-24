/**
 * PazarYeri AI - Background Service Worker (Manifest V3)
 * SidePanel yönetimi, context menü, SPA URL senkronizasyonu ve masaüstü bildirimleri.
 */

import { StorageService } from '../utils/storage.js';
import { GeminiService } from '../services/gemini.js';
import { PromptTemplates } from '../services/prompts.js';

// Kurulum ve güncelleme olayları
chrome.runtime.onInstalled.addListener(() => {
  console.log('[PazarYeri AI] Eklenti başarıyla yüklendi.');

  // Chrome SidePanel'in tek tıkla açılmasını sağla
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((err) => {
      console.warn('[PazarYeri AI] setPanelBehavior uyarısı:', err);
    });
  }

  // Sağ tık menüsü oluştur
  chrome.contextMenus.create({
    id: 'pazaryeri-analyze-selection',
    title: '⚡ PazarYeri AI: Bu Metni / Yorumu Analiz Et',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'pazaryeri-open-panel',
    title: '📊 PazarYeri AI Yan Panelini Aç',
    contexts: ['page']
  });
});

// Sağ tık menü tıklamalarını dinle
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'pazaryeri-open-panel' && tab?.id) {
    chrome.sidePanel.open({ tabId: tab.id }).catch(err => console.error(err));
  } else if (info.menuItemId === 'pazaryeri-analyze-selection' && tab?.id) {
    chrome.sidePanel.open({ tabId: tab.id }).then(() => {
      // Seçili metni panele ilet
      chrome.runtime.sendMessage({
        action: 'EXTERNAL_SELECTION_ANALYSIS',
        text: info.selectionText
      }).catch(() => {});
    }).catch(err => console.error(err));
  }
});

// SPA URL Geçişlerini Dinle ve Yan Panele Bildir
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' || changeInfo.url) {
    const url = tab.url || changeInfo.url || '';
    if (
      url.includes('trendyol.com') ||
      url.includes('hepsiburada.com') ||
      url.includes('amazon.com.tr') ||
      url.includes('n11.com')
    ) {
      chrome.runtime.sendMessage({
        action: 'PAGE_NAVIGATED',
        tabId,
        url
      }).catch(() => {});
    }
  }
});

// Mesaj Yönlendirici
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'OPEN_SIDEPANEL') {
    if (sender.tab?.id) {
      chrome.sidePanel.open({ tabId: sender.tab.id }).catch((err) => console.error(err));
      sendResponse({ success: true });
    }
    return true;
  }

  if (message.action === 'GENERATE_QUICK_REPLY') {
    (async () => {
      try {
        const apiKey = await StorageService.getApiKey();
        if (!apiKey) {
          sendResponse({ error: 'Lütfen önce PazarYeri AI panelinden Gemini API anahtarınızı girin.' });
          return;
        }

        const { question, productTitle, tone } = message.data;
        const gemini = new GeminiService(apiKey);
        const { systemInstruction, userPrompt } = PromptTemplates.getSellerQnAPrompt(
          { title: productTitle, specs: '' },
          question
        );

        const result = await gemini.generateContent({
          userPrompt,
          systemInstruction,
          jsonMode: true
        });

        const answers = result.data?.answers || [];
        const selected = answers.find(a => a.toneKey === tone) || answers[0];

        sendResponse({
          success: true,
          reply: selected ? selected.reply : result.text
        });
      } catch (err) {
        console.error('[ServiceWorker.GENERATE_QUICK_REPLY] Hata:', err);
        sendResponse({ error: err.message });
      }
    })();
    return true;
  }

  if (message.action === 'TRIGGER_PRICE_NOTIFICATION') {
    const { title, oldPrice, newPrice, platform } = message.data || {};
    if (chrome.notifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: `⚡ Fiyat Uyarısı: ${platform || 'Pazar Yeri'}`,
        message: `${title ? title.slice(0, 45) + '...' : 'İzlenen ürün'}\nFiyat: ${Number(oldPrice).toLocaleString('tr-TR')} TL ➔ ${Number(newPrice).toLocaleString('tr-TR')} TL'ye güncellendi!`,
        priority: 2
      });
    }
    sendResponse({ success: true });
    return true;
  }

  return false;
});
