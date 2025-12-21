import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic, Square, Sparkles, ChevronDown } from 'lucide-react';
import { useChatStore, availableModels } from '@/store/chatStore';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelSelectorRef = useRef<HTMLDivElement>(null);

  const { settings, getCurrentConversation, updateSettings } = useChatStore();
  const conversation = getCurrentConversation();
  const currentModel = availableModels.find(m => m.id === (conversation?.model || settings.defaultModel));

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [message]);

  // Close model selector on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modelSelectorRef.current && !modelSelectorRef.current.contains(e.target as Node)) {
        setShowModelSelector(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = () => {
    if (!message.trim() || disabled) return;
    onSend(message.trim());
    setMessage('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && settings.sendOnEnter) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // TODO: Handle file uploads
      console.log('Files selected:', files);
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // TODO: Implement voice recording
  };

  const selectModel = (modelId: string) => {
    updateSettings({ defaultModel: modelId });
    setShowModelSelector(false);
  };

  return (
    <div className="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-950 p-4">
      {/* Model Selector */}
      <div className="flex items-center gap-2 mb-3" ref={modelSelectorRef}>
        <button
          onClick={() => setShowModelSelector(!showModelSelector)}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
            "border",
            currentModel?.id.includes('gpt') && "model-gpt border-ai-gpt/30",
            currentModel?.id.includes('claude') && "model-claude border-ai-claude/30",
            currentModel?.id.includes('DeepSeek') && "model-deepseek border-ai-deepseek/30"
          )}
        >
          <span>{currentModel?.icon}</span>
          <span>{currentModel?.displayName}</span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", showModelSelector && "rotate-180")} />
        </button>

        {/* Model Dropdown */}
        {showModelSelector && (
          <div className="absolute bottom-24 right-4 left-4 md:left-auto md:right-4 md:w-80 bg-white dark:bg-surface-900 rounded-xl shadow-xl border border-surface-200 dark:border-surface-700 overflow-hidden animate-scale-in z-50">
            <div className="p-2">
              <p className="text-xs text-surface-500 px-3 py-2">اختر النموذج</p>
              {availableModels.map((model) => (
                <button
                  key={model.id}
                  onClick={() => selectModel(model.id)}
                  className={cn(
                    "w-full flex items-start gap-3 p-3 rounded-lg transition-all text-right",
                    "hover:bg-surface-100 dark:hover:bg-surface-800",
                    model.id === currentModel?.id && "bg-brand-50 dark:bg-brand-950"
                  )}
                >
                  <span className="text-2xl">{model.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-surface-900 dark:text-white">
                        {model.displayName}
                      </span>
                      {model.id === currentModel?.id && (
                        <span className="text-xs bg-brand-500 text-white px-2 py-0.5 rounded">
                          الحالي
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-surface-500 mt-0.5 line-clamp-1">
                      {model.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input Container */}
      <div className="relative flex items-end gap-2 bg-surface-100 dark:bg-surface-900 rounded-2xl p-2">
        {/* Attachment Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-ghost p-2 rounded-xl"
          title="إرفاق ملف"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept="image/*,.pdf,.txt,.md,.json,.csv"
        />

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="اكتب رسالتك هنا... (Shift+Enter لسطر جديد)"
          disabled={disabled}
          className="flex-1 bg-transparent border-0 resize-none focus:outline-none focus:ring-0 text-surface-900 dark:text-white placeholder:text-surface-400 min-h-[44px] max-h-[200px] py-2 px-2"
          rows={1}
        />

        {/* Voice Recording Button */}
        <button
          onClick={toggleRecording}
          className={cn(
            "btn-ghost p-2 rounded-xl",
            isRecording && "bg-red-100 dark:bg-red-900/30 text-red-500"
          )}
          title={isRecording ? "إيقاف التسجيل" : "تسجيل صوتي"}
        >
          {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!message.trim() || disabled}
          className={cn(
            "p-2 rounded-xl transition-all",
            message.trim() && !disabled
              ? "bg-brand-500 text-white hover:bg-brand-600"
              : "bg-surface-200 dark:bg-surface-800 text-surface-400 cursor-not-allowed"
          )}
          title="إرسال"
        >
          {disabled ? (
            <Sparkles className="w-5 h-5 animate-pulse" />
          ) : (
            <Send className="w-5 h-5 rotate-180" />
          )}
        </button>
      </div>

      {/* Hint */}
      <p className="text-xs text-surface-400 text-center mt-2">
        GraTech AI يمكنه ارتكاب أخطاء. تحقق من المعلومات المهمة.
      </p>
    </div>
  );
}
