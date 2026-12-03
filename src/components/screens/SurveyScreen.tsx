import { FormEvent, useState } from 'react';
import { AlertCircle, Send, Star } from 'lucide-react';
import { SatisfactionSurvey } from '../../types/nutrition';
import { MascotCompanion } from '../Mascot';

interface SurveyScreenProps {
  onSubmitSurvey: (survey: SatisfactionSurvey) => void;
}

interface RatingQuestion {
  key: 'designScore' | 'usabilityScore' | 'accuracyScore' | 'overallScore';
  title: string;
  subtitle: string;
}

const QUESTIONS: RatingQuestion[] = [
  {
    key: 'designScore',
    title: '1. ความสวยงามและน่าใช้งานของหน้าจอ',
    subtitle: 'โทนสี ตัวการ์ตูนน้องต้นกล้า และความสบายตาของตัวอักษร',
  },
  {
    key: 'usabilityScore',
    title: '2. ความง่ายในการใช้งาน',
    subtitle: 'การค้นหาเมนู การบันทึกอาหารด่วน และการใช้งานแผนอาหาร 7 วัน',
  },
  {
    key: 'accuracyScore',
    title: '3. ประโยชน์และความเข้าใจง่ายของข้อมูล',
    subtitle: 'ความรู้โภชนาการ มินิเกม และคำแนะนำที่นำไปใช้ได้จริง',
  },
  {
    key: 'overallScore',
    title: '4. ความพึงพอใจโดยรวม',
    subtitle: 'ความรู้สึกโดยรวมหลังใช้งาน Smart Food Smart Focus',
  },
];

const RATING_LABELS: Record<number, string> = {
  1: 'ต้องปรับปรุง',
  2: 'พอใช้',
  3: 'ปานกลาง',
  4: 'ดี',
  5: 'ดีมาก',
};

const QUICK_FEEDBACK_OPTIONS = [
  'ใช้งานง่าย',
  'เมนูตรงกับวัยเรียน',
  'มาสคอตน่ารัก',
  'ข้อมูลอ่านเข้าใจง่าย',
  'ชอบควิซและภารกิจ',
  'อยากให้เพิ่มเมนูอีก',
];

export function SurveyScreen({ onSubmitSurvey }: SurveyScreenProps) {
  const [scores, setScores] = useState<Record<RatingQuestion['key'], number>>({
    designScore: 0,
    usabilityScore: 0,
    accuracyScore: 0,
    overallScore: 0,
  });
  const [quickTags, setQuickTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSetScore = (key: RatingQuestion['key'], value: number) => {
    setScores((prev) => ({ ...prev, [key]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const toggleQuickTag = (tag: string) => {
    setQuickTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const incomplete = QUESTIONS.some((q) => scores[q.key] < 1);
    if (incomplete) {
      setErrorMessage(
        'กรุณาแตะเลือกดาวให้ครบทั้ง 4 ข้อก่อนส่งแบบประเมินนะ'
      );
      return;
    }

    const avg =
      (scores.designScore +
        scores.usabilityScore +
        scores.accuracyScore +
        scores.overallScore) /
      4;

    onSubmitSurvey({
      id: `survey_${Date.now()}`,
      designScore: scores.designScore,
      usabilityScore: scores.usabilityScore,
      accuracyScore: scores.accuracyScore,
      overallScore: scores.overallScore,
      averageScore: Number(avg.toFixed(2)),
      quickFeedbackTags: quickTags,
      comment: comment.trim(),
      improvementFocus: [],
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <header className="space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
          แบบประเมินความพึงพอใจ
        </h2>
        <p className="text-sm sm:text-base text-[#5C665C]">
          ใช้เวลาไม่ถึง 1 นาที! แตะให้ดาวและเลือกข้อคิดเห็นเพื่อช่วยพัฒนาแอปให้ดียิ่งขึ้น
        </p>
      </header>

      <MascotCompanion
        mood="greeting"
        tone="peach"
        title="เสียงของคุณสำคัญกับเรามาก!"
        message="บอกน้องต้นกล้าหน่อยว่าชอบส่วนไหน หรืออยากให้เพิ่มเติมเมนูและลูกเล่นใดบ้าง"
      />

      <form
        onSubmit={handleSubmit}
        className="card-cute p-5 sm:p-8 space-y-6"
        noValidate
      >
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="divide-y divide-[#F1E4D3]">
          {QUESTIONS.map((q) => {
            const currentScore = scores[q.key];
            return (
              <div key={q.key} className="py-5 first:pt-0 last:pb-0 space-y-3">
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#1E241E]">
                    {q.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C665C] mt-0.5">
                    {q.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1.5 sm:gap-2"
                    role="radiogroup"
                    aria-label={q.title}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= currentScore;
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={currentScore === star}
                          aria-label={`${star} ดาว (${RATING_LABELS[star]})`}
                          onClick={() => handleSetScore(q.key, star)}
                          className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-transform active:scale-95 hover:bg-[#FFF0E0] cursor-pointer"
                        >
                          <Star
                            className={`w-7 h-7 transition-colors ${
                              active
                                ? 'text-[#EA580C] fill-[#EA580C]'
                                : 'text-[#D6CCBA]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-sm font-medium text-[#4A554A] tabular-nums">
                    {currentScore > 0
                      ? `${currentScore}/5 (${RATING_LABELS[currentScore]})`
                      : 'แตะเพื่อให้คะแนน'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick-tap feedback options */}
        <div className="pt-4 border-t border-[#F1E4D3] space-y-3">
          <span className="block font-display text-base font-bold text-[#1E241E]">
            สิ่งที่ประทับใจหรือข้อคิดเห็นด่วน (เลือกได้หลายข้อ)
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_FEEDBACK_OPTIONS.map((tag) => {
              const picked = quickTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleQuickTag(tag)}
                  aria-pressed={picked}
                  className={`min-h-[42px] px-4 py-2 rounded-2xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    picked
                      ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] font-semibold'
                      : 'bg-[#FAF4E8] border-[#F1E4D3] text-[#4A554A] hover:border-[#86EFAC]'
                  }`}
                >
                  {picked ? `✓ ${tag}` : tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 space-y-2">
          <label
            htmlFor="survey-comment"
            className="block font-display text-base font-bold text-[#1E241E]"
          >
            ข้อเสนอแนะเพิ่มเติม (ไม่บังคับ)
          </label>
          <textarea
            id="survey-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="เช่น อยากให้เพิ่มเมนูอาหารว่างในโรงเรียน หรืออยากให้เพิ่มหัวข้อสารอาหารใด..."
            className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DED2BE] text-[#1E241E] placeholder:text-[#8E968E] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-transparent text-sm sm:text-base resize-y"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[50px] px-6 py-3.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] text-white font-display font-semibold text-base transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>ส่งแบบประเมินความพึงพอใจ</span>
        </button>
      </form>
    </div>
  );
}
