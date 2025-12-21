import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Volume2, ThumbsUp, ThumbsDown, RotateCcw, User, Bot } from 'lucide-react';
import type { Message } from '@/types';
import { cn, copyToClipboard, formatTime, modelIcons } from '@/lib/utils';
import { availableModels } from '@/store/chatStore';

interface MessageBubbleProps {
  message: Message;
  onRegenerate?: () => void;
  onSpeak?: (text: string) => void;
}

export function MessageBubble({ message, onRegenerate, onSpeak }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const isUser = message.role === 'user';
  const model = availableModels.find(m => m.id === message.model);

  const handleCopy = async () => {
    const success = await copyToClipboard(message.content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFeedback = (type: 'up' | 'down') => {
    setFeedback(feedback === type ? null : type);
    // TODO: Send feedback to backend
  };

  return (
    <div
      className={cn(
        "group flex gap-4 px-4 py-6 animate-fade-in",
        isUser ? "bg-transparent" : "bg-surface-50 dark:bg-surface-900/50"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm",
          isUser
            ? "bg-brand-500 text-white"
            : "bg-surface-200 dark:bg-surface-700"
        )}
      >
        {isUser ? (
          <User className="w-5 h-5" />
        ) : message.model ? (
          <span>{modelIcons[message.model] || '🤖'}</span>
        ) : (
          <Bot className="w-5 h-5" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-surface-900 dark:text-white">
            {isUser ? 'أنت' : model?.displayName || 'المساعد'}
          </span>
          <span className="text-xs text-surface-400">
            {formatTime(message.timestamp)}
          </span>
        </div>

        {/* Message Content */}
        <div className={cn(
          "markdown-body prose prose-sm dark:prose-invert max-w-none",
          message.isStreaming && "streaming"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <ReactMarkdown
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');
                  
                  if (match) {
                    return (
                      <div className="relative group/code">
                        <div className="absolute top-2 left-2 flex items-center gap-2 opacity-0 group-hover/code:opacity-100 transition-opacity z-10">
                          <span className="text-xs text-surface-400 bg-surface-800 px-2 py-1 rounded">
                            {match[1]}
                          </span>
                          <button
                            onClick={() => copyToClipboard(codeString)}
                            className="p-1.5 bg-surface-700 hover:bg-surface-600 rounded text-surface-300 hover:text-white transition-colors"
                            title="نسخ الكود"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <SyntaxHighlighter
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          style={oneDark as any}
                          language={match[1]}
                          PreTag="div"
                          className="rounded-xl !bg-surface-900 !mt-0"
                        >
                          {codeString}
                        </SyntaxHighlighter>
                      </div>
                    );
                  }

                  return (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}

          {/* Streaming Indicator */}
          {message.isStreaming && (
            <span className="inline-flex gap-1 mr-1">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </span>
          )}
        </div>

        {/* Error Message */}
        {message.error && (
          <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
            {message.error}
          </div>
        )}

        {/* Actions */}
        {!isUser && !message.isStreaming && (
          <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="btn-ghost p-1.5 rounded-lg"
              title="نسخ"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>

            {onSpeak && (
              <button
                onClick={() => onSpeak(message.content)}
                className="btn-ghost p-1.5 rounded-lg"
                title="قراءة بصوت"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}

            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="btn-ghost p-1.5 rounded-lg"
                title="إعادة التوليد"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <div className="h-4 w-px bg-surface-200 dark:bg-surface-700 mx-1" />

            <button
              onClick={() => handleFeedback('up')}
              className={cn(
                "btn-ghost p-1.5 rounded-lg",
                feedback === 'up' && "text-green-500 bg-green-50 dark:bg-green-900/20"
              )}
              title="مفيد"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleFeedback('down')}
              className={cn(
                "btn-ghost p-1.5 rounded-lg",
                feedback === 'down' && "text-red-500 bg-red-50 dark:bg-red-900/20"
              )}
              title="غير مفيد"
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
