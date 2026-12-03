import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Repeat,
  X,
} from 'lucide-react';
import {
  calculateDailyTargets,
  FOOD_CATEGORIES,
  FOOD_MENUS,
  GOAL_OPTIONS,
  MEAL_SLOT_LABELS,
} from '../../data/database';
import {
  computeDayNutrition,
  computeWeeklyBalance,
  getMenuById,
  WEEK_DAYS,
} from '../../data/weeklyPlanner';
import {
  DayOfWeekId,
  FoodMenu,
  GoalType,
  MealLogEntry,
  MealSlot,
  UserProfile,
  WeeklyMealPlan,
} from '../../types/nutrition';
import { getTodayISO } from '../../utils/storage';
import { FoodImage } from '../FoodImage';
import { MascotCompanion } from '../Mascot';

interface WeeklyPlannerScreenProps {
  userProfile: UserProfile;
  weeklyPlan: WeeklyMealPlan;
  mealLogs: MealLogEntry[];
  onSelectGoal: (goal: GoalType) => void;
  onResetPlan: (goal: GoalType) => void;
  onSwapMeal: (dayId: DayOfWeekId, slot: MealSlot, menuId: string) => void;
  onSelectMenu: (menu: FoodMenu) => void;
  onLogMeal: (menu: FoodMenu, mealSlot: MealSlot, servings: number) => void;
  onLogEntireDay: (dayId: DayOfWeekId) => void;
}

const MEAL_SLOTS_ORDER: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function WeeklyPlannerScreen({
  userProfile,
  weeklyPlan,
  mealLogs,
  onSelectGoal,
  onResetPlan,
  onSwapMeal,
  onSelectMenu,
  onLogMeal,
  onLogEntireDay,
}: WeeklyPlannerScreenProps) {
  const [selectedDayId, setSelectedDayId] = useState<DayOfWeekId>(() => {
    const jsDay = new Date().getDay();
    const map: Record<number, DayOfWeekId> = {
      0: 'sun',
      1: 'mon',
      2: 'tue',
      3: 'wed',
      4: 'thu',
      5: 'fri',
      6: 'sat',
    };
    return map[jsDay] ?? 'mon';
  });
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [swapTarget, setSwapTarget] = useState<{
    dayId: DayOfWeekId;
    slot: MealSlot;
  } | null>(null);
  const [loggedDayId, setLoggedDayId] = useState<DayOfWeekId | null>(null);

  const todayISO = getTodayISO();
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

  const weeklySummary = useMemo(
    () => computeWeeklyBalance(weeklyPlan),
    [weeklyPlan]
  );

  const categoryNameMap = useMemo(() => {
    return Object.fromEntries(FOOD_CATEGORIES.map((c) => [c.id, c.nameTh]));
  }, []);

  const selectedDayIndex = WEEK_DAYS.findIndex((d) => d.id === selectedDayId);
  const selectedDayInfo = WEEK_DAYS[selectedDayIndex] ?? WEEK_DAYS[0];
  const selectedDaySlots = weeklyPlan.days[selectedDayId];
  const selectedDayTotals = useMemo(
    () => computeDayNutrition(selectedDaySlots),
    [selectedDaySlots]
  );

  // Track how many meal slots of today have at least 1 logged entry
  const todaysLoggedSlots = useMemo(() => {
    const slots = new Set<MealSlot>();
    for (const log of mealLogs) {
      if (log.dateISO === todayISO) {
        slots.add(log.mealSlot);
      }
    }
    return slots;
  }, [mealLogs, todayISO]);

  const adherencePct = Math.round((todaysLoggedSlots.size / 4) * 100);

  const handlePrevDay = () => {
    const prevIdx =
      selectedDayIndex <= 0 ? WEEK_DAYS.length - 1 : selectedDayIndex - 1;
    setSelectedDayId(WEEK_DAYS[prevIdx].id);
  };

  const handleNextDay = () => {
    const nextIdx =
      selectedDayIndex >= WEEK_DAYS.length - 1 ? 0 : selectedDayIndex + 1;
    setSelectedDayId(WEEK_DAYS[nextIdx].id);
  };

  const handleLogDayClick = (dayId: DayOfWeekId) => {
    onLogEntireDay(dayId);
    setLoggedDayId(dayId);
    setTimeout(() => setLoggedDayId(null), 2200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      {/* Top Goal & Controls Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF3E3] via-[#FFF8EE] to-[#ECFDF5] border border-[#FED7AA] p-5 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-semibold text-[#9A3412]">
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>ตารางอาหารแนะนำ 7 วัน</span>
              <span aria-hidden="true">·</span>
              <span>{targets.ageGroupLabel}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
              แผนอาหาร 7 วันแบบสมดุลและยืดหยุ่น
            </h2>
            <p className="text-sm text-[#4A554A] max-w-2xl">
              เน้นความหลากหลายครบ 5 หมู่ตลอดสัปดาห์ตามเป้าหมาย &ldquo;{activeGoal.titleTh}&rdquo;
              สลับเปลี่ยนเมนูได้ตามความชอบ ไม่จำกัดพลังงานแบบเคร่งครัด
            </p>
          </div>

          <button
            type="button"
            onClick={() => onResetPlan(userProfile.activeGoal)}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-white hover:bg-[#FAF4E8] border border-[#FED7AA] text-[#9A3412] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            <RefreshCw className="w-4 h-4" />
            <span>สุ่มจัดตารางใหม่</span>
          </button>
        </div>

        {/* Goal Switcher + View Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="เลือกเป้าหมายของแผนอาหาร 7 วัน"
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

          <div
            className="inline-flex items-center p-1 rounded-2xl bg-white/90 border border-[#FED7AA] self-start sm:self-auto"
            role="tablist"
            aria-label="รูปแบบการแสดงตาราง"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'day'}
              onClick={() => setViewMode('day')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                viewMode === 'day'
                  ? 'bg-[#EA580C] text-white font-semibold'
                  : 'text-[#4A554A] hover:text-[#1E241E]'
              }`}
            >
              <List className="w-4 h-4" />
              <span>รายวัน</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'week'}
              onClick={() => setViewMode('week')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-[#EA580C] text-white font-semibold'
                  : 'text-[#4A554A] hover:text-[#1E241E]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>ภาพรวม 7 วัน</span>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Plan Adherence Progress Bar + Weekly Variety Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 card-cute p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-sm sm:text-base font-bold text-[#1E241E]">
              ความคืบหน้าการรับประทานวันนี้ (มื้อตามแผน)
            </p>
            <span className="font-numeric text-sm font-bold text-[#16A34A] tabular-nums">
              {todaysLoggedSlots.size} / 4 มื้อ ({adherencePct}%)
            </span>
          </div>

          <div className="h-3 rounded-full bg-[#F3EADF] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
              style={{ width: `${adherencePct}%` }}
            />
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1">
            {MEAL_SLOTS_ORDER.map((slot) => {
              const done = todaysLoggedSlots.has(slot);
              return (
                <div
                  key={slot}
                  className={`px-2 py-2 rounded-xl border text-center text-xs font-medium ${
                    done
                      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D] font-semibold'
                      : 'bg-[#FAF4E8] border-[#F1E4D3] text-[#5C665C]'
                  }`}
                >
                  {done ? '✓ ' : ''}
                  {MEAL_SLOT_LABELS[slot]}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#ECFDF5] rounded-3xl border border-[#BBF7D0] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-semibold text-[#14532D]">
              ความหลากหลาย 5 หมวดอาหารตลอดสัปดาห์
            </p>
            <span className="text-xs text-[#166534] font-medium tabular-nums">
              เฉลี่ย {weeklySummary.avgCalories.toLocaleString()} kcal/วัน · โปรตีน {weeklySummary.avgProteinG} ก.
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {FOOD_CATEGORIES.map((cat) => {
              const count = weeklySummary.categoryCounts[cat.id];
              return (
                <div
                  key={cat.id}
                  className="bg-white/90 rounded-2xl border border-[#BBF7D0] p-2.5 text-center"
                >
                  <p className="text-xs font-medium text-[#1E4D2B]">
                    {cat.nameTh}
                  </p>
                  <p className="font-numeric text-base sm:text-lg font-bold text-[#14532D] mt-0.5 tabular-nums">
                    {count} <span className="text-[11px] font-normal">มื้อ</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {viewMode === 'day' ? (
        <div className="space-y-5">
          {/* Day Stepper Controls + Prominent Mon-Sun Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevDay}
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white hover:bg-[#FFF5EA] border border-[#F1E4D3] text-[#1E241E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>วันก่อนหน้า</span>
              </button>

              <p className="font-display text-sm sm:text-base font-bold text-[#9A3412]">
                {selectedDayInfo.nameTh} · {selectedDayInfo.focusThemeTh}
              </p>

              <button
                type="button"
                onClick={handleNextDay}
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white hover:bg-[#FFF5EA] border border-[#F1E4D3] text-[#1E241E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>วันถัดไป</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div
              className="grid grid-cols-7 gap-1.5 sm:gap-2.5"
              role="tablist"
              aria-label="เลือกวันจันทร์ถึงวันอาทิตย์"
            >
              {WEEK_DAYS.map((day) => {
                const isSelected = day.id === selectedDayId;
                const dayTotals = computeDayNutrition(weeklyPlan.days[day.id]);
                return (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedDayId(day.id)}
                    className={`min-h-[64px] py-2.5 px-1 sm:px-3 rounded-2xl border transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-[#EA580C] border-[#EA580C] text-white shadow-md scale-[1.02]'
                        : 'bg-white border-[#F1E4D3] text-[#1E241E] hover:border-[#FDBA74] hover:bg-[#FFF6EB]'
                    }`}
                  >
                    <span className="font-display text-xs sm:text-sm font-bold">
                      <span className="sm:hidden">{day.shortTh}</span>
                      <span className="hidden sm:inline">{day.nameTh}</span>
                    </span>
                    <span
                      className={`font-numeric text-[11px] mt-1 tabular-nums ${
                        isSelected ? 'text-[#FFEDD5] font-semibold' : 'text-[#5C665C]'
                      }`}
                    >
                      {dayTotals.calories} kcal
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Summary Header */}
          <div className="card-cute p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-[#1E241E]">
                แผนแนะนำ{selectedDayInfo.nameTh}
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#4A554A] tabular-nums">
                <span>
                  พลังงานรวม{' '}
                  <strong className="font-numeric text-[#1E241E]">
                    {selectedDayTotals.calories} kcal
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  โปรตีน{' '}
                  <strong className="font-numeric text-[#166534]">
                    {selectedDayTotals.proteinG} ก.
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  ใยอาหาร{' '}
                  <strong className="font-numeric text-[#1E241E]">
                    {selectedDayTotals.fiberG} ก.
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    selectedDayTotals.sugarG > targets.sugarMaxG
                      ? 'text-[#DC2626] font-semibold'
                      : 'text-[#166534] font-medium'
                  }
                >
                  น้ำตาล {selectedDayTotals.sugarG} / {targets.sugarMaxG} ก.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLogDayClick(selectedDayId)}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {loggedDayId === selectedDayId ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>บันทึกทั้ง 4 มื้อแล้ว</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>บันทึกแผนวันนี้ลงตัวคำนวณ</span>
                </>
              )}
            </button>
          </div>

          {/* 4 Meal Slot Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MEAL_SLOTS_ORDER.map((slot) => {
              const menu = getMenuById(selectedDaySlots[slot]);
              const isSlotLoggedToday = todaysLoggedSlots.has(slot);
              return (
                <article
                  key={slot}
                  className="card-cute overflow-hidden flex flex-col sm:flex-row items-stretch"
                >
                  <div className="sm:w-40 md:w-44 shrink-0">
                    <FoodImage
                      src={menu.imageUrl}
                      alt={menu.nameTh}
                      aspectClass="aspect-[4/3] sm:aspect-auto sm:h-full"
                      className="w-full h-full"
                    />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#C2410C]">
                          {MEAL_SLOT_LABELS[slot]}
                          {isSlotLoggedToday ? ' · บันทึกแล้ววันนี้' : ''}
                        </span>
                        <span className="text-[#5C665C] tabular-nums">
                          หมวด{categoryNameMap[menu.categoryId]} ·{' '}
                          {menu.nutrition.calories} kcal
                        </span>
                      </div>

                      <h4 className="font-display text-base sm:text-lg font-bold text-[#1E241E] leading-snug">
                        {menu.nameTh}
                      </h4>

                      <p className="text-xs font-medium text-[#166534]">
                        {menu.shortTags.join(' · ')}
                      </p>

                      <p className="text-xs sm:text-sm text-[#4A554A] leading-relaxed line-clamp-2">
                        {menu.goalReasons[userProfile.activeGoal]}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F1E4D3] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSwapTarget({ dayId: selectedDayId, slot })}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF4E8] hover:bg-[#FFF0E0] border border-[#F1E4D3] text-[#1E241E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Repeat className="w-3.5 h-3.5" />
                        <span>เปลี่ยนเมนู</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLogMeal(menu, slot, 1)}
                          aria-label={`บันทึก ${menu.nameTh}`}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#86EFAC] text-[#166534] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>บันทึก</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectMenu(menu)}
                          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>รายละเอียด</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* 7-Day Matrix Overview Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {WEEK_DAYS.map((day) => {
            const slots = weeklyPlan.days[day.id];
            const totals = computeDayNutrition(slots);
            const sugarOk = totals.sugarG <= targets.sugarMaxG;

            return (
              <article
                key={day.id}
                className="card-cute p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1E4D3]">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#1E241E]">
                        {day.nameTh}
                      </h3>
                      <p className="text-xs text-[#5C665C] tabular-nums">
                        {totals.calories} kcal · โปรตีน {totals.proteinG} ก.
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        sugarOk ? 'text-[#166534]' : 'text-[#DC2626]'
                      }`}
                    >
                      น้ำตาล {totals.sugarG} ก.
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {MEAL_SLOTS_ORDER.map((slot) => {
                      const menu = getMenuById(slots[slot]);
                      return (
                        <li
                          key={slot}
                          className="flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-[#C2410C] block">
                              {MEAL_SLOT_LABELS[slot]}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSelectMenu(menu)}
                              className="text-left text-sm font-medium text-[#1E241E] hover:text-[#EA580C] transition-colors line-clamp-1 cursor-pointer"
                            >
                              {menu.nameTh}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSwapTarget({ dayId: day.id, slot })}
                            aria-label={`เปลี่ยนเมนู ${day.nameTh} ${MEAL_SLOT_LABELS[slot]}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#78716C] hover:text-[#EA580C] hover:bg-[#FFF0E0] shrink-0 cursor-pointer"
                          >
                            <Repeat className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#F1E4D3] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDayId(day.id);
                      setViewMode('day');
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF4E8] hover:bg-[#FFF0E0] text-[#1E241E] text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    ดูรายละเอียดวัน
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLogDayClick(day.id)}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    บันทึกทั้งวัน
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Friendly Mascot Reminder (no caloric shaming) */}
      <MascotCompanion
        mood="recommend"
        tone="cream"
        title="แผนอาหารออกแบบให้ปรับเปลี่ยนได้ตามชีวิตจริง"
        message="ไม่จำเป็นต้องกินเป๊ะทุกมื้อ! แค่พยายามเลือกอาหารให้หลากหลายครบ 5 หมู่ และเติมข้าวสวยหรือผลไม้เพิ่มเมื่อทำกิจกรรมที่ใช้พลังงานมาก ก็ช่วยให้สมองพร้อมเรียนตลอดวันแล้ว"
      />

      {/* Meal Swap Modal / Bottom Sheet */}
      {swapTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="swap-modal-title"
        >
          <div className="w-full sm:max-w-2xl max-h-[85vh] bg-[#FFFBF2] rounded-t-3xl sm:rounded-3xl border border-[#F1E4D3] flex flex-col overflow-hidden shadow-xl animate-pop-in">
            <div className="p-5 border-b border-[#F1E4D3] bg-white flex items-center justify-between gap-3">
              <div>
                <h3
                  id="swap-modal-title"
                  className="font-display text-lg font-bold text-[#1E241E]"
                >
                  เปลี่ยนเมนู ·{' '}
                  {WEEK_DAYS.find((d) => d.id === swapTarget.dayId)?.nameTh}{' '}
                  ({MEAL_SLOT_LABELS[swapTarget.slot]})
                </h3>
                <p className="text-xs text-[#5C665C] mt-0.5">
                  เลือกเมนูอาหารที่ต้องการจากฐานข้อมูล
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSwapTarget(null)}
                aria-label="ปิดหน้าต่างเปลี่ยนเมนู"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5C665C] hover:bg-[#FFF5EA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              {FOOD_MENUS.map((menu) => {
                const currentMenuId =
                  weeklyPlan.days[swapTarget.dayId][swapTarget.slot];
                const isCurrent = menu.id === currentMenuId;
                return (
                  <button
                    key={menu.id}
                    type="button"
                    onClick={() => {
                      onSwapMeal(swapTarget.dayId, swapTarget.slot, menu.id);
                      setSwapTarget(null);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition-colors flex items-center gap-3.5 cursor-pointer ${
                      isCurrent
                        ? 'bg-[#FFF0E0] border-[#EA580C]'
                        : 'bg-white border-[#F1E4D3] hover:border-[#FDBA74]'
                    }`}
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                      <FoodImage
                        src={menu.imageUrl}
                        alt={menu.nameTh}
                        aspectClass="aspect-[4/3]"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#166534] font-semibold">
                        หมวด{categoryNameMap[menu.categoryId]} ·{' '}
                        {menu.nutrition.calories} kcal · น้ำตาล{' '}
                        {menu.nutrition.sugarG} ก.
                      </p>
                      <p className="font-display text-sm sm:text-base font-bold text-[#1E241E] truncate mt-0.5">
                        {menu.nameTh}
                      </p>
                      <p className="text-xs text-[#5C665C] line-clamp-1 mt-0.5">
                        {menu.shortTags.join(' · ')}
                      </p>
                    </div>
                    {isCurrent && (
                      <span className="text-xs font-semibold text-[#C2410C] shrink-0">
                        กำลังใช้
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
