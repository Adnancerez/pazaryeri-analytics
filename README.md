# PazarYeri Analytics — E-Ticaret İstihbarat & Finans Motoru

> **"E-Ticaret İstihbaratında Veriye Dayalı Güç"**  
> *Next-Gen Marketplace Intelligence & Profit Engine for Trendyol, Hepsiburada, Amazon TR & N11*

[![Manifest V3](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Gemini 3.6 Flash](https://img.shields.io/badge/AI_Engine-Gemini_3.6_Flash-059669.svg)](https://aistudio.google.com/)
[![Tests Passing](https://img.shields.io/badge/Unit_Tests-49%20Passing-success.svg)](package.json)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero_External-10B981.svg)](package.json)
[![Brand Guidelines](https://img.shields.io/badge/Brand_Identity-Enterprise_V1.0-6366F1.svg)](docs/BRAND_GUIDELINES.md)

---

**PazarYeri Analytics**, Türkiye ve küresel e-ticaret pazar yerlerinde faaliyet gösteren kurumsal ve bireysel satıcılar için geliştirilmiş **Pazar İstihbaratı, Müşteri Geri Bildirim Analitiği, Komisyon & Kâr Marjı Simülatörü, PPC Sponsorlu Reklam (ACoS/ROAS) Hesaplayıcı, Rakip & BuyBox Fiyat Takibi, E-İhracat Analitiği, Kategori Toplu Karşılaştırma, Ürün İzleme (Watchlist), İlan Optimizasyonu (SEO Sağlık Skoru), Satıcı Paneli Otomatik Yanıt Asistanı ve Veri Yedekleme/Geri Yükleme Motoru**dur.

Manifest V3 mimarisinde çalışan sistem, **BYOK (Bring Your Own Key)** altyapısıyla çalışır ve doğrudan Google Generative Language (Gemini) altyapısına bağlanarak sıfır sunucu maliyetiyle kurumsal analiz sunar.

---

## 1. Kurulum ve Hızlı Başlangıç

1. Google Chrome tarayıcınızda adres çubuğuna şunu yazıp Enter'a basınız:
   ```text
   chrome://extensions/
   ```
2. Sağ üst köşedeki **Geliştirici Modu** (Developer Mode) anahtarını açınız.
3. Sol üstteki **"Paketlenmemiş öğe yükle"** butonuna tıklayınız.
4. Bu proje klasörünü seçiniz.

> [!TIP]
> **Klavye Kısayolu:** Herhangi bir e-ticaret sayfasındayken `Alt+Shift+P` tuşlarına basarak yan paneli doğrudan açıp kapatabilirsiniz.

---

## 2. API Yapılandırması

Sistem doğrudan Google altyapısıyla çalışmaktadır:

1. [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) adresinden ücretsiz API anahtarınızı alınız.
2. Eklenti yan panelindeki **"Yönetim > Ayarlar & Lisans"** sekmesine anahtarınızı girerek **"Kaydet & Doğrula"** butonuna basınız.

---

## 3. Kurumsal Marka Kimliği & Store Varlıkları

Marka tasarımı ve vitrin materyalleri B2B SaaS ve FinTech standartlarında yapılandırılmıştır:
* 📘 **Marka Kimlik Rehberi:** Detaylı logo anatomisi, renk kodları ve ses tonu için [`docs/BRAND_GUIDELINES.md`](docs/BRAND_GUIDELINES.md) belgesini inceleyiniz.
* 🎨 **Vektörel Logo Seti:** `assets/branding/` (Master Kare Logo, Yatay Logo, Sembol Logo SVG).
* 🖼️ **Chrome Web Store Vitrin Varlıkları:** `assets/store/` (440x280 Küçük Tanıtım Kartı, 1400x560 Marquee Banner ve 5 Adet 1280x800 Özellik Slaytı).
* ⚙️ **Marka Varlıkları Oluşturucu:** `python scripts/generate_brand_assets.py` komutuyla tüm ikon ve store görselleri sıfır bağımlılıkla yeniden üretilebilir.

---

## 4. Temel Modüller ve İş Akışları

Panel 4 ana operasyonel kategoriye ayrılmış ergonomik segmented tasarıma sahiptir:

### 📊 A. İstihbarat & Pazar Analitiği
* **Geri Bildirim & Kusur Dağılımı:** Müşteri yorumlarını analiz eder, 5 kategorili kusur dağılımı (Kalıp, Malzeme, Kargo, Eksik, İlan) ve Duygu/Kelime Bulutu (`Word Cloud`) sunar.
* **Toplu Kıyas (Batch):** Kategori/Arama sayfalarında ilk 10 ürünü kıyaslar ve pazar fırsatlarını gösterir.
* **Rakip & BuyBox:** Diğer satıcı tekliflerini listeler, BuyBox durumunu tespit eder ve repricing önerisi verir.

### 💰 B. Finans & Kâr Simülasyonu
* **Komisyon & Net Kâr Hesaplayıcı:** Kategori komisyonları (%10-%21), kargo baremleri, KDV ve ek maliyetleri düşerek net kâr, marj ve başabaş (zarar etmeme) taban fiyatını hesaplar.
* **PPC Reklam & ACoS / ROAS Simülatörü:** Sponsorlu ürün reklamları için TBM, Hedef ACoS, Reklam Sonrası Net Kâr ve Başabaş ACoS sınırını hesaplar.
* **E-İhracat & Çoklu Kur:** TRY, USD, EUR, AED kur dönüşümleri ve sınır ötesi pazarlara (Amazon AB, Trendyol Körfez vb.) ihracat uygunluk analizi.

### 🎯 C. Operasyon & Müşteri İlişkileri
* **Fiyat İzleme & Sparkline:** Ürünleri tek tıkla ("⭐ İzle") listeye alır, dinamik mini SVG fiyat trend çizgisi (`Sparkline`) ile fiyat geçmişini gösterir, *"🔄 Fiyatları Yenile"* butonuyla toplu günceller.
* **Satıcı Paneli Sayfa İçi Asistanı:** Trendyol Partner (`partner.trendyol.com`) ve Hepsiburada portalında müşteri sorularının yanına otomatik `"⚡ PA Yanıtla"` butonları (Kurumsal, Satış Odaklı, Öz) enjekte eder.
* **Müşteri Soru-Cevap (QnA):** Hızlı soru şablonları (Kargo, Orijinallik, Beden vb.) ile 3 farklı kurumsal tonda resmi mağaza yanıtı hazırlar.
* **İlan SEO:** Pazar yeri karakter sınırlarına duyarlı (Trendyol: 100, HB: 120, Amazon: 200) başlık önerileri, ilerleme çubukları ve anahtar kelime etiketleri üretir.

### ⚙️ D. Yönetim & Ayarlar
* **Veri Yedekleme & Geri Yükleme:** Analiz geçmişini ve izleme listesini tek tıkla `.json` dosyası olarak bilgisayara indirme ve geri yükleme.
* **Geçmiş & Arşiv:** Canlı arama filtresiyle kayıtlı raporları hızlıca bulma.
* **Koyu / Aydınlık Tema (Dark/Light Mode):** Sağ üstteki `🌙 / ☀️` butonu ile gece/gündüz modu seçimi.
* **Akıllı Önbellek:** Aynı ürün için yapılan analizleri 30 dakika bellekte tutarak gecikmesiz açma.

---

## 5. Test ve Doğrulama

Sıfır bağımlılıklı Node.js yerleşik test paketini çalıştırmak için:

```powershell
npm test
```

---

## 6. Güvenlik ve Gizlilik
* API anahtarları ve analiz verileri yerel olarak `chrome.storage.local` üzerinde izole edilir.
* Üçüncü taraf sunuculara veri aktarımı yapılmaz (KVKK ve GDPR uyumlu BYOK mimarisi).
