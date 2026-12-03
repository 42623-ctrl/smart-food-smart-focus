import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  Check,
  Dices,
  Droplets,
  Flame,
  HeartHandshake,
  Minus,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  calculateDailyTargets,
  FOOD_CATEGORIES,
  FOOD_MENUS,
  GOAL_OPTIONS,
  HABIT_DEFINITIONS,
  MEAL_SLOT_LABELS,
} from '../../data/database';
import { BADGE_DEFINITIONS, DAILY_MISSIONS } from '../../data/gamification';
import {
  DailyHabitRecord,
  FoodMenu,
  GamificationState,
  GoalType,
  HabitId,
  MascotMood,
  MealLogEntry,
  ScreenId,
  UserProfile,
} from '../../types/nutrition';
import { getTodayISO } from '../../utils/storage';
import { FoodImage } from '../FoodImage';
import { Mascot } from '../Mascot';

interface HomeScreenProps {
  userProfile: UserProfile;
  mealLogs: MealLogEntry[];
  habitRecords: Record<string, DailyHabitRecord>;
  gamification: GamificationState;
  onSelectGoal: (goal: GoalType) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenQuickLog: () => void;
  onOpenRandomizer: () => void;
  onSelectMenu: (menu: FoodMenu) => void;
  onEditMealLog: (entry: MealLogEntry) => void;
  onRemoveMealLog: (logId: string) => void;
  onToggleHabit: (dateISO: string, habitId: HabitId) => void;
  onAdjustWater: (dateISO: string, delta: number) => void;
}

const GOAL_ICONS: Record<GoalType, typeof Target> = {
  focus: Target,
  brain_support: Brain,
  healthy_choice: HeartHandshake,
};

export function HomeScreen({
  userProfile,
  mealLogs,
  habitRecords,
  gamification,
  onSelectGoal,
  onNavigate,
  onOpenQuickLog,
  onOpenRandomizer,
  onSelectMenu,
  onEditMealLog,
  onRemoveMealLog,
  onToggleHabit,
  onAdjustWater,
}: HomeScreenProps) {
  const todayISO = getTodayISO();
  const [showAllHabits, setShowAllHabits] = useState(false);

  const targets = useMemo(
    () =>
      calculateDailyTargets(
        userProfile.age,
        userProfile.gender,
        userProfile.activeGoal
      ),
    [userProfile]
  );

  const todaysMeals = useMemo(
    () => mealLogs.filter((entry) => entry.dateISO === todayISO),
    [mealLogs, todayISO]
  );

  const dailyTotals = useMemo(() => {
    return todaysMeals.reduce(
      (acc, item) => ({
        calories: acc.calories + item.nutrition.calories,
        proteinG: acc.proteinG + item.nutrition.proteinG,
        carbsG: acc.carbsG + item.nutrition.carbsG,
        fatG: acc.fatG + item.nutrition.fatG,
        sugarG: acc.sugarG + item.nutrition.sugarG,
        fiberG: acc.fiberG + item.nutrition.fiberG,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sugarG: 0, fiberG: 0 }
    );
  }, [todaysMeals]);

  const caloriePercent = Math.min(
    100,
    Math.round((dailyTotals.calories / targets.calories) * 100)
  );
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (caloriePercent / 100) * ringCircumference;

  const todayHabits = habitRecords[todayISO] ?? {
    dateISO: todayISO,
    completedHabits: [] as HabitId[],
    waterGlasses: 0,
  };

  const completedMissionsToday =
    gamification.completedMissionsByDate[todayISO] ?? [];

  // Dynamic Mascot mood based on today's activity
  const mascotState: { mood: MascotMood; speech: string } = useMemo(() => {
    if (completedMissionsToday.length >= 2) {
      return {
        mood: 'happy',
        speech: `เก่งมาก! วันนี้คุณทำภารกิจสำเร็จแล้ว ${completedMissionsToday.length}/${DAILY_MISSIONS.length} ข้อ มาเก็บให้ครบกันเลย!`,
      };
    }
    if (todaysMeals.length === 0) {
      return {
        mood: 'encourage',
        speech: 'เริ่มต้นวันดีด้วยมื้ออาหารที่มีประโยชน์ กด "บันทึกอาหารด่วน" หรือ "สุ่มเมนู" ได้เลยนะ',
      };
    }
    return {
      mood: 'greeting',
      speech: `วันนี้อัปเดตแล้ว ${todaysMeals.length} มื้อ ลองแวะทำควิซโภชนาการเพื่อรับคะแนนภารกิจเพิ่มสิ!`,
    };
  }, [completedMissionsToday.length, todaysMeals.length]);

  const activeGoalObj =
    GOAL_OPTIONS.find((g) => g.id === userProfile.activeGoal) ?? GOAL_OPTIONS[0];

  const topRecommendedMenus = useMemo(() => {
    return [...FOOD_MENUS]
      .sort((a, b) => {
        const aIdx = a.targetGoals.indexOf(userProfile.activeGoal);
        const bIdx = b.targetGoals.indexOf(userProfile.activeGoal);
        return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx);
      })
      .slice(0, 3);
  }, [userProfile.activeGoal]);

  const categoryMap = useMemo(
    () => Object.fromEntries(FOOD_CATEGORIES.map((c) => [c.id, c.nameTh])),
    []
  );

  const visibleHabits = showAllHabits
    ? HABIT_DEFINITIONS
    : HABIT_DEFINITIONS.slice(0, 3);

  const unlockedBadgeIds = new Set(
    gamification.unlockedBadges.map((b) => b.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6 sm:space-y-8">
      {/* 1. Welcome & Mascot Companion */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF3E3] via-[#FFF8EE] to-[#ECFDF5] border border-[#FED7AA] p-5 sm:p-7 shadow-[0_8px_28px_-12px_rgba(234,88,12,0.16)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <Mascot mood={mascotState.mood} size="lg" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#9A3412]">
                <span>{targets.ageGroupLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#C2410C]">
                  <Flame className="w-4 h-4 text-[#EA580C]" />
                  ต่อเนื่อง {gamification.streakDays} วัน
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-numeric font-semibold text-[#166534] tabular-nums">
                  {gamification.totalPoints} คะแนน
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
                สวัสดี, {userProfile.name}!
              </h2>

              <p className="text-sm sm:text-base text-[#4A554A] max-w-xl leading-relaxed">
                {mascotState.speech}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FFF5EA] border border-[#FED7AA] text-[#9A3412] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              ดูแผนอาหาร 7 วัน
            </button>
          </div>
        </div>
      </section>

      {/* 2. Daily Status Summary (Calories, Macros, Water, Today's Meals) */}
      <section aria-labelledby="daily-status-heading" className="card-cute p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              id="daily-status-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#1E241E]"
            >
              สรุปสถานะประจำวัน
            </h3>
            <p className="text-xs sm:text-sm text-[#5C665C]">
              เป้าหมายปัจจุบัน: <strong className="text-[#C2410C]">{activeGoalObj.titleTh}</strong> · {targets.referenceNote}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile_stats')}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF4E8] hover:bg-[#FFF0E0] text-[#1E241E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 text-[#EA580C]" />
            <span>ดูสถิติทั้งหมด</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Calorie Ring + Macro Progress Bars */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="#F3EADF"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="#EA580C"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-numeric text-xl font-bold text-[#1E241E] tabular-nums">
                  {Math.round(dailyTotals.calories)}
                </span>
                <span className="text-[11px] text-[#5C665C] tabular-nums">
                  / {targets.calories} kcal
                </span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5">
              <MacroBar
                label="โปรตีน"
                current={dailyTotals.proteinG}
                target={targets.proteinG}
                unit="ก."
                barClass="bg-[#16A34A]"
                textClass="text-[#166534]"
              />
              <MacroBar
                label="คาร์โบไฮเดรต"
                current={dailyTotals.carbsG}
                target={targets.carbsG}
                unit="ก."
                barClass="bg-[#EA580C]"
                textClass="text-[#C2410C]"
              />
              <MacroBar
                label="ไขมันดีและไขมันรวม"
                current={dailyTotals.fatG}
                target={targets.fatG}
                unit="ก."
                barClass="bg-[#F59E0B]"
                textClass="text-[#B45309]"
              />
              <MacroBar
                label="น้ำตาล (แนะนำ ≤ 24 ก.)"
                current={dailyTotals.sugarG}
                target={targets.sugarMaxG}
                unit="ก."
                barClass={
                  dailyTotals.sugarG > targets.sugarMaxG
                    ? 'bg-[#EF4444]'
                    : 'bg-[#0EA5E9]'
                }
                textClass={
                  dailyTotals.sugarG > targets.sugarMaxG
                    ? 'text-[#B91C1C]'
                    : 'text-[#0369A1]'
                }
              />
            </div>
          </div>

          {/* Water & Habit Quick Controls */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#16A34A] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#14532D]">
                    น้ำดื่มสะอาดวันนี้
                  </p>
                  <p className="font-numeric text-base font-bold text-[#166534] tabular-nums">
                    {todayHabits.waterGlasses} / {targets.waterGlasses} แก้ว
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onAdjustWater(todayISO, -1)}
                  aria-label="ลดจำนวนแก้วน้ำ"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#BBF7D0] text-[#14532D] hover:bg-[#DCFCE7] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustWater(todayISO, 1)}
                  aria-label="เพิ่มจำนวนแก้วน้ำ"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#16A34A] text-white hover:bg-[#15803D] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF7EB] border border-[#F1E4D3] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#5C665C]">บันทึกอาหารวันนี้</p>
                <p className="font-numeric text-lg font-bold text-[#1E241E] tabular-nums">
                  {todaysMeals.length} รายการ · ใยอาหาร {dailyTotals.fiberG.toFixed(1)} ก.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenQuickLog}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                + เพิ่มมื้อ
              </button>
            </div>
          </div>
        </div>

        {/* Today's Logged Meals Compact List with Edit/Delete */}
        {todaysMeals.length > 0 && (
          <div className="pt-4 border-t border-[#F1E4D3]">
            <p className="text-xs font-semibold text-[#5C665C] mb-2.5">
              รายการที่บันทึกวันนี้ (แก้ไขหรือลบได้ทันที)
            </p>
            <ul className="divide-y divide-[#F1E4D3] max-h-52 overflow-y-auto">
              {todaysMeals.map((item) => (
                <li
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1E241E] truncate">
                      {item.menuName}
                    </p>
                    <p className="text-xs text-[#5C665C] tabular-nums">
                      {MEAL_SLOT_LABELS[item.mealSlot]} · {item.servings} ที่ ·{' '}
                      {Math.round(item.nutrition.calories)} kcal · โปรตีน{' '}
                      {item.nutrition.proteinG} ก.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditMealLog(item)}
                      aria-label={`แก้ไข ${item.menuName}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4A554A] hover:text-[#EA580C] hover:bg-[#FFF5EA] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveMealLog(item.id)}
                      aria-label={`ลบ ${item.menuName}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 3. Nutrition Goals Selector */}
      <section aria-labelledby="goals-heading" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3
              id="goals-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#1E241E]"
            >
              เป้าหมายด้านโภชนาการของคุณ
            </h3>
            <p className="text-xs sm:text-sm text-[#5C665C]">
              เลือกเป้าหมายที่ต้องการเพื่อปรับคำแนะนำเมนูและแผน 7 วันอย่างยืดหยุ่น
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GOAL_OPTIONS.map((goal, idx) => {
            const Icon = GOAL_ICONS[goal.id];
            const isSelected = userProfile.activeGoal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => onSelectGoal(goal.id)}
                aria-pressed={isSelected}
                className={`text-left p-5 rounded-3xl border transition-all active:scale-[0.99] cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-white border-[#EA580C] ring-2 ring-[#EA580C]/20 shadow-[0_8px_24px_-10px_rgba(234,88,12,0.2)]'
                    : 'bg-white border-[#F1E4D3] hover:border-[#FDBA74]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#FFF5EA] text-[#C2410C]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isSelected ? 'text-[#EA580C]' : 'text-[#5C665C]'
                    }`}
                  >
                    {isSelected ? 'กำลังเลือกอยู่' : `เป้าหมาย ${idx + 1}`}
                  </span>
                </div>

                <div>
                  <h4 className="font-display text-base font-bold text-[#1E241E] mb-1">
                    {goal.titleTh}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4A554A] leading-relaxed">
                    {goal.shortDescTh}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Quick Log & Random Menu Action Bar */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onOpenQuickLog}
          className="min-h-[68px] p-5 rounded-3xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white transition-all shadow-[0_10px_24px_-10px_rgba(234,88,12,0.45)] flex items-center justify-between gap-4 cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-base sm:text-lg font-bold">
                บันทึกอาหารด่วน
              </p>
              <p className="text-xs text-[#FFEDD5]">
                เลือกมื้ออาหารหรือของว่างได้ภายใน 1–2 ขั้นตอน
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenRandomizer}
          className="min-h-[68px] p-5 rounded-3xl bg-[#ECFDF5] hover:bg-[#DCFCE7] active:scale-[0.98] border border-[#86EFAC] text-[#14532D] transition-all flex items-center justify-between gap-4 cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#16A34A] text-white flex items-center justify-center shrink-0">
              <Dices className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-base sm:text-lg font-bold">
                สุ่มเมนูอาหาร
              </p>
              <p className="text-xs text-[#1E4D2B]">
                คิดไม่ออกว่าจะกินอะไร? ให้น้องต้นกล้าช่วยสุ่มให้!
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>
      </section>

      {/* 5. Daily Recommended Menus */}
      <section aria-labelledby="rec-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3
              id="rec-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#1E241E]"
            >
              เมนูแนะนำประจำวัน
            </h3>
            <p className="text-xs sm:text-sm text-[#5C665C]">
              คัดตามเป้าหมาย &ldquo;{activeGoalObj.titleTh}&rdquo; เพื่อสารอาหารที่หลากหลาย
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('recommended')}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>ดูทั้งหมด</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topRecommendedMenus.map((menu) => (
            <article
              key={menu.id}
              className="card-cute overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <FoodImage
                  src={menu.imageUrl}
                  alt={menu.nameTh}
                  aspectClass="aspect-[4/3]"
                  className="w-full"
                />
                <div className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#166534] font-semibold">
                    <span>หมวด{categoryMap[menu.categoryId]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#5C665C] font-normal tabular-nums">
                      {menu.nutrition.calories} kcal
                    </span>
                  </div>
                  <h4 className="font-display text-base font-bold text-[#1E241E] leading-snug">
                    {menu.nameTh}
                  </h4>
                  <p className="text-xs text-[#C2410C] font-medium">
                    {menu.shortTags.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <button
                  type="button"
                  onClick={() => onSelectMenu(menu)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFF5EA] hover:bg-[#FFEDD5] text-[#9A3412] text-sm font-semibold transition-colors cursor-pointer"
                >
                  ดูข้อมูลอาหาร
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Gamification: Daily Missions & Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 card-cute p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                ภารกิจประจำวัน
              </h3>
              <p className="text-xs sm:text-sm text-[#5C665C]">
                สะสมคะแนนจากการเรียนรู้และบันทึกเมนูสุขภาพดี
              </p>
            </div>
            <span className="font-numeric text-sm font-bold text-[#EA580C] tabular-nums">
              {completedMissionsToday.length} / {DAILY_MISSIONS.length} สำเร็จ
            </span>
          </div>

          <ul className="divide-y divide-[#F1E4D3]">
            {DAILY_MISSIONS.map((mission) => {
              const done = completedMissionsToday.includes(mission.id);
              return (
                <li
                  key={mission.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#FFF5EA] border border-[#FED7AA] text-[#EA580C]'
                      }`}
                    >
                      {done ? (
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          done ? 'text-[#166534]' : 'text-[#1E241E]'
                        }`}
                      >
                        {mission.titleTh}
                      </p>
                      <p className="text-xs text-[#5C665C]">{mission.descTh}</p>
                    </div>
                  </div>

                  <span className="font-numeric text-xs font-bold text-[#C2410C] shrink-0 tabular-nums">
                    +{mission.points} แต้ม
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Healthy Habits Quick Check & Badges */}
        <div className="lg:col-span-5 card-cute p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              เช็กพฤติกรรมวันนี้
            </h3>
            <span className="font-numeric text-xs font-bold text-[#166534] tabular-nums">
              {todayHabits.completedHabits.length}/{HABIT_DEFINITIONS.length} ข้อ
            </span>
          </div>

          <ul className="divide-y divide-[#F1E4D3]">
            {visibleHabits.map((habit) => {
              const checked = todayHabits.completedHabits.includes(habit.id);
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => onToggleHabit(todayISO, habit.id)}
                    aria-pressed={checked}
                    className="w-full min-h-[48px] py-2.5 flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#16A34A] border-[#16A34A] text-white'
                          : 'bg-white border-[#C7B89E]'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4" strokeWidth={2.5} />}
                    </span>
                    <span
                      className={`text-sm ${
                        checked
                          ? 'text-[#166534] font-semibold line-through decoration-[#86EFAC]'
                          : 'text-[#1E241E] font-medium'
                      }`}
                    >
                      {habit.titleTh}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setShowAllHabits((prev) => !prev)}
            className="min-h-[40px] text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
          >
            {showAllHabits ? 'ย่อรายการพฤติกรรม' : 'ดูพฤติกรรมทั้งหมด 6 ข้อ'}
          </button>

          <div className="pt-3 border-t border-[#F1E4D3] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#4A554A]">
              <Award className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span>
                เหรียญตราที่ปลดล็อก:{' '}
                <strong className="font-numeric text-[#1E241E] tabular-nums">
                  {unlockedBadgeIds.size}/{BADGE_DEFINITIONS.length}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile_stats')}
              className="min-h-[40px] text-xs font-semibold text-[#166534] hover:underline cursor-pointer whitespace-nowrap"
            >
              ดูเหรียญและสถิติ
            </button>
          </div>
        </div>
      </section>

      {/* 7. Usage Stats Footer Strip */}
      <section className="rounded-3xl bg-white border border-[#F1E4D3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#4A554A]">
          <span>
            สถิติต่อเนื่อง:{' '}
            <strong className="font-numeric text-[#EA580C] tabular-nums">
              {gamification.streakDays} วัน
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            อาหารที่บันทึกทั้งหมด:{' '}
            <strong className="font-numeric text-[#1E241E] tabular-nums">
              {mealLogs.length} รายการ
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            แบบทดสอบที่ผ่าน:{' '}
            <strong className="font-numeric text-[#166534] tabular-nums">
              {gamification.quizHistory.length} รอบ
            </strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile_stats')}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFF5EA] hover:bg-[#FFEDD5] text-[#9A3412] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>โปรไฟล์ สถิติ &amp; แชร์สรุป</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  barClass: string;
  textClass: string;
}

function MacroBar({
  label,
  current,
  target,
  unit,
  barClass,
  textClass,
}: MacroBarProps) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1 gap-2">
        <span className="font-semibold text-[#1E241E]">{label}</span>
        <span className={`font-numeric font-semibold tabular-nums shrink-0 ${textClass}`}>
          {current.toFixed(0)} / {target} {unit}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-[#F3EADF] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
