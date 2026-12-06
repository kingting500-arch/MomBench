# MomBench · 安孕工作台（粵語版）

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>粵語（香港 / 廣東）</b>
</p>

> 一套專為家庭內網自託管打造嘅 **三語（简体中文 / English / 粵語）iOS 全螢幕獨立 PWA 孕期專屬智能工作台** —— 所有家庭數據 100% 留喺屋企本地 SQLite，出街斷網一樣秒查 **364 種飲食安全**、**238 種孕期／哺乳期用藥同護膚成分**、**36 篇 PubMed 循證百科**，同埋 **三語共 120 集（普通話／英語／粵語各 40 週）Gemini 3.8 Flash TTS 溫柔女聲睡前胎教故事**。

![License](https://img.shields.io/badge/license-MIT-4E876C)
![Version](https://img.shields.io/badge/version-v2.2.0-254C7E)
![Languages](https://img.shields.io/badge/i18n-简体中文%20%7C%20English%20%7C%20粵語-C93D5B)
![Node](https://img.shields.io/badge/node-%3E%3D24.0.0-brightgreen)
![PWA](https://img.shields.io/badge/iOS-Standalone%20PWA-informational)
![Local--First](https://img.shields.io/badge/privacy-100%25%20Local%20LAN-warm)

---

## ✨ 核心亮點

- **🔒 私隱優先 · 100% 屋企內網本地運行**：孕週檔案、超聲波／產檢單相片、每日體徵、點菜心願同對話記錄全部只存喺屋企主機本地 `SQLite (WAL + FTS5)`，絕不上載任何商業雲端；內置一鍵原子快照熱備（`VACUUM INTO`）。
- **🌐 v2.2 100% 全棧三語覆蓋（简体中文 / English / 粵語）**：頂欄一撳即切 `简 / EN / 粵`（亦支援 `?lang=zh-HK` / `?lang=en`）；唔止全部 22 個互動組件三語化，**全部 743 條離線醫學知識庫（364 種食材、69 條 FDA 召回實證、238 種藥妝、40 週指南、產檢節點、40 篇 PubMed 百科、走佬袋同離線食譜）已 100% 在地化為標準香港繁體粵語同英文離線數據包**（`data-zh-HK.json` / `data-en.json`），零簡體字殘留，支援港式粵語及英文全文離線秒查。
- **🔊 三語共 120 集溫柔女聲睡前 BB 故事（全離線可聽）**：內置 **粵語 40 週 + 普通話 40 週 + English 40 週** 完整 120 集孕期睡前胎教故事（採用 `gemini-3.8-flash-tts` `Aoede` 溫柔女聲精製，總計約 29.8 MB）；切換語言時播放器即時無縫切換音軌，後端完整支援 iOS Safari 必備嘅 `HTTP 206 Partial Content` 分段串流，播過一次就會自動快取落手機離線播。
- **🎨 v2.0「晴日花房」設計系統 & 12 幅手繪水彩 BB 插畫**：晴空霧藍（`#F1F5FC`）＋海岸靛藍（`#254C7E`）＋櫻花緋紅（`#C93D5B`）WCAG AA 無障礙護眼配色（詳見 [`DESIGN.md`](DESIGN.md)），夜晚自動切換「星夜花房」柔和深色模式（`#151621`）；收錄 **12 幅覆蓋 1–40 週嘅手繪植物水彩 WebP BB 插畫**（總計僅 198 KB，全離線快取）；主按鈕 ≥ 48px 好撳唔誤觸；內置家庭私有根證書 `.mobileconfig` 一鍵安裝指引，解鎖真 HTTPS 綠鎖、原相機直影同主畫面 PWA。
- **🍽️ 364 種食材安全離線字典 + FDA 真實召回背書**：涵蓋孕期常見食材、茶飲同外賣，出街冇網都毫秒級秒查紅黃綠燈；其中 **69 種高風險食材**（金針菇、未經巴氏殺菌軟芝士、冷燻三文魚、生醃魚生、預切水果、生豆芽等）附上真實 FDA 食品安全召回統計依據。
- **💊 238 種孕期／哺乳期用藥與護膚成分離線字典**：收錄 **161 種常用藥 + 77 種護膚／護髮成分**，清楚標示 **孕早期 T1／孕中期 T2／孕晚期 T3 分期紅黃綠燈 + Hale L1–L5 哺乳期分級 + FDA 官方說明書（PLLR）循證摘錄**，並直接綁定 AI 助產士安全護欄確保口徑 100% 一致。
- **📚 36 篇 PubMed 權威循證百科 + 網帖闢謠**：涵蓋孕早期護航、產檢結構超聲波、飲糖水控糖同分娩產後，每篇附真實 `PMID` 原文連結同 `✅ / ⚠️ / ❌` 清晰重點。
- **⚡ 本地 RapidOCR + 四級可插拔多模型智能路由**：超市包裝配料表優先走本地 Python `RapidOCR`（~250ms）極速識字再交由輕量文字模型秒判；無字餸菜或模糊化驗單自動升艙多模態視覺模型；App 內可直接設定 OpenAI、DeepSeek、Anthropic 或 Gemini，支援 SSE 逐字串流回覆同涉醫問題自動升艙。
- **📅 準爸爸陪護台 & iPhone 原生日曆（CalDAV）**：一鍵切換「準媽媽空間／準爸爸陪護台」；老婆點菜心願單同買餸清單實時同步；內置 RFC 4791 `CalDAV` 服務，將產檢日程同「前一晚 21:30 空肚提醒」直接推送到雙方 iPhone 鎖屏日曆。

---

## 🚀 快速開始（本地部署）

### 1. 環境要求

- **Node.js ≥ 24.0.0**（使用 Node 24 原生內置 `node:sqlite`，唔使裝 C++ 編譯工具）
- **pnpm 10+**（可用 `corepack enable` 或 `npm i -g pnpm` 安裝）
- *可選*：Python 3.10+（只有需要開啟本地 `RapidOCR` 極速配料表識字嗰陣先需要）

### 2. 安裝依賴並編譯

```bash
git clone https://github.com/kingting500-arch/MomBench.git
cd MomBench

pnpm install
pnpm build
```

### 3. 啟動家庭伺服器

```bash
# 自動喺 ./data/certs 生成本地私有 Root CA 同內網 TLS 證書
pnpm start
```

啟動成功後終端會顯示內網地址：

```json
{
  "status": "listening",
  "httpsUrl": "https://192.168.1.100:8445",
  "httpUrl": "http://192.168.1.100:8085",
  "mdnsUrl": "https://mom.local:8445"
}
```

打開 `https://<屋企內網IP>:8445/?lang=zh-HK`（或者隨時撳右上角 `简 / EN / 粵` 掣）就會即刻切換成全套粵語介面同粵語 40 週睡前故事！

---

## 📱 安裝到 iPhone 主畫面

1. 確保 iPhone 同運行 MomBench 嘅電腦／NAS 連住**同一個屋企 Wi‑Fi**。
2. 用 iPhone **Safari** 打開 `http://<屋企內網IP>:8085/iphone.html`。
3. 撳 **「下載家庭證書描述檔」**，跟住喺 iPhone 依序打開：
   - **設定 → 已下載描述檔 → 安裝**（核對 `MomBench Home Root CA`）
   - **設定 → 一般 → 關於本機 → 憑證信任設定 → 開啟對 MomBench Home Root CA 嘅完全信任**
4. 返去安裝頁撳入 `https://<屋企內網IP>:8445`，撳底部 Safari **分享 ⬆︎ → 加至主畫面**。
5. 由桌面圖示打開 **安孕工作台**，入一次「食唔食得」頁面就會將全部離線字典自動快取落手機，之後出街冇訊號都秒查。

---

## 🧠 設定 AI 模型密鑰（可選）

**完全唔填任何 AI Key 都照常運作**：364 種食材安全查詢、238 種用藥護膚查詢、三語 120 集睡前故事、36 篇 PubMed 百科、產檢日程、數胎動／宮縮計時、三袋式走佬袋清單全部開箱即用。

如需開啟 AI 助產士對話、配料表影相掃雷、產檢單解讀同家常食譜生成（密鑰只會存喺屋企本地 `data/private/models.json`，權限 `0600`，前端永遠唔會顯示明文）：

1. **推薦 · App 內直接設定**：進入底部 **「百寶箱」→「AI 專精模型矩陣」**，揀任意槽位填入你嘅 OpenAI / DeepSeek / Anthropic / Gemini Base URL 同 API Key，撳「試下通唔通」即刻生效。
2. **環境變數／範本檔案**：參考 [`.env.example`](.env.example) 同 [`config/models.example.json`](config/models.example.json)。

---

## ⚠️ 醫學與私隱免責聲明

1. **非醫療診斷工具**：本項目內置嘅食材安全參考、用藥／護膚分期參考、PubMed 摘要及 AI 回覆僅供日常科普同家庭自我照顧參考，**絕不能替代執業產科醫生或藥劑師嘅面診建議**。如出現腹痛、陰道出血／見紅、穿水、胎動明顯減少、持續高燒或頭痛眼花等警示症狀，請即刻去醫院產科急症室求診。
2. **私隱安全提示**：切勿將你嘅 `data/` 目錄、`.sqlite` 資料庫、私有證書（`*.key` / `*.pem`）或寫有真實 API Key 嘅 `models.json` / `.env` 提交去公開代碼庫（`.gitignore` 已預設屏蔽）。

---

## 📄 開源協議

本項目採用 [MIT License](LICENSE) 開源。
