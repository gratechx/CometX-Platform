import { X, Moon, Sun, Monitor, Globe, Volume2, Keyboard, Trash2 } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { cn } from '@/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings, clearAllConversations } = useChatStore();

  if (!isOpen) return null;

  const handleClearAll = () => {
    if (confirm('هل أنت متأكد من حذف جميع المحادثات؟ لا يمكن التراجع عن هذا الإجراء.')) {
      clearAllConversations();
      onClose();
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="w-full max-w-lg bg-white dark:bg-surface-900 rounded-2xl shadow-2xl animate-scale-in max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-surface-200 dark:border-surface-800">
            <h2 className="text-xl font-bold text-surface-900 dark:text-white">
              الإعدادات
            </h2>
            <button onClick={onClose} className="btn-ghost p-2 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
            {/* Theme */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">
                المظهر
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'light', label: 'فاتح', icon: Sun },
                  { value: 'dark', label: 'داكن', icon: Moon },
                  { value: 'system', label: 'تلقائي', icon: Monitor },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => updateSettings({ theme: option.value as 'light' | 'dark' | 'system' })}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                      settings.theme === option.value
                        ? "border-brand-500 bg-brand-50 dark:bg-brand-950"
                        : "border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600"
                    )}
                  >
                    <option.icon className={cn(
                      "w-5 h-5",
                      settings.theme === option.value
                        ? "text-brand-500"
                        : "text-surface-400"
                    )} />
                    <span className="text-sm font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">
                <Globe className="w-4 h-4 inline ml-2" />
                اللغة
              </label>
              <select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as 'ar' | 'en' })}
                className="input-field"
              >
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Font Size */}
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-3">
                حجم الخط
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'small', label: 'صغير' },
                  { value: 'medium', label: 'متوسط' },
                  { value: 'large', label: 'كبير' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => updateSettings({ fontSize: option.value as 'small' | 'medium' | 'large' })}
                    className={cn(
                      "p-3 rounded-xl border-2 text-sm font-medium transition-all",
                      settings.fontSize === option.value
                        ? "border-brand-500 bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300"
                        : "border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-4">
              {/* Send on Enter */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-surface-400" />
                  <span className="text-sm text-surface-700 dark:text-surface-300">
                    إرسال بضغط Enter
                  </span>
                </div>
                <button
                  onClick={() => updateSettings({ sendOnEnter: !settings.sendOnEnter })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    settings.sendOnEnter ? "bg-brand-500" : "bg-surface-300 dark:bg-surface-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      settings.sendOnEnter ? "right-1" : "left-1"
                    )}
                  />
                </button>
              </div>

              {/* Sound */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-surface-400" />
                  <span className="text-sm text-surface-700 dark:text-surface-300">
                    تفعيل الصوت
                  </span>
                </div>
                <button
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    settings.soundEnabled ? "bg-brand-500" : "bg-surface-300 dark:bg-surface-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      settings.soundEnabled ? "right-1" : "left-1"
                    )}
                  />
                </button>
              </div>

              {/* Timestamps */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-surface-700 dark:text-surface-300">
                  عرض أوقات الرسائل
                </span>
                <button
                  onClick={() => updateSettings({ showTimestamps: !settings.showTimestamps })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    settings.showTimestamps ? "bg-brand-500" : "bg-surface-300 dark:bg-surface-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      settings.showTimestamps ? "right-1" : "left-1"
                    )}
                  />
                </button>
              </div>

              {/* Streaming */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-surface-700 dark:text-surface-300">
                  الردود التدريجية (Streaming)
                </span>
                <button
                  onClick={() => updateSettings({ streamingEnabled: !settings.streamingEnabled })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    settings.streamingEnabled ? "bg-brand-500" : "bg-surface-300 dark:bg-surface-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      settings.streamingEnabled ? "right-1" : "left-1"
                    )}
                  />
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-6 border-t border-surface-200 dark:border-surface-800">
              <h3 className="text-sm font-medium text-red-500 mb-3">منطقة الخطر</h3>
              <button
                onClick={handleClearAll}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>حذف جميع المحادثات</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-surface-200 dark:border-surface-800 text-center">
            <p className="text-xs text-surface-400">
              GraTech AI Platform v2.0.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
