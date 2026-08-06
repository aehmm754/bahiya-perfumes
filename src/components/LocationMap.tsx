import React, { useState } from 'react';
import { MapPin, Phone, Clock, MessageSquare, Send, Crown, Navigation } from 'lucide-react';
import { BAHIA_REAL_IMAGES } from '../data/perfumesData';

export function LocationMap() {
  const [visitName, setVisitName] = useState('');
  const [visitPhone, setVisitPhone] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleBookVisit = (e: React.FormEvent) => {
    e.preventDefault();
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3000);
  };

  return (
    <section id="location" className="py-16 relative bg-gradient-to-b from-[#f2f7f2] via-[#e4efe4] to-[#f2f7f2] border-t border-emerald-800/15">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 border border-emerald-800/20 text-emerald-900 text-xs font-tajawal font-bold">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>المقر الرئيسي والمشغل الحرفي</span>
          </div>
          <h2 className="font-amiri text-3xl sm:text-5xl font-bold text-emerald-950">
            معرض باهية للعطور في صحنايا
          </h2>
          <p className="font-tajawal text-emerald-900 text-xs sm:text-sm max-w-xl mx-auto font-semibold">
            سوريا - ريف دمشق - صحنايا - الشارع العام (مقابل مجمع العطور)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Showroom Real Photo & Map Details (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-emerald-800/20 shadow-md relative overflow-hidden flex flex-col justify-between">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="h-48 rounded-2xl overflow-hidden border border-emerald-800/15 relative">
                <img
                  src={BAHIA_REAL_IMAGES.bagDisplay}
                  alt="حقيبة باهية وهدايا العطور"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent p-3 flex items-end">
                  <span className="text-white text-xs font-bold font-tajawal">حقيبة وتغليف باهية الملكي</span>
                </div>
              </div>

              <div className="h-48 rounded-2xl overflow-hidden border border-emerald-800/15 relative">
                <img
                  src={BAHIA_REAL_IMAGES.shelfDisplay}
                  alt="رفوف معرض دار باهية للعطور"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent p-3 flex items-end">
                  <span className="text-white text-xs font-bold font-tajawal">عرض العطور المقطرة بالمعرض</span>
                </div>
              </div>
            </div>

            {/* Map Pin Box */}
            <div className="bg-[#f2f7f2] rounded-2xl p-4 text-center space-y-2 border border-emerald-800/15 my-2">
              <div className="flex items-center justify-center gap-2 text-emerald-950 font-amiri text-xl font-bold">
                <Crown className="w-5 h-5 text-emerald-700" />
                <span>عنوان باهية للعطور في صحنايا - ريف دمشق</span>
              </div>
              <p className="text-xs font-tajawal text-emerald-900 font-semibold">
                إحداثيات المقر: 33.4351° N, 36.2163° E
              </p>

              <a
                href="https://maps.google.com/?q=Sehnaya+Syria"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 text-white font-tajawal font-bold text-xs shadow-md hover:bg-emerald-900 transition-all mt-1"
              >
                <Navigation className="w-4 h-4 text-white" />
                <span>فتح الخريطة التفاعلية في Google Maps</span>
              </a>
            </div>

            {/* Bottom info bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-emerald-800/15 text-xs font-tajawal text-emerald-950 font-semibold">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>أوقات العمل: 10 ص - 10 م</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>الواتساب والطلب: 0997613809</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>واتساب المبيعات المباشرة</span>
              </div>
            </div>

          </div>

          {/* Right Column: VIP Showroom Booking Form (5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-emerald-800/20 shadow-md flex flex-col justify-between space-y-6">
            
            <div className="space-y-2">
              <span className="text-emerald-800 font-tajawal text-xs font-bold uppercase tracking-wider block">
                خدمة المعاينة الفاخرة
              </span>
              <h3 className="font-amiri text-2xl font-bold text-emerald-950">
                حجز جلسة تجربة ومعاينة عطور بالمعرض
              </h3>
              <p className="font-tajawal text-xs text-emerald-900 font-medium">
                استمتع بتجربة استثنائية لتقطير العطور الملكية وتجربة العينات بحضور خبير العطور في صحنايا.
              </p>
            </div>

            <form onSubmit={handleBookVisit} className="space-y-4 font-tajawal text-xs">
              <div>
                <label className="block text-emerald-950 font-bold mb-1">الاسم الكريم</label>
                <input
                  type="text"
                  required
                  value={visitName}
                  onChange={(e) => setVisitName(e.target.value)}
                  placeholder="ادخل اسمك..."
                  className="w-full bg-[#f2f7f2] border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950"
                />
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1">رقم التواصل (واتساب)</label>
                <input
                  type="text"
                  required
                  value={visitPhone}
                  onChange={(e) => setVisitPhone(e.target.value)}
                  placeholder="+963..."
                  className="w-full bg-[#f2f7f2] border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950"
                />
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1">الموعد المقترح للزيارة</label>
                <input
                  type="date"
                  required
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full bg-[#f2f7f2] border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <Send className="w-4 h-4 text-white" />
                <span>{sentSuccess ? 'تم تسجيل طلب الزيارة بنجاح!' : 'تأكيد حجز الموعد الخاص'}</span>
              </button>
            </form>

            <div className="pt-3 border-t border-emerald-800/15 text-[11px] font-tajawal text-emerald-900 text-center font-semibold">
              * يتوفر مواقف للسيارات وضيافة شامية فاخرة لجميع الزوار.
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
