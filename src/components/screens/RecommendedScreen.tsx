import { useMemo } from 'react';
import { ArrowRight, CalendarDays, Dices, Plus, Sparkles } from 'lucide-react';
import {
  calculateDailyTargets,
  FOOD_CATEGORIES,
  FOOD_MENUS,
  GOAL_OPTIONS,
} from '../../data/database';
import { FoodMenu, GoalType, UserProfile } from '../../types/nutrition';
import { FoodImage } from '../FoodImage';
import { MascotCompanion } from '../Mascot';

interface RecommendedScreenProps {
  userProfile: UserProfile;
  onSelectGoal: (goal: GoalType) => void;
  onSelectMenu: (menu: FoodMenu) => void;
  onOpenPlanner: () => void;
  onOpenRandomizer: () => void;
  onQuickLogMenu: (menu: FoodMenu) => void;
}

export function RecommendedScreen({
  userProfile,
  onSelectGoal,
  onSelectMenu,
  onOpenPlanner,
  onOpenRandomizer,
  onQuickLogMenu,
}: RecommendedScreenProps) {
  const activeGoal =
    GOAL_OPTIONS.find((g) => g.id === userProfile.activeGoal) ?? GOAL_OPTIONS[0];

  const targets = useMemo(
    () =>
      calculateDailyTargets(
        userProfile.age,
        userProfile.gender,
        userProfile.activeGoal
      ),
    [userProfile]
  );

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of FOOD_CATEGORIES) {
      map[c.id] = c.nameTh;
    }
    return map;
  }, []);

  const recommendedMenus = useMemo(() => {
    return [...FOOD_MENUS].sort((a, b) => {
      const aIndex = a.targetGoals.indexOf(userProfile.activeGoal);
      const bIndex = b.targetGoals.indexOf(userProfile.activeGoal);
      return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
    });
  }, [userProfile.activeGoal]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      {/* Personalization Header */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF3E3] via-[#FFF8EE] to-[#ECFDF5] border border-[#FED7AA] p-5 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#9A3412]">
              <Sparkles className="w-4 h-4" />
              <span>เมนูแนะนำรายบุคคล · {targets.ageGroupLabel}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
              เมนูแนะนำสำหรับเป้าหมาย &ldquo;{activeGoal.titleTh}&rdquo;
            </h2>
            <p className="text-sm text-[#4A554A] max-w-2xl">
              แนวทางโภชนาการ: {activeGoal.nutritionFocusTh}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenRandomizer}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-4 h-4" />
              <span>สุ่มเมนูแนะนำ</span>
            </button>
            <button
              type="button"
              onClick={onOpenPlanner}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarDays className="w-4 h-4" />
              <span>ดูแผนอาหาร 7 วัน</span>
            </button>
          </div>
        </div>

        {/* Interactive Goal Switcher */}
        <div
          className="flex flex-wrap items-center gap-2 pt-1"
          role="tablist"
          aria-label="เปลี่ยนเป้าหมายเพื่อดูเมนูแนะนำ"
        >
          {GOAL_OPTIONS.map((goal) => {
            const isSelected = goal.id === userProfile.activeGoal;
            return (
              <button
                key={goal.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectGoal(goal.id)}
                className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#EA580C] text-white font-semibold shadow-sm'
                    : 'bg-white/90 text-[#4A554A] hover:bg-white border border-[#FED7AA]'
                }`}
              >
                {goal.titleTh}
              </button>
            );
          })}
        </div>
      </section>

      {/* Non-judgmental Health Framing Companion */}
      <MascotCompanion
        mood="recommend"
        tone="green"
        title="เลือกกินอย่างสมดุล ไม่ต้องกดดันตัวเอง"
        message="ทุกเมนูในรายการเน้นความหลากหลายของสารอาหารในชีวิตประจำวัน ไม่ได้แบ่งแยกอาหารดีหรืออาหารไม่ดี สามารถสลับทานกับมื้อโปรดและดื่มน้ำเปล่าควบคู่กันได้เลย"
      />

      {/* Recommended List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {recommendedMenus.map((menu, index) => {
          const isTopPick = menu.targetGoals[0] === userProfile.activeGoal;
          return (
            <article
              key={menu.id}
              className="card-cute overflow-hidden flex flex-col sm:flex-row items-stretch hover:shadow-md transition-shadow"
            >
              <div className="sm:w-44 md:w-48 shrink-0">
                <FoodImage
                  src={menu.imageUrl}
                  alt={menu.nameTh}
                  aspectClass="aspect-[4/3] sm:aspect-auto sm:h-full"
                  className="w-full h-full"
                />
              </div>

              <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C665C] tabular-nums">
                    <span className="font-semibold text-[#166534]">
                      {isTopPick
                        ? `แนะนำอันดับต้น (${index + 1})`
                        : `ลำดับที่ ${index + 1}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>หมวด{categoryMap[menu.categoryId]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{menu.nutrition.calories} kcal</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#1E241E] leading-snug">
                    {menu.nameTh}
                  </h3>

                  <p className="text-xs font-medium text-[#C2410C]">
                    {menu.shortTags.join(' · ')}
                  </p>

                  <p className="text-sm text-[#4A554A] leading-relaxed">
                    {menu.goalReasons[userProfile.activeGoal]}
                  </p>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1E4D3]">
                  <span className="text-xs text-[#5C665C] tabular-nums">
                    โปรตีน {menu.nutrition.proteinG} ก. · น้ำตาล{' '}
                    {menu.nutrition.sugarG} ก.
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickLogMenu(menu)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#86EFAC] text-[#166534] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>บันทึก</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectMenu(menu)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>รายละเอียด</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
