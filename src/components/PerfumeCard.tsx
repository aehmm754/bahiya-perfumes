import React, { useState } from 'react';
import { Perfume, SizeOption, Currency, CURRENCIES } from '../types';
import { Star, ShoppingBag, Eye, Droplet } from 'lucide-react';

interface PerfumeCardProps {
  perfume: Perfume;
  currentCurrency: Currency;
  onAddToCart: (perfume: Perfume, size: SizeOption) => void;
  onInspect: (perfume: Perfume) => void;
}

export function PerfumeCard({
  perfume,
  currentCurrency,
  onAddToCart,
  onInspect,
}: PerfumeCardProps) {
  const [selectedSize, setSelectedSize] = useState<SizeOption>('50ml');

  const currencyObj = CURRENCIES[currentCurrency];
  const priceSYP = perfume.pricesSYP[selectedSize];
  const formattedPrice = priceSYP.toLocaleString('ar-EG');

  return (
    <div className="glass-card-light glass-card-hover rounded-2xl p-5 flex flex-col justify-between relative group border-emerald-800/15 hover:border-emerald-600 transition-all duration-300 shadow-sm bg-white">
      
      {/* Top Badges */}
      <div className="flex items-center justify-between mb-3 z-10">
        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-800/20 text-[11px] font-tajawal font-bold">
          {perfume.category}
        </span>
        
        <div className="flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-800/15 text-emerald-900 text-xs font-tajawal font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
          <span>{perfume.rating}</span>
          <span className="text-emerald-700 font-normal">({perfume.reviewCount})</span>
        </div>
      </div>

      {/* Visual Image / Interactive Bottle Cue */}
      <div 
        onClick={() => onInspect(perfume)}
        className="w-full h-52 rounded-xl bg-gradient-to-b from-[#f2f7f2] to-[#e4efe4] border border-emerald-800/15 flex items-center justify-center relative cursor-pointer overflow-hidden group-hover:border-emerald-600 transition-all my-2"
      >
        {perfume.imageUrl ? (
          <img
            src={perfume.imageUrl}
            alt={perfume.nameAr}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          /* Realistic Pistachio Bottle Canvas */
          <div 
            className="w-20 h-32 rounded-lg border-2 border-emerald-800/40 shadow-lg flex flex-col items-center justify-between p-2 relative transition-transform group-hover:scale-110 duration-500"
            style={{ backgroundColor: perfume.bottleColor || '#3d5c3a' }}
          >
            {/* Black Cap */}
            <div className="w-8 h-5 bg-[#0e1713] border border-emerald-700/60 rounded-t-md -mt-5" />
            
            {/* Label */}
            <div className="w-full bg-[#0a120f] border border-amber-400/50 rounded p-1 text-center">
              <span className="text-[10px] font-amiri text-amber-300 font-bold block truncate">
                {perfume.nameAr.split('-')[0]}
              </span>
            </div>

            <Droplet className="w-3.5 h-3.5 text-emerald-200 mb-1" />
          </div>
        )}

        {/* Quick Inspection Overlay Button */}
        <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <span className="px-4 py-2 rounded-full bg-emerald-800 text-white font-tajawal font-bold text-xs flex items-center gap-1.5 shadow-lg">
            <Eye className="w-3.5 h-3.5" />
            <span>معاينة العطر والأنوف</span>
          </span>
        </div>
      </div>

      {/* Perfume Name & Descriptions */}
      <div className="space-y-2 mt-2">
        <h3 className="font-amiri text-xl font-bold text-emerald-950 line-clamp-1 group-hover:text-emerald-700 transition-colors">
          {perfume.nameAr}
        </h3>
        
        <p className="text-xs font-tajawal text-emerald-900/80 line-clamp-2 min-h-[36px]">
          {perfume.poeticDescription}
        </p>

        {/* Notes Badges */}
        <div className="flex flex-wrap gap-1 pt-1">
          {perfume.notes.top.slice(0, 2).map((note, idx) => (
            <span key={idx} className="text-[10px] font-tajawal px-2 py-0.5 rounded bg-emerald-100/70 text-emerald-900 border border-emerald-800/10 font-semibold">
              {note}
            </span>
          ))}
        </div>
      </div>

      {/* Size Selector Inside Card */}
      <div className="mt-4 pt-3 border-t border-emerald-800/15 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-tajawal">
          <span className="text-emerald-800 font-bold">السعة:</span>
          <div className="flex items-center gap-1">
            {(['30ml', '50ml', '80ml'] as SizeOption[]).map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold font-tajawal transition-all ${
                  selectedSize === sz
                    ? 'bg-emerald-800 text-white'
                    : 'bg-emerald-50 text-emerald-900 border border-emerald-800/20'
                }`}
              >
                {sz === '30ml' ? '٣٠مل' : sz === '50ml' ? '٥٠مل' : '٨٠مل'}
              </button>
            ))}
          </div>
        </div>

        {/* Price & Add To Cart Button */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xl font-bold font-cairo text-emerald-950">
              {formattedPrice}
            </span>
            <span className="text-xs font-tajawal text-emerald-800 font-bold mr-1">
              {currencyObj.symbol}
            </span>
          </div>

          <button
            onClick={() => onAddToCart(perfume, selectedSize)}
            className="px-3.5 py-2 rounded-xl bg-emerald-800 text-white font-tajawal font-bold text-xs hover:bg-emerald-900 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 shadow-md shadow-emerald-800/20"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-white" />
            <span>أضف للسلة</span>
          </button>
        </div>
      </div>

    </div>
  );
}
