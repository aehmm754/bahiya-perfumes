import React, { useState, useRef } from 'react';
import { Sparkles, Crown } from 'lucide-react';
import { BAHIA_REAL_IMAGES } from '../data/perfumesData';

interface RealBottle3DTiltCardProps {
  imageUrl?: string;
  nameAr: string;
  category: string;
  signatureTrait?: string;
  priceFormatted: string;
  currencySymbol: string;
  onAddToCart?: () => void;
  onInspect?: () => void;
  badgeText?: string;
}

export function RealBottle3DTiltCard({
  imageUrl = BAHIA_REAL_IMAGES.greenBottle,
  nameAr,
  category,
  signatureTrait,
  priceFormatted,
  currencySymbol,
  onAddToCart,
  onInspect,
  badgeText,
}: RealBottle3DTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [shineX, setShineX] = useState(50);
  const [shineY, setShineY] = useState(50);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setRotateX(-((y - centerY) / centerY) * 12);
    setRotateY(((x - centerX) / centerX) * 12);
    setShineX((x / rect.width) * 100);
    setShineY((y / rect.height) * 100);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setIsHovered(false);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!cardRef.current || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = cardRef.current.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setRotateX(-((y - centerY) / centerY) * 10);
    setRotateY(((x - centerX) / centerX) * 10);
    setShineX((x / rect.width) * 100);
    setShineY((y / rect.height) * 100);
    setIsHovered(true);
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseLeave}
      className="relative group rounded-2xl bg-white border border-emerald-800/15 p-4 flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-2xl hover:border-emerald-600 select-none cursor-pointer"
      style={{
        transform: `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) ${isHovered ? 'scale3d(1.03, 1.03, 1.03)' : 'scale3d(1,1,1)'}`,
        transition: 'transform 0.15s ease-out, shadow 0.3s ease-out, border-color 0.3s ease-out',
      }}
      onClick={onInspect}
    >
      {/* Dynamic Background Glowing Light Aura */}
      <div
        className={`absolute inset-2 rounded-2xl bg-gradient-to-tr from-emerald-500/15 via-emerald-300/10 to-amber-300/15 blur-xl pointer-events-none transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top Category / Badge */}
      <div className="flex items-center justify-between text-[11px] font-tajawal mb-2 z-10">
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-800/20 font-bold">
          {category}
        </span>
        {badgeText && (
          <span className="flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <Crown className="w-3 h-3 text-amber-600" />
            {badgeText}
          </span>
        )}
      </div>

      {/* Image Container with 3D Depth Layering */}
      <div className="relative w-full h-56 rounded-xl overflow-hidden bg-[#eaf2ea] border border-emerald-800/10 mb-3 flex items-center justify-center z-10 group-hover:shadow-inner">
        
        {/* Real Bottle Image with Floating Idle Motion */}
        <img
          src={imageUrl}
          alt={nameAr}
          className={`w-full h-full object-cover object-center transition-transform duration-500 ${
            isHovered ? 'scale-110 -translate-y-1' : 'scale-100 translate-y-0'
          }`}
        />

        {/* Dynamic Light Specular Reflection */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255, 255, 255, 0.4) 0%, transparent 60%)`,
            opacity: isHovered ? 0.8 : 0,
          }}
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-emerald-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 p-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onInspect) onInspect();
            }}
            className="px-3 py-1.5 rounded-xl bg-white text-emerald-950 font-tajawal font-bold text-xs shadow-md hover:bg-emerald-50 transition-all flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>معاينة العطر</span>
          </button>
        </div>
      </div>

      {/* Product Information */}
      <div className="space-y-1.5 z-10 text-right">
        <h3 className="font-amiri text-lg font-bold text-emerald-950 line-clamp-1 group-hover:text-emerald-800 transition-colors">
          {nameAr}
        </h3>

        {signatureTrait && (
          <p className="text-[11px] font-tajawal text-emerald-800 line-clamp-1 font-semibold">
            {signatureTrait}
          </p>
        )}
      </div>

      {/* Price & Cart Button */}
      <div className="pt-3 mt-2 border-t border-emerald-800/10 flex items-center justify-between z-10">
        <div className="flex flex-col text-right">
          <span className="text-[10px] text-emerald-800 font-bold font-tajawal">السعر الأساسي:</span>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-bold font-cairo text-emerald-950">{priceFormatted}</span>
            <span className="text-xs font-bold font-tajawal text-emerald-800">{currencySymbol}</span>
          </div>
        </div>

        {onAddToCart && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-tajawal font-bold text-xs shadow-md hover:bg-emerald-900 active:scale-95 transition-all flex items-center gap-1.5"
          >
            <span>طلب العطر</span>
          </button>
        )}
      </div>
    </div>
  );
}
