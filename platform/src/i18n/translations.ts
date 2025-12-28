// NexusAI - International Translations
// Supports: English (en), Arabic (ar), French (fr), Spanish (es), German (de)

export type Language = 'en' | 'ar' | 'fr' | 'es' | 'de';

export const translations = {
  en: {
    // Brand
    appName: 'NexusAI',
    tagline: 'Your Intelligent AI Platform',
    poweredBy: 'Powered by Azure OpenAI • GPT-4 • Claude • DeepSeek',
    localSave: 'All conversations saved locally on your device',
    
    // Welcome
    welcome: 'Welcome to',
    
    // Actions
    newChat: 'New Chat',
    search: 'Search conversations...',
    settings: 'Settings',
    delete: 'Delete',
    confirmDelete: 'Are you sure you want to delete this conversation?',
    
    // Time groups
    today: 'Today',
    yesterday: 'Yesterday',
    thisWeek: 'This Week',
    older: 'Older',
    
    // Messages
    messages: 'messages',
    noConversations: 'No conversations',
    startNew: 'Start a new chat!',
    currentModel: 'Current Model',
    availableModels: 'Available Models',
    trySuggestions: 'Try one of these ideas',
    
    // Theme
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    
    // Suggestions
    suggestions: [
      {
        title: 'Write Code',
        prompt: 'Write a Python script to analyze CSV data and create a chart',
      },
      {
        title: 'Explain Concept',
        prompt: 'Explain the concept of Generative AI in simple terms',
      },
      {
        title: 'Give Ideas',
        prompt: 'Give me 10 innovative AI application ideas for education',
      },
      {
        title: 'Help Me Think',
        prompt: 'Help me analyze a problem and find creative solutions',
      },
    ],
    
    // Models
    models: {
      'gpt-4.1': 'Most powerful OpenAI model - excellent for complex tasks',
      'claude-opus-4-5': 'Smartest Anthropic model - superior creativity & deep thinking',
      'DeepSeek-R1-0528': 'Advanced reasoning model - excellent for logical problems',
    },
    
    // Input
    placeholder: 'Message NexusAI...',
    send: 'Send',
  },
  
  ar: {
    // Brand
    appName: 'NexusAI',
    tagline: 'منصتك الذكية للذكاء الاصطناعي',
    poweredBy: 'مدعوم بـ Azure OpenAI • GPT-4 • Claude • DeepSeek',
    localSave: 'جميع محادثاتك محفوظة محلياً على جهازك',
    
    // Welcome
    welcome: 'مرحباً بك في',
    
    // Actions
    newChat: 'محادثة جديدة',
    search: 'بحث في المحادثات...',
    settings: 'الإعدادات',
    delete: 'حذف',
    confirmDelete: 'هل أنت متأكد من حذف هذه المحادثة؟',
    
    // Time groups
    today: 'اليوم',
    yesterday: 'أمس',
    thisWeek: 'هذا الأسبوع',
    older: 'سابقاً',
    
    // Messages
    messages: 'رسائل',
    noConversations: 'لا توجد محادثات',
    startNew: 'ابدأ محادثة جديدة!',
    currentModel: 'النموذج الحالي',
    availableModels: 'النماذج المتاحة',
    trySuggestions: 'جرّب إحدى هذه الأفكار',
    
    // Theme
    lightMode: 'الوضع الفاتح',
    darkMode: 'الوضع الداكن',
    
    // Suggestions
    suggestions: [
      {
        title: 'اكتب كود',
        prompt: 'اكتب لي كود Python لتحليل بيانات CSV وإنشاء رسم بياني',
      },
      {
        title: 'اشرح مفهوم',
        prompt: 'اشرح لي مفهوم الذكاء الاصطناعي التوليدي بأسلوب بسيط',
      },
      {
        title: 'أعطني أفكار',
        prompt: 'أعطني 10 أفكار مبتكرة لتطبيقات الذكاء الاصطناعي في التعليم',
      },
      {
        title: 'ساعدني في التفكير',
        prompt: 'ساعدني في تحليل مشكلة وإيجاد حلول إبداعية لها',
      },
    ],
    
    // Models
    models: {
      'gpt-4.1': 'أقوى نموذج من OpenAI - ممتاز للمهام المعقدة والتحليل',
      'claude-opus-4-5': 'أذكى نموذج من Anthropic - متفوق في الإبداع والتفكير العميق',
      'DeepSeek-R1-0528': 'نموذج متقدم في التفكير والاستدلال - ممتاز للمسائل المنطقية',
    },
    
    // Input
    placeholder: 'اكتب رسالتك هنا...',
    send: 'إرسال',
  },
  
  fr: {
    appName: 'NexusAI',
    tagline: 'Votre Plateforme IA Intelligente',
    poweredBy: 'Propulsé par Azure OpenAI • GPT-4 • Claude • DeepSeek',
    localSave: 'Toutes les conversations sont sauvegardées localement',
    welcome: 'Bienvenue sur',
    newChat: 'Nouvelle Discussion',
    search: 'Rechercher...',
    settings: 'Paramètres',
    delete: 'Supprimer',
    confirmDelete: 'Êtes-vous sûr de vouloir supprimer cette conversation?',
    today: "Aujourd'hui",
    yesterday: 'Hier',
    thisWeek: 'Cette Semaine',
    older: 'Plus Ancien',
    messages: 'messages',
    noConversations: 'Pas de conversations',
    startNew: 'Commencez une nouvelle discussion!',
    currentModel: 'Modèle Actuel',
    availableModels: 'Modèles Disponibles',
    trySuggestions: 'Essayez une de ces idées',
    lightMode: 'Mode Clair',
    darkMode: 'Mode Sombre',
    suggestions: [
      { title: 'Écrire du Code', prompt: 'Write a Python script to analyze CSV data' },
      { title: 'Expliquer', prompt: 'Explain the concept of Generative AI' },
      { title: 'Idées', prompt: 'Give me innovative AI ideas' },
      { title: 'Analyser', prompt: 'Help me analyze a problem' },
    ],
    models: {
      'gpt-4.1': 'Le modèle OpenAI le plus puissant',
      'claude-opus-4-5': 'Le modèle Anthropic le plus intelligent',
      'DeepSeek-R1-0528': 'Modèle avancé de raisonnement',
    },
    placeholder: 'Message à NexusAI...',
    send: 'Envoyer',
  },
  
  es: {
    appName: 'NexusAI',
    tagline: 'Tu Plataforma de IA Inteligente',
    poweredBy: 'Impulsado por Azure OpenAI • GPT-4 • Claude • DeepSeek',
    localSave: 'Todas las conversaciones guardadas localmente',
    welcome: 'Bienvenido a',
    newChat: 'Nueva Conversación',
    search: 'Buscar...',
    settings: 'Configuración',
    delete: 'Eliminar',
    confirmDelete: '¿Estás seguro de eliminar esta conversación?',
    today: 'Hoy',
    yesterday: 'Ayer',
    thisWeek: 'Esta Semana',
    older: 'Anterior',
    messages: 'mensajes',
    noConversations: 'Sin conversaciones',
    startNew: '¡Inicia una nueva conversación!',
    currentModel: 'Modelo Actual',
    availableModels: 'Modelos Disponibles',
    trySuggestions: 'Prueba una de estas ideas',
    lightMode: 'Modo Claro',
    darkMode: 'Modo Oscuro',
    suggestions: [
      { title: 'Escribir Código', prompt: 'Write a Python script to analyze data' },
      { title: 'Explicar', prompt: 'Explain Generative AI' },
      { title: 'Ideas', prompt: 'Give me AI ideas for education' },
      { title: 'Analizar', prompt: 'Help me analyze a problem' },
    ],
    models: {
      'gpt-4.1': 'El modelo más potente de OpenAI',
      'claude-opus-4-5': 'El modelo más inteligente de Anthropic',
      'DeepSeek-R1-0528': 'Modelo avanzado de razonamiento',
    },
    placeholder: 'Mensaje a NexusAI...',
    send: 'Enviar',
  },
  
  de: {
    appName: 'NexusAI',
    tagline: 'Ihre Intelligente KI-Plattform',
    poweredBy: 'Betrieben von Azure OpenAI • GPT-4 • Claude • DeepSeek',
    localSave: 'Alle Gespräche werden lokal gespeichert',
    welcome: 'Willkommen bei',
    newChat: 'Neuer Chat',
    search: 'Suchen...',
    settings: 'Einstellungen',
    delete: 'Löschen',
    confirmDelete: 'Sind Sie sicher, dass Sie dieses Gespräch löschen möchten?',
    today: 'Heute',
    yesterday: 'Gestern',
    thisWeek: 'Diese Woche',
    older: 'Älter',
    messages: 'Nachrichten',
    noConversations: 'Keine Gespräche',
    startNew: 'Starten Sie einen neuen Chat!',
    currentModel: 'Aktuelles Modell',
    availableModels: 'Verfügbare Modelle',
    trySuggestions: 'Probieren Sie eine dieser Ideen',
    lightMode: 'Heller Modus',
    darkMode: 'Dunkler Modus',
    suggestions: [
      { title: 'Code Schreiben', prompt: 'Write a Python script' },
      { title: 'Erklären', prompt: 'Explain Generative AI' },
      { title: 'Ideen', prompt: 'Give me AI ideas' },
      { title: 'Analysieren', prompt: 'Help me analyze a problem' },
    ],
    models: {
      'gpt-4.1': 'Das leistungsstärkste OpenAI-Modell',
      'claude-opus-4-5': 'Das intelligenteste Anthropic-Modell',
      'DeepSeek-R1-0528': 'Fortgeschrittenes Denkmodell',
    },
    placeholder: 'Nachricht an NexusAI...',
    send: 'Senden',
  },
};

// RTL Languages
export const rtlLanguages: Language[] = ['ar'];

// Get browser language
export function getBrowserLanguage(): Language {
  const browserLang = navigator.language.split('-')[0];
  if (browserLang in translations) {
    return browserLang as Language;
  }
  return 'en'; // Default to English
}

// Translation hook helper
export function t(lang: Language, key: string): string {
  const keys = key.split('.');
  let value: any = translations[lang];
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      // Fallback to English
      value = translations.en;
      for (const fallbackK of keys) {
        if (value && typeof value === 'object' && fallbackK in value) {
          value = value[fallbackK];
        } else {
          return key; // Return key if not found
        }
      }
      break;
    }
  }
  
  return typeof value === 'string' ? value : key;
}
