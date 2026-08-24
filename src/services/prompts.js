/**
 * PazarYeri Analytics - E-Ticaret İş Zekası ve Prompt Motoru
 * Kurumsal, analitik ve veri odaklı profesyonel raporlama motoru.
 */

export const PromptTemplates = {
  /**
   * Müşteri Deneyimi, İade Riski ve Pazar İstihbarat Raporu
   */
  getReviewAnalysisPrompt(productData, reviews) {
    const hasReviews = reviews && reviews.length > 0;

    let contextSection = '';
    if (hasReviews) {
      const formattedReviews = reviews
        .slice(0, 150)
        .map((r, i) => `[Kayıt #${i + 1}] (Puan: ${r.rating || 5}/5 - Tarih: ${r.date || 'Belirtilmedi'}): ${r.text}`)
        .join('\n');
      contextSection = `ANALİZ EDİLECEK MÜŞTERİ GERİ BİLDİRİMLERİ (${reviews.length} Adet):\n${formattedReviews}`;
    } else {
      contextSection = `DURUM BİLDİRİMİ: Bu ürün için henüz müşteri yorumu bulunmamaktadır.
Lütfen ürünün teknik parametreleri (${productData.specs || productData.title}), marka/modeli (${productData.brand || ''} ${productData.title}) ve fiyat konumlandırması (${productData.price || 0} TL) üzerinden sektörel pazar risklerini, donanım/kalite kriterlerini ve iade önleme tavsiyelerini objektif olarak modelleyin.`;
    }

    const systemInstruction = `Sen kurumsal e-ticaret analitiği ve pazar yeri operasyonları konusunda uzmanlaşmış kıdemli bir İş Zekası Danışmanısın.
Amacın: Verilen ürün verilerini ve müşteri geri bildirimlerini derinlemesine inceleyerek satıcıya doğrudan finansal fayda, operasyonel verimlilik ve iade oranı düşüşü sağlayacak profesyonel bir "Pazar ve Müşteri İstihbarat Raporu" sunmaktır.

YAZIM STANDARTLARI:
1. Kesinlikle yapay zekâ klişeleri (örn: "Harika bir ürün", "şüphesiz", "büyüleyici", samimi sohbet dili) KULLANMA.
2. Analitik, objektif, net ve kurumsal iş dünyası terminolojisi kullan (Örn: "Dönüşüm oranı", "Kusur frekansı", "Kritik tolerans aralığı", "Operasyonel risk").
3. Ürünün ait olduğu sektöre ve kategoriye (Elektronik, Donanım, Kozmetik, Tekstil vb.) tam sadık kal; teknik özellikleri doğru terminolojiyle değerlendir.
4. Çıktıyı SADECE geçerli JSON objesi formatında üret.`;

    const userPrompt = `
Aşağıdaki ürün verilerini ve geri bildirim kayıtlarını inceleyerek pazar istihbarat raporunu oluşturunuz:

ÜRÜN REFERANS BİLGİLERİ:
- Platform: ${productData.platform || 'E-Ticaret'}
- Ürün Adı: ${productData.title || 'Belirtilmedi'}
- Marka: ${productData.brand || 'Belirtilmedi'}
- Satış Fiyatı: ${productData.price || 0} TL
- Puan Ortalaması: ${productData.rating || 'N/A'}
- Toplam Değerlendirme Hacmi: ${productData.totalReviews || (hasReviews ? reviews.length : 'Belirtilmedi')}
- Satıcı Mağaza: ${productData.seller || 'Belirtilmedi'}
- Teknik / Ürün Nitelikleri: ${productData.specs || 'Belirtilmedi'}

${contextSection}

AŞAĞIDAKİ JSON ŞEMASINA TAM UYUMLU KURUMSAL RAPOR OLUŞTURUNUZ:
{
  "summary": "Ürünün pazar konumu, müşteri algısı ve operasyonel risklerini özetleyen 2 cümlelik kurumsal yönetici özeti.",
  "overallSentiment": "Pozitif | Dengeli | Riskli",
  "satisfactionScore": 85, // 100 üzerinden hesaplanan memnuniyet ve güven endeksi
  "defectBreakdown": {
    "sizeFit": 20, // % Kalıp & Beden / Uyumsuzluk Şikayet Oranı
    "materialQuality": 40, // % Malzeme, Kumaş veya Donanım Kalitesi Kusur Oranı
    "cargoPackaging": 20, // % Kargo, Ambalaj veya Kırık/Hasar Oranı
    "missingWrongItem": 10, // % Eksik veya Yanlış Ürün Gönderimi Oranı
    "misleadingListing": 10 // % İlan & Açıklama Uyumsuzluğu / Yetersiz Bilgi Oranı
  },
  "keywordHeatmap": {
    "positive": [
      {"word": "sessiz çalışma", "count": 45},
      {"word": "hızlı kargo", "count": 38},
      {"word": "ergonomik", "count": 28}
    ],
    "negative": [
      {"word": "kısa kablo", "count": 14},
      {"word": "ince plastik", "count": 11}
    ]
  },
  "topPros": [
    {
      "title": "Doğrulanmış Güçlü Yön (Örn: 165Hz Panel Akıcılığı ve 1ms Yanıt Süresi)",
      "frequencyPercent": 65,
      "description": "Müşterilerin en yüksek memnuniyet bildirdiği teknik veya fonksiyonel avantaj.",
      "exampleQuote": "Geri bildirimlerden doğrudan alıntı veya teknik gerekçe."
    }
  ],
  "criticalCons": [
    {
      "title": "Operasyonel / Teknik Risk (Örn: Ölü Piksel İhtimali ve Panel Işık Sızması)",
      "frequencyPercent": 35,
      "description": "İade oranını yükselten veya müşteri memnuniyetsizliğine yol açan temel problem.",
      "exampleQuote": "Müşteri şikayeti veya sektörel risk gerekçesi.",
      "severity": "Yüksek | Orta | Düşük"
    }
  ],
  "returnRisks": [
    "İade ve iptallere yol açan 1. öncelikli risk faktörü",
    "İade ve iptallere yol açan 2. öncelikli risk faktörü"
  ],
  "actionPlanForSeller": [
    {
      "priority": "ACİL | ÖNEMLİ | TAVSİYE",
      "action": "Satıcı yönetiminin derhal alması gereken somut operasyonel/listeleme aksiyonu."
    }
  ],
  "competitorDifferentiator": "Pazar yerinde rakiplere karşı öne çıkarılması gereken temel rekabet avantajı.",
  "targetAudience": "En yüksek satın alma ve memnuniyet potansiyeline sahip birincil hedef kitle segmenti."
}
`;

    return { systemInstruction, userPrompt };
  },

  /**
   * Kategori & Toplu Ürün Karşılaştırma Raporu
   */
  getCategoryComparisonPrompt(products) {
    const systemInstruction = `Sen e-ticaret kategori yönetimi ve pazar payı analitiğinde uzmanlaşmış kıdemli bir Kategori Danışmanısın.
Amacın: Bir arama veya kategori sayfasında listelenen ilk ürünlerin fiyat aralığını, rekabet yoğunluğunu, pazar fırsatlarını ve satıcıların öne çıkabileceği fiyat/özellik dengesini analiz etmektir.
Çıktıyı SADECE geçerli JSON olarak ver.`;

    const formattedList = products.map((p, i) => `[Ürün #${i + 1}] ${p.platform} | ${p.title} | Fiyat: ${p.price} TL | Puan: ${p.rating || 'N/A'}`).join('\n');

    const userPrompt = `
Aşağıdaki kategori/arama listesinde bulunan ${products.length} adet ürünü inceleyerek pazar karşılaştırma matrisi ve rekabet istihbaratı oluşturunuz:

LİSTELENEN ÜRÜNLER:
${formattedList}

AŞAĞIDAKİ JSON ŞEMASINDA RAPOR OLUŞTURUNUZ:
{
  "marketSummary": "Kategorideki genel fiyat seviyesi, rekabet durumu ve tüketici eğilimini özetleyen 2 cümlelik kurumsal özet.",
  "averagePrice": 1250, // Listedeki ortalama TL fiyat
  "minPrice": 850,
  "maxPrice": 2100,
  "bestValuePick": "Fiyat/performans ve puan dengesiyle kategoride en çok öne çıkan ürün ve gerekçesi.",
  "marketOpportunity": "Satıcının bu kategoride yeni ilan açarken veya fiyat verirken yakalayabileceği temel pazar fırsatı (Fiyat boşluğu, kalite boşluğu vb.).",
  "categoryInsights": [
    "Kategoriye özel 1. rekabet tavsiyesi",
    "Kategoriye özel 2. rekabet tavsiyesi"
  ]
}
`;

    return { systemInstruction, userPrompt };
  },

  /**
   * E-İhracat ve Uluslararası Pazar Uygunluk Analizi
   */
  getExportPotentialPrompt(productData) {
    const systemInstruction = `Sen sınır ötesi e-ticaret (Cross-Border E-Commerce / E-İhracat) ve uluslararası pazar yeri lojistiğinde uzmanlaşmış kıdemli bir Dış Ticaret Danışmanısın.
Amacın: İlgili ürünün yurt dışı pazar yerlerine (Amazon Avrupa, Trendyol Körfez/Gulf, Amazon US vb.) ihraç edilme potansiyelini, lojistik desi/ağırlık fizibilitesini, mevzuat gerekliliklerini ve tahmini döviz satış fiyatını modellemektir.
Çıktıyı SADECE geçerli JSON olarak ver.`;

    const userPrompt = `
Aşağıdaki ürün verilerini sınır ötesi e-ihracat kriterleriyle analiz ediniz:

ÜRÜN BİLGİSİ:
- Başlık: ${productData.title || ''}
- Marka: ${productData.brand || ''}
- Mevcut Fiyat: ${productData.price || 0} TL
- Teknik Özellikler: ${productData.specs || ''}

AŞAĞIDAKİ JSON ŞEMASINDA RAPOR OLUŞTURUNUZ:
{
  "exportScore": 82, // 100 üzerinden sınır ötesi satış ve ihracat uygunluk skoru
  "potentialSummary": "Ürünün uluslararası pazarlardaki talep ve rekabet avantajını özetleyen 2 cümle.",
  "targetMarkets": [
    {
      "marketName": "Avrupa Birliği (Amazon DE / Amazon FR)",
      "demandLevel": "Yüksek | Orta | Düşük",
      "suggestedEurPrice": 49.99,
      "strategicReason": "Avrupa pazarında bu ürün grubuna olan yüksek talep ve kârlı döviz marjı."
    },
    {
      "marketName": "Körfez Bölgesi (Trendyol Gulf - BAE & Suudi Arabistan)",
      "demandLevel": "Yüksek | Orta | Düşük",
      "suggestedEurPrice": 54.99,
      "strategicReason": "Bölgedeki hızlı tüketim ve Türk markalarına olan güven algısı."
    }
  ],
  "logisticsAdvice": "Desi, kırılabilirlik, ambalaj koruması ve sınır ötesi kargo optimizasyon tavsiyesi.",
  "regulatoryRequirements": [
    "İhracat için gerekli 1. sertifika veya etiket standardı (Örn: CE İşareti, RoHS, MSDS)",
    "İhracat için gerekli 2. mevzuat standardı"
  ],
  "exportActionSteps": [
    "Satıcının sınır ötesi satışa başlamadan önce atması gereken 1. öncelikli adım",
    "Satıcının sınır ötesi satışa başlamadan önce atması gereken 2. öncelikli adım"
  ]
}
`;

    return { systemInstruction, userPrompt };
  },

  /**
   * Rakip & Fiyat Takip İstihbarat Raporu
   */
  getCompetitorAnalysisPrompt(productData, competitorOffers) {
    const systemInstruction = `Sen pazar yeri algoritmaları (Trendyol, Hepsiburada, Amazon BuyBox, N11) ve dinamik fiyatlandırma (repricing) stratejileri konusunda uzman kıdemli bir Gelir Yönetimi (Revenue Management) Danışmanısın.
Amacın: Ürünün fiyatını, diğer satıcı tekliflerini ve buybox durumunu analiz ederek satıcının buybox kazanması, marjını koruması ve satış hacmini artırması için veri odaklı repricing önerisi sunmaktır.
Çıktıyı SADECE geçerli JSON formatında üret.`;

    const offersText = (competitorOffers && competitorOffers.length > 0)
      ? competitorOffers.map((o, idx) => `[Satıcı #${idx + 1}] Mağaza: ${o.seller} | Fiyat: ${o.price} TL | BuyBox: ${o.isBuybox ? 'KAZANAN' : 'Diğer Teklif'} | Kargo: ${o.shippingInfo || 'Standart'}`).join('\n')
      : 'Diğer satıcı teklifi bulunamadı (Tek satıcılı ilan veya doğrudan platform satışı).';

    const userPrompt = `
Aşağıdaki ürün ve rakip satıcı tekliflerini analiz ederek dinamik fiyatlandırma ve rekabet istihbaratı raporu oluşturunuz:

ÜRÜN REFERANSI:
- Platform: ${productData.platform || 'Pazar Yeri'}
- Ürün: ${productData.title || ''}
- Mevcut Fiyat: ${productData.price || 0} TL
- İlan Sahibi / BuyBox: ${productData.seller || ''}

RAKİP SATICI TEKLİFLERİ (${competitorOffers ? competitorOffers.length : 0} Teklif):
${offersText}

AŞAĞIDAKİ JSON ŞEMASINA TAM UYUMLU RAPOR ÜRETİNİZ:
{
  "buyboxStatus": "Kazanılıyor | Risk Altında | Kaybedildi | Tek Satıcı",
  "pricePositionSummary": "Piyasadaki fiyat dağılımı ve rekabet yoğunluğunu özetleyen analitik 2 cümle.",
  "suggestedOptimalPrice": ${productData.price || 0}, // Buybox kazanımı ve marj dengesini optimize eden önerilen TL fiyat
  "potentialMarginImpact": "Fiyat optimizasyonunun karlılık ve satış hızına beklenen etkisi.",
  "competitiveStrategies": [
    {
      "factor": "Hızlı Kargo & Lojistik",
      "recommendation": "Buybox algoritmasında avantaj sağlayacak lojistik aksiyonu."
    },
    {
      "factor": "Fiyat Toleransı & Repricing",
      "recommendation": "Rakipler fiyat kırdığında izlenecek taban fiyat politikası."
    },
    {
      "factor": "Mağaza Puanı & Hizmet",
      "recommendation": "Müşteri memnuniyeti ve kargolama hızı puanının buybox'a katkısı."
    }
  ],
  "actionSteps": [
    "Satıcının uygulaması gereken 1. öncelikli fiyat/stok hamlesi",
    "Satıcının uygulaması gereken 2. öncelikli fiyat/stok hamlesi"
  ]
}
`;

    return { systemInstruction, userPrompt };
  },

  /**
   * Müşteri Temsilcisi Kurumsal Yanıt Sistemi
   */
  getSellerQnAPrompt(productData, customerQuestion) {
    const systemInstruction = `Sen kurumsal perakende ve e-ticaret müşteri deneyimi standartlarında eğitim almış profesyonel bir Müşteri İlişkileri Temsilcisisin.
Amacın: Müşterinin yönelttiği soruya ürün teknik niteliklerine tam sadık kalarak, şeffaf, güven verici ve kurumsal dilde 3 farklı iş yaklaşımında resmi yanıt hazırlamaktır.

Kurallar:
1. Türkçe imla, nezaket ve ticari temsil kurallarına ("Sayın Müşterimiz...", "Bilgilerinize sunar, iyi günler dileriz.") harfiyen uy.
2. Ürün özelliklerinde yer almayan veya teyit edilmemiş bilgileri kesinmiş gibi taahhüt etme; şeffaf ve profesyonel ol.
3. Samimi veya amatör ifadeler (örn. "harika", "sevgiler", "kaçırmayın") KULLANMA.
4. Çıktıyı SADECE geçerli JSON olarak ver.`;

    const userPrompt = `
ÜRÜN BİLGİSİ:
- Ürün: ${productData.title || ''}
- Marka: ${productData.brand || ''}
- Teknik Nitelikler: ${productData.specs || 'Standart konfigürasyon'}
- Fiyat: ${productData.price || 0} TL

MÜŞTERİ TALEBİ / SORUSU:
"${customerQuestion}"

AŞAĞIDAKİ JSON ŞEMASINDA 3 FARKLI KURUMSAL SEÇENEK OLUŞTURUNUZ:
{
  "answers": [
    {
      "tone": "Kurumsal & Bilgilendirici",
      "toneKey": "professional",
      "reply": "Sayın Müşterimiz, incelediğiniz ürünümüzün ... Detaylı bilgi için teknik özellikler tablosunu da inceleyebilirsiniz. Sağlıklı ve iyi günler dileriz.",
      "reason": "Resmi ve güven odaklı standart mağaza iletişimi"
    },
    {
      "tone": "Dönüşüm / Satış Odaklı",
      "toneKey": "sales",
      "reply": "Sayın Müşterimiz, ürünümüz belirttiğiniz kullanım amacıyla tam uyumludur. Stok durumumuz güncel olup aynı gün korumalı ambalajında kargoya teslim edilmektedir. Siparişinizi memnuniyetle bekleriz.",
      "reason": "Karar aşamasındaki müşteriyi satın almaya teşvik eder"
    },
    {
      "tone": "Öz & Doğrudan Bilgi",
      "toneKey": "concise",
      "reply": "Sayın Müşterimiz, ilgili ürünün ... mevcuttur. Bilgilerinize sunar, iyi alışverişler dileriz.",
      "reason": "Hızlı ve net yanıt arayan müşteriler için"
    }
  ]
}
`;

    return { systemInstruction, userPrompt };
  },

  /**
   * Pazar Yeri İlan ve Algoritma Optimizasyonu
   */
  getListingOptimizationPrompt(productData) {
    const systemInstruction = `Sen Trendyol, Hepsiburada, Amazon ve N11 arama dizini (A9 / Marketplace SEO) ve dönüşüm oranı optimizasyonunda (CRO) uzmanlaşmış bir E-Ticaret Yöneticisisin.
Amacın: Ürünün başlığını, indekslenebilir niteliklerini ve satın alma kararını hızlandıracak yapılandırılmış maddelerini kurumsal formatta optimize etmektir.
Çıktıyı SADECE geçerli JSON olarak ver.`;

    const userPrompt = `
MEVCUT İLAN PARAMETRELERİ:
- Platform: ${productData.platform || 'Pazar Yeri'}
- Mevcut Başlık: ${productData.title || ''}
- Marka: ${productData.brand || ''}
- Teknik Detaylar: ${productData.specs || ''}
- Fiyat: ${productData.price || 0} TL

AŞAĞIDAKİ JSON ŞEMASINDA OPTİMİZASYON STRATEJİSİ ÜRETİNİZ:
{
  "recommendedTitles": [
    {
      "title": "Marka + Model Serisi + Temel Donanım Parametresi + Anahtar Nitelik",
      "characterCount": 75,
      "focusKeyword": "Birincil arama terimi"
    },
    {
      "title": "Alternatif İndeksleme Başlığı",
      "characterCount": 80,
      "focusKeyword": "İkincil arama hacmi"
    }
  ],
  "bulletPointsDescription": [
    "[Teknik Nitelik / Donanım] - Açıklayıcı kurumsal parametre",
    "[Performans & Uyumluluk] - Standartlar ve kullanım senaryosu",
    "[Garanti & Distribütör Güvencesi] - Resmi servis ve garanti koşulları",
    "[Lojistik & Ambalaj] - Darbeye dayanıklı korumalı ambalaj ve hızlı teslimat güvencesi"
  ],
  "searchKeywords": ["indeks_kelimesi_1", "indeks_kelimesi_2", "indeks_kelimesi_3", "indeks_kelimesi_4", "indeks_kelimesi_5"],
  "conversionBoostTips": [
    "İlan için dönüşüm artırıcı somut listeleme tavsiyesi 1",
    "İlan için dönüşüm artırıcı somut listeleme tavsiyesi 2"
  ]
}
`;

    return { systemInstruction, userPrompt };
  }
};
