import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';

export function WhatsAppWidget() {
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultMsg = message.trim() || 'مرحباً باهية للعطور، أود الاستفسار عن تشكيلة العطور المتوفرة لديكم.';
    const url = `https://wa.me/963997613809?text=${encodeURIComponent(defaultMsg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-6 left-6 z-50 font-tajawal">
      
      {/* Floating Chat Box Popup */}
      {chatOpen && (
        <div className="mb-4 w-80 bg-white border border-emerald-800/20 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold font-amiri">
                باهية
              </div>
              <div>
                <h4 className="font-bold text-xs">مستشار المبيعات - باهية</h4>
                <span className="text-[10px] text-emerald-200 block">صحنايا، ريف دمشق • متواجد الآن</span>
              </div>
            </div>

            <button onClick={() => setChatOpen(false)} className="text-white/80 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 bg-[#f2f7f2] text-xs">
            <div className="bg-white p-3 rounded-2xl rounded-tr-none border border-emerald-800/15 text-emerald-950 font-semibold leading-relaxed">
              أهلاً بك في باهية للعطور! 🌸 <br />
              كيف يمكننا مساعدتك اليوم في اختيار عطورك المفضلة؟
            </div>

            <form onSubmit={handleSendWhatsApp} className="space-y-2 pt-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب استفسارك هنا..."
                className="w-full bg-white border border-emerald-800/20 rounded-xl px-3 py-2 text-emerald-950 placeholder-emerald-800/40"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 flex items-center justify-center gap-2 shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                <span>فتح المحادثة المباشرة عبر واتساب</span>
              </button>
            </form>
          </div>

        </div>
      )}

      {/* Trigger Button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="w-14 h-14 rounded-full bg-emerald-800 text-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all relative group border-2 border-white"
      >
        <MessageSquare className="w-7 h-7 text-white" />
        <span className="absolute inset-0 rounded-full bg-emerald-600 animate-ping opacity-25 pointer-events-none" />
      </button>

    </div>
  );
}
