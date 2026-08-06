import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Crown, Volume2, Maximize2, RefreshCw } from 'lucide-react';
import { BAHIA_REAL_IMAGES } from '../data/perfumesData';

interface RealPerfume3DViewerProps {
  bottleImage?: string;
  isSpraying?: boolean;
  onSpritz?: () => void;
  onInspect?: () => void;
  brandName?: string;
}

export function RealPerfume3DViewer({
  bottleImage = BAHIA_REAL_IMAGES.greenBottle,
  isSpraying = false,
  onSpritz,
  onInspect,
}: RealPerfume3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [shineX, setShineX] = useState(50);
  const [shineY, setShineY] = useState(50);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isEmerging, setIsEmerging] = useState(true);

  const imagesList = [
    { url: BAHIA_REAL_IMAGES.greenBottle, title: 'زجاجة الفستق الحقيقية', badge: 'العطر الملكي التوقيعي' },
    { url: BAHIA_REAL_IMAGES.trioSet, title: 'مجموعة التقطير الكاملة', badge: 'طقم الثلاثية الفاخر' },
    { url: BAHIA_REAL_IMAGES.bagDisplay, title: 'حقيبة الإهداء المخملية', badge: 'تغليف الهدايا والملوك' },
    { url: BAHIA_REAL_IMAGES.shelfDisplay, title: 'معرض العطور في صحنايا', badge: 'المشغل الحرفي والتقطير' },
  ];

  const currentImg = imagesList[activeImageIndex];

  // Reset emerging animation on image change
  useEffect(() => {
    setIsEmerging(true);
    const timer = setTimeout(() => setIsEmerging(false), 1200);
    return () => clearTimeout(timer);
  }, [activeImageIndex]);

  // Handle Mouse Tilt & Reflection Shine (3D Effect for Real 2D Image)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation (-15deg to +15deg)
    const calcRotX = -((y - centerY) / centerY) * 16;
    const calcRotY = ((x - centerX) / centerX) * 16;

    setRotateX(calcRotX);
    setRotateY(calcRotY);

    // Calculate light reflection position percentage
    setShineX((x / rect.width) * 100);
    setShineY((y / rect.height) * 100);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setShineX(50);
    setShineY(50);
  };

  // Mobile Gyroscope / Touch Tilt Support
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const calcRotX = -((y - centerY) / centerY) * 14;
    const calcRotY = ((x - centerX) / centerX) * 14;

    setRotateX(calcRotX);
    setRotateY(calcRotY);
    setShineX((x / rect.width) * 100);
    setShineY((y / rect.height) * 100);
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-2 sm:p-4 select-none">
      
      {/* Top Controls Bar */}
      <div className="w-full max-w-md flex items-center justify-between gap-2 mb-4 bg-white/80 border border-emerald-800/20 backdrop-blur-md p-1.5 rounded-2xl shadow-sm z-20">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {imagesList.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-tajawal font-bold transition-all whitespace-nowrap flex items-center gap-1 ${
                activeImageIndex === idx
                  ? 'bg-emerald-800 text-white shadow-md scale-105'
                  : 'bg-emerald-50 text-emerald-950 border border-emerald-800/10 hover:bg-emerald-100'
              }`}
            >
              <span>{idx === 0 ? 'الزجاجة الحقيقية' : idx === 1 ? 'المجموعة' : idx === 2 ? 'الحقيبة' : 'المعرض'}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setActiveImageIndex((prev) => (prev + 1) % imagesList.length)}
          className="p-1.5 rounded-xl bg-emerald-100 text-emerald-900 hover:bg-emerald-200 transition-colors shrink-0"
          title="تغيير المنظر"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Interactive 3D Stage for Real Bottle Photography */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseLeave}
        className="relative w-full max-w-md h-[430px] sm:h-[480px] rounded-3xl cursor-grab active:cursor-grabbing perspective-1000 flex items-center justify-center group"
      >
        
        {/* Ambient Pulsing Emerald & Gold Backdrop Aura */}
        <div
          className="absolute inset-4 rounded-full bg-gradient-to-tr from-emerald-600/30 via-emerald-400/20 to-amber-300/30 blur-3xl transition-transform duration-300 pointer-events-none"
          style={{
            transform: `translate3d(${rotateY * 1.5}px, ${-rotateX * 1.5}px, 0px)`,
          }}
        />

        {/* Floating Damask Rose Petals Layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl z-10">
          <div className="absolute top-8 right-6 w-5 h-5 bg-gradient-to-br from-pink-400 to-rose-600 rounded-full blur-[0.5px] opacity-80 animate-bounce duration-[3000ms] rotate-45 shadow-sm" />
          <div className="absolute bottom-12 left-8 w-4 h-4 bg-gradient-to-br from-pink-500 to-rose-700 rounded-full opacity-70 animate-pulse duration-[2500ms] -rotate-12" />
          <div className="absolute top-1/3 left-4 w-3 h-3 bg-amber-400 rounded-full blur-[1px] opacity-90 animate-ping duration-[4000ms]" />
          <div className="absolute bottom-1/3 right-10 w-2 h-2 bg-emerald-400 rounded-full blur-[1px] opacity-80 animate-pulse" />
        </div>

        {/* Interactive 3D Transformed Bottle Container */}
        <div
          className={`relative w-full h-full rounded-3xl overflow-hidden border-2 border-emerald-800/20 bg-white shadow-2xl transition-all ${
            isEmerging ? 'scale-90 opacity-0 translate-y-10' : 'scale-100 opacity-100 translate-y-0'
          }`}
          style={{
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            transition: isEmerging ? 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.15s ease-out',
            boxShadow: `${-rotateY * 2}px ${rotateX * 2}px 35px rgba(18, 56, 38, 0.25)`,
          }}
        >
          {/* Real High-Resolution Bottle Photograph */}
          <img
            src={currentImg.url}
            alt={currentImg.title}
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />

          {/* Dynamic 3D Glass Specular Reflection Highlight Overlay */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-70 group-hover:opacity-90"
            style={{
              background: `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255, 255, 255, 0.45) 0%, rgba(255,255,255,0.1) 35%, transparent 70%)`,
            }}
          />

          {/* Gold & Emerald Shimmer Sweep Line */}
          <div
            className="absolute -inset-full w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/25 to-transparent rotate-45 pointer-events-none group-hover:translate-x-full transition-transform duration-1000"
          />

          {/* Spritz Spray Fragrance Particles Mist */}
          {isSpraying && (
            <div className="absolute inset-0 pointer-events-none z-30 flex flex-col items-center justify-start pt-16 bg-emerald-950/20 backdrop-blur-[1px]">
              <div className="w-full h-32 bg-gradient-to-b from-amber-200/40 via-emerald-200/30 to-transparent blur-md animate-pulse" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-900/90 text-amber-300 font-tajawal text-xs font-bold border border-amber-400/40 shadow-xl animate-bounce">
                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                <span>نفحات التقطير الزكية تتدفق الآن...</span>
              </div>
            </div>
          )}

          {/* Bottom Luxury Caption Card */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/60 to-transparent p-6 text-right text-white space-y-1">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-tajawal font-bold">
                <Crown className="w-3 h-3 text-amber-300" />
                {currentImg.badge}
              </span>

              {onInspect && (
                <button
                  onClick={onInspect}
                  className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                  title="تكبير ومعاينة التفاصيل"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <h3 className="font-amiri text-2xl font-bold tracking-wide text-white drop-shadow-md">
              {currentImg.title}
            </h3>
            <p className="text-xs text-emerald-100/90 font-tajawal leading-relaxed">
              حرك الماوس أو المس الشاشة لتجربة أبعاد الزجاجة الحقيقية بزاوية 3D تفاعلية
            </p>
          </div>

        </div>

        {/* Floating Interactive Badge at bottom */}
        <div className="absolute -bottom-5 z-20 px-4 py-1.5 rounded-full bg-emerald-900 border border-emerald-600 text-emerald-100 text-[11px] font-tajawal font-bold shadow-lg flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>زجاجة حقيقية 100% مع تأثير عمق 3D تفاعلي</span>
        </div>

      </div>

      {/* Direct Spritz Action */}
      {onSpritz && (
        <div className="mt-8 flex items-center gap-3">
          <button
            onClick={onSpritz}
            disabled={isSpraying}
            className="px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-tajawal font-bold hover:bg-emerald-900 flex items-center gap-2 transition-all shadow-md active:scale-95"
          >
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span>{isSpraying ? 'جاري الرش...' : 'تجربة رشة العطر الأولى'}</span>
          </button>
        </div>
      )}

    </div>
  );
}
