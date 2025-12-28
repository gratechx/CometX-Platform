import { useRef, useEffect, useCallback } from 'react';
import { Menu, PanelLeftClose, Sparkles } from 'lucide-react';
import { useChatStore, availableModels } from '@/store/chatStore';
import { sendMessage, streamMessage } from '@/services/api';
import { Sidebar } from '@/components/Sidebar';
import { ChatInput } from '@/components/ChatInput';
import { MessageBubble } from '@/components/MessageBubble';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { SettingsModal } from '@/components/SettingsModal';

export default function App() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const {
    currentConversationId,
    settings,
    isLoading,
    isStreaming,
    sidebarOpen,
    settingsOpen,
    createConversation,
    addMessage,
    appendToMessage,
    setMessageStreaming,
    setLoading,
    setStreaming,
    setError,
    setSidebarOpen,
    setSettingsOpen,
    getCurrentConversation,
  } = useChatStore();

  const currentConversation = getCurrentConversation();
  const messages = currentConversation?.messages || [];
  const currentModel = availableModels.find(
    (m) => m.id === (currentConversation?.model || settings.defaultModel)
  );

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  // Handle sending message
  const handleSendMessage = async (content: string) => {
    let conversationId = currentConversationId;

    // Create new conversation if needed
    if (!conversationId) {
      conversationId = createConversation(settings.defaultModel);
    }

    // Add user message
    addMessage(conversationId, {
      role: 'user',
      content,
      model: currentConversation?.model || settings.defaultModel,
    });

    // Prepare messages for API
    const conversation = useChatStore.getState().getConversationById(conversationId);
    if (!conversation) return;

    const apiMessages = conversation.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Multi-language system prompt
    const isArabic = settings.language === 'ar';
    const systemPrompt = {
      role: 'system' as const,
      content: isArabic 
        ? `أنت NexusAI، مساعد ذكي احترافي متعدد اللغات. أجب بالعربية بوضوح ودقة، واستخدم العربية الفصحى مع إمكانية استخدام العامية المفهومة عند الحاجة. قدم إجابات منظمة ومفصلة.`
        : `You are NexusAI, a professional multilingual AI assistant. Respond clearly and accurately. Provide well-organized and detailed answers. Match the user's language preference.`,
    };

    const messagesWithSystem = [systemPrompt, ...apiMessages];
    const model = conversation.model || settings.defaultModel;

    setLoading(true);
    setError(null);

    try {
      if (settings.streamingEnabled) {
        // Add empty assistant message for streaming
        const assistantMessageId = addMessage(conversationId, {
          role: 'assistant',
          content: '',
          model,
          isStreaming: true,
        });

        setStreaming(true);

        await streamMessage(
          messagesWithSystem,
          { model, stream: true },
          {
            onToken: (token) => {
              appendToMessage(conversationId!, assistantMessageId, token);
            },
            onComplete: () => {
              setMessageStreaming(conversationId!, assistantMessageId, false);
              setStreaming(false);
              setLoading(false);
            },
            onError: (error) => {
              setMessageStreaming(conversationId!, assistantMessageId, false);
              useChatStore.getState().updateMessage(
                conversationId!,
                assistantMessageId,
                `حدث خطأ: ${error.message}`
              );
              setStreaming(false);
              setLoading(false);
            },
          }
        );
      } else {
        // Non-streaming request
        const response = await sendMessage(messagesWithSystem, { model });
        addMessage(conversationId, {
          role: 'assistant',
          content: response,
          model,
        });
        setLoading(false);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';
      addMessage(conversationId, {
        role: 'assistant',
        content: '',
        model,
        error: errorMessage,
      });
      setError(errorMessage);
      setLoading(false);
      setStreaming(false);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  // Handle regenerate
  const handleRegenerate = () => {
    if (!currentConversation || messages.length < 2) return;
    
    // Get the last user message
    const userMessages = messages.filter((m) => m.role === 'user');
    const lastUserMessage = userMessages[userMessages.length - 1];
    
    if (lastUserMessage) {
      // Remove the last assistant message
      let lastAssistantIndex = -1;
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].role === 'assistant') {
          lastAssistantIndex = i;
          break;
        }
      }
      if (lastAssistantIndex !== -1) {
        useChatStore.getState().deleteMessage(
          currentConversationId!,
          messages[lastAssistantIndex].id
        );
      }
      
      // Resend the message
      handleSendMessage(lastUserMessage.content);
    }
  };

  return (
    <div className="h-screen flex bg-surface-50 dark:bg-surface-950">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-950 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="btn-ghost p-2 rounded-lg"
              title={sidebarOpen ? 'إخفاء القائمة' : 'إظهار القائمة'}
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            {currentConversation && (
              <div className="flex items-center gap-2">
                <span className="text-xl">{currentModel?.icon}</span>
                <span className="font-medium text-surface-900 dark:text-white">
                  {currentConversation.title}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isStreaming && (
              <div className="flex items-center gap-2 text-sm text-brand-500">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>يفكر...</span>
              </div>
            )}
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestionClick={handleSuggestionClick} />
          ) : (
            <div className="max-w-4xl mx-auto">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRegenerate={
                    message.role === 'assistant' &&
                    message.id === messages[messages.length - 1]?.id
                      ? handleRegenerate
                      : undefined
                  }
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="max-w-4xl mx-auto w-full">
          <ChatInput
            onSend={handleSendMessage}
            disabled={isLoading || isStreaming}
          />
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
