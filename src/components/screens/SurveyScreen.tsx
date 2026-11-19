import { FormEvent, useState } from 'react';
import { AlertCircle, Send, Star } from 'lucide-react';
import { SatisfactionSurvey } from '../../types/nutrition';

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
    title: '1. ความพึงพอใจต่อการออกแบบ',
    subtitle: 'โทนสี ความสวยงาม ความสบายตา และการจัดวางองค์ประกอบหน้าจอ',
  },
  {
    key: 'usabilityScore',
    title: '2. ความสะดวกในการใช้งาน',
    subtitle: 'ความง่ายในการค้นหาเมนู เปลี่ยนหน้า และบันทึกข้อมูลประจำวัน',
  },
  {
    key: 'accuracyScore',
    title: '3. ความถูกต้องและประโยชน์ของข้อมูล',
    subtitle: 'ความชัดเจนของข้อมูลโภชนาการ แหล่งอ้างอิง และการนำไปปรับใช้ได้จริง',
  },
  {
    key: 'overallScore',
    title: '4. ความพึงพอใจโดยรวม',
    subtitle: 'ภาพรวมประสบการณ์การใช้งานแอปพลิเคชัน Smart Food Smart Focus',
  },
];

const RATING_LABELS: Record<number, string> = {
  1: 'ต้องปรับปรุงมาก',
  2: 'พอใช้',
  3: 'ปานกลาง',
  4: 'ดี',
  5: 'ดีมาก',
};

export function SurveyScreen({ onSubmitSurvey }: SurveyScreenProps) {
  const [scores, setScores] = useState<Record<RatingQuestion['key'], number>>({
    designScore: 0,
    usabilityScore: 0,
    accuracyScore: 0,
    overallScore: 0,
  });
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSetScore = (key: RatingQuestion['key'], value: number) => {
    setScores((prev) => ({ ...prev, [key]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const incomplete = QUESTIONS.some((q) => scores[q.key] < 1);
    if (incomplete) {
      setErrorMessage(
        'กรุณาให้คะแนนความพึงพอใจแบบดาวให้ครบทั้ง 4 หัวข้อก่อนส่งแบบประเมิน'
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
          ความคิดเห็นของคุณจะถูกนำไปใช้ปรับปรุงข้อมูลเมนู คำแนะนำ และประสบการณ์การใช้งานให้ดียิ่งขึ้น
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 sm:p-8 space-y-6"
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

        <div className="divide-y divide-[#EDE3D2]">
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
                      : 'ยังไม่ได้ให้คะแนน'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#EDE3D2] space-y-2">
          <label
            htmlFor="survey-comment"
            className="block font-display text-base font-bold text-[#1E241E]"
          >
            ความคิดเห็นและข้อเสนอแนะเพิ่มเติม
          </label>
          <textarea
            id="survey-comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="เช่น อยากให้เพิ่มเมนูอาหารเช้าแบบไทย หรือเพิ่มข้อมูลสารอาหารชนิดใดเพิ่มเติม..."
            className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DED2BE] text-[#1E241E] placeholder:text-[#8E968E] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-transparent text-sm sm:text-base resize-y"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[50px] px-6 py-3.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-semibold text-base transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>ส่งแบบประเมินความพึงพอใจ</span>
        </button>
      </form>
    </div>
  );
}
