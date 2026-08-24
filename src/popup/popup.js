/**
 * PazarYeri Analytics - Popup Controller
 */

import { StorageService } from '../utils/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  const badgeEl = document.getElementById('popup-badge');
  const dotEl = document.getElementById('popup-dot');
  const statusTextEl = document.getElementById('popup-status-text');
  const btnOpenPanel = document.getElementById('btn-open-sidepanel');
  const linkOptions = document.getElementById('link-options');

  // Lisans durumu
  const license = await StorageService.getLicenseInfo();
  const usage = await StorageService.getDailyUsage();

  if (license.isPro) {
    badgeEl.innerText = 'Kurumsal PRO';
    badgeEl.classList.add('pro');
  } else {
    const remaining = Math.max(0, 3 - usage.count);
    badgeEl.innerText = `Standart (${remaining}/3)`;
  }

  // Aktif sekme kontrolü
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url) {
      if (tab.url.includes('trendyol.com')) {
        dotEl.classList.add('active');
        statusTextEl.innerText = 'Trendyol sayfası aktif';
      } else if (tab.url.includes('hepsiburada.com')) {
        dotEl.classList.add('active');
        statusTextEl.innerText = 'Hepsiburada sayfası aktif';
      } else if (tab.url.includes('amazon.com.tr') || tab.url.includes('amazon.')) {
        dotEl.classList.add('active');
        statusTextEl.innerText = 'Amazon sayfası aktif';
      } else if (tab.url.includes('n11.com')) {
        dotEl.classList.add('active');
        statusTextEl.innerText = 'N11 sayfası aktif';
      } else {
        statusTextEl.innerText = 'Pazar yeri sayfası bekleniyor';
      }
    }

    // Yan paneli aç
    btnOpenPanel.addEventListener('click', async () => {
      if (tab && tab.id) {
        await chrome.sidePanel.open({ tabId: tab.id });
        window.close();
      }
    });

    linkOptions.addEventListener('click', async (e) => {
      e.preventDefault();
      if (tab && tab.id) {
        await chrome.sidePanel.open({ tabId: tab.id });
        window.close();
      }
    });

  } catch (err) {
    console.error('[Popup] Hata:', err);
  }
});
