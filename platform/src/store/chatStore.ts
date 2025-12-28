import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation, Message, Settings, AIModel } from '@/types';
import { generateId } from '@/lib/utils';

// Get browser language for default
const getBrowserLang = () => {
  const lang = typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en';
  return ['ar', 'en', 'fr', 'es', 'de'].includes(lang) ? lang : 'en';
};

// Model descriptions by language
const modelDescriptions = {
  'gpt-4.1': {
    en: 'Most powerful OpenAI model - excellent for complex tasks and analysis',
    ar: 'أقوى نموذج من OpenAI - ممتاز للمهام المعقدة والتحليل',
  },
  'gpt-4o': {
    en: 'Fast and efficient GPT-4 model - great for general tasks',
    ar: 'نموذج GPT-4 سريع وفعال - ممتاز للمهام العامة',
  },
  'o3-mini': {
    en: 'Advanced reasoning model - excellent for logical problems',
    ar: 'نموذج متقدم في التفكير - ممتاز للمسائل المنطقية',
  },
};

// Get description based on current language
export const getModelDescription = (modelId: string, lang: string) => {
  const desc = modelDescriptions[modelId as keyof typeof modelDescriptions];
  return desc ? (desc[lang as keyof typeof desc] || desc.en) : '';
};

// Available AI Models
export const availableModels: AIModel[] = [
  {
    id: 'gpt-4.1',
    name: 'gpt-41',
    displayName: 'GPT-4.1',
    description: 'Most powerful OpenAI model - excellent for complex tasks',
    icon: '🧠',
    color: '#10a37f',
    provider: 'azure',
    capabilities: ['chat', 'vision', 'code', 'analysis', 'reasoning', 'creative', 'multilingual'],
    maxTokens: 128000,
    contextWindow: 128000,
    isAvailable: true,
  },
  {
    id: 'gpt-4o',
    name: 'gpt-4o',
    displayName: 'GPT-4o',
    description: 'Fast and efficient GPT-4 model',
    icon: '⚡',
    color: '#00a67e',
    provider: 'azure',
    capabilities: ['chat', 'vision', 'code', 'analysis', 'multilingual'],
    maxTokens: 128000,
    contextWindow: 128000,
    isAvailable: true,
  },
  {
    id: 'o3-mini',
    name: 'o3-mini',
    displayName: 'O3 Mini',
    description: 'Advanced reasoning model - excellent for logic',
    icon: '🔬',
    color: '#6366f1',
    provider: 'azure',
    capabilities: ['chat', 'code', 'analysis', 'reasoning', 'multilingual'],
    maxTokens: 100000,
    contextWindow: 200000,
    isAvailable: true,
  },
];

// Default Settings - Auto-detect language
const defaultSettings: Settings = {
  theme: 'dark',
  language: getBrowserLang() as Settings['language'], // Auto-detect from browser
  defaultModel: 'gpt-4.1',
  streamingEnabled: true,
  soundEnabled: true,
  fontSize: 'medium',
  sendOnEnter: true,
  showTimestamps: true,
  compactMode: false,
};

// Store Interface
interface ChatStore {
  // State
  conversations: Conversation[];
  currentConversationId: string | null;
  settings: Settings;
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  modelSelectorOpen: boolean;

  // Conversation Actions
  createConversation: (model?: string) => string;
  deleteConversation: (id: string) => void;
  updateConversationTitle: (id: string, title: string) => void;
  setCurrentConversation: (id: string | null) => void;
  clearAllConversations: () => void;
  
  // Message Actions
  addMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => string;
  updateMessage: (conversationId: string, messageId: string, content: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  setMessageStreaming: (conversationId: string, messageId: string, isStreaming: boolean) => void;
  appendToMessage: (conversationId: string, messageId: string, delta: string) => void;
  
  // UI Actions
  setSidebarOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setModelSelectorOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  setStreaming: (streaming: boolean) => void;
  setError: (error: string | null) => void;
  
  // Settings Actions
  updateSettings: (settings: Partial<Settings>) => void;
  resetSettings: () => void;
  
  // Getters
  getCurrentConversation: () => Conversation | null;
  getConversationById: (id: string) => Conversation | undefined;
  getModelById: (id: string) => AIModel | undefined;
}

// Create Store
export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      // Initial State
      conversations: [],
      currentConversationId: null,
      settings: defaultSettings,
      isLoading: false,
      isStreaming: false,
      error: null,
      sidebarOpen: true,
      settingsOpen: false,
      modelSelectorOpen: false,

      // Conversation Actions
      createConversation: (model?: string) => {
        const id = generateId();
        const newConversation: Conversation = {
          id,
          title: get().settings.language === 'ar' ? 'محادثة جديدة' : 'New Chat',
          messages: [],
          model: model || get().settings.defaultModel,
          createdAt: new Date(),
          updatedAt: new Date(),
          isPinned: false,
          isArchived: false,
        };
        
        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          currentConversationId: id,
        }));
        
        return id;
      },

      deleteConversation: (id: string) => {
        set((state) => {
          const newConversations = state.conversations.filter((c) => c.id !== id);
          const newCurrentId = state.currentConversationId === id
            ? newConversations[0]?.id || null
            : state.currentConversationId;
          return {
            conversations: newConversations,
            currentConversationId: newCurrentId,
          };
        });
      },

      updateConversationTitle: (id: string, title: string) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, title, updatedAt: new Date() } : c
          ),
        }));
      },

      setCurrentConversation: (id: string | null) => {
        set({ currentConversationId: id });
      },

      clearAllConversations: () => {
        set({ conversations: [], currentConversationId: null });
      },

      // Message Actions
      addMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
        const messageId = generateId();
        const newMessage: Message = {
          ...message,
          id: messageId,
          timestamp: new Date(),
        };

        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            
            // Auto-generate title from first user message
            let title = c.title;
            if (c.messages.length === 0 && message.role === 'user') {
              title = message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '');
            }
            
            return {
              ...c,
              title,
              messages: [...c.messages, newMessage],
              updatedAt: new Date(),
            };
          }),
        }));

        return messageId;
      },

      updateMessage: (conversationId: string, messageId: string, content: string) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, content } : m
                  ),
                  updatedAt: new Date(),
                }
              : c
          ),
        }));
      },

      deleteMessage: (conversationId: string, messageId: string) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.filter((m) => m.id !== messageId),
                  updatedAt: new Date(),
                }
              : c
          ),
        }));
      },

      setMessageStreaming: (conversationId: string, messageId: string, isStreaming: boolean) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, isStreaming } : m
                  ),
                }
              : c
          ),
        }));
      },

      appendToMessage: (conversationId: string, messageId: string, delta: string) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId ? { ...m, content: m.content + delta } : m
                  ),
                }
              : c
          ),
        }));
      },

      // UI Actions
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      setSettingsOpen: (open: boolean) => set({ settingsOpen: open }),
      setModelSelectorOpen: (open: boolean) => set({ modelSelectorOpen: open }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setStreaming: (streaming: boolean) => set({ isStreaming: streaming }),
      setError: (error: string | null) => set({ error }),

      // Settings Actions
      updateSettings: (newSettings: Partial<Settings>) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
        
        // Apply theme
        if (newSettings.theme) {
          const root = document.documentElement;
          if (newSettings.theme === 'dark') {
            root.classList.add('dark');
          } else if (newSettings.theme === 'light') {
            root.classList.remove('dark');
          } else {
            // System preference
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
              root.classList.add('dark');
            } else {
              root.classList.remove('dark');
            }
          }
        }
      },

      resetSettings: () => {
        set({ settings: defaultSettings });
      },

      // Getters
      getCurrentConversation: () => {
        const state = get();
        if (!state.currentConversationId) return null;
        return state.conversations.find((c) => c.id === state.currentConversationId) || null;
      },

      getConversationById: (id: string) => {
        return get().conversations.find((c) => c.id === id);
      },

      getModelById: (id: string) => {
        return availableModels.find((m) => m.id === id);
      },
    }),
    {
      name: 'gratech-ai-storage',
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversationId: state.currentConversationId,
        settings: state.settings,
      }),
    }
  )
);

// Initialize theme on load
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('gratech-ai-storage');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const theme = parsed.state?.settings?.theme || 'dark';
      if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      }
    } catch {
      document.documentElement.classList.add('dark');
    }
  } else {
    document.documentElement.classList.add('dark');
  }
}
