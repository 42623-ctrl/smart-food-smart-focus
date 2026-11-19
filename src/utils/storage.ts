import {
  DailyHabitRecord,
  HabitId,
  MealLogEntry,
  SatisfactionSurvey,
  UserProfile,
  WeeklyMealPlan,
} from '../types/nutrition';

const STORAGE_KEYS = {
  USER_PROFILE: 'sfsf_user_profile_v1',
  MEAL_LOGS: 'sfsf_meal_logs_v1',
  HABIT_LOGS: 'sfsf_habit_logs_v1',
  SURVEYS: 'sfsf_surveys_v1',
  WEEKLY_PLAN: 'sfsf_weekly_plan_v1',
};

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLast7Days(): { dateISO: string; dayShortTh: string; dayNum: string; isToday: boolean }[] {
  const thaiDays = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  const todayISO = getTodayISO();
  const result: { dateISO: string; dayShortTh: string; dayNum: string; isToday: boolean }[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateISO = `${year}-${month}-${day}`;
    result.push({
      dateISO,
      dayShortTh: thaiDays[d.getDay()],
      dayNum: String(d.getDate()),
      isToday: dateISO === todayISO,
    });
  }
  return result;
}

export function loadUserProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch {
    // ignore storage quota issues
  }
}

export function loadMealLogs(): MealLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEAL_LOGS);
    return raw ? (JSON.parse(raw) as MealLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveMealLogs(logs: MealLogEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MEAL_LOGS, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

export function loadHabitLogs(): Record<string, DailyHabitRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HABIT_LOGS);
    return raw ? (JSON.parse(raw) as Record<string, DailyHabitRecord>) : {};
  } catch {
    return {};
  }
}

export function saveHabitLogs(records: Record<string, DailyHabitRecord>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HABIT_LOGS, JSON.stringify(records));
  } catch {
    // ignore
  }
}

export function getHabitRecordForDate(
  records: Record<string, DailyHabitRecord>,
  dateISO: string
): DailyHabitRecord {
  return (
    records[dateISO] || {
      dateISO,
      completedHabits: [] as HabitId[],
      waterGlasses: 0,
    }
  );
}

export function loadSurveys(): SatisfactionSurvey[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SURVEYS);
    return raw ? (JSON.parse(raw) as SatisfactionSurvey[]) : [];
  } catch {
    return [];
  }
}

export function saveSurveys(surveys: SatisfactionSurvey[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SURVEYS, JSON.stringify(surveys));
  } catch {
    // ignore
  }
}

export function loadWeeklyPlan(): WeeklyMealPlan | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEEKLY_PLAN);
    return raw ? (JSON.parse(raw) as WeeklyMealPlan) : null;
  } catch {
    return null;
  }
}

export function saveWeeklyPlan(plan: WeeklyMealPlan): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WEEKLY_PLAN, JSON.stringify(plan));
  } catch {
    // ignore
  }
}
