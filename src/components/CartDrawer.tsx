import React, { useState, useRef } from 'react';
import { CartItem, Currency, CURRENCIES, Order } from '../types';
import confetti from 'canvas-confetti';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  CheckCircle2, 
  Truck, 
  Printer, 
  Download,
  Loader2
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (perfumeId: string, size: string, qty: number) => void;
  onRemoveItem: (perfumeId: string, size: string) => void;
  onClearCart: () => void;
  currentCurrency: Currency;
  onCurrencyChange: (c: Currency) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  currentCurrency,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const receiptRef = useRef<HTMLDivElement>(null);

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('صحنايا - ريف دمشق');
  const [shippingAddress, setShippingAddress] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const currencyObj = CURRENCIES[currentCurrency];

  const subtotalSYP = cartItems.reduce((acc, item) => {
    return acc + item.perfume.pricesSYP[item.size] * item.quantity;
  }, 0);

  const finalSYP = subtotalSYP * (1 - discountPercent / 100);
  const formattedSubtotal = Math.round(subtotalSYP).toLocaleString('ar-EG');
  const formattedFinal = Math.round(finalSYP).toLocaleString('ar-EG');

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoMessage('يرجى كتابة كود الخصم أولاً');
      return;
    }
    setPromoLoading(true);
    setPromoMessage(null);
    try {
      const res = await fetch('/api/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: promoCode.trim(),
          phone: customerPhone.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setDiscountPercent(data.discountPercent);
        setAppliedCouponCode(data.code);
        setPromoMessage(`✅ تم تطبيق الخصم (${data.code}) بنجاح (%${data.discountPercent})`);
      } else {
        setDiscountPercent(0);
        setAppliedCouponCode('');
        setPromoMessage(`❌ ${data.error || 'كود الخصم غير صحيح'}`);
      }
    } catch (err) {
      setPromoMessage('❌ تعذر الاتصال للتحقق من الكود');
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Customer Name
    if (!customerName.trim()) {
      alert('الرجاء إدخال الاسم الكامل للعميل');
      return;
    }

    // Validate Syrian Mobile Number
    const cleanedPhone = customerPhone.replace(/\s+/g, '');
    const isSyrianPhone = /^(09\d{8}|\+?9639\d{8}|009639\d{8})$/.test(cleanedPhone);

    if (!isSyrianPhone) {
      alert('الرجاء إدخال رقم هاتف سوري صحيح يبتدئ بـ 09 (مثال: 0997613809 أو +963997613809)');
      return;
    }

    setLoading(true);
    try {
      const itemsFormattedText = cartItems
        .map((it, idx) => `  ${idx + 1}. *${it.perfume.nameAr}* (${it.size}) × ${it.quantity} = ${(it.perfume.pricesSYP[it.size] * it.quantity).toLocaleString('ar-EG')} SYP`)
        .join('\n');

      const payload = {
        customerName: customerName.trim(),
        name: customerName.trim(),
        phone: cleanedPhone,
        customerPhone: cleanedPhone,
        customerCity: customerCity || 'صحنايا - ريف دمشق',
        shippingAddress: shippingAddress || 'صحنايا - الشارع الرئيسي',
        currency: currentCurrency,
        subtotalSYP,
        promoCode: appliedCouponCode || promoCode.trim() || undefined,
        discountPercent,
        discountAmount: Math.round(subtotalSYP * (discountPercent / 100)),
        totalPrice: finalSYP,
        totalSYP: finalSYP,
        orderItems: itemsFormattedText,
        items: cartItems.map(item => ({
          perfumeId: item.perfume.id,
          perfumeName: item.perfume.nameAr,
          size: item.size,
          quantity: item.quantity,
          unitPriceSYP: item.perfume.pricesSYP[item.size],
        })),
        paymentMethod: 'CASH_ON_DELIVERY',
      };

      // Send order to backend endpoint /api/send-order (which sends to Telegram bot chat 8743315076)
      const res = await fetch('/api/send-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok || data.success) {
        setCreatedOrder(data.order);
        setCheckoutStep('receipt');
        onClearCart();
        
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.55 },
          colors: ['#2e7d52', '#10b981', '#34d399', '#f59e0b', '#ec4899'],
        });
      } else {
        alert(data.error || 'حدث خطأ أثناء إرسال الطلب');
      }
    } catch (err) {
      console.error(err);
      alert('تعذر الاتصال بالخادم. يمكنك إكمال الطلب عبر الواتساب المباشر 0997613809');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!receiptRef.current || !createdOrder) return;
    setDownloadingPdf(true);
    try {
      // @ts-ignore
      const html2pdfModule: any = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default || html2pdfModule;
      const opt = {
        margin: [8, 8, 8, 8],
        filename: `Bahiya_Receipt_${createdOrder.orderNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      // @ts-ignore
      await (html2pdf as any)().set(opt).from(receiptRef.current).save();
    } catch (err) {
      console.error('Failed to generate PDF receipt:', err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-emerald-950/60 backdrop-blur-md animate-fade-in font-tajawal">
      
      {/* Backdrop overlay */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white border-r border-emerald-800/20 h-full flex flex-col justify-between shadow-2xl z-10 overflow-y-auto">
        
        {/* Header */}
        <div className="p-5 border-b border-emerald-800/15 flex items-center justify-between bg-[#f2f7f2]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-800" />
            <h3 className="font-amiri text-xl font-bold text-emerald-950">سلة العطور والمقتنيات</h3>
            <span className="text-xs bg-emerald-800 text-white font-bold px-2 py-0.5 rounded-full">
              {cartItems.reduce((a, b) => a + b.quantity, 0)} زجاجات
            </span>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-full bg-emerald-100 text-emerald-900 hover:bg-emerald-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CART STEP */}
        {checkoutStep === 'cart' && (
          <>
            <div className="p-5 flex-1 space-y-4 overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingBag className="w-12 h-12 text-emerald-800/30 mx-auto" />
                  <p className="text-emerald-900 text-sm font-semibold">سلتك فارغة حالياً</p>
                  <button onClick={onClose} className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold shadow-sm">
                    تصفح عطور باهية
                  </button>
                </div>
              ) : (
                cartItems.map((item) => {
                  const price = (item.perfume.pricesSYP[item.size] * item.quantity).toLocaleString('ar-EG');
                  return (
                    <div key={`${item.perfume.id}-${item.size}`} className="bg-[#f2f7f2] border border-emerald-800/15 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white border border-emerald-800/20 flex items-center justify-center font-amiri text-emerald-900 font-bold text-sm">
                          باهية
                        </div>

                        <div>
                          <h4 className="font-amiri font-bold text-emerald-950 text-sm line-clamp-1">{item.perfume.nameAr}</h4>
                          <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">
                            {item.size === '30ml' ? '٣٠مل' : item.size === '50ml' ? '٥٠مل' : '٨٠مل'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white border border-emerald-800/20 rounded-lg px-2 py-0.5">
                          <button onClick={() => onUpdateQuantity(item.perfume.id, item.size, item.quantity - 1)} className="text-emerald-800 font-bold px-1 text-sm">-</button>
                          <span className="text-emerald-950 text-xs font-bold">{item.quantity}</span>
                          <button onClick={() => onUpdateQuantity(item.perfume.id, item.size, item.quantity + 1)} className="text-emerald-800 font-bold px-1 text-sm">+</button>
                        </div>

                        <div className="text-left">
                          <span className="text-sm font-bold font-cairo text-emerald-950">{price}</span>
                          <span className="text-[10px] text-emerald-800 font-bold mr-0.5">{currencyObj.symbol}</span>
                        </div>

                        <button onClick={() => onRemoveItem(item.perfume.id, item.size)} className="text-red-600 hover:text-red-700 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cartItems.length > 0 && (
              <div className="p-5 border-t border-emerald-800/15 bg-[#f2f7f2] space-y-4">
                
                {/* Promo Code Input */}
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="كود الخصم (مثال BAHIYA10)"
                      className="flex-1 bg-white border border-emerald-800/20 rounded-xl px-3 py-2 text-xs text-emerald-950 uppercase font-sans tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={promoLoading}
                      className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {promoLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      ) : (
                        <span>تطبيق</span>
                      )}
                    </button>
                  </div>

                  {promoMessage && (
                    <p className={`text-[11px] font-bold px-1 ${promoMessage.startsWith('✅') ? 'text-emerald-800' : 'text-rose-600'}`}>
                      {promoMessage}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-emerald-950 pt-2 border-t border-emerald-800/15">
                  <div className="flex justify-between">
                    <span>المجموع الفرعي:</span>
                    <span>{formattedSubtotal} {currencyObj.symbol}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>خصم ({discountPercent}%):</span>
                      <span>- {Math.round(subtotalSYP * (discountPercent / 100)).toLocaleString('ar-EG')} {currencyObj.symbol}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-emerald-950 pt-2 border-t border-emerald-800/20">
                    <span>الإجمالي النهائي:</span>
                    <span className="text-emerald-900">{formattedFinal} {currencyObj.symbol}</span>
                  </div>
                </div>

                <button
                  onClick={() => setCheckoutStep('form')}
                  className="w-full py-3.5 rounded-xl bg-emerald-800 text-white font-bold text-sm shadow-md hover:bg-emerald-900 transition-all"
                >
                  الانتقال لإدخال بيانات الشحن والطلب
                </button>
              </div>
            )}
          </>
        )}

        {/* FORM STEP */}
        {checkoutStep === 'form' && (
          <form onSubmit={handleSubmitOrder} className="p-5 flex-1 space-y-4 overflow-y-auto">
            <h4 className="font-amiri text-lg font-bold text-emerald-950 border-b border-emerald-800/15 pb-2">
              بيانات الشحن واستلام الطلب
            </h4>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-emerald-950 font-bold mb-1">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثال: د. سامر دمشقي"
                  className="w-full bg-white border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950"
                />
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1">
                  رقم الهاتف السوري (واتساب والاتصال) *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="مثال: 0997613809 أو +963997613809"
                  className="w-full bg-white border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950 font-sans tracking-wide"
                />
                <span className="text-[10px] text-emerald-700 font-semibold block mt-1">
                  * يرجى إدخال رقم سوري يبدأ بـ 09 لتلقي إشعار التوصيل الفوري.
                </span>
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1">المدينة / المنطقة</label>
                <input
                  type="text"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="صحنايا - ريف دمشق / الرياض / دبي"
                  className="w-full bg-white border border-emerald-800/20 rounded-xl px-3 py-2.5 text-emerald-950"
                />
              </div>

              <div>
                <label className="block text-emerald-950 font-bold mb-1">عنوان الاستلام بالتفصيل</label>
                <textarea
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="الشارع العام، بجانب المعرض / الحي / البناء"
                  className="w-full bg-white border border-emerald-800/20 rounded-xl px-3 py-2 text-emerald-950"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-800/20 text-emerald-900 text-[11px] flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>طريقة الدفع: الدفع نقدًا عند الاستلام (Cash on Delivery) مع إمكانية المعاينة</span>
              </div>
            </div>

            <div className="pt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="px-4 py-3 rounded-xl border border-emerald-800/20 text-emerald-900 text-xs font-bold"
              >
                تعديل السلة
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 rounded-xl bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:bg-emerald-900"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>تأكيد الطلب نهائياً</span>}
              </button>
            </div>
          </form>
        )}

        {/* RECEIPT STEP */}
        {checkoutStep === 'receipt' && createdOrder && (
          <div className="p-6 flex-1 space-y-6 overflow-y-auto text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-600 flex items-center justify-center mx-auto text-emerald-800 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">عطور باهية</span>
              <h3 className="font-amiri text-2xl font-bold text-emerald-950 mt-1">تم توثيق طلبك وإرسال الإشعار بنجاح!</h3>
              <p className="text-xs text-emerald-800 mt-1">رقم الفاتورة: <strong className="text-emerald-950">{createdOrder.orderNumber}</strong></p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-800/10 border border-emerald-800/20 text-emerald-950 text-xs font-bold flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
              <span>تم إرسال كافة تفاصيل الطلب تلقائياً إلى بوت تلغرام (Telegram Bot)</span>
            </div>

            <div className="bg-[#f2f7f2] p-4 rounded-2xl text-right text-xs space-y-2 border border-emerald-800/20">
              <div className="flex justify-between border-b border-emerald-800/10 pb-2">
                <span className="text-emerald-800">اسم العميل:</span>
                <span className="text-emerald-950 font-bold">{createdOrder.customerName}</span>
              </div>
              <div className="flex justify-between border-b border-emerald-800/10 pb-2">
                <span className="text-emerald-800">الهاتف السوري:</span>
                <span className="text-emerald-950 font-bold font-sans dir-ltr">{createdOrder.customerPhone}</span>
              </div>
              <div className="flex justify-between border-b border-emerald-800/10 pb-2">
                <span className="text-emerald-800">الوجهة:</span>
                <span className="text-emerald-950 font-bold">{createdOrder.customerCity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-800">المبلغ الإجمالي:</span>
                <span className="text-emerald-950 font-bold text-sm">
                  {Math.round(createdOrder.totalSYP).toLocaleString('ar-EG')} {currencyObj.symbol}
                </span>
              </div>
            </div>

            <p className="text-xs text-emerald-900 leading-relaxed bg-emerald-50 p-3 rounded-xl border border-emerald-800/20 font-semibold">
              سيتواصل معك فريق التوصيل الخاص بباهية عبر الهاتف أو الواتساب (0997613809) لتنسيق تسليم الزجاجات المقطرة في صحنايا أو وجهتك.
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={`https://wa.me/963997613809?text=${encodeURIComponent(`أهلاً باهية للعطور، تم تأكيد الطلب رقم ${createdOrder.orderNumber} بقيمة ${createdOrder.totalSYP} ل.س باسم ${createdOrder.customerName}`)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:bg-emerald-900"
              >
                <span>متابعة الطلب مباشرة عبر الواتساب (0997613809)</span>
              </a>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  disabled={downloadingPdf}
                  className="px-4 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 flex-1 justify-center transition-all shadow-md disabled:opacity-50"
                >
                  {downloadingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>جاري التصدير...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-amber-100" />
                      <span>طباعة وتحميل الإيصال (PDF)</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setCheckoutStep('cart');
                    onClose();
                  }}
                  className="px-4 py-3 rounded-xl bg-emerald-900 text-white font-bold text-xs flex-1 hover:bg-emerald-950 transition-colors"
                >
                  العودة للمتجر
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HIDDEN LUXURY PDF RECEIPT TEMPLATE FOR HTML2PDF */}
        {createdOrder && (
          <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '794px' }}>
            <div
              ref={receiptRef}
              style={{
                direction: 'rtl',
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                padding: '32px',
                border: '8px double rgba(217, 119, 6, 0.4)',
                textAlign: 'right',
                boxSizing: 'border-box',
              }}
            >
              {/* Header */}
              <div style={{ borderBottom: '2px solid rgba(217, 119, 6, 0.4)', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h1 style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '0.025em', color: '#064e3b', margin: 0 }}>
                    باهية للعطور — BAHIYA PERFUMES
                  </h1>
                  <p style={{ fontSize: '12px', color: '#b45309', fontWeight: 'bold', marginTop: '4px', marginBottom: 0 }}>
                    عطور زكية مقطرة وحصرية | صحنايا — ريف دمشق
                  </p>
                  <p style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', marginBottom: 0 }}>
                    هاتف / واتساب الإدارة: +963 997 613 809
                  </p>
                </div>
                <div style={{ textAlign: 'left', borderRight: '2px solid rgba(217, 119, 6, 0.3)', paddingRight: '16px' }}>
                  <span style={{ display: 'inline-block', padding: '4px 12px', backgroundColor: '#fffbeb', color: '#78350f', border: '1px solid #fcd34d', fontWeight: 'bold', fontSize: '12px', borderRadius: '4px', marginBottom: '4px' }}>
                    إيصال طلب رسمي / INVOICE
                  </span>
                  <p style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: 'bold', color: '#022c22', margin: 0 }}>
                    {createdOrder.orderNumber}
                  </p>
                  <p style={{ fontSize: '10px', color: '#64748b', margin: 0 }}>
                    التاريخ: {new Date(createdOrder.createdAt || Date.now()).toLocaleDateString('ar-SY', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>

              {/* Customer Info */}
              <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#064e3b', borderBottom: '1px solid #d1fae5', paddingBottom: '8px', marginBottom: '12px', marginTop: 0 }}>
                  بيانات العملاء والتسليم (Customer & Shipping Details)
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>اسم الزبون:</span>
                    <strong style={{ color: '#022c22', fontSize: '14px' }}>{createdOrder.customerName}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>رقم الهاتف السوري:</span>
                    <strong style={{ color: '#022c22', fontFamily: 'monospace', fontSize: '14px' }}>{createdOrder.customerPhone}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>الوجهة والمدينة:</span>
                    <span style={{ color: '#1e293b', fontWeight: 500 }}>{createdOrder.customerCity || 'صحنايا - ريف دمشق'}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', display: 'block' }}>عنوان التوصيل التفصيلي:</span>
                    <span style={{ color: '#1e293b', fontWeight: 500 }}>{createdOrder.shippingAddress || 'صحنايا - الشارع الرئيسي'}</span>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '12px', fontWeight: 'bold', color: '#064e3b', marginBottom: '8px', marginTop: 0 }}>
                  تفاصيل المشتريات العطرية (Order Items)
                </h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#064e3b', color: '#fde68a', fontWeight: 'bold', borderBottom: '2px solid #f59e0b' }}>
                      <th style={{ padding: '8px', textAlign: 'right' }}>#</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>اسم العطر</th>
                      <th style={{ padding: '8px', textAlign: 'center' }}>الحجم</th>
                      <th style={{ padding: '8px', textAlign: 'center' }}>الكمية</th>
                      <th style={{ padding: '8px', textAlign: 'left' }}>سعر الوحدة</th>
                      <th style={{ padding: '8px', textAlign: 'left' }}>الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {createdOrder.items && createdOrder.items.length > 0 ? (
                      createdOrder.items.map((it: any, index: number) => (
                        <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace', color: '#64748b' }}>{index + 1}</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: '#022c22' }}>{it.perfumeName}</td>
                          <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{it.size}</td>
                          <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 'bold' }}>{it.quantity}</td>
                          <td style={{ padding: '8px', textAlign: 'left', fontFamily: 'monospace' }}>{it.unitPriceSYP ? Math.round(it.unitPriceSYP).toLocaleString('ar-EG') : '---'} SYP</td>
                          <td style={{ padding: '8px', textAlign: 'left', fontFamily: 'monospace', fontWeight: 'bold', color: '#064e3b' }}>
                            {it.unitPriceSYP ? Math.round(it.unitPriceSYP * it.quantity).toLocaleString('ar-EG') : '---'} SYP
                          </td>
                        </tr>
                      ))
                    ) : (
                      cartItems.map((it, index) => (
                        <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace', color: '#64748b' }}>{index + 1}</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: '#022c22' }}>{it.perfume.nameAr}</td>
                          <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{it.size}</td>
                          <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 'bold' }}>{it.quantity}</td>
                          <td style={{ padding: '8px', textAlign: 'left', fontFamily: 'monospace' }}>{Math.round(it.perfume.pricesSYP[it.size]).toLocaleString('ar-EG')} SYP</td>
                          <td style={{ padding: '8px', textAlign: 'left', fontFamily: 'monospace', fontWeight: 'bold', color: '#064e3b' }}>
                            {Math.round(it.perfume.pricesSYP[it.size] * it.quantity).toLocaleString('ar-EG')} SYP
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Calculations */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', gap: '16px' }}>
                <div style={{ flex: 1, backgroundColor: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '12px', padding: '12px', fontSize: '11px', color: '#78350f' }}>
                  <p style={{ fontWeight: 'bold', marginBottom: '4px', marginTop: 0 }}>💳 طريقة الدفع والمعاينة:</p>
                  <p style={{ margin: 0 }}>الدفع نقداً عند استلام الشحنة (Cash on Delivery) بعد المعاينة. جميع العطور مضمونة التقطير والمصدر من باهية صحنايا.</p>
                </div>

                <div style={{ width: '240px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', marginBottom: '6px' }}>
                    <span>المجموع الفرعي:</span>
                    <span style={{ fontFamily: 'monospace' }}>{Math.round(subtotalSYP || createdOrder.totalSYP).toLocaleString('ar-EG')} SYP</span>
                  </div>
                  {discountPercent > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#92400e', fontWeight: 'bold', borderTop: '1px solid #e2e8f0', paddingTop: '4px', marginBottom: '6px' }}>
                      <span>الخصم ({appliedCouponCode || 'كود الخصم'} %{discountPercent}-):</span>
                      <span style={{ fontFamily: 'monospace', color: '#e11d48' }}>
                        -{Math.round((subtotalSYP || createdOrder.totalSYP) * (discountPercent / 100)).toLocaleString('ar-EG')} SYP
                      </span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#022c22', fontWeight: 'bold', fontSize: '14px', borderTop: '2px solid #064e3b', paddingTop: '6px' }}>
                    <span>الإجمالي النهائي:</span>
                    <span style={{ fontFamily: 'monospace', color: '#064e3b', fontSize: '14px' }}>
                      {Math.round(createdOrder.totalSYP).toLocaleString('ar-EG')} SYP
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={{ borderTop: '2px solid rgba(217, 119, 6, 0.4)', paddingTop: '16px', textAlign: 'center' }}>
                <p style={{ fontFamily: 'serif', fontSize: '14px', fontWeight: 'bold', color: '#022c22', margin: '0 0 4px 0' }}>
                  شكراً لشرائكم من باهية للعطور
                </p>
                <p style={{ fontSize: '10px', color: '#64748b', margin: 0 }}>
                  باهية للعطور — صحنايا، ريف دمشق | هاتف: +963 997 613 809
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
