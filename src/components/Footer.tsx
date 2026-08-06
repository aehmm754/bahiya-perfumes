import React from 'react';
import { Crown, MapPin, Phone, Instagram, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#123826] border-t border-emerald-800/20 text-emerald-100 font-tajawal pt-16 pb-12 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand Story */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-white text-emerald-950 flex items-center justify-center font-amiri font-bold text-lg shadow-sm">
                باهية
              </div>
              <span className="font-amiri text-2xl font-bold text-white">
                باهية للعطور
              </span>
            </div>

            <p className="text-xs text-emerald-100/80 leading-relaxed font-medium">
              باهية للعطور الفاخرة - أعرق الزيوت والعطور المقطرة في صحنايا، ريف دمشق. ننسج من نوتات العود والمسك والعنبر أزكى النفحات العطرية.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.instagram.com/bahiasyr"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/80 border border-emerald-700/50 text-white text-xs hover:bg-emerald-800 transition-all font-bold"
              >
                <Instagram className="w-4 h-4 text-pink-400" />
                <span>@bahiasyr</span>
              </a>

              <a
                href="https://wa.me/963997613809"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/80 border border-emerald-700/50 text-white text-xs hover:bg-emerald-800 transition-all font-bold"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>0997613809</span>
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="font-amiri text-base font-bold text-white">المجموعات العطرية</h4>
            <ul className="space-y-2 text-xs text-emerald-100/80 font-medium">
              <li><a href="#catalog" className="hover:text-emerald-300 transition-colors">عطور رجالية فاخرة</a></li>
              <li><a href="#catalog" className="hover:text-emerald-300 transition-colors">عطور نسائية ساحرة</a></li>
              <li><a href="#catalog" className="hover:text-emerald-300 transition-colors">عطور للجنسين</a></li>
              <li><a href="#catalog" className="hover:text-emerald-300 transition-colors">الأكثر طلباً وشهرة</a></li>
            </ul>
          </div>

          {/* Col 3: Direct Location Info */}
          <div className="space-y-3">
            <h4 className="font-amiri text-base font-bold text-white">المقر الرئيسي والمعرض</h4>
            <div className="space-y-2.5 text-xs text-emerald-100/80 font-medium">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <span className="font-bold text-white">سوريا - ريف دمشق - صحنايا</span>
              </div>
              <p className="text-[11px] text-emerald-200/80 mr-6">الشارع العام - مقابل مجمع العطور</p>
              
              <div className="flex items-center gap-2 pt-1">
                <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href="https://wa.me/963997613809" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                  الواتساب والمبيعات: <strong className="text-white">0997613809</strong>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href="https://www.instagram.com/bahiasyr" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                  انستغرام: <strong className="text-white">bahiasyr@</strong>
                </a>
              </div>
            </div>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-3">
            <h4 className="font-amiri text-base font-bold text-white">انضم لنادي باهية للعطور</h4>
            <p className="text-xs text-emerald-100/80 font-medium">
              احصل على دعوات حصرية لتجربة الإصدارات المقطرة المحدودة وقسائم الخصم.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); alert('شكراً لانضمامك إلى نادي باهية للعطور!'); }} className="flex gap-1.5 pt-1">
              <input
                type="email"
                required
                placeholder="بريدك الإلكتروني..."
                className="bg-emerald-900/60 border border-emerald-700/50 rounded-xl px-3 py-2 text-xs text-white flex-1 placeholder-emerald-300/50"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-white text-emerald-950 font-bold text-xs hover:bg-emerald-100 transition-all">
                انضمام
              </button>
            </form>
          </div>

        </div>

        {/* Copyright Bar */}
        <div className="border-t border-emerald-800/40 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-200/70 gap-4">
          <div className="flex items-center gap-2 font-medium">
            <Crown className="w-4 h-4 text-emerald-300" />
            <span>جميع الحقوق محفوظة © 2026 باهية للعطور (Bahiya Perfumes) - صحنايا، سوريا</span>
          </div>

          <div className="flex items-center gap-1 font-medium">
            <span>صُنِعَ بإتقان وشَغَف في</span>
            <span className="text-white font-bold">صحنايا - ريف دمشق</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
