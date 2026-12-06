# MomBench · 安孕工作台

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.zh-HK.md">粵語（香港 / 廣東）</a>
</p>

> 一套专为家庭局域网自托管打造的 **三语（简体中文 / English / 粵語）iOS 全屏独立 PWA 孕期专属智能工作台** —— 数据 100% 留在家里本地 SQLite，断网也能秒查 364 种饮食安全、238 种孕期/哺乳期用药与护肤成分、36 篇 PubMed 循证百科，以及 **三语共 120 期（普通话 / 英语 / 粤语各 40 周）Gemini 3.8 Flash TTS 温柔女声睡前故事**。

![License](https://img.shields.io/badge/license-MIT-4E876C)
![Version](https://img.shields.io/badge/version-v2.2.0-254C7E)
![Languages](https://img.shields.io/badge/i18n-简体中文%20%7C%20English%20%7C%20粵語-C93D5B)
![Node](https://img.shields.io/badge/node-%3E%3D24.0.0-brightgreen)
![PWA](https://img.shields.io/badge/iOS-Standalone%20PWA-informational)
![Local--First](https://img.shields.io/badge/privacy-100%25%20Local%20LAN-warm)

---

## ✨ 核心亮点

- **🔒 隐私优先 · 家庭局域网本地运行**：所有孕周档案、B 超/产检单照片、症状体重、对话记录均只存储在家庭主机本地 `SQLite (WAL + FTS5)`，不上传任何第三方商业云端；内置一键原子快照备份（`VACUUM INTO`）。
- **🎨 v2.0「晴日花房」设计系统 & 12 幅手绘水彩宝宝插画**：全新晴空雾蓝（`#F1F5FC`）+ 海岸靛蓝（`#254C7E`）+ 樱花绯红（`#C93D5B`）WCAG AA 无障碍视觉体系（完整规范见 [`DESIGN.md`](DESIGN.md)），夜间自动切换「星夜花房」深色护眼模式（`#151621`）；内置 **12 幅覆盖 1–40 周的定制植物水彩 WebP 宝宝插画**（总计仅 198 KB，全部离线缓存）；主操作按钮 ≥ 48px，完美适配灵动岛与底部横条；自带家庭私有根证书 `.mobileconfig` 一键安装引导，解锁真 HTTPS 绿锁、相机直拍、Service Worker 离线缓存与原生日历同步。
- **🍽️ 364 种食材安全离线字典 + FDA 真实召回背书**：涵盖孕期常见食材、外卖与饮品，支持中文/别名/拼音首字母（如 `swy` → 三文鱼）**完全断网毫秒级检索**；其中 **69 种高风险食材**（金针菇、未巴氏杀菌软奶酪、冷熏三文鱼、冷切熟食、预切水果、生豆芽等）内置来自 FDA 真实食品安全召回统计的致病菌/重金属背书。
- **💊 238 种孕期 / 哺乳期用药与护肤品离线字典**：包含 **161 种常用药 + 77 种护肤/护发成分**，标注 **孕早期 T1 / 孕中期 T2 / 孕晚期 T3 分期红黄绿灯 + Hale L1–L5 哺乳期分级 + FDA 官方说明书（PLLR）循证摘录**；拼音首字母秒查（`blf` → 布洛芬、`dyxajf` → 对乙酰氨基酚、`ac` → 视黄醇/A醇、`yxa` → 烟酰胺），并同步植入 AI 伴侣对话护栏。
- **🌐 v2.2 100% 全栈三语覆盖（简体中文 / English / 粵語）**：顶栏一键循环切换 `简 / EN / 粵`（亦支持 `?lang=en` / `?lang=zh-HK`）；不仅全部 22 个交互组件三语化，**743 条离线医学知识库（364 食材、69 条 FDA 召回数据、238 药妆、40 周指南、产检节点、40 篇 PubMed 百科、待产包与食谱）均已 100% 翻译为英文与标准香港繁体粤语离线数据包**（`data-en.json` / `data-zh-HK.json`），零简体中文残留；AI 伴侣、食谱与配料扫雷自动跟随当前语言回复。
- **🔊 三语共 120 期温柔女声睡前宝宝故事（离线可听）**：预置 **普通话 40 周 + English 40 周 + 粵語 40 周** 共 **120 集**全孕期温柔女声睡前故事（由 `gemini-3.8-flash-tts` `Aoede` 音色精制，总计约 29.8 MB），切语言时音频播放器自动热切换对应语种音轨，后端完整支持 iOS Safari 必需的 `HTTP 206 Partial Content` 分片流传输，播放后自动写入浏览器离线缓存。
- **📚 36 篇 PubMed 权威循证百科 + 网帖辟谣**：覆盖「孕早期护航」「产检与排畸」「营养与控糖」「分娩与产后」四大阶段，每篇带真实 `PMID` 外链与 `✅ / ⚠️ / ❌` 结构化中文摘要。
- **⚡ 本地 RapidOCR + 四级多模型智能路由**：包装配料表拍照优先走本地 Python `RapidOCR` 极速识字（约 250ms）+ 轻量文本模型秒判；无字餐盘/产检单自动升级多模态视觉模型；支持在 App 内热配置 OpenAI Responses、OpenAI 兼容（DeepSeek / OneAPI / Sub2API）、Anthropic 与 Gemini，并支持 SSE 真流式对话与涉医问题自动升舱。
- **📅 准爸爸陪护台 & iPhone 原生日历（CalDAV）**：一键切换「准妈妈空间 / 准爸爸陪护台」；内置 RFC 4791 `CalDAV` 服务，将产检日程与「前一晚 21:30 空腹提醒」直接推送到双方 iPhone 锁屏日历。

---

## 🗺️ 系统架构

```mermaid
flowchart LR
    subgraph iPhone["iPhone Safari / 主屏幕独立 PWA"]
        UI["5-Tab React + Vite 界面<br/>(晴日花房 / 星夜花房 + 水彩插画)"]
        IDB["IndexedDB + Service Worker<br/>(364食材 / 238药妆 / 40周音频离线缓存)"]
        CAL["iOS 原生日历 (CalDAV)"]
    end

    subgraph LAN["家庭局域网主机 (Linux / NAS / Windows / macOS)"]
        SRV["Node 24 + Fastify 服务<br/>HTTPS :8445 / HTTP :8085 / mDNS"]
        DB[("SQLite WAL + FTS5<br/>本地加密私有库")]
        OCR["可选本地 RapidOCR Sidecar<br/>(127.0.0.1:18086)"]
        AUDIO["静态 40 周 MP3 音频流<br/>(HTTP 206 Range)"]
    end

    subgraph LLM["可插拔四级 AI 路由（用户自配 Key）"]
        M1["🩺 临床循证判读 / 涉医升舱"]
        M2["💗 温柔伴侣流式对话 / 食谱"]
        M3["🥣 配料 OCR 文字与营养环"]
        M4["⚡ 菜品与报告多模态视觉"]
    end

    UI <-->|HTTPS / SSE| SRV
    UI <--> IDB
    CAL <-->|RFC 4791| SRV
    SRV <--> DB
    SRV <--> OCR
    SRV --> AUDIO
    SRV -.->|仅在调用 AI 功能时| LLM
```

---

## 📁 目录结构

```text
MomBench/
├── DESIGN.md                    # v2.0「晴日花房」开源设计系统规范 (WCAG AA)
├── apps/
│   ├── ios-web/                 # React 19 + Vite iOS Standalone PWA 前端
│   │   ├── public/              # manifest.webmanifest, sw.js, 12 幅水彩插画 art/baby/, iphone.html
│   │   └── src/                 # 5 大 Tab 页面、离线检索引擎、晴日花房设计系统
│   └── lan-server/              # Node 24 原生 node:sqlite + Fastify 后端服务
│       ├── audio/weeks/         # 预置三语共 120 集睡前 MP3（zh-CN / en / zh-HK）与 manifest.json
│       ├── ocr/ocr_worker.py    # 可选本地 RapidOCR 常驻识字服务
│       └── src/                 # 路由、SQLite 存储、AI 路由、TLS 私有 CA、CalDAV
├── packages/
│   ├── shared-contract/         # 前后端共享 TypeScript 契约类型
│   └── medical-knowledge/       # 离线知识库（364食材 / 238药妆 / 36 PubMed / 40周指南）
├── config/
│   └── models.example.json      # 四级模型配置模板
├── scripts/
│   ├── mombench.service.example # Linux systemd 常驻服务模板
│   ├── generate_week_audio.py       # 普通话 40 周音频批量预渲染脚本（可选重制）
│   ├── generate_week_audio_i18n.py  # English + 粵語 80 集音频批量预渲染脚本（Gemini 3.8 Flash TTS Batch）
│   └── gcp_offline_mining/      # BigQuery + Translation 公共数据集离线挖掘脚本（可复现）
├── tests/
│   └── probe_medical_knowledge.mjs
├── .env.example                 # 环境变量示例
└── LICENSE                      # MIT 开源协议
```

---

## 🚀 快速开始（本地运行）

### 1. 环境要求

- **Node.js ≥ 24.0.0**（使用 Node 24 原生内置 `node:sqlite`，无需 C++ 编译环境）
- **pnpm 10+**（可用 `corepack enable` 或 `npm i -g pnpm` 安装）
- *可选*：Python 3.10+（仅在需要开启本地 `RapidOCR` 极速配料表识字时使用）

### 2. 安装依赖并构建

```bash
# 克隆仓库
git clone https://github.com/kingting500-arch/MomBench.git
cd MomBench

# 安装依赖
pnpm install

# 编译前端 PWA 与服务端 bundle
pnpm build
```

### 3. 启动服务

```bash
# 启动家庭局域网服务端（自动生成本地私有 Root CA 与 TLS 证书至 ./data/certs）
pnpm start
```

启动成功后终端会输出类似地址（自动探测你的局域网 IP）：

```json
{
  "status": "listening",
  "httpsUrl": "https://192.168.1.100:8445",
  "httpUrl": "http://192.168.1.100:8085",
  "mdnsUrl": "https://mom.local:8445"
}
```

> 也可以在开发模式下分别启动前后端热重载：`pnpm dev`（后端）+ `pnpm dev:web`（前端 Vite）。

---

## 📱 将工作台安装到 iPhone 主屏幕

1. 确保 iPhone 与运行 MomBench 的电脑/家庭服务器连在**同一个家庭 Wi‑Fi**。
2. 用 iPhone 的 **Safari** 打开 `http://<你的电脑局域网IP>:8085/iphone.html`。
3. 点击页面中的 **「下载家庭证书描述文件」**，依次进入：
   - **设置 → 已下载描述文件 → 安装**（核对 `MomBench Home Root CA`）
   - **设置 → 通用 → 关于本机 → 证书信任设置 → 开启对 MomBench Home Root CA 的完全信任**
4. 回到安装页点击 **「打开安孕工作台」**（进入 `https://...:8445`），点底部 Safari **分享 ⬆︎ → 添加到主屏幕**。
5. 从桌面图标打开 **安孕工作台**，进一次「能不能吃」页面即可把全部离线字典缓存到手机本地，之后出门无网也能秒查。

---

## 🧠 配置 AI 模型密钥（可选）

**不配置任何 AI Key 也能正常使用**：饮食安全字典、用药护肤字典、40 周睡前语音、PubMed 百科、产检日程、胎动/宫缩计时、待产包清单等核心离线功能全部开箱即用。

如需启用 AI 伴侣对话、配料拍照识别、产检单解读与食谱生成，有两种配置方式（密钥只保存在本地 `data/private/models.json`，前端永不回显明文）：

1. **推荐 · App 内可视化配置**：进入底部 **「百宝箱」→「四级模型矩阵」**，点击任意槽位的 **「配置」**，填入你的 OpenAI / DeepSeek / Anthropic / Gemini 或兼容中转站 Base URL 与 API Key，点「先测一下」即可生效。
2. **环境变量 / 模板文件**：参考 [`.env.example`](.env.example) 与 [`config/models.example.json`](config/models.example.json)。

### 可选：开启本地 RapidOCR 极速识字（~250ms）

```bash
python3 -m venv .venv
.venv/bin/pip install rapidocr_onnxruntime Pillow
# 启动前设置环境变量指向该虚拟环境即可
export MOMBENCH_OCR_PYTHON="$(pwd)/.venv/bin/python"
export MOMBENCH_OCR_WORKER="$(pwd)/apps/lan-server/ocr/ocr_worker.py"
```

---

## 🐧 Linux 家庭主机 / 树莓派 / NAS 7×24 自托管

可参考 [`scripts/mombench.service.example`](scripts/mombench.service.example) 配置 `systemd` 常驻服务：

```bash
sudo mkdir -p /opt/mombench
# 复制 apps/lan-server/dist/server.mjs、apps/ios-web/dist (重命名为 web-dist)、
# apps/lan-server/audio/weeks (至 /opt/mombench/audio/weeks) 以及 ocr/ocr_worker.py
sudo cp scripts/mombench.service.example /etc/systemd/system/mombench.service
# 按实际内网 IP 修改 MOMBENCH_LAN_IP 后启动：
sudo systemctl daemon-reload
sudo systemctl enable --now mombench.service
```

---

## ⚠️ 医学与隐私免责声明

1. **非医疗诊断工具**：本项目中内置的食材安全参考、用药/护肤品分期参考、PubMed 文献摘要及 AI 回答均仅供日常科普与家庭自我管理参考，**不能替代执业产科医师或药师的面对面诊疗建议**。如出现腹痛、阴道出血、胎动明显异常、持续高热、头痛视物模糊等警示症状，请立即前往医院产科急诊。
2. **隐私安全提示**：切勿将你自己的 `data/` 目录、`.sqlite` 数据库、私有证书（`*.key` / `*.pem`）或包含真实 API Key 的 `models.json` / `.env` 文件提交到任何公开代码仓库（已在 `.gitignore` 中默认屏蔽）。

---

## 📄 License

本项目采用 [MIT License](LICENSE) 开源。
