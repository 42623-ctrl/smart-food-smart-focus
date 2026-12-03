export type ScreenId =
  | 'splash'
  | 'profile'
  | 'home'
  | 'search'
  | 'detail'
  | 'recommended'
  | 'planner'
  | 'nutrition'
  | 'profile_stats'
  | 'survey'
  | 'summary';

export type DayOfWeekId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type GenderType = 'male' | 'female' | 'other';

export type GoalType = 'focus' | 'brain_support' | 'healthy_choice';

export type FoodCategoryId = 'fish' | 'egg' | 'nuts' | 'vegetables' | 'fruits';

export type LifestyleTagId =
  | 'quick_5min'
  | 'pre_study'
  | 'convenience_store'
  | 'canteen'
  | 'budget'
  | 'healthy_snack';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type NutrientTopicId =
  | 'protein'
  | 'carbs'
  | 'fat'
  | 'vitamin'
  | 'mineral'
  | 'sugar';

export type MascotMood =
  | 'greeting'
  | 'happy'
  | 'encourage'
  | 'recommend'
  | 'thinking'
  | 'thanking';

export type MissionId =
  | 'learn_nutrient'
  | 'log_meal'
  | 'diverse_menu'
  | 'daily_quiz';

export type BadgeId =
  | 'nutrition_explorer'
  | 'breakfast_planner'
  | 'week_conqueror'
  | 'health_student'
  | 'food_learner';

export interface WeeklyMealPlan {
  goal: GoalType;
  days: Record<DayOfWeekId, Record<MealSlot, string>>;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: GenderType;
  activeGoal: GoalType;
  updatedAt: string;
}

export interface DailyNutrientTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarMaxG: number;
  waterGlasses: number;
  ageGroupLabel: string;
  referenceNote: string;
}

export interface GoalOption {
  id: GoalType;
  titleTh: string;
  shortDescTh: string;
  nutritionFocusTh: string;
}

export interface FoodCategory {
  id: FoodCategoryId;
  nameTh: string;
  subtitleTh: string;
  keyNutrientsTh: string;
}

export interface NutrientProfile {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sugarG: number;
  fiberG: number;
  omega3Mg: number;
  cholineMg: number;
}

export interface FoodMenu {
  id: string;
  nameTh: string;
  categoryId: FoodCategoryId;
  imageUrl: string;
  servingLabel: string;
  shortDescTh: string;
  shortTags: string[];
  lifestyleTags: LifestyleTagId[];
  keyIngredients: string[];
  nutrition: NutrientProfile;
  brainNutrients: string[];
  sugarLevel: 'low' | 'moderate';
  benefitsTh: string;
  goalReasons: Record<GoalType, string>;
  targetGoals: GoalType[];
  suitableAgeNote: string;
  sourceRef: string;
}

export interface NutritionTopic {
  id: NutrientTopicId;
  titleTh: string;
  taglineTh: string;
  summaryBulletTh: string;
  roleInBodyTh: string;
  roleInBrainTh: string;
  dailyGuidelineTh: string;
  foodSourcesTh: string[];
  cautionTh: string;
  sourceRef: string;
}

export interface MealLogEntry {
  id: string;
  dateISO: string;
  menuId: string;
  menuName: string;
  categoryId: FoodCategoryId;
  mealSlot: MealSlot;
  servings: number;
  nutrition: NutrientProfile;
  createdAt: string;
}

export type HabitId =
  | 'breakfast'
  | 'low_sugar'
  | 'veggies_fruits'
  | 'brain_protein'
  | 'whole_snack'
  | 'adequate_water';

export interface HabitDefinition {
  id: HabitId;
  titleTh: string;
  hintTh: string;
}

export interface DailyHabitRecord {
  dateISO: string;
  completedHabits: HabitId[];
  waterGlasses: number;
}

export interface SatisfactionSurvey {
  id: string;
  designScore: number;
  usabilityScore: number;
  accuracyScore: number;
  overallScore: number;
  averageScore: number;
  quickFeedbackTags?: string[];
  comment: string;
  improvementFocus: string[];
  submittedAt: string;
}

export interface MissionDefinition {
  id: MissionId;
  titleTh: string;
  descTh: string;
  points: number;
}

export interface BadgeDefinition {
  id: BadgeId;
  titleTh: string;
  descTh: string;
  criteriaTh: string;
}

export interface QuizHistoryEntry {
  id: string;
  dateISO: string;
  mode: 'quiz' | 'sugar_game' | 'match_game';
  score: number;
  total: number;
  createdAt: string;
}

export interface GamificationState {
  streakDays: number;
  lastActiveDateISO: string;
  activeDates: string[];
  completedMissionsByDate: Record<string, MissionId[]>;
  unlockedBadges: { id: BadgeId; unlockedAt: string }[];
  exploredTopics: NutrientTopicId[];
  quizHistory: QuizHistoryEntry[];
  totalPoints: number;
}

export interface EverydayBeverageExample {
  id: string;
  nameTh: string;
  servingLabel: string;
  sugarG: number;
  calories: number;
  tipTh: string;
  sourceRef: string;
}

export interface QuizQuestion {
  id: string;
  questionTh: string;
  options: string[];
  correctIndex: number;
  explanationTh: string;
  sourceRef: string;
}

export interface NutrientMatchPair {
  id: string;
  nutrientTh: string;
  benefitTh: string;
}
