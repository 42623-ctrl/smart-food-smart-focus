import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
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
  MealSlot,
  UserProfile,
  WeeklyMealPlan,
} from '../../types/nutrition';
import { FoodImage } from '../FoodImage';

interface WeeklyPlannerScreenProps {
  userProfile: UserProfile;
  weeklyPlan: WeeklyMealPlan;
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
  onSelectGoal,
  onResetPlan,
  onSwapMeal,
  onSelectMenu,
  onLogMeal,
  onLogEntireDay,
}: WeeklyPlannerScreenProps) {
  const [selectedDayId, setSelectedDayId] = useState<DayOfWeekId>(() => {
    const jsDay = new Date().getDay(); // 0=Sun..6=Sat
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

  const selectedDayInfo =
    WEEK_DAYS.find((d) => d.id === selectedDayId) ?? WEEK_DAYS[0];
  const selectedDaySlots = weeklyPlan.days[selectedDayId];
  const selectedDayTotals = useMemo(
    () => computeDayNutrition(selectedDaySlots),
    [selectedDaySlots]
  );

  const handleLogDayClick = (dayId: DayOfWeekId) => {
    onLogEntireDay(dayId);
    setLoggedDayId(dayId);
    setTimeout(() => setLoggedDayId(null), 2200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      {/* Top Goal & Controls Banner */}
      <section className="bg-[#FFF0E0] rounded-3xl border border-[#FBD3AE] p-5 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-semibold text-[#9A3412]">
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>ตารางอาหารแนะนำ 7 วัน</span>
              <span aria-hidden="true">·</span>
              <span>{targets.ageGroupLabel}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
              แผนการรับประทานอาหารรายสัปดาห์
            </h2>
            <p className="text-sm text-[#4A554A] max-w-2xl">
              จัดสมดุลอาหารทั้ง 5 หมวดหมู่ตลอด 7 วันตามเป้าหมาย &ldquo;{activeGoal.titleTh}&rdquo;
              ({activeGoal.nutritionFocusTh})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onResetPlan(userProfile.activeGoal)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FAF4E8] border border-[#FBD3AE] text-[#9A3412] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              <span>จัดตารางอัตโนมัติใหม่</span>
            </button>
          </div>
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
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#EA580C] text-white font-semibold'
                      : 'bg-white/85 text-[#4A554A] hover:bg-white border border-[#FBD3AE]'
                  }`}
                >
                  {goal.titleTh}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center p-1 rounded-xl bg-white/80 border border-[#FBD3AE] self-start sm:self-auto"
            role="tablist"
            aria-label="รูปแบบการแสดงตาราง"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'day'}
              onClick={() => setViewMode('day')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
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
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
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

      {/* Weekly Balance Summary Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 flex flex-col justify-between gap-3">
          <p className="text-xs font-semibold text-[#5C665C]">
            ค่าเฉลี่ยสารอาหารต่อวันตลอดสัปดาห์ (4 มื้อ/วัน)
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-[#5C665C]">พลังงานเฉลี่ย</p>
              <p className="font-numeric text-lg sm:text-xl font-bold text-[#1E241E] tabular-nums">
                {weeklySummary.avgCalories.toLocaleString()}{' '}
                <span className="text-xs font-normal text-[#5C665C]">kcal</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C665C]">โปรตีนเฉลี่ย</p>
              <p className="font-numeric text-lg sm:text-xl font-bold text-[#166534] tabular-nums">
                {weeklySummary.avgProteinG}{' '}
                <span className="text-xs font-normal text-[#5C665C]">ก.</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5C665C]">น้ำตาลเฉลี่ย</p>
              <p
                className={`font-numeric text-lg sm:text-xl font-bold tabular-nums ${
                  weeklySummary.avgSugarG > targets.sugarMaxG
                    ? 'text-[#DC2626]'
                    : 'text-[#C2410C]'
                }`}
              >
                {weeklySummary.avgSugarG}{' '}
                <span className="text-xs font-normal text-[#5C665C]">
                  / {targets.sugarMaxG} ก.
                </span>
              </p>
            </div>
          </div>
          <p className="text-xs text-[#5C665C]">
            สามารถเสริมข้าวสวยหรือข้าวกล้อง 1–2 ทัพพีในมื้ออาหารเพื่อให้พลังงานครบตามเกณฑ์{' '}
            {targets.calories.toLocaleString()} kcal/วัน
          </p>
        </div>

        <div className="lg:col-span-7 bg-[#E9F7EE] rounded-3xl border border-[#C6EAD3] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-semibold text-[#14532D]">
              ความหลากหลายหมวดอาหารตลอด 7 วัน (28 มื้อ)
            </p>
            <span className="text-xs text-[#166534] font-medium">
              ครบทั้ง 5 หมวดหมู่
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {FOOD_CATEGORIES.map((cat) => {
              const count = weeklySummary.categoryCounts[cat.id];
              return (
                <div
                  key={cat.id}
                  className="bg-white/90 rounded-2xl border border-[#C6EAD3] p-3 text-center"
                >
                  <p className="text-xs font-medium text-[#1E4D2B]">
                    {cat.nameTh}
                  </p>
                  <p className="font-numeric text-lg font-bold text-[#14532D] mt-0.5 tabular-nums">
                    {count}{' '}
                    <span className="text-[11px] font-normal text-[#2F6842]">
                      มื้อ
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {viewMode === 'day' ? (
        <div className="space-y-5">
          {/* 7-Day Selector Strip */}
          <div
            className="grid grid-cols-7 gap-1.5 sm:gap-2.5"
            role="tablist"
            aria-label="เลือกวันในสัปดาห์"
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
                  className={`min-h-[60px] py-2.5 px-1 sm:px-3 rounded-2xl border transition-colors cursor-pointer flex flex-col items-center justify-center ${
                    isSelected
                      ? 'bg-[#EA580C] border-[#EA580C] text-white shadow-sm'
                      : 'bg-[#FFFDF8] border-[#EDE3D2] text-[#1E241E] hover:border-[#FDBA74] hover:bg-[#FFF6EB]'
                  }`}
                >
                  <span className="font-display text-xs sm:text-sm font-bold">
                    <span className="sm:hidden">{day.shortTh}</span>
                    <span className="hidden sm:inline">{day.nameTh}</span>
                  </span>
                  <span
                    className={`font-numeric text-[11px] mt-1 tabular-nums ${
                      isSelected ? 'text-[#FFEDD5]' : 'text-[#5C665C]'
                    }`}
                  >
                    {dayTotals.calories} kcal
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Summary Header */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-[#1E241E]">
                {selectedDayInfo.nameTh} · {selectedDayInfo.focusThemeTh}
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
              return (
                <article
                  key={slot}
                  className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] overflow-hidden flex flex-col sm:flex-row items-stretch"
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
                        </span>
                        <span className="text-[#5C665C] tabular-nums">
                          หมวด{categoryNameMap[menu.categoryId]} ·{' '}
                          {menu.nutrition.calories} kcal
                        </span>
                      </div>

                      <h4 className="font-display text-base sm:text-lg font-bold text-[#1E241E] leading-snug">
                        {menu.nameTh}
                      </h4>

                      <p className="text-xs sm:text-sm text-[#4A554A] leading-relaxed line-clamp-2">
                        {menu.goalReasons[userProfile.activeGoal]}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EDE3D2] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSwapTarget({ dayId: selectedDayId, slot })}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF4E8] hover:bg-[#FFF0E0] border border-[#EDE3D2] text-[#1E241E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Repeat className="w-3.5 h-3.5" />
                        <span>เปลี่ยนเมนู</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLogMeal(menu, slot, 1)}
                          aria-label={`บันทึก ${menu.nameTh}`}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#E9F7EE] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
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
                className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EDE3D2]">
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

                <div className="pt-3 border-t border-[#EDE3D2] flex items-center justify-between gap-2">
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

      {/* Meal Swap Modal / Bottom Sheet */}
      {swapTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="swap-modal-title"
        >
          <div className="w-full sm:max-w-2xl max-h-[85vh] bg-[#FFFBF2] rounded-t-3xl sm:rounded-3xl border border-[#EDE3D2] flex flex-col overflow-hidden shadow-xl">
            <div className="p-5 border-b border-[#EDE3D2] flex items-center justify-between gap-3">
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
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5C665C] hover:bg-[#FAF4E8] cursor-pointer"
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
                        : 'bg-[#FFFDF8] border-[#EDE3D2] hover:border-[#FDBA74]'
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
                        {menu.goalReasons[userProfile.activeGoal]}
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
