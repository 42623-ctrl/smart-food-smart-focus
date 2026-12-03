import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Brain,
  Candy,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CupSoda,
  Droplet,
  Flame,
  Gamepad2,
  HeartPulse,
  RotateCcw,
  Sparkles,
  Wheat,
} from 'lucide-react';
import {
  calculateDailyTargets,
  NUTRITION_TOPICS,
} from '../../data/database';
import {
  EVERYDAY_BEVERAGES,
  NUTRIENT_MATCH_PAIRS,
  NUTRITION_QUIZ_QUESTIONS,
} from '../../data/gamification';
import {
  GamificationState,
  NutrientTopicId,
  QuizHistoryEntry,
  UserProfile,
} from '../../types/nutrition';
import { getTodayISO } from '../../utils/storage';
import { Mascot } from '../Mascot';

interface NutritionScreenProps {
  userProfile: UserProfile;
  gamification: GamificationState;
  onExploreTopic: (topicId: NutrientTopicId) => void;
  onCompleteQuiz: (entry: QuizHistoryEntry) => void;
}

const TOPIC_ICONS: Record<NutrientTopicId, typeof Flame> = {
  protein: HeartPulse,
  carbs: Wheat,
  fat: Droplet,
  vitamin: Sparkles,
  mineral: Brain,
  sugar: Candy,
};

type MiniGameMode = 'quiz' | 'sugar_game' | 'match_game';

interface SugarRound {
  beverageId: string;
  nameTh: string;
  servingLabel: string;
  actualSugarG: number;
  actualTsp: number;
  tipTh: string;
  optionsTsp: number[];
}

function buildSugarRounds(): SugarRound[] {
  const candidates = EVERYDAY_BEVERAGES.filter((b) => b.id !== 'plain-water');
  return candidates.slice(0, 4).map((b) => {
    const actualTsp = Number((b.sugarG / 4).toFixed(1));
    const distractors = [1.5, 3, 4.5, 5, 6, 8, 9, 11].filter(
      (v) => Math.abs(v - actualTsp) >= 1.2
    );
    const picked = distractors.slice(0, 3);
    const optionsTsp = [...picked, actualTsp].sort((a, bVal) => a - bVal);
    return {
      beverageId: b.id,
      nameTh: b.nameTh,
      servingLabel: b.servingLabel,
      actualSugarG: b.sugarG,
      actualTsp,
      tipTh: b.tipTh,
      optionsTsp,
    };
  });
}

export function NutritionScreen({
  userProfile,
  gamification,
  onExploreTopic,
  onCompleteQuiz,
}: NutritionScreenProps) {
  const [activeTopicId, setActiveTopicId] = useState<NutrientTopicId>('protein');
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [sugarPreviewGrams, setSugarPreviewGrams] = useState<number>(16);

  // Mini-game states
  const [gameMode, setGameMode] = useState<MiniGameMode>('quiz');

  // Mode 1: Daily Nutrition Quiz
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelectedOpt, setQuizSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Mode 2: Guess Beverage Sugar
  const sugarRounds = useMemo(() => buildSugarRounds(), []);
  const [sugarIndex, setSugarIndex] = useState(0);
  const [sugarSelectedTsp, setSugarSelectedTsp] = useState<number | null>(null);
  const [sugarScore, setSugarScore] = useState(0);
  const [sugarFinished, setSugarFinished] = useState(false);

  // Mode 3: Nutrient Match Game
  const shuffledBenefits = useMemo(() => {
    return [...NUTRIENT_MATCH_PAIRS].sort((a, b) =>
      a.benefitTh.localeCompare(b.benefitTh, 'th')
    );
  }, []);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchErrorPair, setMatchErrorPair] = useState<string | null>(null);

  useEffect(() => {
    onExploreTopic(activeTopicId);
  }, [activeTopicId, onExploreTopic]);

  const activeTopic =
    NUTRITION_TOPICS.find((t) => t.id === activeTopicId) ?? NUTRITION_TOPICS[0];

  const targets = useMemo(
    () =>
      calculateDailyTargets(
        userProfile.age,
        userProfile.gender,
        userProfile.activeGoal
      ),
    [userProfile]
  );

  const sugarTeaspoons = (sugarPreviewGrams / 4).toFixed(1);
  const sugarOverLimit = sugarPreviewGrams > targets.sugarMaxG;

  // Quiz handlers
  const currentQuestion = NUTRITION_QUIZ_QUESTIONS[quizIndex];
  const handleAnswerQuiz = (optIndex: number) => {
    if (quizSelectedOpt !== null) return;
    setQuizSelectedOpt(optIndex);
    if (optIndex === currentQuestion.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex + 1 < NUTRITION_QUIZ_QUESTIONS.length) {
      setQuizIndex((i) => i + 1);
      setQuizSelectedOpt(null);
    } else {
      setQuizFinished(true);
      onCompleteQuiz({
        id: `quiz_${Date.now()}`,
        dateISO: getTodayISO(),
        mode: 'quiz',
        score: quizScore,
        total: NUTRITION_QUIZ_QUESTIONS.length,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  // Sugar Game handlers
  const currentSugarRound = sugarRounds[sugarIndex];
  const handleSelectSugarTsp = (tsp: number) => {
    if (sugarSelectedTsp !== null) return;
    setSugarSelectedTsp(tsp);
    if (tsp === currentSugarRound.actualTsp) {
      setSugarScore((s) => s + 1);
    }
  };

  const handleNextSugarRound = () => {
    if (sugarIndex + 1 < sugarRounds.length) {
      setSugarIndex((i) => i + 1);
      setSugarSelectedTsp(null);
    } else {
      setSugarFinished(true);
      onCompleteQuiz({
        id: `sugar_${Date.now()}`,
        dateISO: getTodayISO(),
        mode: 'sugar_game',
        score: sugarScore,
        total: sugarRounds.length,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const resetSugarGame = () => {
    setSugarIndex(0);
    setSugarSelectedTsp(null);
    setSugarScore(0);
    setSugarFinished(false);
  };

  // Match Game handlers
  const handleClickRightBenefit = (benefitPairId: string) => {
    if (!selectedLeftId || matchedIds.includes(benefitPairId)) return;
    if (selectedLeftId === benefitPairId) {
      const nextMatched = [...matchedIds, benefitPairId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setMatchErrorPair(null);
      if (nextMatched.length === NUTRIENT_MATCH_PAIRS.length) {
        const finalScore = Math.max(
          1,
          NUTRIENT_MATCH_PAIRS.length - Math.min(3, matchMistakes)
        );
        onCompleteQuiz({
          id: `match_${Date.now()}`,
          dateISO: getTodayISO(),
          mode: 'match_game',
          score: finalScore,
          total: NUTRIENT_MATCH_PAIRS.length,
          createdAt: new Date().toISOString(),
        });
      }
    } else {
      setMatchMistakes((m) => m + 1);
      setMatchErrorPair(benefitPairId);
      setTimeout(() => setMatchErrorPair(null), 650);
    }
  };

  const resetMatchGame = () => {
    setSelectedLeftId(null);
    setMatchedIds([]);
    setMatchMistakes(0);
    setMatchErrorPair(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
            ความรู้โภชนาการและมินิเกมเพื่อสมอง
          </h2>
          <p className="text-sm sm:text-base text-[#5C665C]">
            เข้าใจสารอาหารหลัก เครื่องดื่มในชีวิตประจำวัน และร่วมเล่นเกมสะสมคะแนนภารกิจ
          </p>
        </div>
        <span className="font-numeric text-xs sm:text-sm font-semibold text-[#166534] tabular-nums">
          สำรวจแล้ว {gamification.exploredTopics.length} / {NUTRITION_TOPICS.length} หมวด
        </span>
      </header>

      {/* 6 Nutrient Tabs */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        role="tablist"
        aria-label="เลือกหมวดสารอาหาร"
      >
        {NUTRITION_TOPICS.map((topic) => {
          const Icon = TOPIC_ICONS[topic.id];
          const isSelected = topic.id === activeTopicId;
          const explored = gamification.exploredTopics.includes(topic.id);
          return (
            <button
              key={topic.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveTopicId(topic.id);
                setShowMoreDetails(false);
              }}
              className={`min-h-[54px] px-3.5 py-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                isSelected
                  ? 'bg-[#EA580C] border-[#EA580C] text-white font-semibold shadow-sm'
                  : 'bg-white border-[#F1E4D3] text-[#1E241E] hover:border-[#FDBA74] hover:bg-[#FFF6EB]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <div className="min-w-0">
                <span className="text-sm block truncate">
                  {topic.titleTh.split(' (')[0]}
                </span>
                {explored && !isSelected && (
                  <span className="text-[10px] text-[#16A34A] font-medium block">
                    อ่านแล้ว
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Topic Visual Card + Thai DRI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className="lg:col-span-8 card-cute p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-[#F1E4D3]">
            <NutrientIllustration topicId={activeTopic.id} />
            <div className="space-y-1.5 flex-1">
              <h3 className="font-display text-2xl font-bold text-[#1E241E]">
                {activeTopic.titleTh}
              </h3>
              <p className="text-sm sm:text-base font-medium text-[#C2410C]">
                {activeTopic.taglineTh}
              </p>
              <p className="text-sm sm:text-base text-[#1E4D2B] bg-[#ECFDF5] border border-[#BBF7D0] rounded-2xl px-4 py-2.5 mt-2">
                สรุปสำคัญ: {activeTopic.summaryBulletTh}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF4E8] border border-[#F1E4D3] space-y-1.5">
              <h4 className="font-display text-base font-bold text-[#1E241E]">
                หน้าที่ต่อร่างกาย
              </h4>
              <p className="text-sm text-[#4A554A] leading-relaxed">
                {activeTopic.roleInBodyTh}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] space-y-1.5">
              <h4 className="font-display text-base font-bold text-[#14532D]">
                หน้าที่ต่อสมองและสมาธิ
              </h4>
              <p className="text-sm text-[#1E4D2B] leading-relaxed">
                {activeTopic.roleInBrainTh}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-display text-base font-bold text-[#1E241E]">
              ปริมาณแนะนำต่อวัน (Thai DRI)
            </h4>
            <p className="text-sm sm:text-base text-[#4A554A] leading-relaxed">
              {activeTopic.dailyGuidelineTh}
            </p>
          </div>

          {/* Expandable Deeper Details */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowMoreDetails((prev) => !prev)}
              aria-expanded={showMoreDetails}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFF5EA] hover:bg-[#FFEDD5] border border-[#FED7AA] text-[#9A3412] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              {showMoreDetails ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>ซ่อนข้อมูลโภชนาการเพิ่มเติม</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>ดูข้อมูลโภชนาการเพิ่มเติม (แหล่งอาหารและข้อควรระวัง)</span>
                </>
              )}
            </button>

            {showMoreDetails && (
              <div className="mt-4 space-y-4 pt-4 border-t border-[#F1E4D3] animate-pop-in">
                <div className="space-y-2">
                  <h4 className="font-display text-base font-bold text-[#1E241E]">
                    แหล่งอาหารแนะนำสำหรับวัยเรียน
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#4A554A] list-disc list-inside">
                    {activeTopic.foodSourcesTh.map((src) => (
                      <li key={src}>{src}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
                  <div className="text-sm text-[#7C2D12] leading-relaxed">
                    <span className="font-semibold">ข้อควรรู้ในการเลือกกิน: </span>
                    {activeTopic.cautionTh}
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-[#5C665C]">
                  <BookOpenCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                  <span>แหล่งข้อมูลอ้างอิง: {activeTopic.sourceRef}</span>
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Right Side: Personalized Daily Summary + Sugar Teaspoon Converter */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="card-cute p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              เกณฑ์แนะนำรายวันของคุณ
            </h3>
            <p className="text-xs text-[#5C665C]">
              คำนวณสำหรับ {userProfile.name} ({targets.ageGroupLabel})
            </p>

            <dl className="space-y-2.5 text-sm border-t border-[#F1E4D3] pt-3">
              <div className="flex justify-between">
                <dt className="text-[#4A554A]">พลังงาน</dt>
                <dd className="font-numeric font-bold text-[#1E241E] tabular-nums">
                  {targets.calories.toLocaleString()} kcal
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A554A]">โปรตีน</dt>
                <dd className="font-numeric font-bold text-[#166534] tabular-nums">
                  {targets.proteinG} กรัม
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A554A]">คาร์โบไฮเดรต</dt>
                <dd className="font-numeric font-bold text-[#C2410C] tabular-nums">
                  {targets.carbsG} กรัม
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A554A]">ไขมันรวม</dt>
                <dd className="font-numeric font-bold text-[#1E241E] tabular-nums">
                  {targets.fatG} กรัม
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A554A]">น้ำตาลไม่เกิน</dt>
                <dd className="font-numeric font-bold text-[#9A3412] tabular-nums">
                  {targets.sugarMaxG} กรัม (6 ช้อนชา)
                </dd>
              </div>
            </dl>
          </div>

          {/* Sugar Teaspoon Converter */}
          <div className="bg-[#FFF5EA] rounded-3xl border border-[#FED7AA] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                แปลงน้ำตาลเป็นช้อนชา
              </h3>
              <p className="text-xs text-[#5C665C] mt-1">
                อ่านฉลากโภชนาการข้างขวดหรือซองขนม แล้วเลื่อนเพื่อดูจำนวนช้อนชา (4 กรัม = 1 ช้อนชา)
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold">
                <label htmlFor="sugar-slider" className="text-[#1E241E]">
                  ปริมาณน้ำตาลบนฉลาก
                </label>
                <span className="font-numeric text-[#C2410C] tabular-nums">
                  {sugarPreviewGrams} กรัม
                </span>
              </div>
              <input
                id="sugar-slider"
                type="range"
                min={0}
                max={48}
                step={2}
                value={sugarPreviewGrams}
                onChange={(e) => setSugarPreviewGrams(Number(e.target.value))}
                className="w-full accent-[#EA580C] cursor-pointer"
              />
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                sugarOverLimit
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-white border-[#FED7AA] text-[#1E241E]'
              }`}
            >
              <p className="font-numeric text-xl font-bold tabular-nums">
                = {sugarTeaspoons} ช้อนชา
              </p>
              <p className="text-xs mt-1 leading-relaxed">
                {sugarOverLimit
                  ? `เกินเกณฑ์แนะนำต่อวัน (6 ช้อนชา หรือ ${targets.sugarMaxG} ก.) แนะนำเลือกสูตรหวานน้อย`
                  : `อยู่ในเกณฑ์ไม่เกิน ${targets.sugarMaxG} กรัม/วัน เมื่อรวมกับมื้ออื่น`}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Everyday Beverages Sugar Comparison */}
      <section className="card-cute p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF5EA] text-[#EA580C] flex items-center justify-center shrink-0">
              <CupSoda className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E241E]">
                เปรียบเทียบน้ำตาลในเครื่องดื่มรอบตัววัยเรียน
              </h3>
              <p className="text-xs sm:text-sm text-[#5C665C]">
                เกณฑ์แนะนำจาก WHO &amp; กรมอนามัย: ไม่ควรเกิน 6 ช้อนชา (24 กรัม) ต่อวัน
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EVERYDAY_BEVERAGES.map((bev) => {
            const tsp = Number((bev.sugarG / 4).toFixed(1));
            const pctOfDaily = Math.min(100, Math.round((bev.sugarG / 24) * 100));
            const isOver = bev.sugarG > 24;
            return (
              <div
                key={bev.id}
                className="p-4 rounded-2xl bg-[#FAF4E8]/70 border border-[#F1E4D3] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#1E241E]">
                      {bev.nameTh}
                    </h4>
                    <span className="text-xs text-[#5C665C] shrink-0">
                      {bev.calories} kcal
                    </span>
                  </div>
                  <p className="text-xs text-[#5C665C]">{bev.servingLabel}</p>

                  <div className="pt-1">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span
                        className={`font-numeric font-bold tabular-nums ${
                          isOver
                            ? 'text-[#DC2626]'
                            : bev.sugarG === 0
                            ? 'text-[#16A34A]'
                            : 'text-[#C2410C]'
                        }`}
                      >
                        น้ำตาล {bev.sugarG} ก. ({tsp} ช้อนชา)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFE5D5] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isOver
                            ? 'bg-[#EF4444]'
                            : bev.sugarG === 0
                            ? 'bg-[#16A34A]'
                            : 'bg-[#F59E0B]'
                        }`}
                        style={{ width: `${pctOfDaily}%` }}
                      />
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#4A554A] leading-relaxed">
                  {bev.tipTh}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Quiz & Mini-Games Section */}
      <section className="rounded-3xl bg-gradient-to-br from-[#ECFDF5] via-[#FFFFFF] to-[#FFF5EA] border border-[#BBF7D0] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#1E241E]">
                มินิเกม &amp; แบบทดสอบโภชนาการ
              </h3>
              <p className="text-xs sm:text-sm text-[#5C665C]">
                เล่นให้จบ 1 รอบเพื่อรับภารกิจประจำวัน (+30 แต้ม) และปลดล็อกเหรียญตรา
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="เลือกโหมดมินิเกม"
          >
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'quiz'}
              onClick={() => setGameMode('quiz')}
              className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                gameMode === 'quiz'
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-white border border-[#DED2BE] text-[#4A554A]'
              }`}
            >
              ควิซประจำวัน
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'sugar_game'}
              onClick={() => setGameMode('sugar_game')}
              className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                gameMode === 'sugar_game'
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-white border border-[#DED2BE] text-[#4A554A]'
              }`}
            >
              ทายน้ำตาลในเครื่องดื่ม
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'match_game'}
              onClick={() => setGameMode('match_game')}
              className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                gameMode === 'match_game'
                  ? 'bg-[#EA580C] text-white'
                  : 'bg-white border border-[#DED2BE] text-[#4A554A]'
              }`}
            >
              จับคู่สารอาหาร
            </button>
          </div>
        </div>

        {/* Mode 1: Daily Quiz */}
        {gameMode === 'quiz' && (
          <div className="bg-white rounded-3xl border border-[#F1E4D3] p-5 sm:p-6 space-y-5">
            {!quizFinished ? (
              <>
                <div className="flex items-center justify-between text-xs sm:text-sm text-[#5C665C]">
                  <span className="font-semibold text-[#C2410C]">
                    คำถามข้อที่ {quizIndex + 1} / {NUTRITION_QUIZ_QUESTIONS.length}
                  </span>
                  <span className="font-numeric font-semibold text-[#166534] tabular-nums">
                    คะแนนปัจจุบัน: {quizScore}
                  </span>
                </div>

                <h4 className="font-display text-lg font-bold text-[#1E241E] leading-snug">
                  {currentQuestion.questionTh}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const answered = quizSelectedOpt !== null;
                    const isPicked = quizSelectedOpt === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let cls =
                      'bg-[#FAF4E8] border-[#F1E4D3] text-[#1E241E] hover:border-[#EA580C]';
                    if (answered) {
                      if (isCorrect) {
                        cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] font-semibold';
                      } else if (isPicked) {
                        cls = 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]';
                      } else {
                        cls = 'bg-white border-[#F1E4D3] text-[#8E968E]';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleAnswerQuiz(idx)}
                        className={`min-h-[48px] px-4 py-3 rounded-2xl border text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSelectedOpt !== null && (
                  <div className="p-4 rounded-2xl bg-[#FFF5EA] border border-[#FED7AA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
                    <div className="flex items-start gap-3">
                      <Mascot
                        mood={
                          quizSelectedOpt === currentQuestion.correctIndex
                            ? 'happy'
                            : 'encourage'
                        }
                        size="sm"
                      />
                      <div className="space-y-1 text-xs sm:text-sm text-[#4A554A]">
                        <p className="font-bold text-[#1E241E]">
                          {quizSelectedOpt === currentQuestion.correctIndex
                            ? 'ถูกต้องเลย! เก่งมาก'
                            : 'เกือบถูกแล้ว มาดูคำอธิบายกันนะ'}
                        </p>
                        <p>{currentQuestion.explanationTh}</p>
                        <p className="text-[11px] text-[#78716C]">
                          อ้างอิง: {currentQuestion.sourceRef}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {quizIndex + 1 < NUTRITION_QUIZ_QUESTIONS.length
                        ? 'ข้อถัดไป'
                        : 'ดูสรุปคะแนน'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-4 flex flex-col items-center text-center space-y-4 animate-pop-in">
                <Mascot mood="happy" size="lg" />
                <div>
                  <p className="font-display text-2xl font-bold text-[#14532D]">
                    ทำแบบทดสอบจบแล้ว! ได้ {quizScore} / {NUTRITION_QUIZ_QUESTIONS.length} คะแนน
                  </p>
                  <p className="text-sm text-[#4A554A] mt-1">
                    บันทึกผลลงสถิติและนับความสำเร็จภารกิจประจำวันเรียบร้อยแล้ว
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>เล่นควิซอีกครั้ง</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: Guess Beverage Sugar */}
        {gameMode === 'sugar_game' && (
          <div className="bg-white rounded-3xl border border-[#F1E4D3] p-5 sm:p-6 space-y-5">
            {!sugarFinished ? (
              <>
                <div className="flex items-center justify-between text-xs sm:text-sm text-[#5C665C]">
                  <span className="font-semibold text-[#C2410C]">
                    เครื่องดื่มที่ {sugarIndex + 1} / {sugarRounds.length}
                  </span>
                  <span className="font-numeric font-semibold text-[#166534] tabular-nums">
                    ตอบถูก: {sugarScore}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-[#5C665C]">
                    ลองทายดูสิว่าเครื่องดื่มนี้มีน้ำตาลประมาณกี่ช้อนชา? (4 กรัม = 1 ช้อนชา)
                  </p>
                  <h4 className="font-display text-xl font-bold text-[#1E241E] mt-1">
                    {currentSugarRound.nameTh}{' '}
                    <span className="text-sm font-normal text-[#5C665C]">
                      ({currentSugarRound.servingLabel})
                    </span>
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {currentSugarRound.optionsTsp.map((tsp) => {
                    const answered = sugarSelectedTsp !== null;
                    const isPicked = sugarSelectedTsp === tsp;
                    const isCorrect = tsp === currentSugarRound.actualTsp;
                    let cls =
                      'bg-[#FAF4E8] border-[#F1E4D3] text-[#1E241E] hover:border-[#EA580C]';
                    if (answered) {
                      if (isCorrect) {
                        cls = 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] font-bold';
                      } else if (isPicked) {
                        cls = 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]';
                      }
                    }
                    return (
                      <button
                        key={tsp}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectSugarTsp(tsp)}
                        className={`min-h-[52px] px-3 py-3 rounded-2xl border font-numeric text-base font-semibold transition-colors cursor-pointer disabled:cursor-default tabular-nums ${cls}`}
                      >
                        {tsp} ช้อนชา
                      </button>
                    );
                  })}
                </div>

                {sugarSelectedTsp !== null && (
                  <div className="p-4 rounded-2xl bg-[#FFF5EA] border border-[#FED7AA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
                    <div className="flex items-start gap-3">
                      <Mascot
                        mood={
                          sugarSelectedTsp === currentSugarRound.actualTsp
                            ? 'happy'
                            : 'encourage'
                        }
                        size="sm"
                      />
                      <div className="text-xs sm:text-sm text-[#4A554A] space-y-1">
                        <p className="font-bold text-[#1E241E]">
                          คำตอบคือ {currentSugarRound.actualTsp} ช้อนชา (น้ำตาล{' '}
                          {currentSugarRound.actualSugarG} กรัม)
                        </p>
                        <p>{currentSugarRound.tipTh}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextSugarRound}
                      className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {sugarIndex + 1 < sugarRounds.length
                        ? 'ข้อถัดไป'
                        : 'สรุปคะแนน'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-4 flex flex-col items-center text-center space-y-4 animate-pop-in">
                <Mascot mood="happy" size="lg" />
                <div>
                  <p className="font-display text-2xl font-bold text-[#14532D]">
                    ทายปริมาณน้ำตาลสำเร็จ! ได้ {sugarScore} / {sugarRounds.length} คะแนน
                  </p>
                  <p className="text-sm text-[#4A554A] mt-1">
                    การอ่านฉลากโภชนาการก่อนซื้อเครื่องดื่มช่วยให้คุมน้ำตาลไม่เกิน 6 ช้อนชา/วันได้ง่ายขึ้น
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetSugarGame}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>เล่นอีกครั้ง</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mode 3: Nutrient Match Game */}
        {gameMode === 'match_game' && (
          <div className="bg-white rounded-3xl border border-[#F1E4D3] p-5 sm:p-6 space-y-5">
            {matchedIds.length < NUTRIENT_MATCH_PAIRS.length ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-[#1E241E]">
                    แตะเลือกสารอาหารฝั่งซ้าย แล้วแตะจับคู่กับประโยชน์ฝั่งขวา
                  </span>
                  <span className="font-numeric font-semibold text-[#166534] tabular-nums">
                    จับคู่แล้ว {matchedIds.length} / {NUTRIENT_MATCH_PAIRS.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    {NUTRIENT_MATCH_PAIRS.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isPicked = selectedLeftId === pair.id;
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={isMatched}
                          onClick={() => setSelectedLeftId(pair.id)}
                          className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left text-sm font-medium transition-all cursor-pointer disabled:cursor-default flex items-center justify-between gap-2 ${
                            isMatched
                              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                              : isPicked
                              ? 'bg-[#FFEDD5] border-[#EA580C] text-[#9A3412] font-semibold'
                              : 'bg-[#FAF4E8] border-[#F1E4D3] text-[#1E241E] hover:border-[#FB923C]'
                          }`}
                        >
                          <span>{pair.nutrientTh}</span>
                          {isMatched && (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {shuffledBenefits.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isErr = matchErrorPair === pair.id;
                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={isMatched || !selectedLeftId}
                          onClick={() => handleClickRightBenefit(pair.id)}
                          className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border text-left text-sm transition-all cursor-pointer disabled:cursor-default ${
                            isMatched
                              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D] font-medium'
                              : isErr
                              ? 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]'
                              : selectedLeftId
                              ? 'bg-white border-[#FDBA74] text-[#1E241E] hover:bg-[#FFF5EA]'
                              : 'bg-white border-[#F1E4D3] text-[#5C665C]'
                          }`}
                        >
                          {pair.benefitTh}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-4 flex flex-col items-center text-center space-y-4 animate-pop-in">
                <Mascot mood="happy" size="lg" />
                <div>
                  <p className="font-display text-2xl font-bold text-[#14532D]">
                    จับคู่สารอาหารครบทั้ง 4 คู่แล้ว!
                  </p>
                  <p className="text-sm text-[#4A554A] mt-1">
                    ตอบพลาด {matchMistakes} ครั้ง · บันทึกภารกิจประจำวันให้คุณเรียบร้อย
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetMatchGame}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>เล่นใหม่อีกครั้ง</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function NutrientIllustration({ topicId }: { topicId: NutrientTopicId }) {
  const bgMap: Record<NutrientTopicId, string> = {
    protein: '#DCFCE7',
    carbs: '#FFEDD5',
    fat: '#FEF3C7',
    vitamin: '#FCE7F3',
    mineral: '#E0F2FE',
    sugar: '#FEE2E2',
  };

  return (
    <div
      className="w-20 h-20 rounded-3xl flex items-center justify-center shrink-0 border border-black/5"
      style={{ backgroundColor: bgMap[topicId] }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none">
        {topicId === 'protein' && (
          <>
            <ellipse cx="32" cy="34" rx="18" ry="21" fill="#FFFDF8" stroke="#16A34A" strokeWidth="2.5" />
            <circle cx="32" cy="38" r="8" fill="#F59E0B" />
            <circle cx="29" cy="35" r="2" fill="#FEF3C7" />
          </>
        )}
        {topicId === 'carbs' && (
          <>
            <path d="M16 40 C16 28, 48 28, 48 40 C48 48, 40 52, 32 52 C24 52, 16 48, 16 40 Z" fill="#FDBA74" stroke="#C2410C" strokeWidth="2.5" />
            <path d="M22 32 C24 22, 40 22, 42 32" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.5" />
          </>
        )}
        {topicId === 'fat' && (
          <>
            <path d="M14 34 C22 20, 42 20, 50 34 C42 48, 22 48, 14 34 Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.5" />
            <circle cx="40" cy="31" r="2.5" fill="#1E241E" />
            <path d="M50 34 L57 27 L57 41 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          </>
        )}
        {topicId === 'vitamin' && (
          <>
            <circle cx="25" cy="38" r="10" fill="#FB7185" stroke="#BE123C" strokeWidth="2" />
            <circle cx="40" cy="36" r="11" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
            <path d="M38 25 C40 19, 46 18, 48 22 C44 25, 41 26, 38 25 Z" fill="#22C55E" />
          </>
        )}
        {topicId === 'mineral' && (
          <>
            <path d="M32 14 C22 26, 18 36, 22 44 C26 51, 38 51, 42 44 C46 36, 42 26, 32 14 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
            <path d="M26 36 C27 41, 30 43, 33 44" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {topicId === 'sugar' && (
          <>
            <rect x="20" y="26" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.5" />
            <path d="M24 22 L40 22" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="28" cy="35" r="2" fill="#EF4444" />
            <circle cx="36" cy="40" r="2" fill="#EF4444" />
          </>
        )}
      </svg>
    </div>
  );
}
