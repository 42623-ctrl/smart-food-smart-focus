import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { QuickLogModal } from './components/QuickLogModal';
import { RandomMenuModal } from './components/RandomMenuModal';
import { FoodDetailScreen } from './components/screens/FoodDetailScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { NutritionScreen } from './components/screens/NutritionScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { ProfileStatsScreen } from './components/screens/ProfileStatsScreen';
import { RecommendedScreen } from './components/screens/RecommendedScreen';
import { SearchScreen } from './components/screens/SearchScreen';
import { SplashScreen } from './components/screens/SplashScreen';
import { SummaryScreen } from './components/screens/SummaryScreen';
import { SurveyScreen } from './components/screens/SurveyScreen';
import { WeeklyPlannerScreen } from './components/screens/WeeklyPlannerScreen';
import { FOOD_MENUS } from './data/database';
import { BADGE_DEFINITIONS, DAILY_MISSIONS } from './data/gamification';
import {
  generateBalancedWeeklyPlan,
  getMenuById,
  WEEK_DAYS,
} from './data/weeklyPlanner';
import {
  BadgeId,
  DailyHabitRecord,
  DayOfWeekId,
  FoodCategoryId,
  FoodMenu,
  GamificationState,
  GoalType,
  HabitId,
  MealLogEntry,
  MealSlot,
  MissionId,
  NutrientTopicId,
  QuizHistoryEntry,
  SatisfactionSurvey,
  ScreenId,
  UserProfile,
  WeeklyMealPlan,
} from './types/nutrition';
import {
  getHabitRecordForDate,
  getTodayISO,
  loadGamification,
  loadHabitLogs,
  loadMealLogs,
  loadSurveys,
  loadUserProfile,
  loadWeeklyPlan,
  saveGamification,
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
  search: 'ค้นหาอาหารและบันทึก',
  detail: 'รายละเอียดอาหาร',
  recommended: 'เมนูแนะนำรายบุคคล',
  planner: 'แผนอาหาร 7 วัน',
  nutrition: 'ความรู้โภชนาการ',
  profile_stats: 'โปรไฟล์และสถิติ',
  survey: 'แบบประเมินความพึงพอใจ',
  summary: 'สรุปผลการประเมิน',
};

const DEFAULT_FALLBACK_PROFILE: UserProfile = {
  name: 'ผู้ใช้งาน',
  age: 15,
  gender: 'other',
  activeGoal: 'focus',
  updatedAt: new Date().toISOString(),
};

function computeNextGamification(
  prev: GamificationState,
  currentMeals: MealLogEntry[],
  nextExploredTopics: NutrientTopicId[],
  nextQuizHistory: QuizHistoryEntry[]
): { nextState: GamificationState; newlyUnlockedBadgeTitles: string[] } {
  const todayISO = getTodayISO();
  const existingTodayMissions = prev.completedMissionsByDate[todayISO] ?? [];
  const todaysMeals = currentMeals.filter((m) => m.dateISO === todayISO);
  const distinctTodayCategories = new Set(todaysMeals.map((m) => m.categoryId));
  const hasQuizToday = nextQuizHistory.some((q) => q.dateISO === todayISO);

  const earnedCandidates: MissionId[] = [];
  if (nextExploredTopics.length >= 1) earnedCandidates.push('learn_nutrient');
  if (todaysMeals.length >= 1) earnedCandidates.push('log_meal');
  if (distinctTodayCategories.size >= 2) earnedCandidates.push('diverse_menu');
  if (hasQuizToday) earnedCandidates.push('daily_quiz');

  const addedMissions = earnedCandidates.filter(
    (mId) => !existingTodayMissions.includes(mId)
  );
  const pointsAdded = addedMissions.reduce((sum, mId) => {
    const def = DAILY_MISSIONS.find((d) => d.id === mId);
    return sum + (def?.points ?? 0);
  }, 0);

  const nextTodayMissions = [...existingTodayMissions, ...addedMissions];
  const nextTotalPoints = prev.totalPoints + pointsAdded;

  const existingBadgeIds = new Set(prev.unlockedBadges.map((b) => b.id));
  const badgeCandidates: BadgeId[] = [];
  if (nextExploredTopics.length >= 3) badgeCandidates.push('nutrition_explorer');
  if (currentMeals.some((m) => m.mealSlot === 'breakfast')) {
    badgeCandidates.push('breakfast_planner');
  }
  const distinctMealDates = new Set(currentMeals.map((m) => m.dateISO));
  if (prev.streakDays >= 7 || distinctMealDates.size >= 7) {
    badgeCandidates.push('week_conqueror');
  }
  if (nextTotalPoints >= 60) badgeCandidates.push('health_student');
  if (nextQuizHistory.length >= 1) badgeCandidates.push('food_learner');

  const nowISO = new Date().toISOString();
  const newlyUnlocked = badgeCandidates.filter((id) => !existingBadgeIds.has(id));
  const nextBadges = [
    ...prev.unlockedBadges,
    ...newlyUnlocked.map((id) => ({ id, unlockedAt: nowISO })),
  ];

  const newlyUnlockedBadgeTitles = newlyUnlocked.map(
    (id) => BADGE_DEFINITIONS.find((b) => b.id === id)?.titleTh ?? id
  );

  const nextState: GamificationState = {
    ...prev,
    completedMissionsByDate: {
      ...prev.completedMissionsByDate,
      [todayISO]: nextTodayMissions,
    },
    unlockedBadges: nextBadges,
    exploredTopics: nextExploredTopics,
    quizHistory: nextQuizHistory,
    totalPoints: nextTotalPoints,
  };

  return { nextState, newlyUnlockedBadgeTitles };
}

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
  const [gamification, setGamification] = useState<GamificationState>(() =>
    loadGamification()
  );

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

  const [quickLogModalState, setQuickLogModalState] = useState<{
    isOpen: boolean;
    initialMenu: FoodMenu | null;
    editingEntry: MealLogEntry | null;
  }>({
    isOpen: false,
    initialMenu: null,
    editingEntry: null,
  });
  const [isRandomizerOpen, setIsRandomizerOpen] = useState(false);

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

  const syncGamificationAfterMealUpdate = useCallback(
    (nextMeals: MealLogEntry[], baseToast: string) => {
      setGamification((prev) => {
        const { nextState, newlyUnlockedBadgeTitles } = computeNextGamification(
          prev,
          nextMeals,
          prev.exploredTopics,
          prev.quizHistory
        );
        saveGamification(nextState);
        if (newlyUnlockedBadgeTitles.length > 0) {
          showToast(
            `${baseToast} · ปลดล็อกเหรียญ "${newlyUnlockedBadgeTitles[0]}"!`
          );
        } else {
          showToast(baseToast);
        }
        return nextState;
      });
    },
    [showToast]
  );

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

    showToast('อัปเดตเป้าหมาย เมนูแนะนำ และแผนอาหาร 7 วันแล้ว');
  };

  const handleResetWeeklyPlan = (goal: GoalType) => {
    const regenerated = generateBalancedWeeklyPlan(goal);
    setWeeklyPlan(regenerated);
    saveWeeklyPlan(regenerated);
    showToast('จัดแผนอาหาร 7 วันใหม่ตามเป้าหมายเรียบร้อยแล้ว');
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
    syncGamificationAfterMealUpdate(
      nextLogs,
      `บันทึกแผนอาหาร${dayName} (4 มื้อ) ลงตัวคำนวณวันนี้แล้ว`
    );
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
    syncGamificationAfterMealUpdate(
      nextLogs,
      `บันทึก "${menu.nameTh}" (${servings} ที่) แล้ว`
    );
  };

  const handleConfirmEditMealLog = (
    logId: string,
    mealSlot: MealSlot,
    servings: number
  ) => {
    const nextLogs = mealLogs.map((entry) => {
      if (entry.id !== logId) return entry;
      const menu = getMenuById(entry.menuId);
      return {
        ...entry,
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
      };
    });
    setMealLogs(nextLogs);
    saveMealLogs(nextLogs);
    showToast('อัปเดตรายการอาหารเรียบร้อยแล้ว');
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

  const handleExploreTopic = useCallback(
    (topicId: NutrientTopicId) => {
      setGamification((prev) => {
        const todayISO = getTodayISO();
        const alreadyExplored = prev.exploredTopics.includes(topicId);
        const alreadyMissionDone = (
          prev.completedMissionsByDate[todayISO] ?? []
        ).includes('learn_nutrient');

        if (alreadyExplored && alreadyMissionDone) {
          return prev;
        }

        const nextExplored = alreadyExplored
          ? prev.exploredTopics
          : [...prev.exploredTopics, topicId];

        const { nextState, newlyUnlockedBadgeTitles } = computeNextGamification(
          prev,
          mealLogs,
          nextExplored,
          prev.quizHistory
        );
        saveGamification(nextState);

        if (newlyUnlockedBadgeTitles.length > 0) {
          showToast(`ปลดล็อกเหรียญ "${newlyUnlockedBadgeTitles[0]}"!`);
        }
        return nextState;
      });
    },
    [mealLogs, showToast]
  );

  const handleCompleteQuiz = useCallback(
    (entry: QuizHistoryEntry) => {
      setGamification((prev) => {
        const nextQuizHistory = [entry, ...prev.quizHistory];
        const { nextState, newlyUnlockedBadgeTitles } = computeNextGamification(
          prev,
          mealLogs,
          prev.exploredTopics,
          nextQuizHistory
        );
        saveGamification(nextState);

        if (newlyUnlockedBadgeTitles.length > 0) {
          showToast(
            `บันทึกผลแบบทดสอบแล้ว · ปลดล็อกเหรียญ "${newlyUnlockedBadgeTitles[0]}"!`
          );
        } else {
          showToast('บันทึกผลแบบทดสอบและอัปเดตภารกิจประจำวันแล้ว');
        }
        return nextState;
      });
    },
    [mealLogs, showToast]
  );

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

  const openQuickLogModal = (menu: FoodMenu | null = null) => {
    setQuickLogModalState({
      isOpen: true,
      initialMenu: menu,
      editingEntry: null,
    });
  };

  const openEditMealModal = (entry: MealLogEntry) => {
    setQuickLogModalState({
      isOpen: true,
      initialMenu: null,
      editingEntry: entry,
    });
  };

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
      onOpenQuickLog={() => openQuickLogModal(null)}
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
          gamification={gamification}
          onSelectGoal={handleSelectGoal}
          onNavigate={navigateTo}
          onOpenQuickLog={() => openQuickLogModal(null)}
          onOpenRandomizer={() => setIsRandomizerOpen(true)}
          onSelectMenu={handleSelectMenu}
          onEditMealLog={openEditMealModal}
          onRemoveMealLog={handleRemoveMealLog}
          onToggleHabit={handleToggleHabit}
          onAdjustWater={handleAdjustWater}
        />
      )}

      {currentScreen === 'search' && (
        <SearchScreen
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          userProfile={activeProfile}
          mealLogs={mealLogs}
          onSelectMenu={handleSelectMenu}
          onQuickLogMenu={(menu) => openQuickLogModal(menu)}
          onEditMealLog={openEditMealModal}
          onRemoveMealLog={handleRemoveMealLog}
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
          onOpenRandomizer={() => setIsRandomizerOpen(true)}
          onQuickLogMenu={(menu) => openQuickLogModal(menu)}
        />
      )}

      {currentScreen === 'planner' && (
        <WeeklyPlannerScreen
          userProfile={activeProfile}
          weeklyPlan={weeklyPlan}
          mealLogs={mealLogs}
          onSelectGoal={handleSelectGoal}
          onResetPlan={handleResetWeeklyPlan}
          onSwapMeal={handleSwapMealInPlan}
          onSelectMenu={handleSelectMenu}
          onLogMeal={handleLogMeal}
          onLogEntireDay={handleLogEntireDay}
        />
      )}

      {currentScreen === 'nutrition' && (
        <NutritionScreen
          userProfile={activeProfile}
          gamification={gamification}
          onExploreTopic={handleExploreTopic}
          onCompleteQuiz={handleCompleteQuiz}
        />
      )}

      {currentScreen === 'profile_stats' && (
        <ProfileStatsScreen
          userProfile={activeProfile}
          mealLogs={mealLogs}
          habitRecords={habitRecords}
          gamification={gamification}
          surveysCount={surveys.length}
          onNavigate={navigateTo}
          onSelectGoal={handleSelectGoal}
        />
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

      {quickLogModalState.isOpen && (
        <QuickLogModal
          initialMenu={quickLogModalState.initialMenu}
          editingEntry={quickLogModalState.editingEntry}
          onClose={() =>
            setQuickLogModalState({
              isOpen: false,
              initialMenu: null,
              editingEntry: null,
            })
          }
          onConfirmLog={handleLogMeal}
          onConfirmEdit={handleConfirmEditMealLog}
        />
      )}

      {isRandomizerOpen && (
        <RandomMenuModal
          activeGoal={activeProfile.activeGoal}
          onClose={() => setIsRandomizerOpen(false)}
          onSelectMenu={handleSelectMenu}
          onQuickLog={(menu) => openQuickLogModal(menu)}
        />
      )}
    </AppShell>
  );
}
