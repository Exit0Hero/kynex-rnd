# Visual Research Capabilities (Part A probe, 2026-12-01)

What this environment supports for visual investigation, tested live. Changes the earlier "0 pixel-inspected" limitation.

## Available ✅
| Capability | Status | Notes |
|---|---|---|
| **Playwright browser automation (MCP)** | ✅ WORKS | `mcp__plugin_playwright_playwright__browser_*` connected. Navigated the public Play Store listing, took full-page + viewport screenshots, drove the screenshot carousel (click + ArrowRight). |
| **Browser screenshot capture** | ✅ WORKS | PNGs saved under the working dir / `.playwright-mcp/`; **Read tool renders them visually**. |
| **Accessibility-tree snapshot** | ✅ WORKS | `browser_snapshot` returns full text incl. the Play "About" copy, data-safety, "What's new", element refs. |
| **Direct inspection of public app-store screenshots** | ✅ WORKS | Google Play exposes 21 screenshots; enlarged 5 for pixel detail (see atlas). |
| **PDF text extraction** | ✅ WORKS | `pdftotext` (/ucrt64/bin) — used on investor deck. |

## Not available ⛔ (with exact enablement commands)
| Capability | Status | To enable |
|---|---|---|
| **PDF→image rendering** (`pdftoppm`/`pdftocairo`) | ⛔ not installed | MSYS2/ucrt64: `pacman -S mingw-w64-ucrt-x86_64-poppler`; **or** Python: `python -m pip install pymupdf` then render with `fitz` (a `pip install pymupdf` attempt here was auto-denied — user can approve, or add a Bash permission rule). Then: `import fitz; doc=fitz.open('deck.pdf'); [p.get_pixmap(dpi=120).save(f'slide{p.number}.png') for p in doc]`. |
| **FFmpeg video-frame analysis** | ⛔ not installed | `pacman -S mingw-w64-ucrt-x86_64-ffmpeg` (or winget `Gyan.FFmpeg`). **Caveat:** extracting frames from YouTube requires downloading the video, which may violate YouTube ToS — do only on explicitly authorized/downloadable sources. |
| **Chrome DevTools MCP** | ⛔ not configured | Not needed — Playwright MCP covers navigation/screenshots. Could add via `claude mcp add` if deep network/perf tracing is required. |

## Historical website screenshots (web.archive.org)
Reachable via Playwright (navigate to a `https://web.archive.org/web/<timestamp>/<url>` snapshot, then screenshot). Not yet captured — queued (would show historical Hinge app marketing screens). Respect archive.org rate limits.

## Access-restriction discipline
Only public, authorized pages were automated (Google Play listing). No login, paywall, or access control was bypassed; no protected/member area was entered. Gated competitor demos (email-walled) were **not** circumvented.

## Impact
This retires the "visual inspection technically impossible" caveat for **public web pages and app-store listings**. Member-only in-app screens still require an authorized account/demo (not attempted). See updated [32_SCREEN_EVIDENCE_ATLAS.md](32_SCREEN_EVIDENCE_ATLAS.md).
