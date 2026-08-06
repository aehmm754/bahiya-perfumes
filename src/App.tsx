import React, { useState, useEffect } from 'react';
import { ALL_PERFUMES } from './data/perfumesData';
import { Perfume, CartItem, SizeOption, Currency } from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PerfumeGrid } from './components/PerfumeGrid';
import { PerfumeModal } from './components/PerfumeModal';
import { AIAdvisorModal } from './components/AIAdvisorModal';
import { CartDrawer } from './components/CartDrawer';
import { LocationMap } from './components/LocationMap';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

export default function App() {
  const [perfumes, setPerfumes] = useState<Perfume[]>(ALL_PERFUMES);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('bahiya_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentCurrency, setCurrentCurrency] = useState<Currency>('SYP');
  const [activeCategory, setActiveCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [inspectingPerfume, setInspectingPerfume] = useState<Perfume | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
  const [cartOpen, setCartOpen] = useState<boolean>(false);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem('bahiya_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  // Cart operations
  const handleAddToCart = (perfume: Perfume, size: SizeOption, quantity = 1) => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(item => item.perfume.id === perfume.id && item.size === size);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }
      return [...prev, { perfume, size, quantity }];
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (perfumeId: string, size: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveCartItem(perfumeId, size);
      return;
    }
    setCartItems(prev => prev.map(item => {
      if (item.perfume.id === perfumeId && item.size === size) {
        return { ...item, quantity: qty };
      }
      return item;
    }));
  };

  const handleRemoveCartItem = (perfumeId: string, size: string) => {
    setCartItems(prev => prev.filter(item => !(item.perfume.id === perfumeId && item.size === size)));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Featured Perfume for Hero
  const featuredPerfume = perfumes[0];

  return (
    <div className="min-h-screen bg-[#f2f7f2] text-[#122b1f] font-cairo selection:bg-emerald-500/20 selection:text-emerald-900">
      
      {/* Header */}
      <Header
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAIModal={() => setAiModalOpen(true)}
        onOpenAdminModal={() => setAdminModalOpen(true)}
        currentCurrency={currentCurrency}
        onCurrencyChange={setCurrentCurrency}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Main Content */}
      <main>
        {/* 3D Cinematic Hero */}
        <HeroSection
          featuredPerfume={featuredPerfume}
          currentCurrency={currentCurrency}
          onAddToCart={handleAddToCart}
          onInspectPerfume={setInspectingPerfume}
          onOpenAIModal={() => setAiModalOpen(true)}
        />

        {/* 100 Perfumes Catalog Grid */}
        <PerfumeGrid
          perfumes={perfumes}
          currentCurrency={currentCurrency}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToCart={handleAddToCart}
          onInspect={setInspectingPerfume}
        />

        {/* Showroom & Location (صحنايا - ريف دمشق) */}
        <LocationMap />
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Slide-over Drawers */}
      <PerfumeModal
        perfume={inspectingPerfume}
        onClose={() => setInspectingPerfume(null)}
        currentCurrency={currentCurrency}
        onAddToCart={handleAddToCart}
      />

      <AIAdvisorModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        perfumes={perfumes}
        currentCurrency={currentCurrency}
        onInspectPerfume={setInspectingPerfume}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        currentCurrency={currentCurrency}
        onCurrencyChange={setCurrentCurrency}
      />

      <AdminDashboard
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        currentCurrency={currentCurrency}
      />

      {/* Floating WhatsApp Widget */}
      <WhatsAppWidget />

    </div>
  );
}
