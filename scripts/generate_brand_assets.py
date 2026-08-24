"""
PazarYeri Analytics - Kurumsal Marka Varlıkları & İkon Üretim Motoru
Python standart kütüphaneleri (zlib, struct, os, math) kullanarak sıfır harici bağımlılıkla
16px - 512px raster PNG ikonları, SVG logoları ve Chrome Web Store vitrin görsellerini üretir.
"""

import os
import struct
import zlib
import math

# --------------------------------------------------------------------------
# 1. PURE PYTHON RAW RGBA -> PNG ENCODER
# --------------------------------------------------------------------------
def create_png_rgba(width, height, pixel_generator, output_path):
    """
    pixel_generator(x, y, width, height) -> (r, g, b, a)
    Verilen piksel fonksiyonundan standart PNG dosyası üretir.
    """
    raw_data = bytearray()
    for y in range(height):
        raw_data.append(0)  # Filter type 0 (None)
        for x in range(width):
            r, g, b, a = pixel_generator(x, y, width, height)
            # Clamp values
            r = max(0, min(255, int(r)))
            g = max(0, min(255, int(g)))
            b = max(0, min(255, int(b)))
            a = max(0, min(255, int(a)))
            raw_data.extend([r, g, b, a])

    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

    png_header = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))  # RGBA, 8-bit
    idat = chunk(b'IDAT', zlib.compress(bytes(raw_data), level=9))
    iend = chunk(b'IEND', b'')

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, 'wb') as f:
        f.write(png_header + ihdr + idat + iend)


# --------------------------------------------------------------------------
# 2. BRAND LOGO PIXEL RENDERER FOR ICONS (16x16 to 512x512)
# --------------------------------------------------------------------------
def brand_icon_pixel(x, y, width, height):
    """
    Elektrik İndigo -> Canlı Mavi/Camgöbeği degrade arka planlı,
    yuvarlatılmış köşeli ve üzerinde beyaz/zümrüt yeşili analitik 'P' & büyüme trend
    oku sembolü barındıran ikon render fonksiyonu.
    """
    center_x = width / 2.0
    center_y = height / 2.0
    corner_radius = width * 0.22

    # Yuvarlatılmış kare mesafe hesabı
    dx = max(0.0, abs(x + 0.5 - center_x) - (width / 2.0 - corner_radius))
    dy = max(0.0, abs(y + 0.5 - center_y) - (height / 2.0 - corner_radius))
    dist_sq = dx * dx + dy * dy
    corner_r_sq = corner_radius * corner_radius

    if dist_sq > corner_r_sq:
        return 0, 0, 0, 0  # Tamamen şeffaf

    # Kenar anti-aliasing
    alpha = 255.0
    if dist_sq > (corner_radius - 1.0) ** 2:
        delta = math.sqrt(dist_sq) - (corner_radius - 1.0)
        alpha = max(0.0, min(255.0, 255.0 * (1.0 - delta)))

    # Modern Degrade: Üst Sol (#1D4ED8 / #2563EB) -> Alt Sağ (#0284C7 / #06B6D4)
    t = (x + y) / float(width + height)
    r = 29 * (1.0 - t) + 6 * t      # 29 -> 6
    g = 78 * (1.0 - t) + 182 * t    # 78 -> 182
    b = 216 * (1.0 - t) + 212 * t   # 216 -> 212

    # Normalize koordinatlar [0.0, 1.0]
    nx = x / float(width)
    ny = y / float(height)

    # İkon Sembol Çizimi (Minimalist "P" ve Yükselen Analitik Trend Çubuğu)
    # 1. P Sol Dikme Çubuğu: x in [0.22, 0.38], y in [0.22, 0.78]
    in_stem = (0.22 <= nx <= 0.38) and (0.22 <= ny <= 0.78)

    # 2. P Üst Yatay & Yay: x in [0.38, 0.72], y in [0.22, 0.54]
    in_loop_outer = (0.35 <= nx <= 0.74) and (0.22 <= ny <= 0.54)
    in_loop_inner = (0.38 <= nx <= 0.58) and (0.32 <= ny <= 0.44)
    in_loop = in_loop_outer and not in_loop_inner

    # 3. Yükselen Analitik Noktası / Yeşil Çekirdek (Trend Spark Node): Sağ Alt
    # Merkez (0.64, 0.66), yarıçap 0.10
    spark_dx = nx - 0.64
    spark_dy = ny - 0.66
    spark_dist = math.sqrt(spark_dx * spark_dx + spark_dy * spark_dy)
    in_spark = spark_dist <= 0.10

    # 4. Yükselen Trend Oku Çizgisi: Sol alttan sağ üst spark'a giden ince çizgi
    # (nx in [0.46, 0.64], ny in [0.60, 0.74])
    in_growth_line = (0.42 <= nx <= 0.64) and (0.62 <= ny <= 0.74) and (abs((ny - 0.62) - 0.5*(nx - 0.42)) < 0.06)

    if in_stem or in_loop:
        # Saf beyaz logo gövdesi
        return 255, 255, 255, int(alpha)
    elif in_spark or in_growth_line:
        # Zümrüt Yeşili (Emerald Growth Node #10B981)
        return 16, 185, 129, int(alpha)

    # İç İnce Çerçeve Vurgusu (Subtle border glow)
    if dist_sq > (corner_radius - 2.0) ** 2 and alpha > 120:
        r = min(255, r + 40)
        g = min(255, g + 40)
        b = min(255, b + 30)

    return int(r), int(g), int(b), int(alpha)


# --------------------------------------------------------------------------
# 3. SVG BRAND ASSETS GENERATION
# --------------------------------------------------------------------------
def generate_svg_logos():
    """
    SVG Master Logo, Yatay Logo ve Sembol Logo dosyalarını üretir.
    """
    # 1. Sembol Logo (Symbol Only)
    symbol_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="100%" height="100%">
  <defs>
    <linearGradient id="pa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="50%" stop-color="#1D4ED8"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <linearGradient id="emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.2"/>
    </filter>
  </defs>

  <!-- Arka Plan Kartı -->
  <rect x="8" y="8" width="112" height="112" rx="26" fill="url(#pa-grad)" filter="url(#shadow)"/>
  <rect x="8" y="8" width="112" height="112" rx="26" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>

  <!-- Logo Sembolü: Dinamik 'P' + Yükseliş Trend Oku -->
  <!-- Sol Dikme -->
  <rect x="32" y="30" width="18" height="68" rx="5" fill="#FFFFFF"/>
  
  <!-- 'P' Üst Yay -->
  <path d="M 45 30 L 72 30 C 86 30 94 38 94 51 C 94 64 86 72 72 72 L 45 72 Z" fill="#FFFFFF"/>
  <!-- İç Boşluk -->
  <path d="M 50 44 L 70 44 C 77 44 80 47 80 51 C 80 55 77 58 70 58 L 50 58 Z" fill="url(#pa-grad)"/>

  <!-- Büyüme Trend Oku & Veri Çekirdeği (Emerald Spark) -->
  <path d="M 54 86 L 78 72 L 78 86 Z" fill="url(#emerald-grad)"/>
  <circle cx="84" cy="84" r="11" fill="url(#emerald-grad)" stroke="#FFFFFF" stroke-width="2.5"/>
  <path d="M 81 84 L 87 84 M 84 81 L 84 87" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
</svg>"""

    # 2. Yatay Logo (Horizontal Wordmark)
    horizontal_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 128" width="100%" height="100%">
  <defs>
    <linearGradient id="h-pa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="50%" stop-color="#1D4ED8"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <linearGradient id="h-emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <filter id="h-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.15"/>
    </filter>
  </defs>

  <!-- Sol Sembol -->
  <g transform="translate(10, 14)">
    <rect x="0" y="0" width="100" height="100" rx="22" fill="url(#h-pa-grad)" filter="url(#h-shadow)"/>
    <rect x="0" y="0" width="100" height="100" rx="22" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
    <rect x="22" y="20" width="15" height="60" rx="4" fill="#FFFFFF"/>
    <path d="M 33 20 L 58 20 C 70 20 78 27 78 38 C 78 49 70 56 58 56 L 33 56 Z" fill="#FFFFFF"/>
    <path d="M 37 32 L 56 32 C 61 32 64 35 64 38 C 64 41 61 44 56 44 L 37 44 Z" fill="url(#h-pa-grad)"/>
    <circle cx="70" cy="72" r="9" fill="url(#h-emerald-grad)" stroke="#FFFFFF" stroke-width="2"/>
  </g>

  <!-- Tipografi: PazarYeri Analytics -->
  <text x="130" y="62" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="34" font-weight="800" fill="#0F172A" letter-spacing="-0.5">PazarYeri <tspan fill="#2563EB">Analytics</tspan></text>
  <text x="132" y="92" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14.5" font-weight="600" fill="#64748B" letter-spacing="0.3">E-TİCARET İSTİHBARAT &amp; KÂRLILIK MOTORU</text>

  <!-- PRO Rozeti -->
  <rect x="460" y="38" width="56" height="26" rx="6" fill="#0F172A"/>
  <text x="488" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="800" fill="#FFFFFF" text-anchor="middle">PRO</text>
</svg>"""

    # 3. Master Kare Logo (Square Master Mark)
    master_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
  <defs>
    <linearGradient id="m-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="m-pa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="50%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <linearGradient id="m-emerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <filter id="m-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="12" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>

  <rect width="400" height="400" rx="40" fill="url(#m-bg)"/>
  <rect x="1" y="1" width="398" height="398" rx="39" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>

  <!-- Merkez Logo İkonu -->
  <g transform="translate(120, 60)">
    <rect x="0" y="0" width="160" height="160" rx="38" fill="url(#m-pa-grad)" filter="url(#m-glow)"/>
    <rect x="0" y="0" width="160" height="160" rx="38" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
    
    <rect x="36" y="32" width="24" height="96" rx="6" fill="#FFFFFF"/>
    <path d="M 54 32 L 95 32 C 114 32 126 43 126 62 C 126 81 114 92 95 92 L 54 92 Z" fill="#FFFFFF"/>
    <path d="M 60 50 L 92 50 C 101 50 106 55 106 62 C 106 69 101 74 92 74 L 60 74 Z" fill="url(#m-pa-grad)"/>
    
    <circle cx="112" cy="114" r="16" fill="url(#m-emerald)" stroke="#FFFFFF" stroke-width="3.5"/>
    <path d="M 107 114 L 117 114 M 112 109 L 112 119" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- Marka İsmi ve Sloganı -->
  <text x="200" y="280" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="30" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="-0.5">PazarYeri <tspan fill="#38BDF8">Analytics</tspan></text>
  <text x="200" y="318" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13.5" font-weight="600" fill="#94A3B8" text-anchor="middle" letter-spacing="1">E-TİCARET İSTİHBARATINDA VERİYE DAYALI GÜÇ</text>
</svg>"""

    os.makedirs('assets/branding', exist_ok=True)
    with open('assets/branding/logo-symbol.svg', 'w', encoding='utf-8') as f:
        f.write(symbol_svg)
    with open('assets/branding/logo-horizontal.svg', 'w', encoding='utf-8') as f:
        f.write(horizontal_svg)
    with open('assets/branding/logo.svg', 'w', encoding='utf-8') as f:
        f.write(master_svg)

    print("SVG Logo varlıkları başarıyla kaydedildi: assets/branding/")


# --------------------------------------------------------------------------
# 4. CHROME WEB STORE PROMO TILES & SHOWCASE SLIDES
# --------------------------------------------------------------------------
def generate_store_assets():
    """
    Chrome Web Store için 440x280 Küçük Tanıtım Kartı, 1400x560 Marquee Banner ve
    5 Adet 1280x800 Özellik Vitrin Slaytını SVG olarak üretir.
    """
    os.makedirs('assets/store/screenshots', exist_ok=True)

    # 1. Küçük Tanıtım Kartı (Small Promo Tile 440x280)
    promo_small_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 280" width="440" height="280">
  <defs>
    <linearGradient id="ps-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
    <linearGradient id="ps-neon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <linearGradient id="ps-em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#10B981"/>
    </linearGradient>
  </defs>

  <rect width="440" height="280" fill="url(#ps-bg)"/>
  
  <!-- Arka Plan Işık Efektleri -->
  <circle cx="380" cy="40" r="140" fill="#2563EB" opacity="0.18" filter="blur(30px)"/>
  <circle cx="60" cy="240" r="100" fill="#06B6D4" opacity="0.12" filter="blur(25px)"/>

  <!-- Logo İkonu -->
  <g transform="translate(30, 36)">
    <rect x="0" y="0" width="64" height="64" rx="16" fill="url(#ps-neon)"/>
    <rect x="14" y="12" width="10" height="40" rx="3" fill="#FFFFFF"/>
    <path d="M 22 12 L 40 12 C 48 12 52 16 52 24 C 52 32 48 36 40 36 L 22 36 Z" fill="#FFFFFF"/>
    <path d="M 24 20 L 39 20 C 42 20 44 22 44 24 C 44 26 42 28 39 28 L 24 28 Z" fill="url(#ps-neon)"/>
    <circle cx="46" cy="46" r="6" fill="url(#ps-em)" stroke="#FFF" stroke-width="1.5"/>
  </g>

  <text x="106" y="62" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="21" font-weight="800" fill="#FFFFFF">PazarYeri <tspan fill="#38BDF8">Analytics</tspan></text>
  <text x="106" y="84" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600" fill="#94A3B8" letter-spacing="0.5">SATICI İSTİHBARAT &amp; FİNANS MOTORU</text>

  <!-- Ana Başlık & Vurgu -->
  <text x="30" y="142" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="800" fill="#F8FAFC" letter-spacing="-0.3">E-Ticarette Veriye Dayalı Güç</text>
  <text x="30" y="168" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="500" fill="#CBD5E1">Trendyol • Hepsiburada • Amazon TR • N11</text>

  <!-- Özellik Rozetleri -->
  <g transform="translate(30, 195)">
    <!-- Rozet 1 -->
    <rect x="0" y="0" width="118" height="28" rx="6" fill="#1E293B" stroke="rgba(255,255,255,0.1)"/>
    <text x="59" y="18" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10.5" font-weight="600" fill="#38BDF8" text-anchor="middle">📊 Kusur Analitiği</text>

    <!-- Rozet 2 -->
    <rect x="126" y="0" width="118" height="28" rx="6" fill="#1E293B" stroke="rgba(255,255,255,0.1)"/>
    <text x="185" y="18" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10.5" font-weight="600" fill="#34D399" text-anchor="middle">💰 Kâr &amp; PPC ROAS</text>

    <!-- Rozet 3 -->
    <rect x="252" y="0" width="128" height="28" rx="6" fill="#1E293B" stroke="rgba(255,255,255,0.1)"/>
    <text x="316" y="18" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10.5" font-weight="600" fill="#FBBF24" text-anchor="middle">🎯 BuyBox &amp; Fiyat</text>
  </g>

  <!-- Alt Bilgi: BYOK 0 Sunucu Güvencesi -->
  <g transform="translate(30, 245)">
    <circle cx="5" cy="5" r="4" fill="#10B981"/>
    <text x="16" y="9" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10.5" font-weight="600" fill="#94A3B8">Doğrudan Gemini BYOK Mimarisi • %100 Gizlilik</text>
  </g>
</svg>"""

    # 2. Geniş Tanıtım Banner'ı (Marquee Banner 1400x560)
    promo_marquee_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 560" width="1400" height="560">
  <defs>
    <linearGradient id="mb-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="60%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E1B4B"/>
    </linearGradient>
    <linearGradient id="mb-pa" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="50%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#06B6D4"/>
    </linearGradient>
    <linearGradient id="mb-em" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <filter id="card-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <rect width="1400" height="560" fill="url(#mb-bg)"/>

  <!-- Arka Plan Mesh Efektleri -->
  <circle cx="1200" cy="100" r="300" fill="#2563EB" opacity="0.15" filter="blur(60px)"/>
  <circle cx="700" cy="450" r="220" fill="#06B6D4" opacity="0.12" filter="blur(50px)"/>

  <!-- Sol Taraf: Marka & Başlıklar -->
  <g transform="translate(80, 70)">
    <!-- Header Logo & Tag -->
    <g transform="translate(0, 0)">
      <rect x="0" y="0" width="70" height="70" rx="18" fill="url(#mb-pa)"/>
      <rect x="16" y="14" width="11" height="42" rx="3" fill="#FFFFFF"/>
      <path d="M 24 14 L 43 14 C 52 14 56 18 56 27 C 56 36 52 40 43 40 L 24 40 Z" fill="#FFFFFF"/>
      <circle cx="50" cy="50" r="7" fill="url(#mb-em)" stroke="#FFF" stroke-width="2"/>

      <text x="88" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">PazarYeri <tspan fill="#38BDF8">Analytics</tspan></text>
      <text x="90" y="60" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#94A3B8" letter-spacing="1">E-TİCARET SATICI İSTİHBARATI &amp; OPERASYON MERKEZİ</text>
    </g>

    <!-- Ana Slogan -->
    <text x="0" y="150" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="900" fill="#FFFFFF" letter-spacing="-1">
      E-Ticarette Veriye Dayalı Güç.
    </text>
    <text x="0" y="200" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="500" fill="#94A3B8">
      Yapay Zekâ Destekli Müşteri Kusur Analitiği, Net Kâr &amp; PPC Simülatörü ve BuyBox Radarı
    </text>

    <!-- Platform Destekleri -->
    <g transform="translate(0, 240)">
      <rect x="0" y="0" width="110" height="34" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)"/>
      <text x="55" y="22" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#F97316" text-anchor="middle">Trendyol</text>

      <rect x="120" y="0" width="130" height="34" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)"/>
      <text x="185" y="22" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#EA580C" text-anchor="middle">Hepsiburada</text>

      <rect x="260" y="0" width="140" height="34" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)"/>
      <text x="330" y="22" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#FBBF24" text-anchor="middle">Amazon.com.tr</text>

      <rect x="410" y="0" width="80" height="34" rx="8" fill="#1E293B" stroke="rgba(255,255,255,0.12)"/>
      <text x="450" y="22" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#EF4444" text-anchor="middle">N11</text>
    </g>

    <!-- 4 Sütunlu Vurgu Maddeleri -->
    <g transform="translate(0, 310)">
      <text x="0" y="20" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="#38BDF8">✓ %100 Müşteri Kusur Tespiti</text>
      <text x="0" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="#34D399">✓ Komisyon &amp; Net Kâr Hesabı</text>
      <text x="280" y="20" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="#FBBF24">✓ BuyBox &amp; Sparkline Fiyat Takibi</text>
      <text x="280" y="48" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="15" font-weight="700" fill="#A78BFA">✓ Satıcı Portalları İçi AI Yanıt Asistanı</text>
    </g>
  </g>

  <!-- Sağ Taraf: Canlı Ürün UI Mock-Up Kartı -->
  <g transform="translate(790, 60)" filter="url(#card-shadow)">
    <!-- Panel Çerçevesi -->
    <rect x="0" y="0" width="530" height="440" rx="16" fill="#111827" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"/>

    <!-- Panel Header -->
    <rect x="0" y="0" width="530" height="52" rx="16" fill="#1F2937"/>
    <circle cx="26" cy="26" r="6" fill="#EF4444"/>
    <circle cx="44" cy="26" r="6" fill="#F59E0B"/>
    <circle cx="62" cy="26" r="6" fill="#10B981"/>
    <text x="265" y="32" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#94A3B8" text-anchor="middle">PazarYeri Analytics Pro Panel</text>

    <!-- Score Kartı -->
    <g transform="translate(24, 72)">
      <rect x="0" y="0" width="482" height="100" rx="12" fill="#1E293B" stroke="rgba(255,255,255,0.08)"/>
      <text x="24" y="36" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="#94A3B8">MEMNUNİYET &amp; GÜVEN ENDEKSİ</text>
      <text x="24" y="78" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="38" font-weight="900" fill="#10B981">88 <tspan font-size="18" font-weight="500" fill="#64748B">/ 100</tspan></text>
      
      <rect x="360" y="32" width="100" height="34" rx="8" fill="#065F46"/>
      <text x="410" y="54" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="#34D399" text-anchor="middle">POZİTİF</text>
    </g>

    <!-- Kusur Dağılım Çubukları -->
    <g transform="translate(24, 190)">
      <text x="0" y="16" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#F8FAFC">Kronik Kusur &amp; İade Sebepleri Dağılımı</text>

      <text x="0" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">📐 Kalıp / Beden: %35</text>
      <rect x="170" y="34" width="312" height="10" rx="5" fill="#374151"/>
      <rect x="170" y="34" width="109" height="10" rx="5" fill="#EF4444"/>

      <text x="0" y="72" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">📦 Kargo Hasarı: %18</text>
      <rect x="170" y="62" width="312" height="10" rx="5" fill="#374151"/>
      <rect x="170" y="62" width="56" height="10" rx="5" fill="#F59E0B"/>

      <text x="0" y="100" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">🧵 Malzeme Kalitesi: %12</text>
      <rect x="170" y="90" width="312" height="10" rx="5" fill="#374151"/>
      <rect x="170" y="90" width="37" height="10" rx="5" fill="#3B82F6"/>
    </g>

    <!-- Finansal Özet Şeridi -->
    <g transform="translate(24, 320)">
      <rect x="0" y="0" width="482" height="90" rx="10" fill="#064E3B" stroke="#059669" stroke-width="1"/>
      <text x="20" y="30" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" font-weight="700" fill="#6EE7B7">NET KÂR TUTARI (KOMİSYON DÜŞÜLDÜKTEN SONRA)</text>
      <text x="20" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="28" font-weight="900" fill="#FFFFFF">485.50 TL <tspan font-size="16" font-weight="600" fill="#A7F3D0">(%27.8 Marj)</tspan></text>
      
      <text x="320" y="44" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600" fill="#D1FAE5">Başabaş Taban Fiyat:</text>
      <text x="320" y="68" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">1,263.50 TL</text>
    </g>
  </g>
</svg>"""

    with open('assets/store/promo-small-440x280.svg', 'w', encoding='utf-8') as f:
        f.write(promo_small_svg)
    with open('assets/store/promo-marquee-1400x560.svg', 'w', encoding='utf-8') as f:
        f.write(promo_marquee_svg)

    # 3. 5 Adet Özellik Vitrin Slaytı (1280x800 Feature Slides)
    slides = [
        {
            "filename": "slide-1-intelligence-reviews.svg",
            "title": "Müşteri Yorum & Kusur Dağılım Analitiği",
            "subtitle": "Kalıp, malzeme, kargo ve eksik parça kusurlarını yapay zekâ ile anında tespit edin.",
            "badge": "📊 İSTİHBARAT MODÜLÜ",
            "accent": "#2563EB"
        },
        {
            "filename": "slide-2-finance-profit-ppc.svg",
            "title": "Pazar Yeri Komisyon, Net Kâr & PPC Simülatörü",
            "subtitle": "Kategori komisyonları, kargo baremi ve KDV düşüldükten sonra net kârınızı ve ACoS sınırınızı bulun.",
            "badge": "💰 FİNANS VE KÂRLILIK",
            "accent": "#10B981"
        },
        {
            "filename": "slide-3-competitors-buybox.svg",
            "title": "Rakip Fiyat Teklifleri, BuyBox & Sparkline Takibi",
            "subtitle": "BuyBox durumunu yakalayın, dinamik fiyat geçmişini grafik üzerinde izleyin.",
            "badge": "🎯 RAKİP & BUYBOX",
            "accent": "#F59E0B"
        },
        {
            "filename": "slide-4-export-multicurrency.svg",
            "title": "E-İhracat Küresel Pazar Radarı & Çoklu Kur",
            "subtitle": "Amazon AB ve Trendyol Körfez pazarlarına ihracat potansiyelini USD, EUR ve AED bazında değerlendirin.",
            "badge": "🌍 E-İHRACAT VE KURLAR",
            "accent": "#8B5CF6"
        },
        {
            "filename": "slide-5-seller-assistant-seo.svg",
            "title": "Satıcı Paneli Sayfa İçi AI Yanıt Asistanı & İlan SEO",
            "subtitle": "Trendyol Partner ve HB portalında müşteri sorularını tek tıkla kurumsal tonda yanıtlayın.",
            "badge": "⚡ OPERASYON VE SEO",
            "accent": "#06B6D4"
        }
    ]

    for slide in slides:
        slide_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
  <defs>
    <linearGradient id="sl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="sl-accent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{slide['accent']}"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <filter id="sl-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="16" stdDeviation="20" flood-color="#000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <rect width="1280" height="800" fill="url(#sl-bg)"/>

  <!-- Işık Efekti -->
  <circle cx="640" cy="150" r="350" fill="{slide['accent']}" opacity="0.12" filter="blur(80px)"/>

  <!-- Üst Başlık & Badge -->
  <g transform="translate(100, 60)">
    <rect x="0" y="0" width="220" height="32" rx="8" fill="#1E293B" stroke="{slide['accent']}" stroke-width="1.2"/>
    <text x="110" y="21" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="800" fill="{slide['accent']}" text-anchor="middle">{slide['badge']}</text>

    <text x="0" y="80" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="34" font-weight="900" fill="#FFFFFF">{slide['title']}</text>
    <text x="0" y="115" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="500" fill="#94A3B8">{slide['subtitle']}</text>
  </g>

  <!-- Ana Görsel / Vitrin Kartı Mock-Up -->
  <g transform="translate(100, 220)" filter="url(#sl-shadow)">
    <rect x="0" y="0" width="1080" height="500" rx="18" fill="#161F30" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>

    <!-- Kart Header -->
    <rect x="0" y="0" width="1080" height="56" rx="18" fill="#1F2937"/>
    <circle cx="32" cy="28" r="7" fill="#EF4444"/>
    <circle cx="52" cy="28" r="7" fill="#F59E0B"/>
    <circle cx="72" cy="28" r="7" fill="#10B981"/>
    
    <text x="540" y="34" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#94A3B8" text-anchor="middle">PazarYeri Analytics Pro — {slide['title']}</text>

    <!-- Kart İçi 3 Sütunlu Bilgi Grid -->
    <g transform="translate(40, 84)">
      <!-- Kutu 1 -->
      <rect x="0" y="0" width="310" height="370" rx="12" fill="#1E293B" stroke="rgba(255,255,255,0.06)"/>
      <text x="24" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#38BDF8">Canlı Veri Taraması</text>
      <text x="24" y="70" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" fill="#CBD5E1" width="260">Trendyol, Hepsiburada, Amazon ve N11 sayfalarından anlık DOM ve API ayrıştırması.</text>
      <rect x="24" y="110" width="262" height="50" rx="8" fill="#0F172A"/>
      <text x="38" y="140" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="#10B981">● Bağlantı: 4/4 Pazar Yeri Aktif</text>
      <rect x="24" y="180" width="262" height="150" rx="8" fill="#0F172A"/>
      <text x="38" y="210" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#F8FAFC">Müşteri Duygu Haritası</text>
      <text x="38" y="240" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">Pozitif: Kalite, Hızlı Kargo, Orijinal</text>
      <text x="38" y="270" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#EF4444">Negatif: Dar Kalıp, İnce Kumaş</text>

      <!-- Kutu 2 -->
      <rect x="345" y="0" width="310" height="370" rx="12" fill="#1E293B" stroke="rgba(255,255,255,0.06)"/>
      <text x="369" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#34D399">Yapay Zekâ Modellemesi</text>
      <text x="369" y="70" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" fill="#CBD5E1">Gemini Pro/Flash ile derin yapılandırılmış JSON çıkarımı ve pazar stratejisi.</text>
      <rect x="369" y="110" width="262" height="220" rx="8" fill="#0F172A"/>
      <text x="385" y="145" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="800" fill="#38BDF8">Yönetici Tavsiyesi &amp; Plan</text>
      <text x="385" y="180" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#CBD5E1">1. [KRİTİK] Beden tablosuna</text>
      <text x="385" y="200" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">'1 Beden Büyük Alın' uyarısı ekleyin.</text>
      <text x="385" y="235" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#CBD5E1">2. [ÖNEMLİ] Kargo paketlemesinde</text>
      <text x="385" y="255" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#94A3B8">çift kat balonlu naylon kullanın.</text>

      <!-- Kutu 3 -->
      <rect x="690" y="0" width="310" height="370" rx="12" fill="#1E293B" stroke="rgba(255,255,255,0.06)"/>
      <text x="714" y="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="700" fill="#FBBF24">Finans &amp; Dışa Aktarma</text>
      <text x="714" y="70" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12.5" fill="#CBD5E1">PDF, Excel CSV, Markdown ve JSON olarak tek tıkla raporlama ve indirme.</text>
      <rect x="714" y="110" width="262" height="60" rx="8" fill="#064E3B"/>
      <text x="730" y="136" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="700" fill="#6EE7B7">NET KÂR MARJI</text>
      <text x="730" y="158" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="900" fill="#FFFFFF">%28.4 (495 TL)</text>

      <rect x="714" y="185" width="262" height="145" rx="8" fill="#0F172A"/>
      <text x="730" y="220" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#F8FAFC">Rapor Dışa Aktarma</text>
      <text x="730" y="250" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#38BDF8">🖨️ Kurumsal Baskı PDF / HTML</text>
      <text x="730" y="275" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#34D399">📊 Excel UTF-8 BOM CSV</text>
      <text x="730" y="300" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11.5" fill="#FBBF24">📝 Kurumsal Markdown Kopyalama</text>
    </g>
  </g>
</svg>"""
        with open(f"assets/store/screenshots/{slide['filename']}", 'w', encoding='utf-8') as f:
            f.write(slide_svg)

    print("Chrome Web Store vitrin görselleri üretildi: assets/store/")


# --------------------------------------------------------------------------
# 5. MAIN EXECUTION
# --------------------------------------------------------------------------
if __name__ == '__main__':
    print("PazarYeri Analytics Marka Varlıkları Oluşturuluyor...")
    
    # 1. Raster PNG İkon Seti (16, 32, 48, 128, 512)
    sizes = [16, 32, 48, 128, 512]
    for size in sizes:
        icon_path = f"icons/icon{size}.png"
        create_png_rgba(size, size, brand_icon_pixel, icon_path)
        print(f"  [OK] İkon üretildi: {icon_path} ({size}x{size})")

    # 2. SVG Logo ve Marka Varlıkları
    generate_svg_logos()

    # 3. Chrome Web Store Tanıtım ve Vitrin Görselleri
    generate_store_assets()

    print("\nTüm marka varlıkları ve ikonlar başarıyla üretildi!")
