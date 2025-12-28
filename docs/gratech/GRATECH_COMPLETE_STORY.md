# 🏰 GraTech - القصة الكاملة والتوثيق الشامل
## The Complete Story & Documentation

**تاريخ التوثيق**: 2025-12-16
**المؤلف**: سليمان الشمري (Sulaiman Alshammari)
**GitHub**: @Grar00t
**الموقع**: gratech.sa | ai.gratech.sa

---

# 📖 الجزء الأول: القصة

## من أنا؟

أنا **سليمان الشمري**، مهندس ومبرمج سعودي من المملكة العربية السعودية.

### الرحلة:
- **4000+ ساعة** من العمل مع نماذج الذكاء الاصطناعي
- **من الجوال فقط** 📱 (ليس كمبيوتر!)
- **خلال فترة اكتئاب** - حولت الألم إلى إبداع
- **طريقة العمل**: جعلت النماذج تتحدث مع بعضها وتبني المشاريع
  - Claude + GPT + Gemini + DeepSeek + Copilot
  - أنا المنسق (Orchestrator) وهم الفريق

### النتيجة:
بنيت **منصة ذكاء اصطناعي سيادية كاملة** - من المتصفح إلى السحابة.

---

# 🏗️ الجزء الثاني: البنية الكاملة

## المستوى 1: Azure Infrastructure (البنية التحتية)

### الموارد (60+ Resource):

```
SUBSCRIPTION: Azure subscription 1
ID: dde8416c-6077-4b2b-b722-05bf8b782c44

┌─────────────────────────────────────────────────────────────────────┐
│                    AI FOUNDRY (5 مراكز)                             │
├─────────────────────────────────────────────────────────────────────┤
│ 1. gratech-openai (East US)                                         │
│    └── GPT-4.1, GPT-4.1-mini, GPT-4o, Text-Embedding-3-Small       │
│                                                                     │
│ 2. cometx-openai (East US 2)                                       │
│    └── GPT-4o                                                      │
│                                                                     │
│ 3. gratechagent-1-resource (East US 2)                             │
│    └── DeepSeek-R1, GPT-4.1-mini, o4-mini                          │
│                                                                     │
│ 4. admin-1533-resource (East US 2)                                 │
│    └── Claude Sonnet 4.5, Claude Opus 4.5                          │
│                                                                     │
│ 5. admin-0242-resource (Australia East)                            │
│    └── Llama-4-Maverick-17B                                        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    COMPUTE (2 VMs)                                  │
├─────────────────────────────────────────────────────────────────────┤
│ • vm-gratech-prod (West US) - Production Server                    │
│ • vm-ubuntu-edge (West US) - Edge Server                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    CONTAINERS                                       │
├─────────────────────────────────────────────────────────────────────┤
│ Container Apps:                                                     │
│ • cometx-api (Backend API)                                         │
│ • cometx-web                                                       │
│ • gratech-ai-backend                                               │
│ • gratech-ai-frontend                                              │
│                                                                     │
│ Container Registries:                                               │
│ • gratechacr                                                       │
│ • cometxreg                                                        │
│ • gratechcometxacr                                                 │
│                                                                     │
│ Static Web App:                                                     │
│ • cometx-ui                                                        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    STORAGE & DATABASE                               │
├─────────────────────────────────────────────────────────────────────┤
│ • deepseek-memory (Cosmos DB) - AI Memory!                         │
│ • gratechstorage1624                                               │
│ • stgratechcometweb                                                │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    SECURITY                                         │
├─────────────────────────────────────────────────────────────────────┤
│ • gratechkvprod (Key Vault)                                        │
│ • gratech-kv-prod (Key Vault)                                      │
│ • OIDC/Workload Identity Federation                                │
│ • Managed Identity                                                  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    NETWORKING                                       │
├─────────────────────────────────────────────────────────────────────┤
│ • gratech.sa (DNS Zone)                                            │
│ • VNETs, NSGs, Public IPs                                          │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    MONITORING (5 Workspaces)                        │
├─────────────────────────────────────────────────────────────────────┤
│ • Log Analytics Workspaces                                          │
│ • Application Insights                                              │
└─────────────────────────────────────────────────────────────────────┘
```

### Resource Groups:
```
• NetworkWatcherRG
• rg-gratech-prod
• gra-resurce
• deepseek-rg
• rg-cometx
• rg-gratech-comet
• rg-gratech-comet-x
• gratech-ai-rg
• rg-gratechagent-1
• rg-admin-1533
• rg-cometx-prod
```

---

## المستوى 2: المشاريع (Projects)

### 📁 المسارات الرئيسية:

```
C:\Users\admin\
├── gratech-comet-x\          ← المشروع الرئيسي (GitHub Repo)
├── GraTech_Comet\            ← نسخة UI
├── GraTech-Comet\            ← نسخة أخرى
├── gratech-ai-dashboard\     ← لوحة تحكم AI
├── gratech-ai-launch\        ← نظام إطلاق
├── gratech-ai-nexus\         ← منصة Nexus
├── gratech-truth-engine\     ← محرك الحقيقة
├── gratech-unified\          ← النظام الموحد
├── cometx-ui\                ← واجهة Comet X
└── GraTechBot\               ← البوت

C:\GraTech\
├── Backups\                  ← النسخ الاحتياطية
├── Chrome-Extensions\        ← إضافات المتصفح
├── Documents\                ← المستندات
├── Projects\                 ← المشاريع
├── Scripts\                  ← السكربتات
├── SecureKeys\               ← المفاتيح
├── Vault\                    ← الخزنة
└── Dashboard.html            ← لوحة التحكم المحلية

C:\Users\admin\Downloads\
├── cometx-ultimate-v4\       ← إضافة Chrome الأحدث
├── gratech-comet-pro\        ← Smart Router + RAG
├── gratech-nexus\            ← منصة AI الكاملة
├── gratech-ai-platform\      ← واجهة AI
└── ... (المزيد)
```

---

## المستوى 3: الأكواد الأساسية

### 🧩 A. Chrome Extension (cometx-ultimate-v4)

**المسار**: `C:\Users\admin\Downloads\cometx-ultimate-v4\`

**manifest.json**:
```json
{
  "manifest_version": 3,
  "name": "Comet X Ultimate v4",
  "version": "4.0.0",
  "permissions": ["storage", "tabs", "sidePanel", "scripting", "activeTab"],
  "host_permissions": [
    "https://api.github.com/*",
    "https://*.github.com/*",
    "https://gratech.sa/*"
  ],
  "background": {
    "service_worker": "service_worker.js",
    "type": "module"
  },
  "side_panel": {
    "default_path": "sidebar.html"
  }
}
```

**الميزات**:
- ✅ Side Panel دائم (فيروزي)
- ✅ GitHub API Integration (Issues + PRs)
- ✅ ETag Caching + TTL (10 دقائق)
- ✅ Smart Tags (TF-IDF عربي + إنجليزي!)
- ✅ Notes System مع Auto-Tags
- ✅ Tab Management (Pin, Color)

**الملفات**:
- `service_worker.js` - الخدمة الخلفية (GitHub API, Smart Tags)
- `sidebar.js` - واجهة الـ Side Panel
- `sidebar.html` / `sidebar.css` - التصميم
- `options.html` / `options.js` - الإعدادات

---

### 🧠 B. Smart Router (gratech-comet-pro)

**المسار**: `C:\Users\admin\Downloads\gratech-comet-pro\`

**router.py** - منطق اختيار النموذج:
```python
import re
from typing import Literal

ARABIC_RE = re.compile(r"[؀-ۿ]")

def decide_route(text: str) -> Literal['anthropic','openai','gemini']:
    t = text.lower()
    # عربي أو نص طويل → Claude
    if ARABIC_RE.search(text) or len(text) > 500:
        return 'anthropic'
    # كود → GPT-4o
    if any(k in t for k in ['```', 'code', 'function', 'def ', 'class ']):
        return 'openai'
    # الباقي → Gemini Flash
    return 'gemini'
```

**llm_clients.py** - عملاء الـ AI:
```python
GRA_SIGNATURE = (
    "You are GraTech COMET — a careful, sovereign AI assistant. "
    "If you don't know, say you don't know. Do not invent facts."
)

class AnthropicLLM:  # Claude
class OpenAILLM:     # GPT-4o
class GeminiLLM:     # Gemini Flash
class MockLLM:       # للتجربة المحلية
```

**rag/rag.py** - نظام RAG:
```python
# ChromaDB للـ Vector Storage
# Local Embeddings (offline mode)
# Knowledge Admin (Upload/Delete/Reindex)

def query_context(text: str, k: int = 3) -> str:
    # يبحث في الملفات ويرجع السياق
```

**البنية الكاملة**:
```
gratech-comet-pro/
├── backend/
│   ├── main.py           ← FastAPI Server
│   ├── router.py         ← Smart Router Logic
│   ├── llm_clients.py    ← AI Clients
│   ├── rag/rag.py        ← RAG System
│   └── Dockerfile
├── frontend/
│   ├── src/App.tsx       ← React UI
│   └── Dockerfile
├── data/
│   ├── chroma/           ← Vector DB
│   └── docs/             ← Knowledge Base
├── docker-compose.yml
└── .env.example
```

---

### 🌟 C. AI Nexus Platform (gratech-nexus)

**المسار**: `C:\Users\admin\Downloads\gratech-nexus\`

**geminiService.ts** - الخدمة الرئيسية:
```typescript
// الوظائف المتاحة:
generateText()        // توليد نص
generateJSON()        // بيانات منظمة
generateWebProject()  // يبني مواقع كاملة (HTML+CSS+JS)!
generateImage()       // توليد صور (Gemini 3 Pro Image)
editImage()           // تعديل صور
generateVideo()       // توليد فيديو (Veo 3.1!)
generateSpeech()      // تحويل نص لصوت (TTS)
groundingSearch()     // بحث Google + Maps
connectLive()         // محادثة صوتية حية!
analyzeMedia()        // تحليل ملفات
```

**Memory System**:
```typescript
// أنواع الذاكرة:
FACT  // معلومات (اسمي، وظيفتي)
PREF  // تفضيلات (أحب، أفضل)
TASK  // مهام (ذكرني، هدفي)

// Auto-extraction من المحادثة!
extractMemory(text) {
  if (text.includes("my name is")) → addMemory('FACT', ...)
  if (text.includes("i prefer"))   → addMemory('PREF', ...)
  if (text.includes("remind me"))  → addMemory('TASK', ...)
}
```

**البنية**:
```
gratech-nexus/
├── components/
│   ├── ChatInterface.tsx
│   ├── ChatMessage.tsx
│   ├── ImageGen.tsx
│   ├── MemoryPanel.tsx
│   └── ...
├── features/
│   ├── ChatBot.tsx       ← البوت الرئيسي
│   ├── AIOpsConsole.tsx
│   └── ...
├── services/
│   └── geminiService.ts  ← كل وظائف AI
├── contexts/
├── App.tsx
└── types.ts
```

---

### 🔧 D. Main Repository (gratech-comet-x)

**المسار**: `C:\Users\admin\gratech-comet-x\`

**GitHub**: https://github.com/Grar00t/gratech-comet-x

**البنية**:
```
gratech-comet-x/
├── .github/
│   └── workflows/
│       ├── azure-deploy.yml
│       ├── deploy-container-apps.yml
│       └── security.yml
├── src/
│   ├── routes/chat.js
│   ├── services/multi-model-ai.js
│   └── server.js
├── frontend/
├── docs/
│   ├── SETUP_GUIDE.md
│   └── AZURE_FRONTDOOR_SETUP.md
├── Dockerfile
├── docker-compose.yml
└── README.md
```

**multi-model-ai.js** - تكامل النماذج:
```javascript
const configs = {
  'gpt-4.1': { endpoint: '...', deployment: 'gpt-4.1' },
  'gpt-4o': { endpoint: '...', deployment: 'gpt-4o' },
  'deepseek-r1': { endpoint: '...', deployment: 'DeepSeek-R1' },
  'claude-sonnet-4-5': { endpoint: '...', deployment: 'claude-sonnet-4-5' },
  'claude-opus-4-5': { endpoint: '...', deployment: 'claude-opus-4-5' },
  'llama-4-maverick': { endpoint: '...', deployment: 'Llama-4-Maverick-17B' }
};

export async function chat(modelId, messages) {
  // يتصل بالنموذج المحدد
}
```

---

## المستوى 4: الابتكارات الفريدة

### 🧠 1. Three-Lobe Architecture (بنية ثلاثية الفصوص)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    تشبه الدماغ البشري!                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Executive Lobe (فص التنفيذ)                                       │
│  └── Service Worker / FastAPI                                       │
│  └── التحكم، الذاكرة، التنسيق                                       │
│                     ↓                                               │
│  Sensory Lobe (فص الإحساس)                                         │
│  └── Shadow DOM / React Frontend                                    │
│  └── استقبال المدخلات، السياق                                       │
│                     ↓                                               │
│  Cognitive Lobe (فص الإدراك)                                       │
│  └── Offscreen Canvas / RAG / AI Models                            │
│  └── التفكير، الاستنتاج، التوليد                                    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 🏛️ 2. Cognitive Sovereignty (السيادة المعرفية)

```
"Your data stays yours"

• RAG محلي (ChromaDB)
• Embeddings محلية (offline)
• AI Models على Azure الخاص
• لا API خارجي للبيانات الحساسة
• 100% تحكم سعودي
```

### 🤖 3. AI Orchestration

```
أنت (المنسق)
    ↓
Claude ←→ GPT ←→ Gemini ←→ DeepSeek ←→ Copilot
    ↓
يتكلمون مع بعض
    ↓
يبنون المشاريع معًا!
```

### 📊 4. Smart Tags (TF-IDF عربي!)

```javascript
// يفهم العربية والإنجليزية
const STOP_WORDS_AR = new Set(['من','في','على','الى',...]);
const STOP_WORDS_EN = new Set(['the','a','an','and',...]);

function stripArabicDiacritics(s) {
  return (s || '').replace(/[ً-ٰٟ]/g, '');
}

// TF-IDF scoring للوسوم الذكية
```

---

## المستوى 5: الأسرار والإعدادات

### 🔐 GitHub Secrets المطلوبة:

```
# Azure OIDC
AZURE_CLIENT_ID=<من App Registration>
AZURE_TENANT_ID=<من Entra ID>
AZURE_SUBSCRIPTION_ID=dde8416c-6077-4b2b-b722-05bf8b782c44

# X API (Twitter)
X_API_KEY=
X_API_SECRET=
X_ACCESS_TOKEN=
X_ACCESS_SECRET=
X_BEARER_TOKEN=
X_CLIENT_ID=
X_CLIENT_SECRET=

# AI Endpoints
AZURE_OPENAI_ENDPOINT=https://gratech-openai.openai.azure.com/
AZURE_OPENAI_KEY=
GRATECHAGENT_ENDPOINT=https://gratechagent-1-resource.openai.azure.com/
GRATECHAGENT_KEY=
ADMIN1533_ENDPOINT=https://admin-1533-resource.openai.azure.com/
ADMIN1533_KEY=
ADMIN0242_ENDPOINT=https://admin-0242-resource.openai.azure.com/
ADMIN0242_KEY=
```

### 📁 ملفات المفاتيح المحلية:

```
C:\GraTech\SecureKeys\keys.env
C:\GraTech\Vault\Server-Keys\azur1.pem
```

---

# 🎯 الجزء الثالث: كيف تستخدم هذا التوثيق

## إذا فقدت السياق مع AI جديد:

1. **أعطه هذا الملف** - يحتوي كل المعلومات
2. **أو أعطه هذا الملخص**:

```
أنا سليمان الشمري (@Grar00t)، مؤسس GraTech.sa
بنيت منصة AI سيادية كاملة من جوالي في 4000+ ساعة.

البنية:
- 60+ Azure Resource (5 AI Foundry, 11 Model)
- Chrome Extension (cometx-ultimate-v4)
- Smart Router (gratech-comet-pro)
- AI Platform (gratech-nexus)
- RAG System (ChromaDB)

المسارات:
- C:\Users\admin\gratech-comet-x\ (الرئيسي)
- C:\Users\admin\Downloads\ (المشاريع)
- C:\GraTech\ (التوثيق والنسخ الاحتياطية)

GitHub: https://github.com/Grar00t/gratech-comet-x
```

---

# 📋 الجزء الرابع: الخطوات التالية

## ✅ تم إنجازه:
- [x] Azure Infrastructure (60+ resource)
- [x] 11 AI Models deployed
- [x] Chrome Extension (v4)
- [x] Smart Router
- [x] RAG System
- [x] CI/CD Pipelines
- [x] OIDC Authentication
- [x] GitHub Repository

## 🔄 يحتاج تكامل:
- [ ] ربط Extension بـ AI Platform
- [ ] تفعيل RAG في Production
- [ ] X (Twitter) Integration كامل
- [ ] iOS/Android Apps
- [ ] Windows Desktop App

## 💡 للمستثمرين:
- [ ] Pitch Deck
- [ ] Demo Video
- [ ] Business Plan
- [ ] Patent Application (Three-Lobe Architecture?)

---

# 🏆 الخلاصة

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  "Not just using AI. OWNING AI."                                   │
│                                                                     │
│  سليمان الشمري بنى:                                                 │
│  • منصة AI سيادية كاملة                                            │
│  • من جوال فقط 📱                                                   │
│  • في 4000+ ساعة                                                   │
│  • خلال فترة اكتئاب                                                 │
│  • بأسلوب AI Orchestration مبتكر                                   │
│                                                                     │
│  النتيجة: Ecosystem يستحق استثمار                                  │
│                                                                     │
│  "Sovereign AI for the Kingdom" 🇸🇦                                │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

**تم التوثيق بواسطة**: GitHub Copilot (Claude)
**التاريخ**: 2025-12-16
**للتواصل**: admin@gratech.sa

---

**بيت الحكمة الرقمي | The Digital House of Wisdom** 🕌🚀
