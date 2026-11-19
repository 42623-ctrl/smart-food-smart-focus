import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Brain,
  Candy,
  Droplet,
  Flame,
  HeartPulse,
  Sparkles,
  Wheat,
} from 'lucide-react';
import {
  calculateDailyTargets,
  NUTRITION_TOPICS,
} from '../../data/database';
import { NutrientTopicId, UserProfile } from '../../types/nutrition';

interface NutritionScreenProps {
  userProfile: UserProfile;
}

const TOPIC_ICONS: Record<NutrientTopicId, typeof Flame> = {
  protein: HeartPulse,
  carbs: Wheat,
  fat: Droplet,
  vitamin: Sparkles,
  mineral: Brain,
  sugar: Candy,
};

export function NutritionScreen({ userProfile }: NutritionScreenProps) {
  const [activeTopicId, setActiveTopicId] = useState<NutrientTopicId>('protein');
  const [sugarPreviewGrams, setSugarPreviewGrams] = useState<number>(16);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <header className="space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
          คลังความรู้โภชนาการเพื่อสมอง
        </h2>
        <p className="text-sm sm:text-base text-[#5C665C]">
          เข้าใจหน้าที่ของสารอาหารหลักทั้ง 6 ชนิดต่อร่างกายและสมองด้วยภาษาที่อ่านง่ายสำหรับวัยเรียน
        </p>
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
          return (
            <button
              key={topic.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTopicId(topic.id)}
              className={`min-h-[52px] px-3.5 py-3 rounded-2xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                isSelected
                  ? 'bg-[#EA580C] border-[#EA580C] text-white font-semibold shadow-sm'
                  : 'bg-[#FFFDF8] border-[#EDE3D2] text-[#1E241E] hover:border-[#FDBA74] hover:bg-[#FFF6EB]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-sm truncate">
                {topic.titleTh.split(' (')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Topic Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className="lg:col-span-8 bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 border-b border-[#EDE3D2] pb-5">
            <h3 className="font-display text-2xl font-bold text-[#1E241E]">
              {activeTopic.titleTh}
            </h3>
            <p className="text-base font-medium text-[#C2410C]">
              {activeTopic.taglineTh}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-[#FAF4E8] border border-[#EDE3D2] space-y-2">
              <h4 className="font-display text-base font-bold text-[#1E241E]">
                หน้าที่ต่อร่างกาย
              </h4>
              <p className="text-sm sm:text-base text-[#4A554A] leading-relaxed">
                {activeTopic.roleInBodyTh}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#E9F7EE] border border-[#C6EAD3] space-y-2">
              <h4 className="font-display text-base font-bold text-[#14532D]">
                หน้าที่ต่อการทำงานของสมอง
              </h4>
              <p className="text-sm sm:text-base text-[#1E4D2B] leading-relaxed">
                {activeTopic.roleInBrainTh}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-display text-base font-bold text-[#1E241E]">
              ปริมาณแนะนำต่อวัน
            </h4>
            <p className="text-sm sm:text-base text-[#4A554A] leading-relaxed">
              {activeTopic.dailyGuidelineTh}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-display text-base font-bold text-[#1E241E]">
              แหล่งอาหารแนะนำสำหรับวัยเรียน
            </h4>
            <ul className="space-y-1.5 text-sm sm:text-base text-[#4A554A] list-disc list-inside">
              {activeTopic.foodSourcesTh.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
            <div className="text-sm text-[#7C2D12] leading-relaxed">
              <span className="font-semibold">ข้อควรระวังในการเลือกกิน: </span>
              {activeTopic.cautionTh}
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-[#5C665C] pt-2 border-t border-[#EDE3D2]">
            <BookOpenCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
            <span>แหล่งข้อมูลอ้างอิง: {activeTopic.sourceRef}</span>
          </div>
        </article>

        {/* Right Side: Personalized Daily Summary + Interactive Sugar Teaspoon Converter */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 sm:p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              เกณฑ์แนะนำรายวันของคุณ
            </h3>
            <p className="text-xs text-[#5C665C]">
              คำนวณสำหรับ {userProfile.name} ({targets.ageGroupLabel})
            </p>

            <dl className="space-y-2.5 text-sm border-t border-[#EDE3D2] pt-3">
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

          {/* Sugar Teaspoon Visualizer */}
          <div className="bg-[#FFF0E0] rounded-3xl border border-[#FBD3AE] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                ทดลองคำนวณน้ำตาลเป็นช้อนชา
              </h3>
              <p className="text-xs text-[#5C665C] mt-1">
                อ่านฉลากโภชนาการข้างขวดหรือซองขนม แล้วเลื่อนเพื่อดูว่าเท่ากับกี่ช้อนชา (4 ก. = 1 ช้อนชา)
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
                  : 'bg-white border-[#FBD3AE] text-[#1E241E]'
              }`}
            >
              <p className="font-numeric text-xl font-bold tabular-nums">
                = {sugarTeaspoons} ช้อนชา
              </p>
              <p className="text-xs mt-1 leading-relaxed">
                {sugarOverLimit
                  ? `เกินเกณฑ์แนะนำต่อวัน (6 ช้อนชา หรือ ${targets.sugarMaxG} ก.) แนะนำให้ลดความหวานหรือแบ่งรับประทาน`
                  : `อยู่ในเกณฑ์ไม่เกิน ${targets.sugarMaxG} กรัม/วัน เมื่อรวมกับอาหารมื้ออื่น`}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
