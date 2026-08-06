import React, { useState } from 'react';
import { Perfume, SizeOption, Currency, CURRENCIES } from '../types';
import { PerfumeCanvas } from './PerfumeCanvas';
import { 
  X, 
  ShoppingBag, 
  Star, 
  Crown, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  Volume2
} from 'lucide-react';

interface PerfumeModalProps {
  perfume: Perfume | null;
  onClose: () => void;
  currentCurrency: Currency;
  onAddToCart: (perfume: Perfume, size: SizeOption, quantity: number) => void;
}

export function PerfumeModal({
  perfume,
  onClose,
  currentCurrency,
  onAddToCart,
}: PerfumeModalProps) {
  if (!perfume) return null;

  const [selectedSize, setSelectedSize] = useState<SizeOption>('50ml');
  const [quantity, setQuantity] = useState(1);
  const [isSpraying, setIsSpraying] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const currencyObj = CURRENCIES[currentCurrency];
  const unitSYP = perfume.pricesSYP[selectedSize];
  const totalSYP = unitSYP * quantity;
  const formattedTotal = totalSYP.toLocaleString('ar-EG');

  const handleAdd = () => {
    onAddToCart(perfume, selectedSize, quantity);
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2000);
  };

  const handleWhatsAppOrder = () => {
    const text = `مرحباً باهية للعطور! أرغب في طلب عطر:
- اسم العطر: ${perfume.nameAr}
- السعة: ${selectedSize}
- الكمية: ${quantity}
- السعر الإجمالي: ${formattedTotal} ${currencyObj.symbol}`;

    const url = `https://wa.me/963997613809?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-white border border-emerald-800/20 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 z-20 p-2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-800/20 hover:bg-emerald-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Real Photo or 3D View (5 Cols) */}
          <div className="md:col-span-5 h-[380px] sm:h-[420px] relative bg-[#f2f7f2] rounded-2xl border border-emerald-800/20 overflow-hidden flex items-center justify-center shadow-inner">
            
            <button
              onClick={() => {
                setIsSpraying(true);
                setTimeout(() => setIsSpraying(false), 2000);
              }}
              className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-full bg-emerald-800/10 border border-emerald-800/20 text-emerald-900 text-xs font-tajawal flex items-center gap-1.5 hover:bg-emerald-800/20 font-bold"
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>رش العطر الزكي</span>
            </button>

            {perfume.imageUrl ? (
              <img
                src={perfume.imageUrl}
                alt={perfume.nameAr}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <PerfumeCanvas
                bottleColor={perfume.bottleColor || '#3d5c3a'}
                isZoomed={true}
                isSpraying={isSpraying}
              />
            )}
          </div>

          {/* Right Column: Arabic Product Details & Olfactory Pyramid (7 Cols) */}
          <div className="md:col-span-7 space-y-5 text-right">
            
            {/* Category & Badge */}
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-tajawal text-xs font-bold border border-emerald-800/20">
                {perfume.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 font-tajawal text-xs border border-emerald-800/15">
                {perfume.gender}
              </span>
              <div className="flex items-center gap-1 text-emerald-900 text-xs font-bold font-tajawal mr-auto">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{perfume.rating}</span>
              </div>
            </div>

            {/* Perfume Title */}
            <div>
              <h2 className="font-amiri text-3xl font-bold text-emerald-950 mb-2 leading-tight">
                {perfume.nameAr}
              </h2>
              <p className="font-tajawal text-emerald-900/80 text-xs sm:text-sm leading-relaxed">
                {perfume.poeticDescription}
              </p>
            </div>

            {/* Olfactory Pyramid (الهرم العطري) */}
            <div className="bg-[#f2f7f2] p-4 rounded-xl space-y-3 border border-emerald-800/15">
              <span className="font-tajawal text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-emerald-700" />
                <span>الهرم العطري والنفحات المستخلصة:</span>
              </span>

              <div className="grid grid-cols-3 gap-2 text-xs font-tajawal text-center">
                {/* Top */}
                <div className="bg-white p-2.5 rounded-lg border border-emerald-800/10 space-y-1">
                  <span className="text-emerald-800 font-bold block text-[11px]">القمة العطرية:</span>
                  <span className="text-emerald-950 text-[10px] block leading-snug">
                    {perfume.notes.top.join(' • ')}
                  </span>
                </div>

                {/* Heart */}
                <div className="bg-white p-2.5 rounded-lg border border-emerald-800/10 space-y-1">
                  <span className="text-emerald-800 font-bold block text-[11px]">القلب العطري:</span>
                  <span className="text-emerald-950 text-[10px] block leading-snug">
                    {perfume.notes.heart.join(' • ')}
                  </span>
                </div>

                {/* Base */}
                <div className="bg-white p-2.5 rounded-lg border border-emerald-800/10 space-y-1">
                  <span className="text-emerald-800 font-bold block text-[11px]">القاعدة العطرية:</span>
                  <span className="text-emerald-950 text-[10px] block leading-snug">
                    {perfume.notes.base.join(' • ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Signature Trait */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-100/60 border border-emerald-800/20 text-emerald-900 text-xs font-tajawal">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>الميزة الأيقونية: <strong>{perfume.signatureTrait}</strong></span>
            </div>

            {/* Size & Quantity Selector */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-tajawal">
                <span className="text-emerald-900 font-bold">اختر السعة والكمية:</span>
                <div className="flex items-center gap-1.5">
                  {(['30ml', '50ml', '80ml'] as SizeOption[]).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1 rounded-lg text-xs font-tajawal font-bold transition-all ${
                        selectedSize === sz
                          ? 'bg-emerald-800 text-white shadow'
                          : 'bg-emerald-50 text-emerald-900 border border-emerald-800/20'
                      }`}
                    >
                      {sz === '30ml' ? '٣٠مل' : sz === '50ml' ? '٥٠مل' : '٨٠مل'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                {/* Quantity Controls */}
                <div className="flex items-center gap-3 bg-white border border-emerald-800/20 rounded-xl px-3 py-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-emerald-800 font-bold text-lg px-2 hover:text-emerald-900"
                  >
                    -
                  </button>
                  <span className="text-emerald-950 font-cairo font-bold text-sm min-w-[20px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-emerald-800 font-bold text-lg px-2 hover:text-emerald-900"
                  >
                    +
                  </button>
                </div>

                {/* Total Price */}
                <div className="text-left">
                  <span className="text-2xl font-bold font-cairo text-emerald-950">
                    {formattedTotal}
                  </span>
                  <span className="text-xs font-tajawal text-emerald-800 font-bold mr-1">
                    {currencyObj.symbol}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-3">
              <button
                onClick={handleAdd}
                className="py-3.5 rounded-xl bg-emerald-800 text-white font-tajawal font-bold text-xs sm:text-sm hover:bg-emerald-900 transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-800/20"
              >
                {addedSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>تمت الإضافة للسلة!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>أضف إلى السلة</span>
                  </>
                )}
              </button>

              <button
                onClick={handleWhatsAppOrder}
                className="py-3.5 rounded-xl bg-emerald-50 border border-emerald-800/25 text-emerald-950 font-tajawal font-bold text-xs sm:text-sm hover:bg-emerald-100 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>طلب مباشر عبر واتساب</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
