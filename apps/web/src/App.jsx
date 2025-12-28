import { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Menu, Settings, Moon, Sun } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'مرحباً! أنا **GraTech Nexus AI** 🇸🇦\n\nمنصة ذكاء اصطناعي سيادية بناها سليمان الشمري.\n\nكيف يمكنني مساعدتك؟' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('gpt-4.1');
  const [models, setModels] = useState([]);
  const [theme, setTheme] = useState('dark');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetch('/api/models')
      .then(res => res.json())
      .then(data => setModels(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiMessage = { role: 'assistant', content: '' };
      setMessages(prev => [...prev, aiMessage]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(l => l.trim());

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;

            try {
              const { delta } = JSON.parse(data);
              if (delta) {
                aiMessage.content += delta;
                setMessages(prev => [...prev.slice(0, -1), { ...aiMessage }]);
              }
            } catch (e) {}
          }
        }
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ حدث خطأ. حاول مرة أخرى.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Sidebar */}
      <div className="w-64 bg-[var(--surface)] border-l border-[var(--border)] flex flex-col">
        <div className="p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-[var(--accent)]" />
            <h1 className="text-xl font-bold">GraTech Nexus</h1>
          </div>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm"
          >
            {models.map(m => (
              <option key={m.id} value={m.id}>{m.icon} {m.displayName}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-xs text-[var(--text-muted)] space-y-2">
            <div>🧠 <strong>GPT-4.1</strong>: أقوى نموذج</div>
            <div>⚡ <strong>GPT-4o</strong>: الأسرع</div>
            <div>🔬 <strong>O3-Mini</strong>: تفكير متقدم</div>
          </div>
        </div>

        <div className="p-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
          <div>🇸🇦 بناها <strong>سليمان الشمري</strong></div>
          <div className="mt-1">gratech.sa</div>
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 border-b border-[var(--border)] flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Menu className="w-5 h-5 cursor-pointer" />
            <span className="font-semibold">محادثة جديدة</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Settings className="w-5 h-5 cursor-pointer" />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-3xl px-5 py-3 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-[var(--accent)] text-white' 
                  : 'bg-[var(--surface)] border border-[var(--border)]'
              }`}>
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-end">
              <div className="bg-[var(--surface)] border border-[var(--border)] px-5 py-3 rounded-2xl">
                <div className="typing-indicator flex gap-1">
                  <span className="w-2 h-2 bg-[var(--text-muted)] rounded-full"></span>
                  <span className="w-2 h-2 bg-[var(--text-muted)] rounded-full"></span>
                  <span className="w-2 h-2 bg-[var(--text-muted)] rounded-full"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-[var(--border)] p-4">
          <div className="max-w-4xl mx-auto flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="اكتب رسالتك..."
              className="flex-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="bg-[var(--accent)] text-white rounded-xl px-6 py-3 disabled:opacity-50 hover:opacity-90 transition"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
