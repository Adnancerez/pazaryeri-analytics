/**
 * PazarYeri Analytics - Raporlama & Dışa Aktarma Servisi
 * Türkçe Excel uyumlu UTF-8 BOM CSV, Baskıya Hazır PDF/HTML ve Yapılandırılmış JSON motoru.
 */

export const ExporterService = {
  /**
   * Analiz raporunu kurumsal CSV/Excel dosyası olarak indirir.
   */
  exportToCsv(productData, analysisData, competitorData = null, profitData = null, exportData = null) {
    if (!analysisData && !competitorData && !profitData && !exportData) return null;

    const rows = [];

    // Başlık & Referans Bilgileri
    rows.push(['PAZARYERI ANALYTICS - PAZAR VE MUSTERI GERI BILDIRIM ISTIHBARAT RAPORU']);
    rows.push(['Rapor Olusturulma Tarihi', new Date().toLocaleString('tr-TR')]);
    rows.push(['Platform', productData?.platform || 'Pazar Yeri']);
    rows.push(['Urun Adi', productData?.title || '']);
    rows.push(['Marka', productData?.brand || '']);
    rows.push(['Satis Fiyati', `${productData?.price || 0} TL`]);
    rows.push(['Puan Ortalamasi', productData?.rating || 'N/A']);
    rows.push(['Toplam Degerlendirme Hacmi', productData?.totalReviews || '']);
    rows.push(['Satici / BuyBox Sahibi', productData?.seller || '']);
    rows.push([]);

    // Finansal Kâr & Komisyon Bölümü
    if (profitData) {
      rows.push(['FINANSAL KAR VE KOMISYON SIMULASYONU']);
      rows.push(['Satis Fiyati', `${profitData.sellingPrice || 0} TL`]);
      rows.push(['Net Kar Tutari', `${profitData.netProfit || 0} TL`]);
      rows.push(['Net Kar Marji', `%${profitData.profitMargin || 0}`]);
      rows.push(['Basabas (Zarar Etmeme) Fiyati', `${profitData.breakEvenPrice || 0} TL`]);
      rows.push(['Komisyon Tutari', `${profitData.commissionAmount || 0} TL (%${profitData.commissionRate || 0})`]);
      rows.push(['Toplam Maliyet ve Giderler', `${profitData.totalExpenses || 0} TL`]);
      rows.push([]);
    }

    // Geri Bildirim Analiz Bölümü
    if (analysisData) {
      rows.push(['YONETICI OZETI', analysisData.summary || '']);
      rows.push(['Musteri Algisi', analysisData.overallSentiment || '']);
      rows.push(['Memnuniyet ve Guven Endeksi', `${analysisData.satisfactionScore || 0} / 100`]);
      rows.push([]);

      // İade ve Kusur Alt Kırılımı
      if (analysisData.defectBreakdown) {
        rows.push(['IADE VE KUSUR ALT KIRILIM ORANLARI']);
        rows.push(['Kategori', 'Tahmini Kusur Payi (%)']);
        rows.push(['Kalip ve Beden Uyumsuzlugu', `%${analysisData.defectBreakdown.sizeFit || 0}`]);
        rows.push(['Malzeme ve Donanim Kalitesi', `%${analysisData.defectBreakdown.materialQuality || 0}`]);
        rows.push(['Kargo ve Ambalaj Hasari', `%${analysisData.defectBreakdown.cargoPackaging || 0}`]);
        rows.push(['Eksik veya Hatali Urun Gonderimi', `%${analysisData.defectBreakdown.missingWrongItem || 0}`]);
        rows.push(['Ilan ve Aciklama Uyumsuzlugu', `%${analysisData.defectBreakdown.misleadingListing || 0}`]);
        rows.push([]);
      }

      // Doğrulanmış Güçlü Yönler (Pros)
      rows.push(['DOGRULANMIS GUCLU YONLER VE AVANTAJLAR']);
      rows.push(['Parametre / Nitelik', 'Memnuniyet Frekansi (%)', 'Analitik Aciklama', 'Referans Geri Bildirim']);
      if (Array.isArray(analysisData.topPros)) {
        analysisData.topPros.forEach(p => {
          rows.push([p.title, `${p.frequencyPercent || 0}%`, p.description, p.exampleQuote || '']);
        });
      }
      rows.push([]);

      // Operasyonel Riskler & Kusurlar (Cons)
      rows.push(['OPERASYONEL RISKLER VE MUSTERI SIKAYETLERI']);
      rows.push(['Risk Basligi', 'Risk Frekansi (%)', 'Kritiklik Seviyesi', 'Analitik Aciklama', 'Referans Sikayet']);
      if (Array.isArray(analysisData.criticalCons)) {
        analysisData.criticalCons.forEach(c => {
          rows.push([c.title, `${c.frequencyPercent || 0}%`, c.severity || 'Yuksek', c.description, c.exampleQuote || '']);
        });
      }
      rows.push([]);

      // Yönetim Aksiyon Planı
      rows.push(['SATICI YONETIM VE IYILESTIRME PLANI']);
      rows.push(['Oncelik', 'Operasyonel Aksiyon']);
      if (Array.isArray(analysisData.actionPlanForSeller)) {
        analysisData.actionPlanForSeller.forEach(a => {
          rows.push([a.priority || 'ONEMLI', a.action]);
        });
      }
      rows.push([]);
    }

    // Rakip & BuyBox İstihbaratı Bölümü
    if (competitorData) {
      rows.push(['RAKIP VE FIYAT TAKIP ISTIHBARATI']);
      rows.push(['BuyBox Durumu', competitorData.buyboxStatus || '']);
      rows.push(['Onerilen Optimal Satis Fiyati', `${competitorData.suggestedOptimalPrice || 0} TL`]);
      rows.push(['Marj ve Fiyatlandirma Etkisi', competitorData.potentialMarginImpact || '']);
      rows.push([]);

      if (Array.isArray(competitorData.offers) && competitorData.offers.length > 0) {
        rows.push(['MAGAZA / SATICI TEKLIFLERI TABLOSU']);
        rows.push(['Satici Magaza', 'Fiyat (TL)', 'BuyBox Sahibi', 'Magaza Puani', 'Kargo Durumu']);
        competitorData.offers.forEach(o => {
          rows.push([o.seller, `${o.price || 0} TL`, o.isBuybox ? 'EVET (KAZANAN)' : 'HAYIR', o.rating || 'N/A', o.shippingInfo || 'Standart']);
        });
        rows.push([]);
      }
    }

    // E-İhracat Bölümü
    if (exportData) {
      rows.push(['E-IHRACAT VE KURESEL PAZAR UYGUNLUK RAPORU']);
      rows.push(['Ihracat Uygunluk Skoru', `${exportData.exportScore || 0} / 100`]);
      rows.push(['Potansiyel Ozeti', exportData.potentialSummary || '']);
      rows.push(['Lojistik ve Ambalaj Tavsiyesi', exportData.logisticsAdvice || '']);
      rows.push([]);
    }

    // CSV formatına dönüştür
    const csvContent = rows
      .map(row =>
        row
          .map(field => {
            const str = String(field || '').replace(/"/g, '""');
            return `"${str}"`;
          })
          .join(';')
      )
      .join('\r\n');

    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const safeTitle = (productData?.title || 'Urun_Raporu')
        .slice(0, 30)
        .replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `PazarYeri_Analytics_${safeTitle}_${Date.now()}.csv`;

      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    return csvContent;
  },

  /**
   * Raporu yapılandırılmış JSON formatında indirir (BI & Entegrasyon uyumlu).
   */
  exportToJson(productData, analysisData, competitorData = null, profitData = null, exportData = null) {
    const payload = {
      meta: {
        generator: 'PazarYeri Analytics Pro',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        timestamp: Date.now()
      },
      product: productData,
      reviewIntelligence: analysisData || null,
      competitorIntelligence: competitorData || null,
      profitSimulation: profitData || null,
      exportIntelligence: exportData || null
    };

    const jsonString = JSON.stringify(payload, null, 2);

    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const safeTitle = (productData?.title || 'Urun_Raporu')
        .slice(0, 30)
        .replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `PazarYeri_Intelligence_${safeTitle}_${Date.now()}.json`;

      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    return payload;
  },

  /**
   * Yazdırılabilir ve PDF uyumlu şık kurumsal HTML raporu açar.
   */
  exportToHtmlReport(productData, analysisData, competitorData = null, profitData = null, exportData = null) {
    const title = productData?.title || 'E-Ticaret İstihbarat Raporu';
    const dateStr = new Date().toLocaleString('tr-TR');

    let prosHtml = '';
    if (analysisData?.topPros) {
      prosHtml = analysisData.topPros.map(p => `
        <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; margin-bottom: 10px; border-radius: 4px;">
          <div style="display:flex; justify-content:space-between; font-weight:700; color:#15803d; font-size:14px;">
            <span>${p.title}</span>
            <span>%${p.frequencyPercent || 0} Memnuniyet</span>
          </div>
          <p style="margin: 6px 0 0 0; font-size:13px; color:#334155;">${p.description}</p>
          ${p.exampleQuote ? `<p style="margin: 6px 0 0 0; font-style:italic; font-size:12px; color:#64748b;">"${p.exampleQuote}"</p>` : ''}
        </div>
      `).join('');
    }

    let consHtml = '';
    if (analysisData?.criticalCons) {
      consHtml = analysisData.criticalCons.map(c => `
        <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin-bottom: 10px; border-radius: 4px;">
          <div style="display:flex; justify-content:space-between; font-weight:700; color:#b91c1c; font-size:14px;">
            <span>${c.title} (${c.severity || 'Yüksek'})</span>
            <span>%${c.frequencyPercent || 0} Risk</span>
          </div>
          <p style="margin: 6px 0 0 0; font-size:13px; color:#334155;">${c.description}</p>
          ${c.exampleQuote ? `<p style="margin: 6px 0 0 0; font-style:italic; font-size:12px; color:#64748b;">"${c.exampleQuote}"</p>` : ''}
        </div>
      `).join('');
    }

    let defectBreakdownHtml = '';
    if (analysisData?.defectBreakdown) {
      const db = analysisData.defectBreakdown;
      defectBreakdownHtml = `
        <div style="margin-bottom: 24px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="font-size: 15px; color: #0f172a; margin-bottom: 12px;">Kronik Kusur ve İade Sebebi Dağılımı</h2>
          <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap: 10px; font-size: 12.5px;">
            <div>📐 Kalıp & Beden Uyumsuzluğu: <strong>%${db.sizeFit || 0}</strong></div>
            <div>🧵 Malzeme & Kumaş Kalitesi: <strong>%${db.materialQuality || 0}</strong></div>
            <div>📦 Kargo & Ambalaj Hasarı: <strong>%${db.cargoPackaging || 0}</strong></div>
            <div>🧩 Eksik / Hatalı Parça: <strong>%${db.missingWrongItem || 0}</strong></div>
            <div>📝 İlan & Açıklama Uyumsuzluğu: <strong>%${db.misleadingListing || 0}</strong></div>
          </div>
        </div>
      `;
    }

    let profitHtml = '';
    if (profitData) {
      profitHtml = `
        <div style="margin-bottom: 24px; background: #eff6ff; padding: 16px; border-radius: 8px; border: 1px solid #bfdbfe;">
          <h2 style="font-size: 15px; color: #1e40af; margin-bottom: 10px;">Finansal Kâr & Komisyon Dağılımı</h2>
          <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 10px; font-size: 12.5px;">
            <div>Net Kâr: <strong style="color:#16a34a; font-size:14px;">${profitData.netProfit?.toLocaleString('tr-TR')} TL</strong></div>
            <div>Kâr Marjı: <strong>%${profitData.profitMargin}</strong></div>
            <div>Başabaş Taban Fiyat: <strong>${profitData.breakEvenPrice?.toLocaleString('tr-TR')} TL</strong></div>
          </div>
        </div>
      `;
    }

    let exportHtml = '';
    if (exportData) {
      exportHtml = `
        <div style="margin-bottom: 24px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="font-size: 15px; color: #0f172a; margin-bottom: 8px;">E-İhracat ve Küresel Pazar Uygunluğu (Skor: ${exportData.exportScore || 80}/100)</h2>
          <p style="font-size: 13px; color:#475569; margin: 0 0 10px 0;">${exportData.potentialSummary || ''}</p>
          <div style="font-size: 12px; color: #334155;"><strong>Lojistik Tavsiyesi:</strong> ${exportData.logisticsAdvice || ''}</div>
        </div>
      `;
    }

    let actionHtml = '';
    if (analysisData?.actionPlanForSeller) {
      actionHtml = analysisData.actionPlanForSeller.map(a => `
        <li style="margin-bottom: 8px; font-size:13.5px; color:#1e293b;">
          <strong style="color: #0f172a; background: #e2e8f0; padding: 2px 6px; border-radius: 3px; font-size: 11px;">[${a.priority || 'ÖNEMLİ'}]</strong>
          ${a.action}
        </li>
      `).join('');
    }

    let competitorHtml = '';
    if (competitorData) {
      let offersRows = '';
      if (Array.isArray(competitorData.offers)) {
        offersRows = competitorData.offers.map(o => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px; font-weight: 600;">${o.seller} ${o.isBuybox ? '<span style="background:#0f172a; color:#fff; font-size:10px; padding:2px 5px; border-radius:3px;">BUYBOX</span>' : ''}</td>
            <td style="padding: 8px; text-align:right; font-weight: 700; color:#0f172a;">${o.price?.toLocaleString('tr-TR')} TL</td>
            <td style="padding: 8px; text-align:center;">${o.rating || 'N/A'}</td>
            <td style="padding: 8px; font-size:12px; color:#64748b;">${o.shippingInfo || 'Standart'}</td>
          </tr>
        `).join('');
      }

      competitorHtml = `
        <div style="margin-top: 30px; border-top: 2px solid #e2e8f0; padding-top: 20px;">
          <h2 style="font-size: 18px; color: #0f172a; margin-bottom: 12px;">Rakip & BuyBox İstihbaratı</h2>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin-bottom: 14px;">
            <div style="display:flex; justify-content:space-between; margin-bottom: 8px;">
              <span><strong>BuyBox Durumu:</strong> ${competitorData.buyboxStatus || 'Aktif'}</span>
              <span><strong>Önerilen Fiyat:</strong> <span style="font-size:16px; font-weight:700; color:#16a34a;">${competitorData.suggestedOptimalPrice || productData?.price || 0} TL</span></span>
            </div>
            <p style="font-size: 13px; color:#475569; margin: 0;">${competitorData.pricePositionSummary || ''}</p>
          </div>
          ${offersRows ? `
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px;">
              <thead>
                <tr style="background: #f1f5f9; text-align: left;">
                  <th style="padding: 8px;">Satıcı Mağaza</th>
                  <th style="padding: 8px; text-align:right;">Fiyat</th>
                  <th style="padding: 8px; text-align:center;">Puan</th>
                  <th style="padding: 8px;">Lojistik</th>
                </tr>
              </thead>
              <tbody>
                ${offersRows}
              </tbody>
            </table>
          ` : ''}
        </div>
      `;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <title>PazarYeri Analytics Raporu - ${title}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.5; color: #0f172a; margin: 0; padding: 40px; background: #fff; }
          .report-container { max-width: 800px; margin: 0 auto; }
          .header-box { border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
          .brand-title { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; }
          .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
          .meta-item-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
          .meta-item-value { font-size: 15px; font-weight: 700; color: #0f172a; margin-top: 2px; }
          .score-banner { background: #0f172a; color: #fff; padding: 16px 20px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
          .btn-print { background: #0f172a; color: #fff; border: none; padding: 8px 16px; border-radius: 4px; font-weight: 600; cursor: pointer; font-size: 13px; }
          @media print {
            .no-print { display: none !important; }
            body { padding: 0; background: #fff; }
            .report-container { max-width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="report-container">
          <div class="no-print" style="margin-bottom: 20px; display: flex; justify-content: flex-end; gap: 10px;">
            <button class="btn-print" onclick="window.print()">🖨️ PDF Olarak Kaydet / Yazdır</button>
          </div>

          <div class="header-box">
            <div style="display:flex; align-items:center; gap:12px;">
              <svg width="36" height="36" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="128" height="128" rx="28" fill="url(#rpt-pa-grad)"/>
                <rect x="32" y="30" width="18" height="68" rx="5" fill="#FFFFFF"/>
                <path d="M 45 30 L 72 30 C 86 30 94 38 94 51 C 94 64 86 72 72 72 L 45 72 Z" fill="#FFFFFF"/>
                <path d="M 50 44 L 70 44 C 77 44 80 47 80 51 C 80 55 77 58 70 58 L 50 58 Z" fill="url(#rpt-pa-grad)"/>
                <circle cx="84" cy="84" r="11" fill="#10B981" stroke="#FFFFFF" stroke-width="2.5"/>
                <defs>
                  <linearGradient id="rpt-pa-grad" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#2563EB"/>
                    <stop offset="1" stop-color="#06B6D4"/>
                  </linearGradient>
                </defs>
              </svg>
              <div>
                <h1 class="brand-title">PazarYeri <span style="color:#2563eb;">Analytics</span></h1>
                <p style="margin: 2px 0 0 0; color: #64748b; font-size: 12px; font-weight:600;">E-Ticaret İstihbaratında Veriye Dayalı Güç</p>
              </div>
            </div>
            <div style="text-align: right; font-size: 12px; color: #64748b;">
              <div><strong>Rapor Tarihi:</strong> ${dateStr}</div>
              <div><strong>Platform:</strong> ${productData?.platform || 'E-Ticaret'}</div>
            </div>
          </div>

          <div class="meta-grid">
            <div>
              <div class="meta-item-label">Ürün Adı</div>
              <div class="meta-item-value">${productData?.title || 'Ürün'}</div>
            </div>
            <div>
              <div class="meta-item-label">Satış Fiyatı</div>
              <div class="meta-item-value">${productData?.price ? `${productData.price.toLocaleString('tr-TR')} TL` : 'Belirtilmedi'}</div>
            </div>
            <div>
              <div class="meta-item-label">Puan & Hacim</div>
              <div class="meta-item-value">${productData?.rating || 'N/A'} ⭐ (${productData?.totalReviews || '0'})</div>
            </div>
          </div>

          ${profitHtml}

          ${analysisData ? `
            <div class="score-banner">
              <div>
                <div style="font-size: 12px; opacity: 0.8; text-transform: uppercase;">Memnuniyet ve Güven Endeksi</div>
                <div style="font-size: 32px; font-weight: 800;">${analysisData.satisfactionScore || 85} <span style="font-size: 16px; font-weight: 400; opacity: 0.8;">/ 100</span></div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 12px; opacity: 0.8; text-transform: uppercase;">Müşteri Algısı</div>
                <div style="font-size: 20px; font-weight: 700;">${analysisData.overallSentiment || 'Pozitif'}</div>
              </div>
            </div>

            <div style="margin-bottom: 24px;">
              <h2 style="font-size: 16px; color: #0f172a; margin-bottom: 8px;">Yönetici Özeti</h2>
              <p style="font-size: 14px; color: #334155; line-height: 1.6; background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; margin: 0;">
                ${analysisData.summary || ''}
              </p>
            </div>

            ${defectBreakdownHtml}

            <div style="margin-bottom: 24px;">
              <h2 style="font-size: 16px; color: #16a34a; margin-bottom: 12px;">Doğrulanmış Güçlü Yönler</h2>
              ${prosHtml}
            </div>

            <div style="margin-bottom: 24px;">
              <h2 style="font-size: 16px; color: #dc2626; margin-bottom: 12px;">Operasyonel Riskler ve Şikayetler</h2>
              ${consHtml}
            </div>

            <div style="margin-bottom: 24px;">
              <h2 style="font-size: 16px; color: #0f172a; margin-bottom: 12px;">Satıcı Yönetim ve İyileştirme Planı</h2>
              <ul style="padding-left: 20px; margin: 0;">
                ${actionHtml}
              </ul>
            </div>
          ` : ''}

          ${competitorHtml}
          ${exportHtml}

          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;">
            PazarYeri Analytics Pro © ${new Date().getFullYear()} — E-Ticaret İstihbaratında Veriye Dayalı Güç. Tüm hakları saklıdır. Bu rapor BYOK istemci mimarisinde üretilmiştir.
          </div>
        </div>
      </body>
      </html>
    `;

    if (typeof window !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    }

    return htmlContent;
  },

  /**
   * Raporu kurumsal Markdown formatında panoya kopyalar.
   */
  copyAsMarkdown(productData, analysisData, competitorData = null, profitData = null, exportData = null) {
    if (!analysisData && !competitorData && !profitData && !exportData) return '';

    let md = `# PazarYeri Analytics — Pazar ve Müşteri İstihbarat Raporu\n\n`;
    md += `**Platform:** ${productData?.platform || 'Pazar Yeri'}\n`;
    md += `**Ürün:** ${productData?.title || ''}\n`;
    md += `**Fiyat:** ${productData?.price || 0} TL | **Puan:** ${productData?.rating || 'N/A'} | **Satıcı:** ${productData?.seller || ''}\n\n`;

    if (profitData) {
      md += `## Finansal Kâr & Komisyon Simülasyonu\n`;
      md += `- **Net Kâr:** ${profitData.netProfit} TL (%${profitData.profitMargin} Marj)\n`;
      md += `- **Başabaş Taban Fiyat:** ${profitData.breakEvenPrice} TL\n`;
      md += `- **Komisyon & Giderler:** ${profitData.totalExpenses} TL\n\n`;
    }

    if (analysisData) {
      md += `**Memnuniyet Endeksi:** %${analysisData.satisfactionScore || 0} (${analysisData.overallSentiment || 'Pozitif'})\n\n`;
      md += `## Yönetici Özeti\n${analysisData.summary || ''}\n\n`;

      if (analysisData.defectBreakdown) {
        const db = analysisData.defectBreakdown;
        md += `## Kronik Kusur ve İade Dağılımı\n`;
        md += `- Kalıp / Beden: %${db.sizeFit || 0}\n`;
        md += `- Malzeme / Kalite: %${db.materialQuality || 0}\n`;
        md += `- Kargo / Ambalaj: %${db.cargoPackaging || 0}\n`;
        md += `- Eksik / Hatalı Parça: %${db.missingWrongItem || 0}\n`;
        md += `- İlan Uyumsuzluğu: %${db.misleadingListing || 0}\n\n`;
      }

      md += `## Doğrulanmış Güçlü Yönler\n`;
      if (Array.isArray(analysisData.topPros)) {
        analysisData.topPros.forEach(p => {
          md += `- **${p.title}** (%${p.frequencyPercent}): ${p.description}\n`;
        });
      }
      md += `\n`;

      md += `## Operasyonel Riskler ve İade Sebepleri\n`;
      if (Array.isArray(analysisData.criticalCons)) {
        analysisData.criticalCons.forEach(c => {
          md += `- **${c.title}** (%${c.frequencyPercent} - ${c.severity}): ${c.description}\n`;
        });
      }
      md += `\n`;

      md += `## Satıcı İyileştirme ve Aksiyon Planı\n`;
      if (Array.isArray(analysisData.actionPlanForSeller)) {
        analysisData.actionPlanForSeller.forEach(a => {
          md += `1. **[${a.priority}]** ${a.action}\n`;
        });
      }
      md += `\n`;
    }

    if (competitorData) {
      md += `## Rakip ve BuyBox Fiyat İstihbaratı\n`;
      md += `- **BuyBox Durumu:** ${competitorData.buyboxStatus || ''}\n`;
      md += `- **Önerilen Optimal Fiyat:** ${competitorData.suggestedOptimalPrice || 0} TL\n`;
      md += `- **Fiyat Konumlandırması:** ${competitorData.pricePositionSummary || ''}\n\n`;

      if (Array.isArray(competitorData.offers)) {
        md += `| Satıcı | Fiyat | BuyBox | Puan |\n`;
        md += `| :--- | :--- | :--- | :--- |\n`;
        competitorData.offers.forEach(o => {
          md += `| ${o.seller} | ${o.price} TL | ${o.isBuybox ? 'KAZANAN' : 'Diğer'} | ${o.rating || 'N/A'} |\n`;
        });
        md += `\n`;
      }
    }

    if (exportData) {
      md += `## E-İhracat ve Uluslararası Uygunluk\n`;
      md += `- **İhracat Skoru:** ${exportData.exportScore || 80}/100\n`;
      md += `- **Potansiyel Özeti:** ${exportData.potentialSummary || ''}\n`;
      md += `- **Lojistik:** ${exportData.logisticsAdvice || ''}\n\n`;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(md);
    }
    return md;
  }
};
