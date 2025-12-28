import { Sparkles, Code, FileText, Lightbulb, ArrowRight, Globe } from 'lucide-react';
import { useChatStore, availableModels } from '@/store/chatStore';
import { cn } from '@/lib/utils';

interface WelcomeScreenProps {
  onSuggestionClick: (suggestion: string) => void;
}

// Multi-language suggestions
const getSuggestions = (lang: string) => {
  const isArabic = lang === 'ar';
  return [
    {
      icon: Code,
      title: isArabic ? 'اكتب كود' : 'Write Code',
      prompt: isArabic 
        ? 'اكتب لي كود Python لتحليل بيانات CSV وإنشاء رسم بياني'
        : 'Write a Python script to analyze CSV data and create a visualization chart',
      color: 'text-emerald-500',
    },
    {
      icon: FileText,
      title: isArabic ? 'اشرح مفهوم' : 'Explain Concept',
      prompt: isArabic 
        ? 'اشرح لي مفهوم الذكاء الاصطناعي التوليدي بأسلوب بسيط'
        : 'Explain the concept of Generative AI in simple terms for beginners',
      color: 'text-orange-500',
    },
    {
      icon: Lightbulb,
      title: isArabic ? 'أعطني أفكار' : 'Give Ideas',
      prompt: isArabic 
        ? 'أعطني 10 أفكار مبتكرة لتطبيقات الذكاء الاصطناعي في التعليم'
        : 'Give me 10 innovative AI application ideas for the education sector',
      color: 'text-indigo-500',
    },
    {
      icon: Sparkles,
      title: isArabic ? 'ساعدني في التفكير' : 'Help Me Think',
      prompt: isArabic 
        ? 'ساعدني في تحليل مشكلة وإيجاد حلول إبداعية لها'
        : 'Help me analyze a complex problem and find creative solutions',
      color: 'text-purple-500',
    },
  ];
};

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const { settings } = useChatStore();
  const isArabic = settings.language === 'ar';
  const suggestions = getSuggestions(settings.language);

  return (
    <div className={cn(
      "flex-1 flex flex-col items-center justify-center p-8 animate-fade-in",
      isArabic && "rtl"
    )}>
      {/* Logo & Title */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-purple-500/25">
          <span className="text-white font-bold text-3xl">N</span>
        </div>
        <h1 className="text-3xl font-bold text-surface-900 dark:text-white mb-2">
          {isArabic ? 'مرحباً بك في' : 'Welcome to'}{' '}
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            NexusAI
          </span>
        </h1>
        <p className="text-surface-500 text-lg flex items-center justify-center gap-2">
          <Globe className="w-4 h-4" />
          {isArabic ? 'منصتك الذكية للذكاء الاصطناعي' : 'Your Intelligent AI Platform'}
        </p>
      </div>

      {/* Model Cards */}
      <div className="w-full max-w-3xl mb-12">
        <h2 className="text-sm font-medium text-surface-400 mb-4 text-center">
          {isArabic ? 'النماذج المتاحة' : 'Available Models'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {availableModels.map((model) => (
            <div
              key={model.id}
              className={cn(
                "card p-4 transition-all cursor-pointer hover:scale-[1.02]",
                model.id === settings.defaultModel && "ring-2 ring-indigo-500"
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{model.icon}</span>
                <div>
                  <h3 className="font-semibold text-surface-900 dark:text-white">
                    {model.displayName}
                  </h3>
                  {model.id === settings.defaultModel && (
                    <span className="text-xs text-indigo-500">
                      {isArabic ? 'النموذج الحالي' : 'Current Model'}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-surface-500 line-clamp-2">
                {model.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      <div className="w-full max-w-3xl">
        <h2 className="text-sm font-medium text-surface-400 mb-4 text-center">
          {isArabic ? 'جرّب إحدى هذه الأفكار' : 'Try one of these ideas'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => onSuggestionClick(suggestion.prompt)}
              className={cn(
                "card p-4 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all group",
                isArabic ? "text-right" : "text-left"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-lg bg-surface-100 dark:bg-surface-800", suggestion.color)}>
                  <suggestion.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-surface-900 dark:text-white">
                    {suggestion.title}
                  </h3>
                  <p className="text-sm text-surface-400 line-clamp-1">
                    {suggestion.prompt}
                  </p>
                </div>
                <ArrowRight className={cn(
                  "w-4 h-4 text-surface-300 group-hover:text-indigo-500 transition-all",
                  isArabic 
                    ? "rotate-180 group-hover:translate-x-1" 
                    : "group-hover:-translate-x-1"
                )} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-12 text-center">
        <p className="text-sm text-surface-400">
          {isArabic 
            ? 'مدعوم بـ Azure OpenAI • GPT-4 • Claude • DeepSeek'
            : 'Powered by Azure OpenAI • GPT-4 • Claude • DeepSeek'}
        </p>
        <p className="text-xs text-surface-300 mt-1">
          {isArabic 
            ? 'جميع محادثاتك محفوظة محلياً على جهازك'
            : 'All conversations are saved locally on your device'}
        </p>
      </div>
    </div>
  );
}
