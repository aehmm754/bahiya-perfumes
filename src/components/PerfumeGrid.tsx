import React, { useState, useMemo } from 'react';
import { Perfume, SizeOption, Currency } from '../types';
import { PerfumeCard } from './PerfumeCard';
import { Filter } from 'lucide-react';

interface PerfumeGridProps {
  perfumes: Perfume[];
  currentCurrency: Currency;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAddToCart: (perfume: Perfume, size: SizeOption) => void;
  onInspect: (perfume: Perfume) => void;
}

export function PerfumeGrid({
  perfumes,
  currentCurrency,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onAddToCart,
  onInspect,
}: PerfumeGridProps) {
  const [genderFilter, setGenderFilter] = useState<'الكل' | 'للجنسين' | 'رجالي' | 'نسائي'>('الكل');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'price-asc' | 'price-desc'>('popular');
  const [visibleCount, setVisibleCount] = useState<number>(12);

  // Filter & Sort Logic
  const filteredPerfumes = useMemo(() => {
    let result = [...perfumes];

    if (activeCategory !== 'الكل') {
      result = result.filter(p => p.category === activeCategory);
    }

    if (genderFilter !== 'الكل') {
      result = result.filter(p => p.gender === genderFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.nameAr.toLowerCase().includes(q) ||
        p.poeticDescription.toLowerCase().includes(q) ||
        p.signatureTrait.toLowerCase().includes(q) ||
        p.notes.top.some(n => n.includes(q)) ||
        p.notes.heart.some(n => n.includes(q)) ||
        p.notes.base.some(n => n.includes(q))
      );
    }

    if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'price-asc') {
      result.sort((a, b) => a.pricesSYP['50ml'] - b.pricesSYP['50ml']);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.pricesSYP['50ml'] - a.pricesSYP['50ml']);
    }

    return result;
  }, [perfumes, activeCategory, genderFilter, searchQuery, sortBy]);

  const displayedPerfumes = filteredPerfumes.slice(0, visibleCount);

  return (
    <section id="catalog" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Header Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6 border-b border-emerald-800/15 pb-6">
        <div>
          <span className="text-emerald-800 font-tajawal text-xs font-bold tracking-wider uppercase block mb-1">
            المجموعة العطرية الفاخرة
          </span>
          <h2 className="font-amiri text-3xl sm:text-4xl font-bold text-emerald-950">
            كتالوج باهية الكامل ({filteredPerfumes.length} عطر زكي)
          </h2>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Gender Filter */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-emerald-800/20 shadow-sm">
            {(['الكل', 'للجنسين', 'رجالي', 'نسائي'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-tajawal font-bold transition-all ${
                  genderFilter === g
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-emerald-900 hover:bg-emerald-50'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-white border border-emerald-800/20 text-emerald-950 text-xs font-tajawal rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-600 shadow-sm font-semibold"
            >
              <option value="popular">الأكثر طلباً والأشهر</option>
              <option value="rating">الأعلى تقييماً</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>

        </div>
      </div>

      {/* Grid of Perfumes */}
      {filteredPerfumes.length === 0 ? (
        <div className="bg-white border border-emerald-800/20 rounded-2xl p-12 text-center my-12 space-y-4 shadow-sm">
          <Filter className="w-12 h-12 text-emerald-700/40 mx-auto" />
          <h3 className="font-amiri text-2xl text-emerald-950 font-bold">لم نجد عطراً يطابق بحثك</h3>
          <p className="font-tajawal text-xs text-emerald-800">
            جرب البحث باسم آخر مثل (لاكوست، أكوا دي جيو، هودسون فالي، خمرة قهوة...)
          </p>
          <button
            onClick={() => {
              onSearchChange('');
              onSelectCategory('الكل');
              setGenderFilter('الكل');
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-800 text-white font-tajawal text-xs font-bold hover:bg-emerald-900 transition-all shadow-md"
          >
            إعادة ضبط الفلاتر
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedPerfumes.map((perfume) => (
              <PerfumeCard
                key={perfume.id}
                perfume={perfume}
                currentCurrency={currentCurrency}
                onAddToCart={onAddToCart}
                onInspect={onInspect}
              />
            ))}
          </div>

          {/* Load More Button */}
          {visibleCount < filteredPerfumes.length && (
            <div className="text-center mt-12">
              <button
                onClick={() => setVisibleCount(prev => prev + 12)}
                className="px-8 py-3.5 rounded-xl bg-white border border-emerald-800/25 text-emerald-950 font-tajawal font-bold text-sm hover:bg-emerald-800 hover:text-white transition-all shadow-md"
              >
                عرض المزيد من العطور ({filteredPerfumes.length - visibleCount} عطر متبقي)
              </button>
            </div>
          )}
        </>
      )}

    </section>
  );
}
