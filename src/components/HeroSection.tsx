import React, { useState } from 'react';
import { RealPerfume3DViewer } from './RealPerfume3DViewer';
import { SizeOption, Currency, CURRENCIES, Perfume } from '../types';
import { Sparkles, Crown, Volume2, ShieldCheck, ShoppingBag, Eye } from 'lucide-react';
import { BAHIA_REAL_IMAGES } from '../data/perfumesData';

interface HeroSectionProps {
  featuredPerfume: Perfume;
  currentCurrency: Currency;
  onAddToCart: (perfume: Perfume, size: SizeOption) => void;
  onInspectPerfume: (perfume: Perfume) => void;
  onOpenAIModal: () => void;
}

export function HeroSection({
  featuredPerfume,
  currentCurrency,
  onAddToCart,
  onInspectPerfume,
  onOpenAIModal,
}: HeroSectionProps) {
  const [selectedSize, setSelectedSize] = useState<SizeOption>('50ml');
  const [isSpraying, setIsSpraying] = useState(false);

  const currencyObj = CURRENCIES[currentCurrency];
  const priceSYP = featuredPerfume.pricesSYP[selectedSize];
  const formattedPrice = priceSYP.toLocaleString('ar-EG');

  const handleSpritz = () => {
    setIsSpraying(true);
    setTimeout(() => setIsSpraying(false), 2500);
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-8 pb-16 overflow-hidden bg-gradient-to-b from-[#eaf2ea] via-[#f2f7f2] to-[#e4efe4]">
      {/* Background Decorative Mint & Pistachio Light Spotlights */}
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Right Column: Arabic Text & Royal Callouts (7 Cols) */}
          <div className="lg:col-span-7 space-y-7 text-right order-2 lg:order-1">
            
            {/* Crown Tag in Light Green & Emerald */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/10 border border-emerald-800/25 text-emerald-950 text-xs font-tajawal font-bold green-glow-sm">
              <Crown className="w-4 h-4 text-emerald-700 animate-pulse" />
              <span>عطور باهية - مستوحى من ألوان ونقاء العطور الحقيقية</span>
            </div>

            {/* Headline */}
            <div className="space-y-3">
              <h1 className="font-amiri text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-emerald-950">
                عبَق الفخامة الزكية.. <br />
                <span className="text-emerald-bright font-extrabold">بلون الفستق الزاهي</span>
              </h1>
              <p className="font-tajawal text-emerald-900/80 text-base sm:text-lg max-w-2xl leading-relaxed">
                {featuredPerfume.poeticDescription}
              </p>
            </div>

            {/* Dynamic Sizing Selectors */}
            <div className="glass-card-light p-6 rounded-2xl border-emerald-800/20 space-y-4 max-w-xl shadow-md">
              <div className="flex items-center justify-between text-xs font-tajawal text-emerald-900">
                <span className="font-bold text-emerald-950">اختر السعة العطرية:</span>
                <span className="text-emerald-700 font-semibold">{featuredPerfume.signatureTrait}</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(['30ml', '50ml', '80ml'] as SizeOption[]).map((size) => {
                  const arabicLabel = size === '30ml' ? '٣٠ ملي' : size === '50ml' ? '٥٠ ملي' : '٨٠ ملي';
                  const isSelected = selectedSize === size;
                  const itemPrice = featuredPerfume.pricesSYP[size];
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 px-4 rounded-xl text-xs font-tajawal font-bold transition-all border flex flex-col items-center justify-center gap-1 ${
                        isSelected
                          ? 'bg-emerald-800 text-white border-emerald-900 shadow-md scale-105'
                          : 'bg-white text-emerald-950 border-emerald-800/20 hover:border-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      <span>{arabicLabel}</span>
                      <span className={`text-[10px] ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`}>
                        {itemPrice.toLocaleString('ar-EG')} ل.س
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Price Display */}
              <div className="pt-2 flex items-center justify-between border-t border-emerald-800/15">
                <div className="flex flex-col">
                  <span className="text-xs font-tajawal text-emerald-800 font-semibold">السعر المعتمد:</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-cairo text-emerald-950 tracking-tight">
                      {formattedPrice}
                    </span>
                    <span className="text-sm font-tajawal text-emerald-800 font-bold">
                      {currencyObj.symbol}
                    </span>
                  </div>
                </div>

                {/* Spritz Button */}
                <button
                  onClick={handleSpritz}
                  disabled={isSpraying}
                  className="px-4 py-2 rounded-xl bg-emerald-800/10 border border-emerald-800/20 text-emerald-900 text-xs font-tajawal font-bold hover:bg-emerald-800/20 flex items-center gap-2 transition-all active:scale-95"
                >
                  <Volume2 className="w-4 h-4 text-emerald-700" />
                  <span>{isSpraying ? 'جاري رش عبق العطر الزكي...' : 'تجربة الرشة الأولى'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onAddToCart(featuredPerfume, selectedSize)}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-900 text-white font-cairo font-bold text-sm shadow-lg shadow-emerald-800/25 hover:bg-emerald-900 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <ShoppingBag className="w-5 h-5 text-white" />
                <span>أضف للسلة الآن</span>
              </button>

              <button
                onClick={() => onInspectPerfume(featuredPerfume)}
                className="px-6 py-3.5 rounded-xl bg-white border border-emerald-800/25 text-emerald-950 font-tajawal font-bold text-sm hover:border-emerald-600 hover:bg-emerald-50 flex items-center gap-2 transition-all shadow-sm"
              >
                <Eye className="w-4 h-4 text-emerald-700" />
                <span>معاينة الهرم العطري</span>
              </button>

              <button
                onClick={onOpenAIModal}
                className="px-6 py-3.5 rounded-xl bg-emerald-950 text-white font-tajawal font-bold text-sm hover:bg-emerald-900 flex items-center gap-2 transition-all shadow-md"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>استشر الذكاء الاصطناعي</span>
              </button>
            </div>

            {/* Quality Badges */}
            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-emerald-800/15 text-xs font-tajawal text-emerald-900/80 font-semibold">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>مكونات حقيقية ونقية 100%</span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-emerald-700" />
                <span>تقطير صحنايا الفاخر</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>ثبات وفوحان مضمون</span>
              </div>
            </div>

          </div>

          {/* Left Column: Interactive 3D Real Bottle Photograph */}
          <div className="lg:col-span-5 min-h-[480px] sm:min-h-[550px] relative order-1 lg:order-2 flex flex-col items-center justify-center">
            <RealPerfume3DViewer
              bottleImage={BAHIA_REAL_IMAGES.greenBottle}
              isSpraying={isSpraying}
              onSpritz={handleSpritz}
              onInspect={() => onInspectPerfume(featuredPerfume)}
              brandName="باهية"
            />
          </div>

        </div>
      </div>
    </section>
  );
}
