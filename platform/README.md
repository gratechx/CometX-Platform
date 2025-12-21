# GraTech AI Platform

## منصة الذكاء الاصطناعي الاحترافية العربية

منصة متكاملة للمحادثة مع نماذج الذكاء الاصطناعي المتعددة (GPT-4, Claude, DeepSeek) مع دعم كامل للعربية والعامية.

---

## 🚀 المميزات

### واجهة المستخدم
- ✅ تصميم احترافي مشابه لـ Claude.ai و ChatGPT
- ✅ دعم كامل للعربية (RTL)
- ✅ الوضع الفاتح والداكن
- ✅ واجهة متجاوبة (موبايل + سطح المكتب)
- ✅ حفظ المحادثات تلقائياً
- ✅ بحث في المحادثات
- ✅ اختيار النماذج بسهولة

### النماذج المدعومة
- 🧠 **GPT-4.1** - أقوى نموذج من OpenAI
- 🎭 **Claude Opus 4.5** - أذكى نموذج من Anthropic
- 🔬 **DeepSeek R1** - متقدم في التفكير والاستدلال

### الميزات التقنية
- ⚡ Streaming responses (ردود تدريجية)
- 📎 رفع الملفات (قريباً)
- 🎤 تحويل الصوت لنص (قريباً)
- 🔊 تحويل النص لصوت (قريباً)
- 💾 حفظ محلي للمحادثات

---

## 🛠️ التثبيت والتشغيل

### المتطلبات
- Node.js 18+
- npm أو yarn
- مفتاح Azure OpenAI API

### الخطوات

1. **استنساخ المشروع**
```bash
cd platform
```

2. **إعداد متغيرات البيئة**
```bash
cp .env.example .env
# قم بتعديل .env وإضافة مفاتيحك
```

3. **تثبيت الاعتمادات**
```bash
npm install
cd server && npm install && cd ..
```

4. **تشغيل التطوير**
```bash
# تشغيل الخادم والواجهة معاً
npm run start
```

5. **فتح المتصفح**
```
http://localhost:3000
```

---

## 📁 هيكل المشروع

```
platform/
├── src/                    # كود الواجهة الأمامية
│   ├── components/         # مكونات React
│   │   ├── ChatInput.tsx   # مربع الإدخال
│   │   ├── MessageBubble.tsx # فقاعة الرسالة
│   │   ├── Sidebar.tsx     # القائمة الجانبية
│   │   ├── WelcomeScreen.tsx # شاشة الترحيب
│   │   └── SettingsModal.tsx # نافذة الإعدادات
│   ├── store/              # Zustand store
│   ├── services/           # خدمات API
│   ├── types/              # TypeScript types
│   └── lib/                # أدوات مساعدة
├── server/                 # الخادم الخلفي
│   └── index.js            # Express server
├── public/                 # ملفات ثابتة
└── Dockerfile              # للنشر
```

---

## ⚙️ الإعدادات

### متغيرات البيئة

| المتغير | الوصف |
|---------|-------|
| `AZURE_OPENAI_ENDPOINT` | نقطة نهاية Azure OpenAI |
| `AZURE_OPENAI_API_KEY` | مفتاح API |
| `AZURE_SPEECH_ENDPOINT` | نقطة نهاية خدمة الصوت (اختياري) |
| `AZURE_SPEECH_KEY` | مفتاح خدمة الصوت (اختياري) |
| `PORT` | منفذ الخادم (افتراضي: 4000) |

---

## 🚀 النشر على Azure

### باستخدام Docker

```bash
# بناء الصورة
docker build -t gratech-platform .

# رفع إلى Azure Container Registry
az acr build --registry YOUR_ACR --image gratech-platform:latest .

# نشر على Container Apps
az containerapp update \
  --name gratech-platform \
  --resource-group YOUR_RG \
  --image YOUR_ACR.azurecr.io/gratech-platform:latest
```

---

## 📝 API Endpoints

| Endpoint | Method | الوصف |
|----------|--------|-------|
| `/api/chat` | POST | محادثة عادية |
| `/api/chat/stream` | POST | محادثة تدريجية |
| `/api/models` | GET | قائمة النماذج |
| `/api/upload` | POST | رفع ملفات |
| `/api/tts` | POST | تحويل نص لصوت |
| `/api/stt` | POST | تحويل صوت لنص |
| `/api/health` | GET | فحص الصحة |

---

## 🤝 المساهمة

نرحب بمساهماتكم! يرجى:

1. Fork المشروع
2. إنشاء branch جديد
3. إجراء التغييرات
4. إرسال Pull Request

---

## 📄 الترخيص

MIT License - يمكنك استخدام المشروع بحرية

---

## 👨‍💻 المطور

**GraTech AI Team**

---

<div align="center">
  <img src="public/favicon.svg" width="60" />
  <h3>GraTech AI Platform v2.0</h3>
  <p>منصة الذكاء الاصطناعي الاحترافية العربية</p>
</div>
