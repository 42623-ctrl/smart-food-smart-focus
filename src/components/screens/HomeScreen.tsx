import { useMemo, useState } from 'react';
import {
  Apple,
  ArrowRight,
  Brain,
  CalendarDays,
  Check,
  Droplets,
  Egg,
  Fish,
  HeartHandshake,
  Leaf,
  Minus,
  Nut,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  calculateDailyTargets,
  FOOD_CATEGORIES,
  GOAL_OPTIONS,
  HABIT_DEFINITIONS,
  MEAL_SLOT_LABELS,
} from '../../data/database';
import {
  DailyHabitRecord,
  FoodCategoryId,
  GoalType,
  HabitId,
  MealLogEntry,
  ScreenId,
  UserProfile,
} from '../../types/nutrition';
import { getLast7Days, getTodayISO } from '../../utils/storage';

interface HomeScreenProps {
  userProfile: UserProfile;
  mealLogs: MealLogEntry[];
  habitRecords: Record<string, DailyHabitRecord>;
  onSelectGoal: (goal: GoalType) => void;
  onSelectCategory: (categoryId: FoodCategoryId) => void;
  onNavigate: (screen: ScreenId) => void;
  onRemoveMealLog: (logId: string) => void;
  onToggleHabit: (dateISO: string, habitId: HabitId) => void;
  onAdjustWater: (dateISO: string, delta: number) => void;
}

const CATEGORY_ICONS: Record<FoodCategoryId, typeof Fish> = {
  fish: Fish,
  egg: Egg,
  nuts: Nut,
  vegetables: Leaf,
  fruits: Apple,
};

const GOAL_ICONS: Record<GoalType, typeof Target> = {
  focus: Target,
  brain_support: Brain,
  healthy_choice: HeartHandshake,
};

export function HomeScreen({
  userProfile,
  mealLogs,
  habitRecords,
  onSelectGoal,
  onSelectCategory,
  onNavigate,
  onRemoveMealLog,
  onToggleHabit,
  onAdjustWater,
}: HomeScreenProps) {
  const todayISO = getTodayISO();
  const [selectedHabitDate, setSelectedHabitDate] = useState(todayISO);
  const last7Days = useMemo(() => getLast7Days(), []);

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
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (caloriePercent / 100) * ringCircumference;

  const activeHabitRecord = habitRecords[selectedHabitDate] ?? {
    dateISO: selectedHabitDate,
    completedHabits: [] as HabitId[],
    waterGlasses: 0,
  };

  const completedHabitCount = activeHabitRecord.completedHabits.length;
  const sugarIsOver = dailyTotals.sugarG > targets.sugarMaxG;

  const activeGoalObj =
    GOAL_OPTIONS.find((g) => g.id === userProfile.activeGoal) ?? GOAL_OPTIONS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-8">
      {/* Greeting Banner */}
      <section className="rounded-3xl bg-[#FFF0E0] border border-[#FBD3AE] p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#9A3412]">
            <span>{targets.ageGroupLabel}</span>
            <span aria-hidden="true">·</span>
            <span>เป้าหมาย: {activeGoalObj.titleTh}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
            สวัสดี, {userProfile.name}
          </h2>
          <p className="text-sm sm:text-base text-[#4A554A] max-w-2xl">
            เลือกเป้าหมายด้านโภชนาการของคุณ แล้วบันทึกมื้ออาหารและพฤติกรรมการกินประจำวันได้ทันที
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FAF4E8] border border-[#FBD3AE] text-[#9A3412] font-display font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="w-4 h-4" />
            <span>แผนอาหาร 7 วัน</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('recommended')}
            className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>ดูเมนูแนะนำสำหรับฉัน</span>
          </button>
        </div>
      </section>

      {/* 3 Goal Selection Cards */}
      <section aria-labelledby="goals-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3
              id="goals-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#1E241E]"
            >
              เลือกเป้าหมายการดูแลสมองและโภชนาการ
            </h3>
            <p className="text-sm text-[#5C665C]">
              แตะเพื่อปรับคำแนะนำเมนูและสัดส่วนสารอาหารให้สอดคล้องกับเป้าหมาย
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
                className={`text-left p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#FFFDF8] border-[#EA580C] ring-2 ring-[#EA580C]/20 shadow-sm'
                    : 'bg-[#FFFDF8] border-[#EDE3D2] hover:border-[#FDBA74]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#FFF0E0] text-[#C2410C]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isSelected ? 'text-[#C2410C] font-semibold' : 'text-[#5C665C]'
                    }`}
                  >
                    {isSelected ? 'กำลังใช้งาน' : `เป้าหมายที่ ${idx + 1}`}
                  </span>
                </div>

                <div>
                  <h4 className="font-display text-base font-bold text-[#1E241E] mb-1">
                    {idx + 1}. {goal.titleTh}
                  </h4>
                  <p className="text-sm text-[#4A554A] leading-relaxed">
                    {goal.shortDescTh}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Food Categories (5 Categories) */}
      <section aria-labelledby="categories-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3
              id="categories-heading"
              className="font-display text-lg sm:text-xl font-bold text-[#1E241E]"
            >
              หมวดหมู่อาหารแนะนำ 5 กลุ่ม
            </h3>
            <p className="text-sm text-[#5C665C]">
              เลือกหมวดหมู่เพื่อค้นหาเมนูอาหารและดูรายละเอียดสารอาหาร
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>ดูทั้งหมด</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {FOOD_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id];
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="group text-left p-4 rounded-3xl bg-[#FFFDF8] border border-[#EDE3D2] hover:border-[#86EFAC] hover:bg-[#F3FBF5] transition-colors cursor-pointer flex flex-col gap-3"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#E9F7EE] text-[#166534] group-hover:bg-[#166534] group-hover:text-white transition-colors flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#1E241E]">
                    {category.nameTh}
                  </h4>
                  <p className="text-xs text-[#4A554A] mt-0.5 line-clamp-2">
                    {category.subtitleTh}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2-Column Interactive Workspace: Daily Nutrient Calculator + Eating Habit Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Daily Nutrient Calculator */}
        <div className="lg:col-span-6 bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E241E]">
                  คำนวณสารอาหารต่อวัน
                </h3>
                <p className="text-xs sm:text-sm text-[#5C665C] mt-0.5">
                  {targets.referenceNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มมื้ออาหาร</span>
              </button>
            </div>

            {/* Calorie Ring + Macro Bars */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-5 border-b border-[#EDE3D2]">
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
                  <span className="font-numeric text-lg font-bold text-[#1E241E] tabular-nums">
                    {Math.round(dailyTotals.calories)}
                  </span>
                  <span className="text-[11px] text-[#5C665C] tabular-nums">
                    / {targets.calories} kcal
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-3">
                <MacroBar
                  label="โปรตีน"
                  current={dailyTotals.proteinG}
                  target={targets.proteinG}
                  unit="ก."
                  barClass="bg-[#16A34A]"
                />
                <MacroBar
                  label="คาร์โบไฮเดรต"
                  current={dailyTotals.carbsG}
                  target={targets.carbsG}
                  unit="ก."
                  barClass="bg-[#EA580C]"
                />
                <MacroBar
                  label="ไขมัน"
                  current={dailyTotals.fatG}
                  target={targets.fatG}
                  unit="ก."
                  barClass="bg-[#D97706]"
                />
                <MacroBar
                  label="น้ำตาล (เกณฑ์ไม่เกิน)"
                  current={dailyTotals.sugarG}
                  target={targets.sugarMaxG}
                  unit="ก."
                  barClass={sugarIsOver ? 'bg-[#DC2626]' : 'bg-[#65A30D]'}
                  statusLabel={
                    sugarIsOver ? 'เกินเกณฑ์ 24 ก./วัน' : 'อยู่ในเกณฑ์เหมาะสม'
                  }
                />
              </div>
            </div>

            {/* Today's Logged Meals */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-[#1E241E]">
                  มื้ออาหารที่บันทึกวันนี้ ({todaysMeals.length} รายการ)
                </h4>
                <span className="text-xs text-[#5C665C] tabular-nums">
                  ใยอาหารรวม {dailyTotals.fiberG.toFixed(1)} / {targets.fiberG} ก.
                </span>
              </div>

              {todaysMeals.length === 0 ? (
                <div className="p-4 rounded-2xl bg-[#FAF4E8] text-sm text-[#5C665C] text-center">
                  ยังไม่มีการบันทึกอาหารวันนี้ กด &ldquo;เพิ่มมื้ออาหาร&rdquo; เพื่อเริ่มคำนวณสารอาหารประจำวัน
                </div>
              ) : (
                <ul className="divide-y divide-[#EDE3D2] max-h-60 overflow-y-auto pr-1">
                  {todaysMeals.map((item) => (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E241E] truncate">
                          {item.menuName}
                        </p>
                        <p className="text-xs text-[#5C665C] tabular-nums">
                          {MEAL_SLOT_LABELS[item.mealSlot]} · {item.servings} ที่ ·{' '}
                          {Math.round(item.nutrition.calories)} kcal · น้ำตาล{' '}
                          {item.nutrition.sugarG.toFixed(1)} ก.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveMealLog(item.id)}
                        aria-label={`ลบ ${item.menuName}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Right: Eating Habit Tracker */}
        <div className="lg:col-span-6 bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E241E]">
                  ติดตามพฤติกรรมการกิน
                </h3>
                <p className="text-xs sm:text-sm text-[#5C665C] mt-0.5">
                  เช็กพฤติกรรมที่ดีต่อสมาธิและสุขภาพของวัยเรียนในแต่ละวัน
                </p>
              </div>
              <span className="font-numeric text-sm font-bold text-[#166534] bg-[#E9F7EE] px-3 py-1.5 rounded-xl tabular-nums shrink-0">
                {completedHabitCount}/{HABIT_DEFINITIONS.length} ข้อ
              </span>
            </div>

            {/* 7-Day Horizontal Date Scroller */}
            <div
              className="grid grid-cols-7 gap-1.5"
              role="tablist"
              aria-label="เลือกวันที่เพื่อติดตามพฤติกรรม"
            >
              {last7Days.map((day) => {
                const isSelected = day.dateISO === selectedHabitDate;
                const rec = habitRecords[day.dateISO];
                const count = rec ? rec.completedHabits.length : 0;
                return (
                  <button
                    key={day.dateISO}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedHabitDate(day.dateISO)}
                    className={`min-h-[56px] py-2 px-1 rounded-2xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#FAF4E8] text-[#4A554A] hover:bg-[#FFF0E0]'
                    }`}
                  >
                    <span className="text-[11px] font-medium">
                      {day.isToday ? 'วันนี้' : day.dayShortTh}
                    </span>
                    <span className="font-numeric text-sm font-bold mt-0.5 tabular-nums">
                      {day.dayNum}
                    </span>
                    <span
                      className={`text-[10px] mt-0.5 tabular-nums ${
                        isSelected ? 'text-[#FFEDD5]' : 'text-[#166534]'
                      }`}
                    >
                      {count > 0 ? `${count}✓` : '—'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Water Intake Tracker */}
            <div className="p-4 rounded-2xl bg-[#E9F7EE] border border-[#C6EAD3] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#166534] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#14532D]">
                    ปริมาณน้ำดื่มสะอาด
                  </p>
                  <p className="text-xs text-[#1E4D2B] tabular-nums">
                    {activeHabitRecord.waterGlasses} / {targets.waterGlasses} แก้ว
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onAdjustWater(selectedHabitDate, -1)}
                  aria-label="ลดจำนวนแก้วน้ำ"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#BBF7D0] text-[#14532D] hover:bg-[#DCFCE7] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustWater(selectedHabitDate, 1)}
                  aria-label="เพิ่มจำนวนแก้วน้ำ"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#166534] text-white hover:bg-[#14532D] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Habit Checklist */}
            <ul className="divide-y divide-[#EDE3D2]">
              {HABIT_DEFINITIONS.map((habit) => {
                const checked = activeHabitRecord.completedHabits.includes(
                  habit.id
                );
                return (
                  <li key={habit.id}>
                    <button
                      type="button"
                      onClick={() => onToggleHabit(selectedHabitDate, habit.id)}
                      aria-pressed={checked}
                      className="w-full min-h-[56px] py-3 flex items-start gap-3 text-left cursor-pointer group"
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#166534] border-[#166534] text-white'
                            : 'bg-white border-[#C7B89E] group-hover:border-[#EA580C]'
                        }`}
                      >
                        {checked && <Check className="w-4 h-4" strokeWidth={2.5} />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            checked
                              ? 'text-[#166534] line-through decoration-[#86EFAC]'
                              : 'text-[#1E241E]'
                          }`}
                        >
                          {habit.titleTh}
                        </p>
                        <p className="text-xs text-[#5C665C] mt-0.5">
                          {habit.hintTh}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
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
  statusLabel?: string;
}

function MacroBar({
  label,
  current,
  target,
  unit,
  barClass,
  statusLabel,
}: MacroBarProps) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1 gap-2">
        <span className="font-medium text-[#1E241E]">
          {label}
          {statusLabel ? (
            <span className="text-[#5C665C] font-normal"> · {statusLabel}</span>
          ) : null}
        </span>
        <span className="font-numeric text-[#4A554A] tabular-nums shrink-0">
          {current.toFixed(0)} / {target} {unit}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#F3EADF] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
