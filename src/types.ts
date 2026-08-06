export type SizeOption = '30ml' | '50ml' | '80ml';

export type Currency = 'SYP';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  nameAr: string;
  rateToUSD: number;
}

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  SYP: { code: 'SYP', symbol: 'ل.س', nameAr: 'ليرة سورية', rateToUSD: 1 },
};

export interface OlfactoryPyramid {
  top: string[];   // القمة العطرية
  heart: string[]; // القلب العطري
  base: string[];  // القاعدة العطرية
}

export interface Perfume {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  gender: 'للجنسين' | 'رجالي' | 'نسائي';
  poeticDescription: string;
  signatureTrait: string;
  notes: OlfactoryPyramid;
  pricesSYP: {
    '30ml': number;
    '50ml': number;
    '80ml': number;
  };
  intensity: number; // 1 to 5
  inStock: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  rating: number;
  reviewCount: number;
  imageBgColor?: string;
  bottleColor?: string;
  imageUrl?: string;
}

export interface CartItem {
  perfume: Perfume;
  size: SizeOption;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  shippingAddress: string;
  items: {
    perfumeId: string;
    perfumeName: string;
    size: SizeOption;
    quantity: number;
    unitPriceSYP: number;
    unitPriceUSD?: number;
  }[];
  totalSYP: number;
  totalUSD?: number;
  currency: Currency;
  paymentMethod: string;
  status: 'جديد' | 'قيد التجهيز' | 'تم الشحن' | 'مكتمل';
  createdAt: string;
}

export interface AnalyticsData {
  totalSalesSYP: number;
  totalSalesUSD?: number;
  ordersCount: number;
  bestsellerPerfume: string;
  inventoryHealth: number;
  recentOrders: Order[];
}

export interface AIRecommendationRequest {
  userMood?: string;
  occasion?: string;
  preferredNotes?: string[];
  gender?: string;
  additionalInfo?: string;
}

export interface AIRecommendationResult {
  recommendedPerfumes: string[]; // IDs or names
  poeticVerdict: string;
  sensoryAnalysis: string;
  matchingNote: string;
}
