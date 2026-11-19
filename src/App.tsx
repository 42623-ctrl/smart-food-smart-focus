import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { FoodDetailScreen } from './components/screens/FoodDetailScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { NutritionScreen } from './components/screens/NutritionScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { RecommendedScreen } from './components/screens/RecommendedScreen';
import { SearchScreen } from './components/screens/SearchScreen';
import { SplashScreen } from './components/screens/SplashScreen';
import { SummaryScreen } from './components/screens/SummaryScreen';
import { SurveyScreen } from './components/screens/SurveyScreen';
import { WeeklyPlannerScreen } from './components/screens/WeeklyPlannerScreen';
import { FOOD_MENUS } from './data/database';
import {
  generateBalancedWeeklyPlan,
  getMenuById,
  WEEK_DAYS,
} from './data/weeklyPlanner';
import {
  DailyHabitRecord,
  DayOfWeekId,
  FoodCategoryId,
  FoodMenu,
  GoalType,
  HabitId,
  MealLogEntry,
  MealSlot,
  SatisfactionSurvey,
  ScreenId,
  UserProfile,
  WeeklyMealPlan,
} from './types/nutrition';
import {
  getHabitRecordForDate,
  getTodayISO,
  loadHabitLogs,
  loadMealLogs,
  loadSurveys,
  loadUserProfile,
  loadWeeklyPlan,
  saveHabitLogs,
  saveMealLogs,
  saveSurveys,
  saveUserProfile,
  saveWeeklyPlan,
} from './utils/storage';

const SCREEN_TITLES: Record<ScreenId, string> = {
  splash: 'Smart Food Smart Focus',
  profile: 'ข้อมูลผู้ใช้งาน',
  home: 'หน้าหลัก',
  search: 'ค้นหาเมนูอาหาร',
  detail: 'รายละเอียดอาหาร',
  recommended: 'รายการอาหารแนะนำ',
  planner: 'ตารางอาหาร 7 วัน',
  nutrition: 'ข้อมูลโภชนาการ',
  survey: 'แบบประเมินความพึงพอใจ',
  summary: 'สรุปผลการใช้งาน',
};

const DEFAULT_FALLBACK_PROFILE: UserProfile = {
  name: 'ผู้ใช้งาน',
  age: 15,
  gender: 'other',
  activeGoal: 'focus',
  updatedAt: new Date().toISOString(),
};

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() =>
    loadUserProfile()
  );
  const [mealLogs, setMealLogs] = useState<MealLogEntry[]>(() =>
    loadMealLogs()
  );
  const [habitRecords, setHabitRecords] = useState<
    Record<string, DailyHabitRecord>
  >(() => loadHabitLogs());
  const [surveys, setSurveys] = useState<SatisfactionSurvey[]>(() =>
    loadSurveys()
  );
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyMealPlan>(() => {
    const saved = loadWeeklyPlan();
    if (saved) return saved;
    const profile = loadUserProfile();
    return generateBalancedWeeklyPlan(profile?.activeGoal ?? 'focus');
  });

  const [history, setHistory] = useState<ScreenId[]>(['splash']);
  const [selectedCategory, setSelectedCategory] = useState<
    FoodCategoryId | 'all'
  >('all');
  const [selectedMenu, setSelectedMenu] = useState<FoodMenu>(FOOD_MENUS[0]);
  const [latestSurvey, setLatestSurvey] = useState<SatisfactionSurvey | null>(
    () => {
      const existing = loadSurveys();
      return existing.length > 0 ? existing[existing.length - 1] : null;
    }
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentScreen = history[history.length - 1] ?? 'splash';

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = useCallback((screen: ScreenId) => {
    setHistory((prev) => {
      if (prev[prev.length - 1] === screen) return prev;
      return [...prev, screen];
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    saveUserProfile(profile);
    setHistory(['home']);
    showToast(`บันทึกข้อมูลของ ${profile.name} เรียบร้อยแล้ว`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGoal = (goal: GoalType) => {
    const active = userProfile ?? DEFAULT_FALLBACK_PROFILE;
    const updated: UserProfile = {
      ...active,
      activeGoal: goal,
      updatedAt: new Date().toISOString(),
    };
    setUserProfile(updated);
    saveUserProfile(updated);

    const regenerated = generateBalancedWeeklyPlan(goal);
    setWeeklyPlan(regenerated);
    saveWeeklyPlan(regenerated);

    showToast('อัปเดตเป้าหมาย เมนูแนะนำ และตารางอาหาร 7 วันแล้ว');
  };

  const handleResetWeeklyPlan = (goal: GoalType) => {
    const regenerated = generateBalancedWeeklyPlan(goal);
    setWeeklyPlan(regenerated);
    saveWeeklyPlan(regenerated);
    showToast('จัดตารางอาหาร 7 วันตามเป้าหมายเรียบร้อยแล้ว');
  };

  const handleSwapMealInPlan = (
    dayId: DayOfWeekId,
    slot: MealSlot,
    menuId: string
  ) => {
    const nextPlan: WeeklyMealPlan = {
      ...weeklyPlan,
      days: {
        ...weeklyPlan.days,
        [dayId]: {
          ...weeklyPlan.days[dayId],
          [slot]: menuId,
        },
      },
      updatedAt: new Date().toISOString(),
    };
    setWeeklyPlan(nextPlan);
    saveWeeklyPlan(nextPlan);
    const menu = getMenuById(menuId);
    showToast(`เปลี่ยนเมนูเป็น "${menu.nameTh}" แล้ว`);
  };

  const handleLogEntireDay = (dayId: DayOfWeekId) => {
    const daySlots = weeklyPlan.days[dayId];
    const todayISO = getTodayISO();
    const now = new Date().toISOString();
    const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

    const newEntries: MealLogEntry[] = slots.map((slot, idx) => {
      const menu = getMenuById(daySlots[slot]);
      return {
        id: `meal_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        dateISO: todayISO,
        menuId: menu.id,
        menuName: menu.nameTh,
        categoryId: menu.categoryId,
        mealSlot: slot,
        servings: 1,
        nutrition: { ...menu.nutrition },
        createdAt: now,
      };
    });

    const nextLogs = [...newEntries, ...mealLogs];
    setMealLogs(nextLogs);
    saveMealLogs(nextLogs);
    const dayName = WEEK_DAYS.find((d) => d.id === dayId)?.nameTh ?? 'วันนี้';
    showToast(`บันทึกแผนอาหาร${dayName} (4 มื้อ) ลงตัวคำนวณวันนี้แล้ว`);
  };

  const handleSelectCategory = (categoryId: FoodCategoryId) => {
    setSelectedCategory(categoryId);
    navigateTo('search');
  };

  const handleSelectMenu = (menu: FoodMenu) => {
    setSelectedMenu(menu);
    navigateTo('detail');
  };

  const handleLogMeal = (
    menu: FoodMenu,
    mealSlot: MealSlot,
    servings: number
  ) => {
    const entry: MealLogEntry = {
      id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      dateISO: getTodayISO(),
      menuId: menu.id,
      menuName: menu.nameTh,
      categoryId: menu.categoryId,
      mealSlot,
      servings,
      nutrition: {
        calories: menu.nutrition.calories * servings,
        proteinG: Number((menu.nutrition.proteinG * servings).toFixed(1)),
        carbsG: Number((menu.nutrition.carbsG * servings).toFixed(1)),
        fatG: Number((menu.nutrition.fatG * servings).toFixed(1)),
        sugarG: Number((menu.nutrition.sugarG * servings).toFixed(1)),
        fiberG: Number((menu.nutrition.fiberG * servings).toFixed(1)),
        omega3Mg: Math.round(menu.nutrition.omega3Mg * servings),
        cholineMg: Math.round(menu.nutrition.cholineMg * servings),
      },
      createdAt: new Date().toISOString(),
    };

    const nextLogs = [entry, ...mealLogs];
    setMealLogs(nextLogs);
    saveMealLogs(nextLogs);
    showToast(`บันทึก "${menu.nameTh}" (${servings} ที่) แล้ว`);
  };

  const handleRemoveMealLog = (logId: string) => {
    const nextLogs = mealLogs.filter((m) => m.id !== logId);
    setMealLogs(nextLogs);
    saveMealLogs(nextLogs);
    showToast('ลบรายการอาหารเรียบร้อยแล้ว');
  };

  const handleToggleHabit = (dateISO: string, habitId: HabitId) => {
    const existing = getHabitRecordForDate(habitRecords, dateISO);
    const exists = existing.completedHabits.includes(habitId);
    const updatedHabits = exists
      ? existing.completedHabits.filter((h) => h !== habitId)
      : [...existing.completedHabits, habitId];

    const nextRecords: Record<string, DailyHabitRecord> = {
      ...habitRecords,
      [dateISO]: {
        ...existing,
        completedHabits: updatedHabits,
      },
    };
    setHabitRecords(nextRecords);
    saveHabitLogs(nextRecords);
  };

  const handleAdjustWater = (dateISO: string, delta: number) => {
    const existing = getHabitRecordForDate(habitRecords, dateISO);
    const nextWater = Math.max(0, Math.min(12, existing.waterGlasses + delta));
    const nextRecords: Record<string, DailyHabitRecord> = {
      ...habitRecords,
      [dateISO]: {
        ...existing,
        waterGlasses: nextWater,
      },
    };
    setHabitRecords(nextRecords);
    saveHabitLogs(nextRecords);
  };

  const handleSubmitSurvey = (survey: SatisfactionSurvey) => {
    const nextSurveys = [...surveys, survey];
    setSurveys(nextSurveys);
    setLatestSurvey(survey);
    saveSurveys(nextSurveys);
    navigateTo('summary');
    showToast('ขอบคุณสำหรับการประเมินความพึงพอใจ');
  };

  const handleSaveImprovementFocus = (
    surveyId: string,
    focusItems: string[]
  ) => {
    const nextSurveys = surveys.map((s) =>
      s.id === surveyId ? { ...s, improvementFocus: focusItems } : s
    );
    setSurveys(nextSurveys);
    saveSurveys(nextSurveys);
    if (latestSurvey && latestSurvey.id === surveyId) {
      setLatestSurvey({ ...latestSurvey, improvementFocus: focusItems });
    }
    showToast('บันทึกหัวข้อที่ต้องการปรับปรุงเรียบร้อยแล้ว');
  };

  const handleExitApp = () => {
    setHistory(['splash']);
    showToast('ออกจากช่วงการใช้งานแล้ว สามารถกดเริ่มต้นใช้งานใหม่ได้ทุกเมื่อ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeProfile = userProfile ?? DEFAULT_FALLBACK_PROFILE;

  const canGoBack =
    currentScreen === 'detail' ||
    currentScreen === 'summary' ||
    (currentScreen === 'profile' && history.length > 1) ||
    (history.length > 1 &&
      currentScreen !== 'splash' &&
      currentScreen !== 'home');

  return (
    <AppShell
      currentScreen={currentScreen}
      screenTitle={SCREEN_TITLES[currentScreen]}
      canGoBack={canGoBack}
      onBack={handleBack}
      onNavigate={(screen) => {
        if (screen === 'home') {
          setHistory(['home']);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigateTo(screen);
        }
      }}
      userProfile={userProfile}
      toastMessage={toastMessage}
    >
      {currentScreen === 'splash' && (
        <SplashScreen
          existingProfile={userProfile}
          onStart={() => navigateTo('profile')}
          onQuickResume={() => {
            setHistory(['home']);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileScreen
          initialProfile={userProfile}
          canGoBack={history.length > 1}
          onBack={handleBack}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {currentScreen === 'home' && (
        <HomeScreen
          userProfile={activeProfile}
          mealLogs={mealLogs}
          habitRecords={habitRecords}
          onSelectGoal={handleSelectGoal}
          onSelectCategory={handleSelectCategory}
          onNavigate={navigateTo}
          onRemoveMealLog={handleRemoveMealLog}
          onToggleHabit={handleToggleHabit}
          onAdjustWater={handleAdjustWater}
        />
      )}

      {currentScreen === 'search' && (
        <SearchScreen
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSelectMenu={handleSelectMenu}
          onQuickLogMenu={(menu) => handleLogMeal(menu, 'lunch', 1)}
        />
      )}

      {currentScreen === 'detail' && (
        <FoodDetailScreen
          menu={selectedMenu}
          onLogMeal={handleLogMeal}
          onBack={handleBack}
        />
      )}

      {currentScreen === 'recommended' && (
        <RecommendedScreen
          userProfile={activeProfile}
          onSelectGoal={handleSelectGoal}
          onSelectMenu={handleSelectMenu}
          onOpenPlanner={() => navigateTo('planner')}
        />
      )}

      {currentScreen === 'planner' && (
        <WeeklyPlannerScreen
          userProfile={activeProfile}
          weeklyPlan={weeklyPlan}
          onSelectGoal={handleSelectGoal}
          onResetPlan={handleResetWeeklyPlan}
          onSwapMeal={handleSwapMealInPlan}
          onSelectMenu={handleSelectMenu}
          onLogMeal={handleLogMeal}
          onLogEntireDay={handleLogEntireDay}
        />
      )}

      {currentScreen === 'nutrition' && (
        <NutritionScreen userProfile={activeProfile} />
      )}

      {currentScreen === 'survey' && (
        <SurveyScreen onSubmitSurvey={handleSubmitSurvey} />
      )}

      {currentScreen === 'summary' && (
        <SummaryScreen
          userProfile={activeProfile}
          latestSurvey={latestSurvey}
          allSurveys={surveys}
          mealLogs={mealLogs}
          habitRecords={habitRecords}
          onSaveImprovementFocus={handleSaveImprovementFocus}
          onGoHome={() => {
            setHistory(['home']);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onExitApp={handleExitApp}
        />
      )}
    </AppShell>
  );
}
