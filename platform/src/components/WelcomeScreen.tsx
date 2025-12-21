import { Sparkles, Code, FileText, Lightbulb, ArrowLeft } from 'lucide-react';
import { useChatStore, availableModels } from '@/store/chatStore';
import { cn } from '@/lib/utils';

interface WelcomeScreenProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: Code,
    title: 'اكتب كود',
    prompt: 'اكتب لي كود Python لتحليل بيانات CSV وإنشاء رسم بياني',
    color: 'text-ai-gpt',
  },
  {
    icon: FileText,
    title: 'اشرح مفهوم',
    prompt: 'اشرح لي مفهوم الذكاء الاصطناعي التوليدي بأسلوب بسيط',
    color: 'text-ai-claude',
  },
  {
    icon: Lightbulb,
    title: 'أعطني أفكار',
    prompt: 'أعطني 10 أفكار مبتكرة لتطبيقات الذكاء الاصطناعي في التعليم',
    color: 'text-ai-deepseek',
  },
  {
    icon: Sparkles,
    title: 'ساعدني في التفكير',
    prompt: 'ساعدني في تحليل مشكلة وإيجاد حلول إبداعية لها',
    color: 'text-brand-500',
  },
];

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const { settings } = useChatStore();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 animate-fade-in">
      {/* Logo & Title */}
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-500/25">
          <span className="text-white font-bold text-3xl">G</span>
        </div>
        <h1 className="text-3xl font-bold text-surface-900 dark:text-white mb-2">
          مرحباً بك في <span className="gradient-text">GraTech AI</span>
        </h1>
        <p className="text-surface-500 text-lg">
          منصة الذكاء الاصطناعي الاحترافية العربية
        </p>
      </div>

      {/* Model Cards */}
      <div className="w-full max-w-3xl mb-12">
        <h2 className="text-sm font-medium text-surface-400 mb-4 text-center">
          النماذج المتاحة
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {availableModels.map((model) => (
            <div
              key={model.id}
              className={cn(
                "card p-4 transition-all cursor-pointer",
                model.id === settings.defaultModel && "ring-2 ring-brand-500"
              )}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{model.icon}</span>
                <div>
                  <h3 className="font-semibold text-surface-900 dark:text-white">
                    {model.displayName}
                  </h3>
                  {model.id === settings.defaultModel && (
                    <span className="text-xs text-brand-500">النموذج الحالي</span>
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
          جرّب إحدى هذه الأفكار
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => onSuggestionClick(suggestion.prompt)}
              className="card p-4 text-right hover:border-brand-500 dark:hover:border-brand-500 transition-all group"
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
                <ArrowLeft className="w-4 h-4 text-surface-300 group-hover:text-brand-500 group-hover:-translate-x-1 transition-all" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-12 text-center">
        <p className="text-sm text-surface-400">
          مدعوم بـ Azure OpenAI • GPT-4 • Claude • DeepSeek
        </p>
        <p className="text-xs text-surface-300 mt-1">
          جميع محادثاتك محفوظة محلياً على جهازك
        </p>
      </div>
    </div>
  );
}
