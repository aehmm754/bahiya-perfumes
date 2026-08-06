import { Perfume } from '../types';
import rawSeed from './perfumes.json';

// Real BAHIA product images via asset URLs
const realGreenImg = new URL('../assets/images/bahia_real_green_1784914619082.jpg', import.meta.url).href;
const realBagImg = new URL('../assets/images/bahia_real_bag_1784914634646.jpg', import.meta.url).href;
const realSetImg = new URL('../assets/images/bahia_real_set_1784914652168.jpg', import.meta.url).href;
const realShelfImg = new URL('../assets/images/bahia_real_shelf_1784914666896.jpg', import.meta.url).href;

export const BAHIA_REAL_IMAGES = {
  greenBottle: realGreenImg,
  bagDisplay: realBagImg,
  trioSet: realSetImg,
  shelfDisplay: realShelfImg,
};

const baseSeed: Perfume[] = (rawSeed as unknown as any[]).map((p, idx) => {
  const images = [realGreenImg, realBagImg, realSetImg, realShelfImg];
  // Clean up any "دار باهية" or "دار باهي" in names or descriptions
  const cleanNameAr = (p.nameAr || '')
    .replace(/دار باهية/g, 'باهية')
    .replace(/دار باهي/g, 'باهية');
  const cleanDesc = (p.poeticDescription || '')
    .replace(/دار باهية/g, 'باهية')
    .replace(/دار باهي/g, 'باهية');

  return {
    ...p,
    nameAr: cleanNameAr,
    poeticDescription: cleanDesc,
    imageUrl: images[idx % images.length],
    pricesSYP: {
      '30ml': 50000,
      '50ml': 100000,
      '80ml': 150000,
    },
  };
});

// Categories requested by user
export const PERFUME_CATEGORIES = [
  'الكل',
  'الأكثر طلباً',
  'نسائي',
  'مطلوب',
  'عود وشرقيات',
  'مسك وعنبر',
  'باهية الحصرية'
];

const namePrefixes = [
  'باهية - ', 'سلطان - ', 'أمير - ', 'شذى - ', 'عَبير - ', 'تاج - ', 'زمرد - ', 'لؤلؤة - ',
  'أريج - ', 'نفحات - ', 'إكسير - ', 'روعة - ', 'سحر - ', 'طِيب - ', 'ريحان - ', 'مِسك - ',
  'عَود - ', 'عنبر - ', 'همسات - ', 'عروس - '
];

const nameMiddles = [
  'الشرق', 'العرش', 'الدمشقي', 'الصحناوي', 'الملكي', 'السلطاني', 'الخليج', 'النخبة',
  'الياقوت', 'الكهرمان', 'الغوطة', 'الشام', 'الروضة', 'القصر', 'الأكابر', 'النجوم'
];

const nameSuffixes = [
  'المعتق', 'الملكي', 'الفاخر', 'الذهبي', 'الخاص', 'المقطر', 'الصافي', 'الأسطوري',
  'الندى', 'العريق', 'المميز', 'المهيب', 'الأنيق', 'الساحر'
];

const traits = [
  'ثبات يدوم 48 ساعة - فوحان ملكي',
  'ثبات أسطوري متوهج - مناسبات فاخرة',
  'عبير أخاذ يأسر القلوب - نقاء متناهي',
  'فوحان خارق - لمسات عود معتق نادرة',
  'حضور مهيب يترك أثراً لا يُنسى',
  'نسيم دمشقي ساحر يفوح بالدفء'
];

const topNotesPool = [
  'زعفران أحمر', 'هيل هندي', 'برغموت صقلي', 'فلفل وردي', 'تفاح الشام', 'لافندر بروفانس'
];

const heartNotesPool = [
  'ورد جوري دمشقي', 'ياسمين صحنايا', 'عنبر أشهب', 'بخور اللبان', 'عود كمبودي', 'باتشولي'
];

const baseNotesPool = [
  'دهن العود السيلاني', 'خشب الصندل', 'مسك غزال أسود', 'عنبر بحري', 'فانيليا مدغشقر', 'خشب الأرز'
];

const descriptions = [
  'عطرٌ ينبض بالفخامة والجاه، ينسج حكاية شرقية أسطورية تعبق بعبير العود المعتق مع لمسات الزعفران والورود الزكية.',
  'نسيمٌ عطري ساحر يعيد لك أريج الليالي الدمشقية الدافئة، حيث يتعانق الياسمين البلدي مع المسك النقي في تناغم مذهل.',
  'تركيبة ملوكية نادرة استغرقت سنوات من التقطير والإتقان، لتمنحك حضوراً أسطورياً يخطف الأنظار في أرقى المحافل.'
];

const bottleColors = [
  '#3d5c3a', '#4a7c59', '#52796f', '#354f52', '#2f3e46', '#1b4332',
  '#6b9080', '#a3b18a', '#588157', '#84a98c', '#3a5a40', '#31572c'
];

// Generate full 100 perfumes catalog
export const ALL_PERFUMES: Perfume[] = [...baseSeed];

let count = baseSeed.length;
const realImgList = [realGreenImg, realBagImg, realSetImg, realShelfImg];

for (let i = count + 1; i <= 100; i++) {
  const prefix = namePrefixes[i % namePrefixes.length];
  const middle = nameMiddles[i % nameMiddles.length];
  const suffix = nameSuffixes[i % nameSuffixes.length];
  const nameAr = `${prefix}${middle} ${suffix}`;
  const nameEn = `Bahiya Royal Perfume ${i}`;
  const category = PERFUME_CATEGORIES[(i % (PERFUME_CATEGORIES.length - 1)) + 1];
  const gender = i % 3 === 0 ? 'نسائي' : i % 2 === 0 ? 'رجالي' : 'للجنسين';

  ALL_PERFUMES.push({
    id: `bah-${String(i).padStart(3, '0')}`,
    nameAr,
    nameEn,
    category,
    gender,
    poeticDescription: `${descriptions[i % descriptions.length]} (إصدار صحنايا المقطر الرقم ${i}).`,
    signatureTrait: traits[i % traits.length],
    notes: {
      top: [topNotesPool[i % topNotesPool.length], topNotesPool[(i + 2) % topNotesPool.length]],
      heart: [heartNotesPool[i % heartNotesPool.length], heartNotesPool[(i + 3) % heartNotesPool.length]],
      base: [baseNotesPool[i % baseNotesPool.length], baseNotesPool[(i + 4) % baseNotesPool.length]]
    },
    pricesSYP: {
      '30ml': 50000,
      '50ml': 100000,
      '80ml': 150000,
    },
    intensity: (i % 3) + 3,
    inStock: true,
    isBestseller: i % 6 === 0,
    isNewArrival: i % 4 === 0,
    rating: Number((4.7 + (i % 4) * 0.1).toFixed(1)),
    reviewCount: 20 + (i * 4) % 150,
    bottleColor: bottleColors[i % bottleColors.length],
    imageUrl: realImgList[i % realImgList.length]
  });
}

