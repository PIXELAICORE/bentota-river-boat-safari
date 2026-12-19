'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const WELCOME =
  "Hello! 👋 I'm the Bentota River Boat Safari assistant. Ask me about our boat packages, prices, departure times, wildlife, or how to book — I'm here to help.";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', content: WELCOME }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: next.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        setMessages([
          ...next,
          {
            role: 'assistant',
            content:
              data.error ||
              'Sorry, I could not get a response. Please book via WhatsApp or the website.',
          },
        ]);
      } else {
        setMessages([...next, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages([
        ...next,
        {
          role: 'assistant',
          content:
            "I couldn't reach the assistant just now. Please try again, or book via WhatsApp / the website.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <>
      {/* Launcher (bottom-left, avoids the WhatsApp float at bottom-right) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#0F5C4D] text-white shadow-lg border border-white/15 hover:bg-[#0B463A] transition-colors duration-150 cursor-pointer"
      >
        {open ? <X className="w-5 h-5" aria-hidden="true" /> : <MessageCircle className="w-5 h-5" aria-hidden="true" />}
        <span className="text-sm font-semibold whitespace-nowrap">Safari Chat</span>
      </button>

      {open && (
        <div className="fixed bottom-16 left-4 z-40 w-[min(92vw,360px)] h-[440px] max-h-[60vh] rounded-2xl overflow-hidden bg-white border border-[#DCE4E0] shadow-2xl flex flex-col">
          <div className="bg-[#132620] text-white px-4 py-3">
            <p className="text-sm font-semibold">Bentota River Safari Assistant</p>
            <p className="text-[11px] text-[#A5B8B0]">Answers about our boat safari only</p>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 bg-[#F8FAF9]">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] px-3 py-2 text-sm leading-relaxed rounded-2xl whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#0F5C4D] text-white rounded-br-sm'
                    : 'bg-white border border-[#DCE4E0] text-[#111D19] rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
            ))}
            {busy && <div className="text-xs text-[#61736C] px-1">Assistant is typing…</div>}
          </div>

          <div className="p-2.5 border-t border-[#DCE4E0] flex items-end gap-2 bg-white">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              rows={1}
              placeholder="Ask about packages, prices, booking…"
              className="flex-1 resize-none rounded-lg border border-[#C6D3CD] px-3 py-2 text-sm text-[#111D19] placeholder:text-[#8A9A93] focus:border-[#0F5C4D] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-lg bg-[#0F5C4D] text-white hover:bg-[#0B463A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
