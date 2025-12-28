import { useState } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Trash2,
  Settings,
  Moon,
  Sun,
  X,
  Globe,
} from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { cn, truncateText } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Time group labels by language
const getTimeLabels = (lang: string) => ({
  today: lang === 'ar' ? 'اليوم' : 'Today',
  yesterday: lang === 'ar' ? 'أمس' : 'Yesterday',
  thisWeek: lang === 'ar' ? 'هذا الأسبوع' : 'This Week',
  older: lang === 'ar' ? 'سابقاً' : 'Older',
});

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const {
    conversations,
    currentConversationId,
    settings,
    createConversation,
    deleteConversation,
    setCurrentConversation,
    updateSettings,
    setSettingsOpen,
  } = useChatStore();

  const isArabic = settings.language === 'ar';
  const timeLabels = getTimeLabels(settings.language);

  // Filter conversations by search
  const filteredConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.messages.some((m) => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Group conversations by date
  const groupedConversations = filteredConversations.reduce((groups, conv) => {
    const date = new Date(conv.updatedAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    let group: string;
    if (date.toDateString() === today.toDateString()) {
      group = timeLabels.today;
    } else if (date.toDateString() === yesterday.toDateString()) {
      group = timeLabels.yesterday;
    } else if (date > weekAgo) {
      group = timeLabels.thisWeek;
    } else {
      group = timeLabels.older;
    }

    if (!groups[group]) groups[group] = [];
    groups[group].push(conv);
    return groups;
  }, {} as Record<string, typeof conversations>);

  const handleNewChat = () => {
    createConversation();
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversation(id);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmMsg = isArabic 
      ? 'هل أنت متأكد من حذف هذه المحادثة؟' 
      : 'Are you sure you want to delete this conversation?';
    if (confirm(confirmMsg)) {
      deleteConversation(id);
    }
  };

  const toggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
  };

  const toggleLanguage = () => {
    const newLang = settings.language === 'ar' ? 'en' : 'ar';
    updateSettings({ language: newLang });
    // Update document direction
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:relative inset-y-0 z-50 w-80 bg-white dark:bg-surface-950 border-l border-surface-200 dark:border-surface-800 flex flex-col transition-transform duration-300",
          isArabic ? "right-0" : "left-0 border-l-0 border-r",
          isOpen ? "translate-x-0" : isArabic ? "translate-x-full md:translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">N</span>
              </div>
              <span className="font-bold text-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">NexusAI</span>
            </div>
            <button
              onClick={onClose}
              className="btn-ghost p-2 rounded-lg md:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Chat Button */}
          <button
            onClick={handleNewChat}
            className="w-full btn-primary flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
          >
            <Plus className="w-5 h-5" />
            <span>{isArabic ? 'محادثة جديدة' : 'New Chat'}</span>
          </button>

          {/* Search */}
          <div className="relative mt-3">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400",
              isArabic ? "right-3" : "left-3"
            )} />
            <input
              type="text"
              placeholder={isArabic ? 'بحث في المحادثات...' : 'Search conversations...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn("input-field py-2 text-sm", isArabic ? "pr-10" : "pl-10")}
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-2">
          {Object.entries(groupedConversations).map(([group, convs]) => (
            <div key={group} className="mb-4">
              <h3 className="text-xs font-medium text-surface-400 px-3 py-2">
                {group}
              </h3>
              {convs.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv.id)}
                  onMouseEnter={() => setHoveredId(conv.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-all group/item",
                    isArabic ? "text-right" : "text-left",
                    conv.id === currentConversationId
                      ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                      : "hover:bg-surface-100 dark:hover:bg-surface-900"
                  )}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-60" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {truncateText(conv.title, 30)}
                    </p>
                    <p className="text-xs text-surface-400 mt-0.5">
                      {conv.messages.length} {isArabic ? 'رسائل' : 'messages'}
                    </p>
                  </div>

                  {/* Actions */}
                  {(hoveredId === conv.id || conv.id === currentConversationId) && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleDeleteConversation(conv.id, e)}
                        className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-surface-400 hover:text-red-500 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </button>
              ))}
            </div>
          ))}

          {filteredConversations.length === 0 && (
            <div className="text-center py-8 text-surface-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{isArabic ? 'لا توجد محادثات' : 'No conversations'}</p>
              <p className="text-sm mt-1">{isArabic ? 'ابدأ محادثة جديدة!' : 'Start a new chat!'}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-surface-200 dark:border-surface-800">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSettingsOpen(true)}
              className="btn-ghost flex items-center gap-2 text-sm"
            >
              <Settings className="w-4 h-4" />
              <span>{isArabic ? 'الإعدادات' : 'Settings'}</span>
            </button>

            <div className="flex items-center gap-1">
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="btn-ghost p-2 rounded-lg"
                title={isArabic ? 'Switch to English' : 'التبديل للعربية'}
              >
                <Globe className="w-5 h-5" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="btn-ghost p-2 rounded-lg"
                title={settings.theme === 'dark' 
                  ? (isArabic ? 'الوضع الفاتح' : 'Light Mode')
                  : (isArabic ? 'الوضع الداكن' : 'Dark Mode')}
              >
                {settings.theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
