import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { ALL_PERFUMES } from './src/data/perfumesData';
import { Order, Currency } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Orders Store (Persists while server runs)
const ordersStore: Order[] = [
  {
    id: 'ord-001',
    orderNumber: 'BAH-2026-9081',
    customerName: 'الأمير خالد بن فيصل',
    customerPhone: '+966 50 123 4567',
    customerCity: 'الرياض',
    shippingAddress: 'حي الحصين، فيلا 12',
    items: [
      {
        perfumeId: 'bah-001',
        perfumeName: 'أول الحكايات - باهية',
        size: '50ml',
        quantity: 2,
        unitPriceUSD: 100,
        unitPriceSYP: 100000,
      },
      {
        perfumeId: 'bah-002',
        perfumeName: 'لاكوست وايت - باهية',
        size: '80ml',
        quantity: 1,
        unitPriceUSD: 150,
        unitPriceSYP: 150000,
      }
    ],
    totalUSD: 350,
    totalSYP: 350000,
    currency: 'SYP',
    paymentMethod: 'CASH_ON_DELIVERY',
    status: 'مكتمل',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'ord-002',
    orderNumber: 'BAH-2026-9082',
    customerName: 'د. سامر الحلبي',
    customerPhone: '+963 944 112233',
    customerCity: 'دمشق',
    shippingAddress: 'صحنايا - الشارع العام',
    items: [
      {
        perfumeId: 'bah-006',
        perfumeName: 'بلو شانيل - باهية',
        size: '50ml',
        quantity: 1,
        unitPriceUSD: 100,
        unitPriceSYP: 100000,
      }
    ],
    totalUSD: 100,
    totalSYP: 100000,
    currency: 'SYP',
    paymentMethod: 'CASH_ON_DELIVERY',
    status: 'جديد',
    createdAt: new Date().toISOString(),
  }
];

// Lazy Gemini AI Client Initialization
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// === API ROUTES ===

// 1. Get Perfumes Catalog with Search & Filters
app.get('/api/perfumes', (req, res) => {
  const { search, category, gender, sort, limit } = req.query;

  let result = [...ALL_PERFUMES];

  if (category && category !== 'الكل') {
    result = result.filter(p => p.category === category);
  }

  if (gender && gender !== 'الكل') {
    result = result.filter(p => p.gender === gender);
  }

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(p => 
      p.nameAr.toLowerCase().includes(q) ||
      p.poeticDescription.toLowerCase().includes(q) ||
      p.signatureTrait.toLowerCase().includes(q) ||
      p.notes.top.some(n => n.includes(q)) ||
      p.notes.heart.some(n => n.includes(q)) ||
      p.notes.base.some(n => n.includes(q))
    );
  }

  if (sort === 'price-asc') {
    result.sort((a, b) => a.pricesSYP['50ml'] - b.pricesSYP['50ml']);
  } else if (sort === 'price-desc') {
    result.sort((a, b) => b.pricesSYP['50ml'] - a.pricesSYP['50ml']);
  } else if (sort === 'rating') {
    result.sort((a, b) => b.rating - a.rating);
  }

  const maxLimit = limit ? parseInt(String(limit), 10) : 100;
  res.json({
    total: result.length,
    perfumes: result.slice(0, maxLimit)
  });
});

// 2. Get Single Perfume Details
app.get('/api/perfumes/:id', (req, res) => {
  const perfume = ALL_PERFUMES.find(p => p.id === req.params.id);
  if (!perfume) {
    return res.status(404).json({ error: 'Perfume not found' });
  }
  res.json(perfume);
});

// Promo Codes Store
const promoCodesStore: Map<string, number> = new Map([
  ['BAHIYA10', 10],
  ['SAHNAYA15', 15],
  ['ROYAL2026', 10],
  ['WELCOME5', 5],
  ['EXTRA20', 20],
  ['BAL', 20],
  ['BHI', 15],
]);

// Track globally used or expired promo codes
const globallyUsedPromoCodes: Set<string> = new Set();

// Track used promo codes per phone number: Map<NormalizedPhone, Set<UpperPromoCode>>
const usedPromoCodesByPhone: Map<string, Set<string>> = new Map();

function normalizePhoneNumber(phoneStr?: string): string {
  if (!phoneStr) return '';
  const digits = phoneStr.replace(/\D/g, '');
  // Extract last 9 digits if available for consistent matching across 09... / +9639...
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

// Telegram Bot Credentials
const TELEGRAM_BOT_TOKEN = '8862949590:AAGwRHeGC_KDKr_SCD-hgtofOXh2H8pxjsU';
const TELEGRAM_CHAT_ID = '8743315076';

// Validate Coupon API with Global Single-Use check
app.post('/api/validate-coupon', (req, res) => {
  const { code, phone } = req.body;
  if (!code || typeof code !== 'string') {
    return res.status(400).json({ valid: false, error: 'الرجاء إدخال كود الخصم' });
  }

  const cleanCode = code.trim().toUpperCase();

  // Check if globally used / expired first
  if (globallyUsedPromoCodes.has(cleanCode)) {
    return res.status(400).json({
      valid: false,
      error: 'عذراً، هذا الكود تم استخدامه مسبقاً وإنهاء صلاحيته!',
    });
  }

  const discountPercent = promoCodesStore.get(cleanCode);

  if (discountPercent === undefined) {
    return res.status(404).json({
      valid: false,
      error: 'كود الخصم غير صحيح أو غير متاح',
    });
  }

  // Check one-time use if phone is supplied
  if (phone) {
    const normPhone = normalizePhoneNumber(phone);
    if (normPhone) {
      const usedSet = usedPromoCodesByPhone.get(normPhone);
      if (usedSet && usedSet.has(cleanCode)) {
        return res.status(400).json({
          valid: false,
          error: 'عذراً، هذا الكود تم استخدامه مسبقاً وإنهاء صلاحيته!',
        });
      }
    }
  }

  return res.json({
    valid: true,
    code: cleanCode,
    discountPercent,
    message: `تم تفعيل الخصم بنجاح (%${discountPercent})`,
  });
});

app.get('/api/coupons', (req, res) => {
  const coupons = Array.from(promoCodesStore.entries()).map(([code, percent]) => ({
    code,
    discountPercent: percent,
  }));
  res.json({ coupons });
});

// Telegram Long Polling for Admin Commands (/coupon CODE PERCENTAGE or /cancel CODE or /deletecoupon CODE)
let lastTelegramUpdateId = 0;

async function pollTelegramUpdates() {
  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${lastTelegramUpdateId}&timeout=4`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          lastTelegramUpdateId = Math.max(lastTelegramUpdateId, update.update_id + 1);

          const message = update.message || update.edited_message;
          if (!message || !message.text) continue;

          const text = message.text.trim();

          // Command 1: Delete/Cancel Coupon
          // Format: /deletecoupon CODE or /cancel CODE or إلغاء CODE or الغاء CODE
          const cancelRegex = /^(?:\/(?:deletecoupon|cancel|delete|remove|إلغاء|الغاء)|إلغاء|الغاء)\s+([a-zA-Z0-9_\-]+)$/i;
          const cancelMatch = text.match(cancelRegex);

          if (cancelMatch) {
            const rawCode = cancelMatch[1].trim().toUpperCase();
            promoCodesStore.delete(rawCode);
            globallyUsedPromoCodes.add(rawCode);

            console.log(`❌ [Telegram Bot] Admin cancelled coupon: ${rawCode}`);

            const responseText = `❌ تم إلغاء كود الخصم [${rawCode}] بنهاية صلاحيته بنجاح!`;

            await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: message.chat.id,
                text: responseText,
                parse_mode: 'Markdown',
              }),
            });
            continue;
          }

          // Command 2: Create/Register Coupon
          // Format 1: /coupon CODE PERCENT (e.g., /coupon BAL 20)
          // Format 2: CODE PERCENT% or CODE PERCENT (e.g., BAL 20% or bahi 20%)
          const codeCommandRegex = /^(?:\/(?:coupon|promo|addcoupon|كود)\s+)?([a-zA-Z0-9_\-]+)\s+(\d+(?:\.\d+)?)\s*%?$/i;
          const match = text.match(codeCommandRegex);

          const isReservedCommand = ['/COUPONS', '/LIST', '/START', '/HELP'].includes(text.toUpperCase());

          if (match && !isReservedCommand) {
            const rawCode = match[1].toUpperCase();
            const percentage = parseFloat(match[2]);

            if (rawCode && !isNaN(percentage) && percentage > 0 && percentage <= 100) {
              promoCodesStore.set(rawCode, percentage);
              globallyUsedPromoCodes.delete(rawCode); // Re-activate if was previously expired
              console.log(`🎟️ [Telegram Bot] Admin registered coupon: ${rawCode} (${percentage}%)`);

              // Telegram Confirmation Response
              const confirmationText = `✅ تم تسجيل كود الخصم [${rawCode}] بنسبة [${percentage}]% (استخدام مرة واحدة لتنفيذ طلب واحد)`;

              await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: message.chat.id,
                  text: confirmationText,
                  parse_mode: 'Markdown',
                }),
              });
              continue;
            }
          }

          if (text === '/coupons' || text === '/list' || text === '/start' || text === '/help') {
            let listText = `👑 *بوت متجر باهية للعطور - صحنايا*\n\n🎟️ *أكواد الخصم المفعلة حالياً (استخدام مرة واحدة فقط):*\n`;
            if (promoCodesStore.size === 0) {
              listText += 'لا توجد أكواد خصم مفعلة حالياً.';
            } else {
              promoCodesStore.forEach((pct, cd) => {
                listText += `• \`${cd}\` 👈 خصم *%${pct}*\n`;
              });
            }
            listText += `\n➕ *لإنشاء كود خصم جديد أرسل:*\n\`/coupon CODE PERCENT\` (مثال: \`BAL 20%\` أو \`/coupon EXTRA20 20\`)\n\n❌ *لإلغاء كود خصم أرسل:*\n\`/deletecoupon CODE\` أو \`/cancel CODE\` (مثال: \`/cancel BAL\` أو \`إلغاء BAL\`)`;

            await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: message.chat.id,
                text: listText,
                parse_mode: 'Markdown',
              }),
            });
          }
        }
      }
    }
  } catch (err) {
    // Suppress transient poll network errors
  } finally {
    setTimeout(pollTelegramUpdates, 3000);
  }
}

async function sendOrderNotificationToTelegram({
  customerName,
  phone,
  orderItems,
  totalPrice,
  orderNumber,
  promoCode,
  discountPercent,
  subtotalSYP,
}: {
  customerName: string;
  phone: string;
  orderItems: string;
  totalPrice: number | string;
  orderNumber?: string;
  promoCode?: string;
  discountPercent?: number;
  subtotalSYP?: number;
}): Promise<boolean> {
  let promoLine = '';
  if (promoCode && discountPercent && discountPercent > 0) {
    promoLine = `\n🎟️ *كود الخصم:* \`${promoCode}\` (خصم %${discountPercent})\n📌 *الحالة:* تم استهلاك الكود وإنهاء صلاحيته عالمياً بنجاح!\n🏷️ *قبل الخصم:* ${subtotalSYP ? Math.round(subtotalSYP).toLocaleString('ar-EG') : '---'} SYP`;
  }

  const messageText = `📦 *طلب جديد من متجر باهية للعطور*

👤 *اسم الزبون:* ${customerName}
📞 *رقم الهاتف:* ${phone}

🛍️ *تفاصيل الطلب:*
${orderItems}${promoLine}

💰 *الإجمالي النهائي:* ${typeof totalPrice === 'number' ? Math.round(totalPrice).toLocaleString('ar-EG') : totalPrice} SYP`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: messageText,
        parse_mode: 'Markdown',
      }),
    });

    const data = await res.json();
    if (data.ok) {
      console.log('✅ Telegram order notification sent successfully to chat', TELEGRAM_CHAT_ID);
      return true;
    } else {
      console.warn('⚠️ Telegram API returned error:', data);
      return false;
    }
  } catch (err) {
    console.error('❌ Telegram fetch failed:', err);
    return false;
  }
}

// 3. Create Order / Checkout + Telegram Bot Integration Endpoint (/api/send-order & /api/orders)
const processAndCreateOrder = async (req: any, res: any) => {
  const customerName = req.body.customerName || req.body.name || req.body.customer_name;
  const phone = req.body.phone || req.body.customerPhone || req.body.mobile;
  const customerCity = req.body.customerCity || 'صحنايا - ريف دمشق';
  const shippingAddress = req.body.shippingAddress || 'صحنايا - الشارع الرئيسي';
  const currency = req.body.currency || 'SYP';
  const paymentMethod = req.body.paymentMethod || 'CASH_ON_DELIVERY';
  const items = req.body.items || req.body.orderItemsArray || [];
  const promoCode = req.body.promoCode;
  const discountPercent = req.body.discountPercent || 0;
  const subtotalSYP = req.body.subtotalSYP;

  if (!customerName || !phone) {
    return res.status(400).json({ error: 'الرجاء إدخال اسم الزبون ورقم الهاتف السوري' });
  }

  const cleanPromoCode = promoCode ? promoCode.trim().toUpperCase() : '';
  const normPhone = normalizePhoneNumber(phone);

  if (cleanPromoCode) {
    if (globallyUsedPromoCodes.has(cleanPromoCode) || !promoCodesStore.has(cleanPromoCode)) {
      return res.status(400).json({
        error: 'عذراً، هذا الكود تم استخدامه مسبقاً وإنهاء صلاحيته!',
      });
    }
    if (normPhone) {
      const usedSet = usedPromoCodesByPhone.get(normPhone);
      if (usedSet && usedSet.has(cleanPromoCode)) {
        return res.status(400).json({
          error: 'عذراً، هذا الكود تم استخدامه مسبقاً وإنهاء صلاحيته!',
        });
      }
    }
  }

  let totalSYP = req.body.totalPrice || req.body.totalSYP || 0;
  let totalUSD = 0;

  let processedItems: any[] = [];
  let orderItemsFormattedText = '';

  if (Array.isArray(items) && items.length > 0) {
    processedItems = items.map((item: any) => {
      const perfume = ALL_PERFUMES.find(p => p.id === item.perfumeId);
      const sizeKey = (item.size || '50ml') as '30ml' | '50ml' | '80ml';
      const unitPriceSYP = perfume ? perfume.pricesSYP[sizeKey] : (item.unitPriceSYP || 100000);
      const unitPriceUSD = Math.round(unitPriceSYP / 1000);

      const qty = item.quantity || 1;
      const itemTotal = unitPriceSYP * qty;

      if (!req.body.totalPrice && !req.body.totalSYP) {
        totalSYP += itemTotal;
      }
      totalUSD += unitPriceUSD * qty;

      const pName = perfume ? perfume.nameAr : (item.perfumeName || item.name || 'عطر باهية');

      return {
        perfumeId: item.perfumeId || 'bah-custom',
        perfumeName: pName,
        size: sizeKey,
        quantity: qty,
        unitPriceUSD,
        unitPriceSYP,
      };
    });

    orderItemsFormattedText = processedItems
      .map((it, idx) => `  ${idx + 1}. *${it.perfumeName}* (${it.size}) × ${it.quantity} = ${(it.unitPriceSYP * it.quantity).toLocaleString('ar-EG')} SYP`)
      .join('\n');
  } else if (typeof req.body.orderItems === 'string') {
    orderItemsFormattedText = req.body.orderItems;
  } else {
    orderItemsFormattedText = '  - مجموعة عطور باهية صحنايا';
  }

  const orderNumber = `BAH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newOrder: Order = {
    id: `ord-${Date.now()}`,
    orderNumber,
    customerName,
    customerPhone: phone,
    customerCity,
    shippingAddress,
    items: processedItems,
    totalUSD: totalUSD || Math.round(totalSYP / 1000),
    totalSYP,
    currency: (currency as Currency) || 'SYP',
    paymentMethod,
    status: 'جديد',
    createdAt: new Date().toISOString(),
  };

  ordersStore.unshift(newOrder);

  // Mark promo code as consumed globally and for this phone number
  if (cleanPromoCode) {
    globallyUsedPromoCodes.add(cleanPromoCode);
    promoCodesStore.delete(cleanPromoCode);
    if (normPhone) {
      if (!usedPromoCodesByPhone.has(normPhone)) {
        usedPromoCodesByPhone.set(normPhone, new Set());
      }
      usedPromoCodesByPhone.get(normPhone)!.add(cleanPromoCode);
    }
  }

  // Send to Telegram Bot Chat ID 8743315076
  const telegramSent = await sendOrderNotificationToTelegram({
    customerName,
    phone,
    orderItems: orderItemsFormattedText,
    totalPrice: totalSYP,
    orderNumber,
    promoCode,
    discountPercent,
    subtotalSYP,
  });

  res.status(201).json({
    success: true,
    message: 'تم إرسال طلبك بنجاح إلى باهية للعطور وبوت التلغرام',
    order: newOrder,
    telegramSent,
  });
};

app.post('/api/send-order', processAndCreateOrder);
app.post('/api/orders', processAndCreateOrder);

// 4. Admin Orders Endpoint
app.get('/api/admin/orders', (req, res) => {
  res.json(ordersStore);
});

// Update Order Status
app.put('/api/admin/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const order = ordersStore.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = status;
  res.json({ message: 'تم تحديث حالة الطلب', order });
});

// 5. Admin Analytics Endpoint
app.get('/api/admin/analytics', (req, res) => {
  const totalSalesSYP = ordersStore.reduce((acc, o) => acc + (o.totalSYP || ((o.totalUSD || 0) * 1000)), 0);
  const totalSalesUSD = ordersStore.reduce((acc, o) => acc + (o.totalUSD || Math.round(o.totalSYP / 1000)), 0);
  const ordersCount = ordersStore.length;
  res.json({
    totalSalesSYP,
    totalSalesUSD,
    ordersCount,
    bestsellerPerfume: 'أول الحكايات - باهية',
    inventoryHealth: 98,
    recentOrders: ordersStore.slice(0, 5),
  });
});

// 6. Gemini AI Perfume Matchmaker ("مستشار باهية العطري")
app.post('/api/ai-recommend', async (req, res) => {
  try {
    const { userMood, occasion, preferredNotes, gender, additionalInfo } = req.body;

    const ai = getAIClient();
    if (!ai) {
      // Fallback response if no API key provided
      const recommended = ALL_PERFUMES.slice(0, 3);
      return res.json({
        recommendedPerfumes: recommended.map(p => p.id),
        poeticVerdict: 'بناءً على اختيارك الرفيع، يوصي مستشار باهية بهذه التشكيلة الملوكية التي تلائم أسلوبك الفريد.',
        sensoryAnalysis: 'تتناغم نفحات العود والمسك والعنبر لتخلق هالة من الهيبة والأناقة الشرقية الخالدة.',
        matchingNote: 'العود المعتق والياسمين الدمشقي',
      });
    }

    const catalogSummary = ALL_PERFUMES.slice(0, 15).map(p => ({
      id: p.id,
      nameAr: p.nameAr,
      category: p.category,
      notes: p.notes,
      trait: p.signatureTrait,
    }));

    const prompt = `
أنت "مستشار باهية العطري" (Bahiya Senior Fragrance Master)، الخبير الأول في دار باهية للعطور الملكية والشرقية في صحنايا - ريف دمشق.
العميل يطلب توصية عطرية مخصصة باللغة العربية الفصحى الشاعرية الفخمة.

بيانات العميل:
- الحالة / المزاج: ${userMood || 'أناقة وهيبة'}
- المناسبة: ${occasion || 'مناسبة خاصة ملكية'}
- النوتات المفضلة: ${preferredNotes?.join(', ') || 'عود، مسك، عنبر، ورد دمشقي'}
- الفئة: ${gender || 'للجنسين'}
- ملاحظات إضافية: ${additionalInfo || 'لا يوجد'}

كتالوج العطور المتاحة (اختر 2 إلى 3 عطور بالضبط من هذه القائمة):
${JSON.stringify(catalogSummary, null, 2)}

قم بالرد بصيغة JSON حصرية تحتوي على المفاتيح التالية فقط (بدون أي ماركداون زوائد):
{
  "recommendedIds": ["bah-001", "bah-002"],
  "poeticVerdict": "نص شعري ملوكي يصف الذوق الرفيع للعميل بحفاوة دار باهية",
  "sensoryAnalysis": "تحليل حسي للروائح وكيف تتفاعل مع ذوق ومناسبة العميل",
  "matchingNote": "النوتة العطرية المفتاحية الأكثر توافقاً"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return res.json({
        recommendedPerfumes: parsed.recommendedIds || ['bah-001', 'bah-002'],
        poeticVerdict: parsed.poeticVerdict,
        sensoryAnalysis: parsed.sensoryAnalysis,
        matchingNote: parsed.matchingNote,
      });
    }

    res.json({
      recommendedPerfumes: ['bah-001', 'bah-003'],
      poeticVerdict: 'أهلاً بك في دار باهية للعطور. اخترنا لك إكسيراً عطرياً يجسد الفخامة الملوكية والدفء الشامي الأصيل.',
      sensoryAnalysis: 'امتزاج استثنائي بين نضارة الورد الجوري ودفء العود المعتق مع نفحات المسك النقية.',
      matchingNote: 'دهن العود السيلاني والمسك الأبيض',
    });
  } catch (err: any) {
    console.error('AI Recommend Error (handled gracefully):', err?.message || err);
    return res.json({
      recommendedPerfumes: ['bah-001', 'bah-002'],
      poeticVerdict: 'بناءً على اختيارك الرفيع، يوصي مستشار باهية بهذه التشكيلة العطرية المستخلصة في صحنايا لتلائم ذوقك الرفيع.',
      sensoryAnalysis: 'امتزاج زكي ومتقن يجمع بين نضارة الفواكه ورقي الورد الشامي مع لمسات دافئة من المسك والعنبر.',
      matchingNote: 'الياسمين الدمشقي والمسك الملكي',
    });
  }
});

// === VITE MIDDLEWARE / STATIC SERVING ===
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ Bahiya Perfumes Server running on http://localhost:${PORT}`);
    // Start Telegram Bot Long Polling for Admin Commands (/coupon CODE PERCENTAGE)
    pollTelegramUpdates();
  });
}

startServer();
