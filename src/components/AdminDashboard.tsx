import React, { useState, useEffect } from 'react';
import { Order, AnalyticsData, Currency, CURRENCIES } from '../types';
import { 
  X, 
  TrendingUp, 
  ShoppingBag, 
  PackageCheck, 
  Loader2,
  RefreshCw
} from 'lucide-react';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  currentCurrency: Currency;
}

export function AdminDashboard({
  isOpen,
  onClose,
  currentCurrency,
}: AdminDashboardProps) {
  if (!isOpen) return null;

  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'analytics'>('orders');

  const currencyObj = CURRENCIES[currentCurrency];

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordRes, anaRes] = await Promise.all([
        fetch('/api/admin/orders'),
        fetch('/api/admin/analytics'),
      ]);
      const ordData = await ordRes.json();
      const anaData = await anaRes.json();
      setOrders(ordData);
      setAnalytics(anaData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-md animate-fade-in font-tajawal">
      
      <div className="relative w-full max-w-5xl bg-white border border-emerald-800/20 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col justify-between">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-emerald-800/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-amiri font-bold text-lg">
              باهية
            </div>
            <div>
              <h2 className="font-amiri text-2xl font-bold text-emerald-950">لوحة المبيعات وإدارة متجر باهية</h2>
              <span className="text-xs text-emerald-800 font-semibold">متابعة الطلبات المباشرة في صحنايا وكافة المناطق</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              className="p-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-800/20 hover:bg-emerald-100"
              title="تحديث البيانات"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-800/20 hover:bg-emerald-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-2 my-4 border-b border-emerald-800/15 pb-3">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'orders' ? 'bg-emerald-800 text-white shadow-sm' : 'bg-emerald-50 text-emerald-900 border border-emerald-800/20'
            }`}
          >
            سجل الطلبات الحية ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'analytics' ? 'bg-emerald-800 text-white shadow-sm' : 'bg-emerald-50 text-emerald-900 border border-emerald-800/20'
            }`}
          >
            مؤشرات المبيعات والمخزون
          </button>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="py-20 text-center text-emerald-800 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-xs font-bold">جاري جلب بيانات المتجر...</span>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4 my-2">
            
            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-3">
                {orders.map((o) => {
                  const formattedTotal = (o.totalSYP || (o as any).totalUSD * 100000).toLocaleString('ar-EG');
                  return (
                    <div key={o.id} className="bg-[#f2f7f2] border border-emerald-800/15 rounded-2xl p-4 space-y-3">
                      
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-800/15 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-950 font-amiri text-base">{o.orderNumber}</span>
                          <span className="text-[11px] text-emerald-800 font-semibold">({new Date(o.createdAt).toLocaleDateString('ar-EG')})</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-emerald-950 font-bold">{o.customerName}</span>
                          <span className="text-xs text-emerald-800 font-bold">({o.customerPhone})</span>
                        </div>

                        {/* Status Select */}
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                          className="bg-white border border-emerald-800/20 text-emerald-950 text-xs font-bold rounded-lg px-2 py-1"
                        >
                          <option value="جديد">جديد</option>
                          <option value="قيد التجهيز">قيد التجهيز</option>
                          <option value="تم الشحن">تم الشحن</option>
                          <option value="مكتمل">مكتمل</option>
                        </select>
                      </div>

                      {/* Items */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="bg-white p-2 rounded-lg border border-emerald-800/15 flex justify-between font-semibold">
                            <span className="text-emerald-950">{it.perfumeName}</span>
                            <span className="text-emerald-800 font-bold">{it.size} × {it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-1 text-xs border-t border-emerald-800/15">
                        <span className="text-emerald-900 font-semibold">عنوان التسليم: {o.shippingAddress} ({o.customerCity})</span>
                        <div className="text-left">
                          <span className="text-emerald-800 font-bold text-xs">الإجمالي: </span>
                          <span className="text-emerald-950 font-bold text-sm">{formattedTotal} {currencyObj.symbol}</span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && analytics && (
              <div className="space-y-6">
                
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  <div className="bg-[#f2f7f2] p-5 rounded-2xl border border-emerald-800/20 space-y-2">
                    <div className="flex justify-between text-emerald-900">
                      <span className="text-xs font-bold">إجمالي المبيعات</span>
                      <TrendingUp className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="text-2xl font-bold font-cairo text-emerald-950">
                      {(analytics.totalSalesSYP || (analytics as any).totalSalesUSD * 100000).toLocaleString('ar-EG')} {currencyObj.symbol}
                    </div>
                    <span className="text-[10px] text-emerald-800 block font-semibold">مجموع الطلبات الحالية</span>
                  </div>

                  <div className="bg-[#f2f7f2] p-5 rounded-2xl border border-emerald-800/20 space-y-2">
                    <div className="flex justify-between text-emerald-900">
                      <span className="text-xs font-bold">عدد الطلبات الحية</span>
                      <ShoppingBag className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="text-2xl font-bold font-cairo text-emerald-950">
                      {analytics.ordersCount} طلب
                    </div>
                    <span className="text-[10px] text-emerald-800 block font-semibold">جاهزة للشحن والتوصيل</span>
                  </div>

                  <div className="bg-[#f2f7f2] p-5 rounded-2xl border border-emerald-800/20 space-y-2">
                    <div className="flex justify-between text-emerald-900">
                      <span className="text-xs font-bold">سلامة المخزون</span>
                      <PackageCheck className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="text-2xl font-bold font-cairo text-emerald-950">
                      {analytics.inventoryHealth}%
                    </div>
                    <span className="text-[10px] text-emerald-800 block font-semibold">34+ عطر حقيقي متوفر</span>
                  </div>

                </div>

                {/* Bestseller Box */}
                <div className="bg-[#f2f7f2] p-5 rounded-2xl border border-emerald-800/20 space-y-2">
                  <span className="text-xs text-emerald-800 font-bold block">العطور الأكثر طلباً:</span>
                  <h3 className="font-amiri text-xl font-bold text-emerald-950">{analytics.bestsellerPerfume}</h3>
                  <p className="text-xs text-emerald-900 font-semibold">
                    تحظى بإقبال واسع في صالونات الشام ودول الخليج العربي بفضل تركيز الزيوت الفاخرة وثباتها العالي.
                  </p>
                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
