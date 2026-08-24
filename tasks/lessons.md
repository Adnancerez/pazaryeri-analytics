# Lessons Learned

## Gemini Model API Endpoints & Deprecations (2026)
- **Problem**: Google Gemini API endpoints evolved; `models/gemini-2.0-flash` returned 404 in favor of `models/gemini-3.6-flash`.
- **Solution**:
  - Set default model to `gemini-3.6-flash`.
  - Implemented automatic fallback chain in `GeminiService`: `[selected_model, 'gemini-3.6-flash', 'gemini-2.5-flash', 'gemini-1.5-flash']`.

## Hepsiburada Main Seller vs Other Sellers Conflict
- **Problem**:
  1. Hepsiburada product pages have a main seller under the title (`Satıcı: GpnTeknoloji`) and an "Other Sellers" sidebar widget (`Diğer satıcılar: Nefes Bilgisayar, Hira Teknoloji`).
  2. Generic `.merchant-name` query selectors unintentionally matched the first other seller instead of the BuyBox owner.
- **Solution**:
  1. Target the text node starting with `Satıcı:` right under the title for the main BuyBox seller.
  2. Scrape other sellers via containers containing `"Ürüne git"` action buttons and extract live price deltas.

## Shadow DOM In-Page HUD Injection & SPA Navigation
- **Problem**: Marketplace Single Page Applications (SPAs) change URLs dynamically via client-side routing without triggering full page reloads.
- **Solution**:
  - Combined `MutationObserver` on `location.href` in `inpage-hud.js` and `chrome.tabs.onUpdated` in `service-worker.js` to dispatch `PAGE_NAVIGATED` events to auto-refresh the HUD and SidePanel without manual user clicks.

## In-Memory Caching & Rate Limiting
- **Problem**: Re-clicking the analysis button on the same product caused duplicate quota consumption and waiting times.
- **Solution**:
  - Implemented an In-Memory cache Map with a 30-minute TTL per product URL, serving instant instant-load results on repeat views.

## Multi-Environment Export Guarding
- **Problem**: Browser-only DOM methods (`document.createElement`, `URL.createObjectURL`, `navigator.clipboard`) cause runtime exceptions in Node.js test environments.
- **Solution**:
  - Guarded all browser-specific export downloads with `typeof document !== 'undefined'` checks, allowing functions to seamlessly return raw payloads in test runners and trigger user downloads in Chrome.

## Dynamic Sparkline Rendering & Storage Backup Integrity
- **Problem**: Price sparkline charts need zero external dependencies (no Chart.js) while supporting dynamic color changes (green for price drop, red for increase).
- **Solution**:
  - Created a pure SVG `<path>` generator with calculated viewBox coordinates and circle anchors in `SparklineService`.
  - Structured storage backup export to serialize separate keys (`apiKey`, `settings`, `license`, `history`, `watchlist`) with schema validation on restore.

## PPC ROAS & ACoS Mathematical Modeling
- **Problem**: Marketplace PPC ad spend can easily erode seller margins without clear Break-Even ACoS boundaries.
- **Solution**:
  - Bound Break-Even ACoS strictly to the pre-ad net profit margin (`netProfit / sellingPrice * 100`) and derived ROAS as `100 / ACoS` to give sellers immediate visual clarity on ad profitability.

## Zero-Dependency Brand Asset & Multi-Resolution Icon Pipeline
- **Problem**: Generating high-fidelity PNG icons (16px to 512px) and SVG marketing assets for Chrome Web Store without bulky image processing npm/pip packages (e.g., Pillow, Sharp).
- **Solution**:
  - Engineered a pure Python standard-library binary PNG encoder using `zlib` and `struct` chunking with subpixel anti-aliasing.
  - Paired standalone vector SVGs for crisp in-extension SidePanel/Popup headers and high-contrast printable PDF report headers.

