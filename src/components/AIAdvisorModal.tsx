import React, { useState } from 'react';
import { Perfume, Currency } from '../types';
import { Sparkles, X, Crown, Check, ArrowRight, Loader2 } from 'lucide-react';

interface AIAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  perfumes: Perfume[];
  currentCurrency: Currency;
  onInspectPerfume: (p: Perfume) => void;
}

export function AIAdvisorModal({
  isOpen,
  onClose,
  perfumes,
  onInspectPerfume,
}: AIAdvisorModalProps) {
  if (!isOpen) return null;

  const [step, setStep] = useState<number>(1);
  const [userMood, setUserMood] = useState<string>('أناقة وهيبة ملوكية');
  const [occasion, setOccasion] = useState<string>('مناسبة خاصة أو حفل فاخر');
  const [selectedNotes, setSelectedNotes] = useState<string[]>(['عود معتق', 'مسك أبيض']);
  const [gender, setGender] = useState<string>('للجنسين');
  
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<{
    recommendedPerfumes: string[];
    poeticVerdict: string;
    sensoryAnalysis: string;
    matchingNote: string;
  } | null>(null);

  const moods = ['أناقة وهيبة ملوكية', 'هدوء ودفء شرقي', 'حضور ساحر وجذاب', 'انتعاش وحيوية دمشقية'];
  const occasions = ['مناسبة خاصة أو حفل فاخر', 'اجتماع عمل ومحفل رسمي', 'استخدام يومي أنيق', 'سهرة ليالي الشام'];
  const notesList = ['عود معتق', 'مسك أبيض', 'عنبر وكهرمان', 'ورد جوري دمشقي', 'ياسمين', 'زعفران', 'فانيليا سوداء'];

  const toggleNote = (note: string) => {
    if (selectedNotes.includes(note)) {
      setSelectedNotes(selectedNotes.filter(n => n !== note));
    } else {
      setSelectedNotes([...selectedNotes, note]);
    }
  };

  const handleConsultAI = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMood,
          occasion,
          preferredNotes: selectedNotes,
          gender,
        }),
      });
      const data = await res.json();
      setRecommendation(data);
      setStep(3);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const matchedPerfumesList = perfumes.filter(p => 
    recommendation?.recommendedPerfumes?.includes(p.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/60 backdrop-blur-md animate-fade-in overflow-y-auto">
      
      <div className="relative w-full max-w-2xl bg-white border border-emerald-800/20 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-8">
        
        {/* Top Glow Accent */}
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-emerald-600 via-emerald-800 to-emerald-950" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 z-20 p-2 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-800/20 hover:bg-emerald-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-800/20 text-xs font-tajawal font-bold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>مستشار باهية العطري بالذكاء الاصطناعي</span>
          </div>
          <h2 className="font-amiri text-3xl font-bold text-emerald-950">
            اكتشف توقيعك العطري الملوكي
          </h2>
          <p className="font-tajawal text-xs text-emerald-800">
            أجب عن بعض الأسئلة البسيطة ليحلل لك الذكاء الاصطناعي أفضل العطور المناسبة لأسلوبك
          </p>
        </div>

        {/* Step 1: Questions */}
        {step === 1 && (
          <div className="space-y-6 text-right font-tajawal">
            
            {/* 1. Mood */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-950">1. ما الانطباع أو المزاج الذي ترغب بالإيحاء به؟</label>
              <div className="grid grid-cols-2 gap-2">
                {moods.map((m) => (
                  <button
                    key={m}
                    onClick={() => setUserMood(m)}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-right ${
                      userMood === m
                        ? 'bg-emerald-800 border-emerald-900 text-white shadow-sm'
                        : 'bg-emerald-50/60 border-emerald-800/15 text-emerald-950 hover:bg-emerald-100'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Occasion */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-950">2. ما هي المناسبة الرئيسية لارتداء العطر؟</label>
              <div className="grid grid-cols-2 gap-2">
                {occasions.map((occ) => (
                  <button
                    key={occ}
                    onClick={() => setOccasion(occ)}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-right ${
                      occasion === occ
                        ? 'bg-emerald-800 border-emerald-900 text-white shadow-sm'
                        : 'bg-emerald-50/60 border-emerald-800/15 text-emerald-950 hover:bg-emerald-100'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* Next Step */}
            <button
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-xl bg-emerald-800 text-white font-bold text-sm hover:bg-emerald-900 transition-all flex items-center justify-center gap-2 mt-4 shadow-md"
            >
              <span>المتابعة لاختيار النوتات العطرية</span>
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>

          </div>
        )}

        {/* Step 2: Notes & Gender */}
        {step === 2 && (
          <div className="space-y-6 text-right font-tajawal">
            
            {/* Notes Multi-Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-950">3. اختر النوتات العطرية التي تميل إليها (اختيار متعدد):</label>
              <div className="flex flex-wrap gap-2">
                {notesList.map((n) => {
                  const active = selectedNotes.includes(n);
                  return (
                    <button
                      key={n}
                      onClick={() => toggleNote(n)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        active
                          ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                          : 'bg-emerald-50 text-emerald-950 border-emerald-800/20 hover:bg-emerald-100'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gender Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-950">4. الفئة العطرية المستهدفة:</label>
              <div className="grid grid-cols-3 gap-2">
                {['للجنسين', 'رجالي', 'نسائي'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      gender === g
                        ? 'bg-emerald-800 text-white border-emerald-900'
                        : 'bg-emerald-50 text-emerald-950 border-emerald-800/20'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit to AI */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-3.5 rounded-xl border border-emerald-800/20 text-emerald-900 text-xs font-bold hover:bg-emerald-50"
              >
                رجوع
              </button>

              <button
                onClick={handleConsultAI}
                disabled={loading}
                className="flex-1 py-3.5 rounded-xl bg-emerald-800 text-white font-bold text-sm hover:bg-emerald-900 transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-800/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                    <span>جاري تحليل الذوق واستخلاص التوصية...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-amber-300" />
                    <span>توليد التوصية العطرية بالذكاء الاصطناعي</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

        {/* Step 3: AI Results */}
        {step === 3 && recommendation && (
          <div className="space-y-6 text-right font-tajawal">
            
            {/* Verdict Box */}
            <div className="bg-[#f2f7f2] p-5 rounded-2xl border border-emerald-800/20 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                <Crown className="w-4 h-4 text-emerald-700" />
                <span>استشارة باهية للعطور:</span>
              </div>
              <p className="font-amiri text-lg text-emerald-950 font-bold leading-relaxed">
                "{recommendation.poeticVerdict}"
              </p>
              <p className="text-xs text-emerald-900/80 leading-relaxed border-t border-emerald-800/15 pt-2 font-semibold">
                {recommendation.sensoryAnalysis}
              </p>
            </div>

            {/* Recommended Perfumes Cards */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-emerald-950 block">العطور المرشحة خصيصاً لك:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(matchedPerfumesList.length > 0 ? matchedPerfumesList : perfumes.slice(0, 2)).map((p) => (
                  <div key={p.id} className="bg-emerald-50/50 border border-emerald-800/20 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-900 px-2 py-0.5 rounded bg-emerald-100 border border-emerald-800/20">
                        {p.category}
                      </span>
                      <h4 className="font-amiri text-lg font-bold text-emerald-950 mt-2">{p.nameAr}</h4>
                      <p className="text-xs text-emerald-900/80 line-clamp-2 mt-1">{p.poeticDescription}</p>
                    </div>

                    <button
                      onClick={() => {
                        onInspectPerfume(p);
                        onClose();
                      }}
                      className="w-full py-2 rounded-xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 transition-all shadow-sm"
                    >
                      معاينة وطلب هذا العطر
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={() => {
                setStep(1);
                setRecommendation(null);
              }}
              className="w-full py-3 rounded-xl bg-emerald-100 border border-emerald-800/20 text-emerald-900 text-xs font-bold hover:bg-emerald-200 transition-all"
            >
              إعادة إجراء الاستشارة العطرية
            </button>

          </div>
        )}

      </div>
    </div>
  );
}
