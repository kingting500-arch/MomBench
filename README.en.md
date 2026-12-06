# MomBench · Local-First Maternity Workbench

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.zh-HK.md">粵語（香港 / 廣東）</a>
</p>

> A self-hosted, home-LAN **iOS Standalone PWA maternity & partner workbench** in **3 languages (Simplified Chinese / English / Hong Kong Cantonese)** — 100% of your family data stays in a local SQLite database at home, with instant offline lookup for **364 pregnancy foods**, **238 medications & skincare actives**, **36 PubMed evidence guides**, and **120 studio-warm bedtime baby stories** (40 weeks × Mandarin / English / Cantonese).

![License](https://img.shields.io/badge/license-MIT-4E876C)
![Version](https://img.shields.io/badge/version-v2.2.0-254C7E)
![Languages](https://img.shields.io/badge/i18n-简体中文%20%7C%20English%20%7C%20粵語-C93D5B)
![Node](https://img.shields.io/badge/node-%3E%3D24.0.0-brightgreen)
![PWA](https://img.shields.io/badge/iOS-Standalone%20PWA-informational)
![Local--First](https://img.shields.io/badge/privacy-100%25%20Local%20LAN-warm)

---

## ✨ Highlights

- **🔒 Privacy-First · 100% Local Home-LAN Storage**: Gestational timeline, ultrasound/lab photos, daily vitals, craving wishes, and chat logs stay strictly on your home server in `SQLite (WAL + FTS5)` — never uploaded to commercial health clouds. Includes one-tap atomic hot snapshots (`VACUUM INTO`).
- **🌐 v2.2 100% Deep Trilingual UI & Knowledge Base (`zh-CN` / `en` / `zh-HK`)**: Instant 1-tap `简 / EN / 粵` top-bar toggle (or `?lang=en` / `?lang=zh-HK`). Every single screen, widget, and **all 743 offline knowledge records** (364 foods, 69 FDA recall summaries, 238 meds/skincare, 40 weekly guides, prenatal checkup milestones, 40 PubMed articles, hospital bag items, and recipes) are 100% translated into clean English and authentic Hong Kong Traditional Cantonese offline packs (`data-en.json` / `data-zh-HK.json`) with native full-text offline search and zero untranslated text.
- **🔊 120 Studio-Warm Bedtime Baby Stories (40 Weeks × 3 Languages, Offline-Ready)**: Bundled with complete 40-week bedtime narrations in **Mandarin**, **English**, and **Hong Kong Cantonese** (synthesized with `gemini-3.8-flash-tts`, `Aoede` voice; ~29.8 MB total). Switching languages swaps the audio track live; the backend serves full iOS Safari `HTTP 206 Partial Content` byte-range streams that cache locally for offline playback.
- **🎨 v2.0 “Sunlit Sky Conservatory” Design System & 12 Watercolor Baby Artworks**: Daylight palette (`#F1F5FC` sky mist + `#254C7E` coastal indigo + `#C93D5B` sakura crimson, WCAG AA verified in [`DESIGN.md`](DESIGN.md)) paired with an automatic “Starry Conservatory” low-glare dark mode (`#151621`); includes **12 bespoke botanical watercolor WebP baby illustrations** spanning weeks 1–40 (only 198 KB total, fully cached offline); generous ≥ 48px touch targets; built-in private Root CA `.mobileconfig` guide for trusted home HTTPS, direct camera access, and offline PWA caching.
- **🍽️ 364-Food Offline Safety Dictionary + FDA Recall Evidence**: Instant offline traffic-light lookup (`Safe / Moderate / Avoid`) covering everyday ingredients, drinks, and takeout; **69 high-risk items** (enoki mushrooms, unpasteurized soft cheeses, cold-smoked salmon, deli meats, pre-cut fruit, raw sprouts, etc.) include real FDA pathogen/heavy-metal recall rationales.
- **💊 238-Item Pregnancy & Lactation Med/Skincare Dictionary**: **161 common medications + 77 skincare/haircare actives** annotated with **Trimester T1 / T2 / T3 traffic lights**, **Hale L1–L5 lactation ratings**, and **FDA PLLR prescribing-label summaries** — wired directly into the AI midwife's consistency guardrails.
- **📚 36 PubMed Evidence Guides & Rumor Fact-Checker**: Covers early pregnancy, prenatal screening, nutrition/glucose control, and labor & postpartum, each with clickable `PMID` links and structured `✅ / ⚠️ / ❌` takeaways.
- **⚡ Local RapidOCR + 4-Tier Pluggable AI Router**: Supermarket nutrition/ingredient labels run locally through Python `RapidOCR` (~250ms) + fast text LLM first, escalating to multimodal vision only for dishes or blurry lab slips. Configure OpenAI Responses, OpenAI-compatible (DeepSeek / OneAPI), Anthropic, or Gemini models right inside the app with SSE streaming and automatic medical-query escalation.
- **📅 Partner Care Desk & Native iPhone Calendar (`CalDAV`)**: Toggle between “Mama Space” and “Partner Care Desk” in one tap; sync craving wish lists & grocery checklists live over WebSocket, and push prenatal appointments + night-before 21:30 fasting alarms directly to iPhone Calendar via RFC 4791 `CalDAV`.

---

## 🗺️ Architecture

```mermaid
flowchart LR
    subgraph iPhone["iPhone Safari / Standalone PWA"]
        UI["5-Tab Trilingual React + Vite UI<br/>(Sunlit / Starry Conservatory + Watercolors)"]
        IDB["IndexedDB + Service Worker<br/>(364 Foods / 238 Meds / 120 Audio Stories)"]
        CAL["Native iOS Calendar (CalDAV)"]
    end

    subgraph LAN["Home LAN Host (Linux / NAS / Windows / macOS)"]
        SRV["Node 24 + Fastify Server<br/>HTTPS :8445 / HTTP :8085 / mDNS"]
        DB[("SQLite WAL + FTS5<br/>Local Private Database")]
        OCR["Optional Local RapidOCR Sidecar<br/>(127.0.0.1:18086)"]
        AUDIO["Static 120-Track MP3 Audio<br/>(zh-CN / en / zh-HK · HTTP 206)"]
    end

    subgraph LLM["Pluggable 4-Tier AI Router (BYO API Keys)"]
        M1["🩺 Clinical Rigor & Medical Escalation"]
        M2["💗 Warm Midwife SSE Chat & Recipes"]
        M3["🥣 Fast Label OCR Text & Nourish Ring"]
        M4["⚡ Multimodal Vision (Dishes & Labs)"]
    end

    UI <-->|HTTPS / SSE / WS| SRV
    UI <--> IDB
    CAL <-->|RFC 4791| SRV
    SRV <--> DB
    SRV <--> OCR
    SRV --> AUDIO
    SRV -.->|Only when AI features are invoked| LLM
```

---

## 📁 Repository Structure

```text
MomBench/
├── DESIGN.md                        # v2.0 "Sunlit Sky Conservatory" design system (WCAG AA)
├── README.md / README.en.md / README.zh-HK.md
├── apps/
│   ├── ios-web/                     # React 19 + Vite iOS Standalone PWA (trilingual UI)
│   │   ├── public/                  # manifest.webmanifest, sw.js, 12 watercolor art/baby/, iphone.html
│   │   └── src/                     # i18n engine, 5 tabs, offline search, Sunlit Conservatory CSS
│   └── lan-server/                  # Node 24 native node:sqlite + Fastify backend
│       ├── audio/weeks/             # 120 bundled bedtime MP3s (root zh-CN, en/, zh-HK/)
│       ├── ocr/ocr_worker.py        # Optional persistent local RapidOCR worker
│       └── src/                     # API routes, SQLite store, AI router, private CA, CalDAV
├── packages/
│   ├── shared-contract/             # Shared TypeScript API & locale contracts
│   └── medical-knowledge/           # Offline datasets (364 foods / 238 meds / 36 PubMed / 40 weeks)
├── config/
│   └── models.example.json          # 4-tier AI model matrix template
├── scripts/
│   ├── mombench.service.example     # Linux systemd service template
│   ├── generate_week_audio.py       # Mandarin 40-week TTS batch generator (optional)
│   ├── generate_week_audio_i18n.py  # English + Cantonese 80-story Gemini 3.8 Flash TTS Batch script
│   └── gcp_offline_mining/          # Reproducible public dataset mining scripts
├── tests/
│   └── probe_medical_knowledge.mjs
├── .env.example
└── LICENSE                          # MIT
```

---

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js ≥ 24.0.0** (uses built-in `node:sqlite` — zero native C++ compilation required)
- **pnpm 10+** (`corepack enable` or `npm i -g pnpm`)
- *Optional*: Python 3.10+ (only if enabling the local `RapidOCR` fast label-scanning sidecar)

### 2. Install & Build

```bash
git clone https://github.com/kingting500-arch/MomBench.git
cd MomBench

pnpm install
pnpm build
```

### 3. Run the Home Server

```bash
# Auto-generates a local Private Root CA & LAN TLS certificate under ./data/certs
pnpm start
```

The terminal prints your local LAN URLs:

```json
{
  "status": "listening",
  "httpsUrl": "https://192.168.1.100:8445",
  "httpUrl": "http://192.168.1.100:8085",
  "mdnsUrl": "https://mom.local:8445"
}
```

Open `https://<your-lan-ip>:8445/?lang=en` (or tap the top-bar `简 / EN / 粵` button anytime) to launch directly in English.

> For hot-reload development, run `pnpm dev` (backend) and `pnpm dev:web` (Vite frontend) in two terminals.

---

## 📱 Install on iPhone Home Screen

1. Connect your iPhone to the **same home Wi‑Fi** as the MomBench host.
2. In iPhone **Safari**, open `http://<your-lan-ip>:8085/iphone.html`.
3. Tap **Download Home CA Profile**, then on iPhone go to:
   - **Settings → Profile Downloaded → Install** (`MomBench Home Root CA`)
   - **Settings → General → About → Certificate Trust Settings → Enable full trust for MomBench Home Root CA**
4. Return to the install page, open `https://<your-lan-ip>:8445`, and tap **Share ⬆︎ → Add to Home Screen**.
5. Launch **MomBench** from your Home Screen and tap the **Eat & Meds** tab once to warm up the offline IndexedDB cache.

---

## 🧠 Configure AI API Keys (Optional)

**All core offline features work out of the box with zero API keys**: 364-food safety lookup, 238-item med/skincare lookup, all 120 bedtime audio stories, 36 PubMed articles, prenatal schedule, kick/contraction timers, and hospital bag checklist.

To enable the AI midwife chat, camera label/dish scanner, lab report explainer, and recipe chef (keys are stored strictly locally in `data/private/models.json` with `0600` permissions and never returned to the browser):

1. **Recommended · In-App UI**: Open **Toolbox → AI Specialized Model Matrix**, configure any of the 4 model slots (OpenAI / DeepSeek / Anthropic / Gemini / compatible gateway), and tap **Test**.
2. **Env / Config Template**: See [`.env.example`](.env.example) and [`config/models.example.json`](config/models.example.json).

---

## 🐧 24/7 Self-Hosting on Linux / Raspberry Pi / NAS

Use [`scripts/mombench.service.example`](scripts/mombench.service.example) to run MomBench under `systemd`:

```bash
sudo mkdir -p /opt/mombench
# Copy apps/lan-server/dist/server.mjs, apps/ios-web/dist (as web-dist/),
# apps/lan-server/audio/weeks (to /opt/mombench/audio/weeks), and ocr/ocr_worker.py
sudo cp scripts/mombench.service.example /etc/systemd/system/mombench.service
# Update MOMBENCH_LAN_IP to your host LAN IP, then enable:
sudo systemctl daemon-reload
sudo systemctl enable --now mombench.service
```

---

## ⚠️ Medical & Privacy Disclaimer

1. **Not Medical Advice**: Food/medication safety ratings, PubMed summaries, and AI outputs are educational references for family self-care and **do not replace licensed obstetric or clinical care**. Seek urgent in-person obstetric evaluation immediately for abdominal pain, vaginal bleeding, decreased fetal movement, persistent high fever, severe headache/visual changes, or fluid leakage.
2. **Keep Personal Data Private**: Never commit your `data/` directory, `.sqlite` databases, private TLS keys (`*.key` / `*.pem`), or live `models.json` / `.env` files to any public repository (ignored by default in `.gitignore`).

---

## 📄 License

Released under the [MIT License](LICENSE).
