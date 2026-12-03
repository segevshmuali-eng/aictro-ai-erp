import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, ExternalLink, Sparkles } from 'lucide-react';
import { getAppSettings } from '../config/appConfig';
import { sendCustomerChat } from '../services/n8nApi';

const QUICK_QUESTIONS = [
  'מה ההבדל בין iPhone 16 Pro ל-Samsung S25 Ultra?',
  'מה שעות הפעילות וזמני המשלוח?',
  'איך עובדת האחריות והחזרת מוצר?',
  'אילו מוצרים זמינים במלאי מיידי?',
];

export default function EdenChatWidget({ isOpen, onToggle, products = [], initialTopic = '' }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'eden',
      text: 'שלום! אני עדן, הנציגה הדיגיטלית של איי.איי אלקטרוניקה. אפשר לשאול אותי על מפרטים, מידות, מלאי, אחריות, משלוחים וחשבוניות.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const settings = getAppSettings();

  useEffect(() => {
    if (initialTopic && isOpen) {
      setInput(`אשמח לפרטים נוספים, מידות ומלאי על ${initialTopic}`);
    }
  }, [initialTopic, isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async (customText) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const reply = await sendCustomerChat(text, 'storefront-web', products);
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, sender: 'eden', text: reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'eden',
          text: 'מצטערת, חלה תקלה זמנית בחיבור. ניתן לפנות אליי גם ישירות דרך הטלגרם או בטלפון 03-555-1234.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          className="fixed bottom-6 left-6 z-40 flex items-center gap-2.5 bg-[#28724f] text-white px-5 py-3.5 text-sm font-medium border border-[#28724f] hover:bg-[#1f5b3f] transition-colors cursor-pointer"
          aria-label="שיחה עם עדן הנציגה הדיגיטלית"
        >
          <MessageCircle className="w-4 h-4" />
          <span>עדן • שירות לקוחות</span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="עדן הנציגה הדיגיטלית"
          className="fixed bottom-6 left-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] bg-white border border-[#d5d6d6] flex flex-col max-h-[82vh]"
          dir="rtl"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#e6e7e6] flex items-center justify-between bg-[#f9f9f7]">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#28724f]" />
                <h3 className="font-editorial text-xl text-[#434c4e]">עדן — הנציגה הדיגיטלית</h3>
              </div>
              <p className="text-xs text-[#697071] mt-0.5">
                מענה מיידי לפי קטלוג המוצרים ומדיניות העסק
              </p>
            </div>
            <button
              type="button"
              onClick={onToggle}
              className="p-1.5 text-[#595d5a] hover:text-[#434c4e] cursor-pointer"
              aria-label="סגור חלון צ'אט"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Telegram Banner */}
          <div className="px-5 py-2.5 bg-[#f1f8f3] border-b border-[#bed5ca] flex items-center justify-between text-xs">
            <span className="text-[#28724f]">מעדיפים לשוחח בטלגרם?</span>
            <a
              href={settings.edenTelegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#28724f] hover:underline"
            >
              <span>פתיחת עדן בטלגרם</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white min-h-[260px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#28724f] text-white'
                      : 'bg-[#f7f7f7] text-[#434c4e] border border-[#e6e7e6]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-end">
                <div className="bg-[#f7f7f7] border border-[#e6e7e6] px-4 py-2.5 text-xs text-[#697071] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#28724f] animate-pulse" />
                  <span>עדן בודקת בקטלוג ובמדיניות...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Questions */}
          <div className="px-4 py-3 border-t border-[#e6e7e6] bg-[#f9f9f9] flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-[11px] font-medium px-3 py-1.5 border border-[#d5d6d6] bg-white text-[#434c4e] hover:border-[#28724f] hover:text-[#28724f] transition-colors cursor-pointer text-right"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-[#e6e7e6] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="שאל על מפרט, מידות, מלאי או מדיניות..."
              className="flex-1 bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] focus:outline-none focus:border-[#28724f]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-10 h-10 bg-[#28724f] text-white flex items-center justify-center hover:bg-[#1f5b3f] disabled:opacity-40 cursor-pointer shrink-0"
              aria-label="שלח הודעה"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
