import React, { useState } from 'react';
import { 
  Sparkles, 
  ShoppingBag, 
  Search, 
  Globe, 
  ShieldCheck, 
  Crown, 
  Menu, 
  X
} from 'lucide-react';
import { Currency, CURRENCIES } from '../types';
import { PERFUME_CATEGORIES } from '../data/perfumesData';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAIModal: () => void;
  onOpenAdminModal: () => void;
  currentCurrency: Currency;
  onCurrencyChange: (c: Currency) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

export function Header({
  cartCount,
  onOpenCart,
  onOpenAIModal,
  onOpenAdminModal,
  currentCurrency,
  onCurrencyChange,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-800/15 bg-[#f2f7f2]/90 backdrop-blur-xl transition-all duration-300">
      
      {/* Top Banner Notice in Deep Pistachio Forest Green */}
      <div className="bg-gradient-to-r from-[#123826] via-[#1c5236] to-[#123826] text-emerald-100 text-xs py-1.5 px-4 text-center border-b border-emerald-500/20 flex items-center justify-center gap-2 font-tajawal shadow-sm">
        <Crown className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
        <span>باهية للعطور المقطرة - شحن مباشر وفوري لكافة المحافظات السورية ودول الخليج</span>
        <span className="hidden sm:inline-block text-emerald-300/50">•</span>
        <span className="hidden sm:inline-block text-amber-200 font-semibold">صحنايا، ريف دمشق</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Right: Brand Logo */}
          <div className="flex items-center gap-3">
            <a href="#" className="flex items-center gap-2 group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 via-emerald-800 to-emerald-950 p-0.5 shadow-md shadow-emerald-900/20 group-hover:shadow-emerald-700/30 transition-all">
                <div className="w-full h-full bg-[#f2f7f2] rounded-[10px] flex items-center justify-center">
                  <Crown className="w-6 h-6 text-emerald-700 group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-amiri text-2xl font-bold tracking-tight text-emerald-950 leading-none">
                  باهية للعطور
                </span>
                <span className="text-[10px] font-tajawal tracking-widest text-emerald-700 font-semibold uppercase">
                  Bahiya Perfumes
                </span>
              </div>
            </a>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن: لاكوست، أكوا دي جيو، أول الحكايات، عود وود..."
              className="w-full bg-white border border-emerald-800/20 rounded-full py-2.5 pr-11 pl-4 text-sm text-emerald-950 placeholder-emerald-800/40 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 font-tajawal shadow-sm transition-all"
            />
            <Search className="w-4 h-4 text-emerald-700 absolute right-4 top-1/2 -translate-y-1/2" />
          </div>

          {/* Left Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Currency Selector */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-800/20 bg-white text-xs font-tajawal text-emerald-950 hover:border-emerald-600 shadow-sm transition-all"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-700" />
                <span>{CURRENCIES[currentCurrency].symbol} ({CURRENCIES[currentCurrency].code})</span>
              </button>

              {currencyDropdownOpen && (
                <div className="absolute left-0 mt-2 w-36 bg-white border border-emerald-800/20 rounded-xl shadow-xl py-1 z-50">
                  {Object.values(CURRENCIES).map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        onCurrencyChange(c.code);
                        setCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-right px-4 py-2 text-xs font-tajawal flex items-center justify-between hover:bg-emerald-50 transition-all ${
                        currentCurrency === c.code ? 'text-emerald-800 font-bold bg-emerald-100/60' : 'text-emerald-900'
                      }`}
                    >
                      <span>{c.nameAr}</span>
                      <span className="text-emerald-600 font-semibold">{c.symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* AI Advisor Button */}
            <button
              onClick={onOpenAIModal}
              className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-800 text-white hover:bg-emerald-900 text-xs font-tajawal font-bold shadow-md shadow-emerald-800/20 transition-all group"
            >
              <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
              <span>مستشار باهية العطري</span>
            </button>

            {/* Admin Portal Toggle */}
            <button
              onClick={onOpenAdminModal}
              title="لوحة الإدارة والمبيعات"
              className="p-2 rounded-lg border border-emerald-800/20 bg-white text-emerald-800 hover:bg-emerald-50 shadow-sm transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Cart Drawer Trigger */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center justify-center p-2.5 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white font-bold shadow-md shadow-emerald-700/20 hover:scale-105 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-5 h-5 text-white" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-500 text-black text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-emerald-800/20 text-emerald-800 bg-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Categories Bar (Desktop) */}
        <div className="hidden md:flex items-center gap-2 py-3 overflow-x-auto border-t border-emerald-800/10 no-scrollbar">
          <span className="text-xs text-emerald-800 font-tajawal pl-2 font-bold">التصنيفات:</span>
          {PERFUME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-tajawal transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-emerald-800 text-white font-bold shadow-md shadow-emerald-800/20'
                  : 'bg-white text-emerald-900 hover:bg-emerald-100/60 border border-emerald-800/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#f2f7f2] border-b border-emerald-800/20 px-4 py-4 space-y-4 font-tajawal">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن عطر..."
              className="w-full bg-white border border-emerald-800/20 rounded-xl py-2 pr-10 pl-3 text-sm text-emerald-950"
            />
            <Search className="w-4 h-4 text-emerald-700 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex flex-wrap gap-2">
            {PERFUME_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  onSelectCategory(cat);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs ${
                  activeCategory === cat ? 'bg-emerald-800 text-white font-bold' : 'bg-white text-emerald-900 border border-emerald-800/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onOpenAIModal();
              setMobileMenuOpen(false);
            }}
            className="w-full py-2.5 rounded-xl bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            استشر مستشار باهية العطري
          </button>
        </div>
      )}
    </header>
  );
}
