import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck2,
  Check,
  ClipboardCheck,
  Copy,
  Download,
  Flame,
  Lock,
  Sparkles,
  Trophy,
  UserPen,
} from 'lucide-react';
import {
  calculateDailyTargets,
  GOAL_OPTIONS,
  HABIT_DEFINITIONS,
} from '../../data/database';
import { BADGE_DEFINITIONS, DAILY_MISSIONS } from '../../data/gamification';
import {
  BadgeId,
  DailyHabitRecord,
  GamificationState,
  GoalType,
  MealLogEntry,
  ScreenId,
  UserProfile,
} from '../../types/nutrition';
import { getLast7Days, getTodayISO } from '../../utils/storage';
import { Mascot } from '../Mascot';

interface ProfileStatsScreenProps {
  userProfile: UserProfile;
  mealLogs: MealLogEntry[];
  habitRecords: Record<string, DailyHabitRecord>;
  gamification: GamificationState;
  surveysCount: number;
  onNavigate: (screen: ScreenId) => void;
  onSelectGoal: (goal: GoalType) => void;
}

const GENDER_LABEL: Record<UserProfile['gender'], string> = {
  male: 'ชาย',
  female: 'หญิง',
  other: 'ไม่ระบุ',
};

const QUIZ_MODE_LABELS: Record<'quiz' | 'sugar_game' | 'match_game', string> = {
  quiz: 'ควิซโภชนาการประจำวัน',
  sugar_game: 'เกมทายน้ำตาลเครื่องดื่ม',
  match_game: 'เกมจับคู่สารอาหาร',
};

const BADGE_COLORS: Record<BadgeId, { bg: string; border: string; icon: string }> = {
  nutrition_explorer: { bg: '#ECFDF5', border: '#86EFAC', icon: '#16A34A' },
  breakfast_planner: { bg: '#FFF5EA', border: '#FED7AA', icon: '#EA580C' },
  week_conqueror: { bg: '#FEF3C7', border: '#FDE68A', icon: '#D97706' },
  health_student: { bg: '#E0F2FE', border: '#BAE6FD', icon: '#0284C7' },
  food_learner: { bg: '#FCE7F3', border: '#FBCFE8', icon: '#DB2777' },
};

export function ProfileStatsScreen({
  userProfile,
  mealLogs,
  habitRecords,
  gamification,
  surveysCount,
  onNavigate,
  onSelectGoal,
}: ProfileStatsScreenProps) {
  const [shareCardDataUrl, setShareCardDataUrl] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const todayISO = getTodayISO();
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
    () => mealLogs.filter((m) => m.dateISO === todayISO),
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

  const weeklyStats = useMemo(() => {
    return last7Days.map((day) => {
      const dayMeals = mealLogs.filter((m) => m.dateISO === day.dateISO);
      const calories = dayMeals.reduce((sum, m) => sum + m.nutrition.calories, 0);
      const habitCount = habitRecords[day.dateISO]?.completedHabits.length ?? 0;
      const water = habitRecords[day.dateISO]?.waterGlasses ?? 0;
      return {
        ...day,
        mealCount: dayMeals.length,
        calories,
        habitCount,
        water,
      };
    });
  }, [last7Days, mealLogs, habitRecords]);

  const maxWeeklyCalories = Math.max(
    targets.calories,
    ...weeklyStats.map((d) => d.calories),
    1
  );

  const completedMissionsToday =
    gamification.completedMissionsByDate[todayISO] ?? [];
  const unlockedBadgeMap = new Map(
    gamification.unlockedBadges.map((b) => [b.id, b.unlockedAt])
  );

  const handleGenerateShareCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream background
    ctx.fillStyle = '#FFFBF2';
    ctx.fillRect(0, 0, 800, 960);

    // Top peach gradient header card
    const grad = ctx.createLinearGradient(40, 40, 760, 290);
    grad.addColorStop(0, '#FFEDD5');
    grad.addColorStop(1, '#DCFCE7');
    ctx.fillStyle = grad;
    roundRect(ctx, 40, 40, 720, 240, 36);
    ctx.fill();

    ctx.fillStyle = '#EA580C';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Smart Food Smart Focus', 80, 102);

    ctx.fillStyle = '#1E241E';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(`สรุปความสำเร็จของ ${userProfile.name}`, 80, 162);

    ctx.fillStyle = '#4A554A';
    ctx.font = '22px sans-serif';
    ctx.fillText(
      `วันที่ ${todayISO}  ·  ${targets.ageGroupLabel}`,
      80,
      206
    );

    ctx.fillStyle = '#166534';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      `สถิติต่อเนื่อง ${gamification.streakDays} วัน  ·  ${gamification.totalPoints} คะแนน`,
      80,
      248
    );

    // Stats Grid Boxes
    const cards = [
      {
        label: 'ภารกิจวันนี้',
        value: `${completedMissionsToday.length} / ${DAILY_MISSIONS.length} ข้อ`,
        color: '#EA580C',
      },
      {
        label: 'เหรียญตราที่ปลดล็อก',
        value: `${gamification.unlockedBadges.length} / ${BADGE_DEFINITIONS.length} เหรียญ`,
        color: '#16A34A',
      },
      {
        label: 'พลังงานที่บันทึกวันนี้',
        value: `${Math.round(dailyTotals.calories)} kcal`,
        color: '#1E241E',
      },
      {
        label: 'โปรตีน / น้ำตาลวันนี้',
        value: `${dailyTotals.proteinG.toFixed(0)} ก. / ${dailyTotals.sugarG.toFixed(0)} ก.`,
        color: '#0369A1',
      },
    ];

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 40 + col * 372;
      const y = 315 + row * 195;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#F1E4D3';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, 348, 170, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5C665C';
      ctx.font = '22px sans-serif';
      ctx.fillText(c.label, x + 32, y + 62);

      ctx.fillStyle = c.color;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(c.value, x + 32, y + 122);
    });

    // Bottom encouraging banner
    ctx.fillStyle = '#FFF5EA';
    ctx.strokeStyle = '#FED7AA';
    ctx.lineWidth = 2;
    roundRect(ctx, 40, 725, 720, 175, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9A3412';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('น้องต้นกล้าขอเป็นกำลังใจให้ทุกมื้อของวัยเรียน!', 80, 785);

    ctx.fillStyle = '#4A554A';
    ctx.font = '22px sans-serif';
    ctx.fillText(
      `บันทึกอาหารวันนี้แล้ว ${todaysMeals.length} รายการ · ควิซโภชนาการ ${gamification.quizHistory.length} รอบ`,
      80,
      835
    );
    ctx.fillText('รับประทานอาหารครบ 5 หมู่ และดื่มน้ำให้เพียงพอทุกวัน', 80, 870);

    setShareCardDataUrl(canvas.toDataURL('image/png'));
  };

  const handleCopySummaryText = async () => {
    const text = [
      `Smart Food Smart Focus · สรุปประจำวันของ ${userProfile.name}`,
      `สถิติต่อเนื่อง: ${gamification.streakDays} วัน | คะแนนสะสม: ${gamification.totalPoints} แต้ม`,
      `ภารกิจวันนี้: ${completedMissionsToday.length}/${DAILY_MISSIONS.length} ข้อ | เหรียญตรา: ${gamification.unlockedBadges.length}/${BADGE_DEFINITIONS.length}`,
      `บันทึกอาหารวันนี้: ${todaysMeals.length} รายการ (${Math.round(dailyTotals.calories)} kcal, โปรตีน ${dailyTotals.proteinG.toFixed(0)} ก., น้ำตาล ${dailyTotals.sugarG.toFixed(0)} ก.)`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // ignore clipboard permission fallback
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      {/* 1. Profile & Gamification Overview Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#FFF3E3] via-[#FFF8EE] to-[#ECFDF5] border border-[#FED7AA] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <Mascot mood="happy" size="lg" />
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-semibold text-[#9A3412]">
                โปรไฟล์วัยเรียน · {targets.ageGroupLabel} · เพศ{GENDER_LABEL[userProfile.gender]}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
                {userProfile.name}
              </h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-sm text-[#4A554A]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#C2410C]">
                  <Flame className="w-4 h-4 text-[#EA580C]" />
                  ต่อเนื่อง {gamification.streakDays} วัน
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#166534]">
                  <Sparkles className="w-4 h-4 text-[#16A34A]" />
                  {gamification.totalPoints} คะแนนสะสม
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412]">
                  <Award className="w-4 h-4 text-[#EA580C]" />
                  {gamification.unlockedBadges.length}/{BADGE_DEFINITIONS.length} เหรียญตรา
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-[#FFF5EA] border border-[#FED7AA] text-[#1E241E] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <UserPen className="w-4 h-4 text-[#EA580C]" />
              <span>แก้ไขข้อมูลส่วนตัว</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('survey')}
              className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>ประเมินความพึงพอใจ ({surveysCount})</span>
            </button>
          </div>
        </div>

        {/* Active Goal Quick Switcher */}
        <div className="pt-4 border-t border-[#FED7AA]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold text-[#9A3412]">
            เป้าหมายหลักของคุณ:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {GOAL_OPTIONS.map((goal) => {
              const active = goal.id === userProfile.activeGoal;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onSelectGoal(goal.id)}
                  aria-pressed={active}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EA580C] text-white font-semibold'
                      : 'bg-white/90 text-[#4A554A] border border-[#FED7AA] hover:bg-white'
                  }`}
                >
                  {goal.titleTh}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Daily & Weekly Nutrition Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Nutrient Color-Coded Summary */}
        <div className="lg:col-span-5 card-cute p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              สถิติสารอาหารวันนี้
            </h3>
            <span className="font-numeric text-xs font-semibold text-[#5C665C] tabular-nums">
              {todaysMeals.length} รายการ
            </span>
          </div>

          <div className="space-y-3">
            <NutrientProgressRow
              label="พลังงานรวม"
              current={dailyTotals.calories}
              target={targets.calories}
              unit="kcal"
              barColor="#EA580C"
            />
            <NutrientProgressRow
              label="โปรตีน"
              current={dailyTotals.proteinG}
              target={targets.proteinG}
              unit="ก."
              barColor="#16A34A"
            />
            <NutrientProgressRow
              label="คาร์โบไฮเดรต"
              current={dailyTotals.carbsG}
              target={targets.carbsG}
              unit="ก."
              barColor="#F97316"
            />
            <NutrientProgressRow
              label="ไขมันรวม"
              current={dailyTotals.fatG}
              target={targets.fatG}
              unit="ก."
              barColor="#F59E0B"
            />
            <NutrientProgressRow
              label="ใยอาหาร"
              current={dailyTotals.fiberG}
              target={targets.fiberG}
              unit="ก."
              barColor="#8B5CF6"
            />
            <NutrientProgressRow
              label="น้ำตาล (แนะนำ ≤ 24 ก.)"
              current={dailyTotals.sugarG}
              target={targets.sugarMaxG}
              unit="ก."
              barColor={
                dailyTotals.sugarG > targets.sugarMaxG ? '#EF4444' : '#0EA5E9'
              }
            />
          </div>
        </div>

        {/* 7-Day Calorie & Habit Trend Chart */}
        <div className="lg:col-span-7 card-cute p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                แนวโน้มการกินและพฤติกรรม 7 วันล่าสุด
              </h3>
              <p className="text-xs sm:text-sm text-[#5C665C]">
                พลังงานที่บันทึกต่อวัน (kcal) พร้อมจำนวนพฤติกรรมดีที่ทำได้
              </p>
            </div>
            <span className="text-xs font-semibold text-[#166534]">
              เป้าหมาย {targets.calories.toLocaleString()} kcal/วัน
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 border-b border-[#F1E4D3] pb-3">
            {weeklyStats.map((day) => {
              const barPct = Math.max(
                day.calories > 0 ? 12 : 4,
                Math.min(100, Math.round((day.calories / maxWeeklyCalories) * 100))
              );
              return (
                <div
                  key={day.dateISO}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="font-numeric text-[10px] sm:text-xs text-[#5C665C] tabular-nums">
                    {day.calories > 0 ? Math.round(day.calories) : '–'}
                  </span>
                  <div className="w-full max-w-[36px] h-28 rounded-xl bg-[#FAF4E8] flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-lg transition-all duration-300 ${
                        day.isToday
                          ? 'bg-[#EA580C]'
                          : day.calories > 0
                          ? 'bg-[#4ADE80]'
                          : 'bg-[#E5DAC8]'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <span
                      className={`text-xs font-semibold block ${
                        day.isToday ? 'text-[#EA580C]' : 'text-[#1E241E]'
                      }`}
                    >
                      {day.dayShortTh}
                    </span>
                    <span className="font-numeric text-[10px] text-[#166534] tabular-nums">
                      {day.habitCount}/{HABIT_DEFINITIONS.length} ข้อ
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C665C]">
            <span>สีส้ม = วันนี้ · สีเขียว = วันที่บันทึกอาหารแล้ว</span>
            <span>บันทึกอาหารสะสมทั้งหมด {mealLogs.length} รายการ</span>
          </div>
        </div>
      </section>

      {/* 3. Collectible Badges Showcase (5 Badges) */}
      <section className="card-cute p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-[#EA580C]" />
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E241E]">
              เหรียญตราสะสมความสำเร็จ
            </h3>
          </div>
          <span className="font-numeric text-sm font-bold text-[#166534] tabular-nums">
            ปลดล็อกแล้ว {gamification.unlockedBadges.length} / {BADGE_DEFINITIONS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlockedAt = unlockedBadgeMap.get(badge.id);
            const isUnlocked = Boolean(unlockedAt);
            const palette = BADGE_COLORS[badge.id];

            return (
              <div
                key={badge.id}
                className="p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all"
                style={{
                  backgroundColor: isUnlocked ? palette.bg : '#FAF4E8',
                  borderColor: isUnlocked ? palette.border : '#E8DEC8',
                  opacity: isUnlocked ? 1 : 0.85,
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-2xs"
                      style={{ color: isUnlocked ? palette.icon : '#9CA3AF' }}
                    >
                      {isUnlocked ? (
                        <Award className="w-5 h-5" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isUnlocked ? 'text-[#166534]' : 'text-[#78716C]'
                      }`}
                    >
                      {isUnlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่ปลดล็อก'}
                    </span>
                  </div>

                  <h4 className="font-display text-sm sm:text-base font-bold text-[#1E241E]">
                    {badge.titleTh}
                  </h4>
                  <p className="text-xs text-[#4A554A] leading-relaxed">
                    {badge.descTh}
                  </p>
                </div>

                <p className="text-[11px] font-medium text-[#5C665C] pt-2 border-t border-black/5">
                  เงื่อนไข: {badge.criteriaTh}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Missions Progress & Quiz History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 card-cute p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-[#16A34A]" />
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                ภารกิจประจำวันนี้
              </h3>
            </div>
            <span className="font-numeric text-sm font-bold text-[#EA580C] tabular-nums">
              {completedMissionsToday.length}/{DAILY_MISSIONS.length}
            </span>
          </div>

          <ul className="divide-y divide-[#F1E4D3]">
            {DAILY_MISSIONS.map((m) => {
              const done = completedMissionsToday.includes(m.id);
              return (
                <li
                  key={m.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#FFF5EA] border border-[#FED7AA] text-[#EA580C]'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1E241E]">
                        {m.titleTh}
                      </p>
                      <p className="text-xs text-[#5C665C]">{m.descTh}</p>
                    </div>
                  </div>
                  <span className="font-numeric text-xs font-bold text-[#C2410C] shrink-0 tabular-nums">
                    +{m.points} แต้ม
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-6 card-cute p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#EA580C]" />
              <h3 className="font-display text-lg font-bold text-[#1E241E]">
                ประวัติการทำแบบทดสอบและมินิเกม
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('nutrition')}
              className="min-h-[36px] text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
            >
              ไปเล่นเกมเพิ่ม
            </button>
          </div>

          {gamification.quizHistory.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-[#5C665C]">
                ยังไม่มีประวัติการทำแบบทดสอบ ลองไปเล่นควิซหรือเกมทายน้ำตาลที่หน้าความรู้โภชนาการได้เลย!
              </p>
              <button
                type="button"
                onClick={() => onNavigate('nutrition')}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFF5EA] hover:bg-[#FFEDD5] text-[#9A3412] text-sm font-semibold cursor-pointer"
              >
                เปิดหน้ามินิเกมโภชนาการ
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#F1E4D3] max-h-60 overflow-y-auto">
              {gamification.quizHistory.slice(0, 8).map((item) => (
                <li
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#1E241E]">
                      {QUIZ_MODE_LABELS[item.mode]}
                    </p>
                    <p className="text-xs text-[#5C665C]">{item.dateISO}</p>
                  </div>
                  <span className="font-numeric font-bold text-[#166534] tabular-nums shrink-0">
                    {item.score} / {item.total} คะแนน
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 5. Optional Shareable Daily Achievement Card */}
      <section className="rounded-3xl bg-white border border-[#F1E4D3] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              การ์ดสรุปความสำเร็จประจำวัน (เลือกแชร์ได้)
            </h3>
            <p className="text-xs sm:text-sm text-[#5C665C]">
              สร้างภาพสรุปสถิติการกินดีและภารกิจของวันนี้ไว้เก็บเป็นกำลังใจหรือแชร์ให้เพื่อนและครอบครัว
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopySummaryText}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FAF4E8] hover:bg-[#FFF0E0] border border-[#E7DEC9] text-[#1E241E] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-4 h-4 text-[#16A34A]" />
                  <span>คัดลอกข้อความแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>คัดลอกสรุป</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGenerateShareCard}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>สร้างภาพการ์ดสรุป</span>
            </button>
          </div>
        </div>

        {shareCardDataUrl && (
          <div className="pt-4 border-t border-[#F1E4D3] flex flex-col items-center gap-4 animate-pop-in">
            <img
              src={shareCardDataUrl}
              alt="ภาพการ์ดสรุปความสำเร็จประจำวัน Smart Food Smart Focus"
              className="w-full max-w-sm rounded-3xl border border-[#F1E4D3] shadow-md"
            />
            <a
              href={shareCardDataUrl}
              download={`smart-food-focus-${todayISO}.png`}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>ดาวน์โหลดภาพสรุป (.png)</span>
            </a>
          </div>
        )}
      </section>
    </div>
  );
}

function NutrientProgressRow({
  label,
  current,
  target,
  unit,
  barColor,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
  barColor: string;
}) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-semibold text-[#1E241E]">{label}</span>
        <span className="font-numeric font-semibold text-[#4A554A] tabular-nums">
          {current.toFixed(0)} / {target} {unit}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-[#F3EADF] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
