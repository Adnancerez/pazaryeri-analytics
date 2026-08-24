# PazarYeri Analytics — Kurumsal Marka Kimlik Rehberi (Brand Guidelines)

> **Belge No:** PA-BRAND-2026-V1  
> **Sürüm:** 1.0 (Enterprise Standard)  
> **Gizlilik:** Genel / Açık Marka Rehberi  
> **Son Güncelleme:** Ağustos 2026

---

## 1. Marka Özü & Konumlandırma

**PazarYeri Analytics**, e-ticaret pazar yerlerinde (Trendyol, Hepsiburada, Amazon TR, N11) faaliyet gösteren kurumsal ve bireysel satıcılar için geliştirilmiş yeni nesil yapay zekâ ve finansal analitik platformudur.

### 1.1 Marka İsimlendirmesi
* **Resmi Marka Adı:** `PazarYeri Analytics`
* **Kısa / İkonik İsim:** `PA Analytics`
* **Kurumsal / Lisanslı Sürüm:** `PazarYeri Analytics Pro`
* **Yazım Kuralı:** "Pazar" ve "Yeri" bitişik veya ayrı kullanılabilir; kurumsal unvanda daima PascalCase (`PazarYeri Analytics`) olarak yazılır.

### 1.2 Sloganlar & İletişim Mesajları
* **Ana Slogan (Primary Tagline):**  
  > *"E-Ticaret İstihbaratında Veriye Dayalı Güç"*
* **Alt Slogan (Secondary):**  
  > *"Yapay Zekâ Destekli Satıcı, Kârlılık ve BuyBox Radarı"*
* **Global / İngilizce Slogan:**  
  > *"Data-Driven Intelligence & Profit Engine for Marketplaces"*

### 1.3 Temel Değer Önerileri (Value Pillars)
1. **0 Sunucu & BYOK Güvencesi:** Kullanıcı API anahtarları doğrudan Google altyapısına bağlanır, üçüncü taraf sunucularda saklanmaz.
2. **Uçtan Uca Operasyonel Zekâ:** Kusur tespitinden komisyon simülasyonuna, PPC ROAS hesabından e-ihracat skoruna kadar bütünleşik analitik.
3. **Anlık Hız ve Sıfır Gecikme:** Pazar yeri sayfaları üzerinde yerinde (in-page) çalışan kesintisiz satıcı asistanı.

---

## 2. Logo Sistemi & Vektörel Geometri

PazarYeri Analytics logosu, 3 temel e-ticaret ve analitik metaforunun birleşiminden oluşur:
1. **Dinamik "P" Harfi:** Pazar yeri ekosistemini ve platformu temsil eder.
2. **Yükselen Trend Oku / Grafiği:** Sürekli kârlılık artışını, büyüme momentumunu ve BuyBox kazanımını simgeler.
3. **Yapay Zekâ Veri Çekirdeği (Spark / Pulse Node):** Gemini AI modelini ve verinin analitik gücünü yansıtır.

```
       ┌───────────┐
       │   ▲ ↗     │  ─── Yükselen Analitik Grafiği & Momentum
       │  ███████  │  ─── Dinamik "P" Gövdesi
       │  ██   ██  │
       │  ███████  │  ─── AI Veri Çekirdeği (Spark Node)
       │  ██       │
       └───────────┘
```

### 2.1 Logo Çeşitleri & Dosya Yapısı
* **Sembol Logo (Symbol Only):** `assets/branding/logo-symbol.svg`
  * Eklenti ikonları, favicon ve dar alanlı arayüz butonları için.
* **Yatay Logo (Horizontal Wordmark):** `assets/branding/logo-horizontal.svg`
  * Rapor başlıkları, web siteleri, sunumlar ve PDF antetleri için.
* **Ana Logo (Primary Mark):** `assets/branding/logo.svg`
  * Kare ve vitrin formatları için.

### 2.2 Güvenli Alan & Minimum Boyutlar
* **Güvenli Alan (Clear Space):** Logonun çevresinde logonun yükseklik ölçüsünün en az `%25`'i kadar hiçbir metin veya grafik bulunmamalıdır.
* **Minimum Dijital Boyut:** Sembol logo için `16x16 px`, yatay logo için `120x30 px`.

---

## 3. Kurumsal Renk Paleti (Color System)

Tasarım sistemi, modern FinTech ve B2B SaaS güvenilirliğini temsil eden **Electric Indigo**, büyüme ve kârı temsil eden **Emerald Green** ile derin karanlık kontrast sunan **Midnight Slate** üzerine kurulmuştur.

| Renk Rolü | Renk İsmi | HEX Kodu | RGB | CSS Değişkeni | Kullanım Amacı |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Core** | Electric Indigo | `#2563EB` | `37, 99, 235` | `--primary` | Ana butonlar, logo vurgusu, aktif sekmeler |
| **Primary Bright**| Cyber Cyan / Light | `#3B82F6` | `59, 130, 246` | `--primary-light`| Degrade geçişleri, hover durumları |
| **Success / Profit**| Emerald Profit | `#10B981` | `16, 185, 129` | `--success` | Net kâr, BuyBox kazanımı, pozitif skorlar |
| **Warning / Risk** | Amber Alert | `#F59E0B` | `245, 158, 11` | `--warning` | Kusur oranları, dikkat gerektiren riskler |
| **Danger / Loss** | Crimson Defect | `#EF4444` | `239, 68, 68` | `--danger` | Zarar durumları, kritik şikayetler |
| **Dark Master** | Midnight Slate | `#090D16` | `9, 13, 22` | `--bg-app (dark)` | Koyu tema ana arka plan |
| **Dark Card** | Deep Navy Surface | `#111827` | `17, 24, 39` | `--bg-card (dark)`| Koyu tema kart arka planı |
| **Light Canvas** | Clean Cloud | `#F8FAFC` | `248, 250, 252`| `--bg-app (light)`| Açık tema ana arka plan |
| **Light Card** | Pure White | `#FFFFFF` | `255, 255, 255`| `--bg-card (light)`| Açık tema kart arka planı |

---

## 4. Tipografi Hiyerarşisi

Sistem genelinde okunabilirlik, modern arayüz standardı ve yüksek kontrast için optimize edilmiş font ailesi kullanılır:

```css
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

* **Ekran / Başlık (Display H1):** 16px - 20px, Bold (700 / 800)
* **Bölüm Başlıkları (H2 - H3):** 13px - 15px, Semi-Bold (600)
* **Gövde Metinleri (Body):** 12px - 13px, Regular (400 / 500)
* **Veri & Finansal Rakamlar:** 13px - 18px, Bold (700 / 800), Monospaced / Tabular rakamlar.

---

## 5. İletişim ve Ses Tonu (Tone of Voice)

* **Analitik ve Net:** Belirsiz yorumlar yerine somut veriler, yüzdeler ve kesin finansal sınırlarla konuşur.
* **Güven Veren ve Kurumsal:** Mağaza sahiplerine ve e-ticaret yöneticilerine hitap eden profesyonel Türkçe iş dili kullanılır.
* **Aksiyon Odaklı:** Yalnızca sorunu tespit etmekle kalmaz; her raporda doğrudan uygulanabilir bir satıcı aksiyon maddesi sunar.

---

## 6. Chrome Web Store & Pazarlama Standartları

Tüm Chrome Web Store vitrin görselleri aşağıdaki standart boyut ve çözünürlüklerde hazırlanır:
* **Small Promo Tile:** `440 x 280 px`
* **Marquee Promo Banner:** `1400 x 560 px` (veya `920 x 680 px`)
* **Feature Showcase Slides (5 Adet):** `1280 x 800 px`
