/**
 * PazarYeri AI - Google Gemini API Entegrasyonu (BYOK Modeli)
 * Gemini 2.0 Flash ve Gemini 1.5 Pro destekli, doğrudan istemci taraflı API istemcisi.
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export class GeminiService {
  constructor(apiKey, model = 'gemini-3.6-flash') {
    this.apiKey = apiKey ? apiKey.trim() : '';
    this.model = model || 'gemini-3.6-flash';
  }

  /**
   * API Anahtarının geçerliliğini hızlıca test eder.
   */
  static async validateApiKey(apiKey) {
    if (!apiKey || apiKey.trim().length < 15) {
      return { valid: false, message: 'Lütfen geçerli bir Google AI Studio API anahtarı girin.' };
    }

    try {
      const client = new GeminiService(apiKey);
      const res = await client.generateContent({
        userPrompt: 'Merhaba, sadece "OK" yaz.',
        jsonMode: false
      });
      if (res && res.text) {
        return { valid: true, message: 'API Anahtarı başarıyla doğrulandı!' };
      }
      return { valid: false, message: 'API yanıt vermedi, lütfen anahtarınızı kontrol edin.' };
    } catch (err) {
      return { valid: false, message: err.message || 'API anahtarı doğrulanamadı.' };
    }
  }

  /**
   * Gemini API'ye istek gönderir.
   */
  async generateContent({ userPrompt, systemInstruction = '', jsonMode = true, temperature = 0.2 }) {
    if (!this.apiKey) {
      throw new Error('Google AI Studio API anahtarı bulunamadı! Lütfen Ayarlar sekmesinden anahtarınızı girin.');
    }

    // İstek gönder ve model 404 verirse yedek güncel modelleri otomatik dene
    const modelsToTry = [
      this.model,
      'gemini-3.6-flash',
      'gemini-2.5-flash',
      'gemini-1.5-flash'
    ];
    // Tekrarları temizle
    const uniqueModels = [...new Set(modelsToTry.filter(Boolean))];

    let lastError = null;

    for (const currentModel of uniqueModels) {
      const endpoint = `${GEMINI_API_BASE}/${currentModel}:generateContent?key=${this.apiKey}`;

      const requestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: temperature,
          maxOutputTokens: 4096
        }
      };

      if (jsonMode) {
        requestBody.generationConfig.responseMimeType = 'application/json';
      }

      if (systemInstruction) {
        requestBody.systemInstruction = {
          parts: [{ text: systemInstruction }]
        };
      }

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const status = response.status;
          const msg = errorData.error?.message || response.statusText;

          if (status === 400 && msg.includes('API_KEY_INVALID')) {
            throw new Error('Geçersiz API Anahtarı! Lütfen Google AI Studio üzerinden yeni bir anahtar alıp girin.');
          }
          if (status === 429) {
            throw new Error('Google AI istek kotanız doldu veya çok hızlı istek gönderdiniz. Lütfen birkaç saniye bekleyin.');
          }
          if (status === 403) {
            throw new Error('API erişim izni reddedildi. API anahtarınızın Generative Language API iznine sahip olduğundan emin olun.');
          }

          // Model bulunamadı (404) veya deprecation hatası ise sonraki modeli dene
          if (status === 404 || msg.includes('no longer available')) {
            console.warn(`[GeminiService] Model ${currentModel} kullanılamadı, sonraki model deneniyor... Hata: ${msg}`);
            lastError = new Error(`Google API Hatası (${status}): ${msg}`);
            continue;
          }

          throw new Error(`Google API Hatası (${status}): ${msg}`);
        }

        const data = await response.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        if (!rawText) {
          throw new Error('Gemini modelinden boş yanıt döndü. Lütfen tekrar deneyin.');
        }

        let parsedData = null;
        if (jsonMode) {
          try {
            let cleaned = rawText.trim();
            if (cleaned.startsWith('```json')) {
              cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
            } else if (cleaned.startsWith('```')) {
              cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
            }
            parsedData = JSON.parse(cleaned);
          } catch (jsonErr) {
            console.warn('[GeminiService] JSON parse uyarısı, ham metin kullanılacak:', jsonErr);
          }
        }

        return {
          text: rawText,
          data: parsedData,
          usage: data.usageMetadata || null
        };

      } catch (err) {
        if (err.message?.includes('Geçersiz API Anahtarı') || err.message?.includes('429') || err.message?.includes('403')) {
          throw err;
        }
        lastError = err;
      }
    }

    throw lastError || new Error('Tüm modeller denendi ancak yanıt alınamadı.');
  }
}
