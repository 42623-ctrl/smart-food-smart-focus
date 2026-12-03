import { FOOD_MENUS } from './database';
import {
  DayOfWeekId,
  FoodCategoryId,
  FoodMenu,
  GoalType,
  MealSlot,
  NutrientProfile,
  WeeklyMealPlan,
} from '../types/nutrition';

export interface WeekDayInfo {
  id: DayOfWeekId;
  shortTh: string;
  nameTh: string;
  focusThemeTh: string;
}

export const WEEK_DAYS: WeekDayInfo[] = [
  {
    id: 'mon',
    shortTh: 'จ.',
    nameTh: 'วันจันทร์',
    focusThemeTh: 'เริ่มต้นสัปดาห์ด้วยพลังงานคงที่และโคลีนยามเช้า',
  },
  {
    id: 'tue',
    shortTh: 'อ.',
    nameTh: 'วันอังคาร',
    focusThemeTh: 'เสริมโอเมก้า-3 จากปลาและวิตามินจากผักหลากสี',
  },
  {
    id: 'wed',
    shortTh: 'พ.',
    nameTh: 'วันพุธ',
    focusThemeTh: 'กลางสัปดาห์สมดุลโปรตีนพืชและธาตุเหล็ก',
  },
  {
    id: 'thu',
    shortTh: 'พฤ.',
    nameTh: 'วันพฤหัสบดี',
    focusThemeTh: 'เติมใยอาหารและไขมันดีเพื่อความสดชื่นต่อเนื่อง',
  },
  {
    id: 'fri',
    shortTh: 'ศ.',
    nameTh: 'วันศุกร์',
    focusThemeTh: 'มื้อเบาสมองปลอดโปร่งก่อนเข้าช่วงสุดสัปดาห์',
  },
  {
    id: 'sat',
    shortTh: 'ส.',
    nameTh: 'วันเสาร์',
    focusThemeTh: 'เติมสารต้านอนุมูลอิสระและมื้ออาหารครอบครัว',
  },
  {
    id: 'sun',
    shortTh: 'อา.',
    nameTh: 'วันอาทิตย์',
    focusThemeTh: 'เตรียมความพร้อมร่างกายและสมองก่อนเปิดเรียน',
  },
];

const MENU_BY_ID: Record<string, FoodMenu> = Object.fromEntries(
  FOOD_MENUS.map((m) => [m.id, m])
);

export function getMenuById(menuId: string): FoodMenu {
  return MENU_BY_ID[menuId] ?? FOOD_MENUS[0];
}

// Curated balanced 7-day templates per user goal, cycling fish, egg, nuts, vegetables, and fruits
const GOAL_WEEKLY_TEMPLATES: Record<
  GoalType,
  Record<DayOfWeekId, Record<MealSlot, string>>
> = {
  focus: {
    mon: {
      breakfast: 'steamed-egg-custard',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'broccoli-chicken-stirfry',
      snack: 'soy-milk-chia-almond',
    },
    tue: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'tofu-edamame-salad',
      snack: 'berry-banana-yogurt',
    },
    wed: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'canteen-kale-pork-egg',
      dinner: 'roasted-pumpkin-soup',
      snack: 'soy-milk-chia-almond',
    },
    thu: {
      breakfast: 'avocado-banana-toast',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'broccoli-chicken-stirfry',
      snack: 'berry-banana-yogurt',
    },
    fri: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'tofu-edamame-salad',
      dinner: 'salmon-teriyaki-rice',
      snack: 'soy-milk-chia-almond',
    },
    sat: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'broccoli-chicken-stirfry',
      dinner: 'steamed-mackerel-veggies',
      snack: 'berry-banana-yogurt',
    },
    sun: {
      breakfast: 'steamed-egg-custard',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'roasted-pumpkin-soup',
      snack: 'soy-milk-chia-almond',
    },
  },
  brain_support: {
    mon: {
      breakfast: 'steamed-egg-custard',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'tofu-edamame-salad',
      snack: 'soy-milk-chia-almond',
    },
    tue: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'broccoli-chicken-stirfry',
      snack: 'berry-banana-yogurt',
    },
    wed: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'canteen-kale-pork-egg',
      dinner: 'roasted-pumpkin-soup',
      snack: 'soy-milk-chia-almond',
    },
    thu: {
      breakfast: 'steamed-egg-custard',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'tofu-edamame-salad',
      snack: 'berry-banana-yogurt',
    },
    fri: {
      breakfast: 'avocado-banana-toast',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'broccoli-chicken-stirfry',
      snack: 'soy-milk-chia-almond',
    },
    sat: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'roasted-pumpkin-soup',
      snack: 'berry-banana-yogurt',
    },
    sun: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'tofu-edamame-salad',
      snack: 'soy-milk-chia-almond',
    },
  },
  healthy_choice: {
    mon: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'tofu-edamame-salad',
      snack: 'berry-banana-yogurt',
    },
    tue: {
      breakfast: 'avocado-banana-toast',
      lunch: 'canteen-kale-pork-egg',
      dinner: 'roasted-pumpkin-soup',
      snack: 'soy-milk-chia-almond',
    },
    wed: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'tofu-edamame-salad',
      snack: 'berry-banana-yogurt',
    },
    thu: {
      breakfast: 'spinach-tomato-omelette',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'broccoli-chicken-stirfry',
      snack: 'soy-milk-chia-almond',
    },
    fri: {
      breakfast: 'avocado-banana-toast',
      lunch: 'broccoli-chicken-stirfry',
      dinner: 'roasted-pumpkin-soup',
      snack: 'berry-banana-yogurt',
    },
    sat: {
      breakfast: 'steamed-egg-custard',
      lunch: 'salmon-teriyaki-rice',
      dinner: 'tofu-edamame-salad',
      snack: 'soy-milk-chia-almond',
    },
    sun: {
      breakfast: 'tuna-wholewheat-sandwich',
      lunch: 'steamed-mackerel-veggies',
      dinner: 'roasted-pumpkin-soup',
      snack: 'berry-banana-yogurt',
    },
  },
};

export function generateBalancedWeeklyPlan(goal: GoalType): WeeklyMealPlan {
  const template = GOAL_WEEKLY_TEMPLATES[goal] ?? GOAL_WEEKLY_TEMPLATES.focus;
  const days = Object.fromEntries(
    WEEK_DAYS.map((day) => [day.id, { ...template[day.id] }])
  ) as Record<DayOfWeekId, Record<MealSlot, string>>;

  return {
    goal,
    days,
    updatedAt: new Date().toISOString(),
  };
}

export function computeDayNutrition(
  slots: Record<MealSlot, string>
): NutrientProfile {
  const meals = [
    getMenuById(slots.breakfast),
    getMenuById(slots.lunch),
    getMenuById(slots.dinner),
    getMenuById(slots.snack),
  ];

  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.nutrition.calories,
      proteinG: Number((acc.proteinG + m.nutrition.proteinG).toFixed(1)),
      carbsG: Number((acc.carbsG + m.nutrition.carbsG).toFixed(1)),
      fatG: Number((acc.fatG + m.nutrition.fatG).toFixed(1)),
      sugarG: Number((acc.sugarG + m.nutrition.sugarG).toFixed(1)),
      fiberG: Number((acc.fiberG + m.nutrition.fiberG).toFixed(1)),
      omega3Mg: acc.omega3Mg + m.nutrition.omega3Mg,
      cholineMg: acc.cholineMg + m.nutrition.cholineMg,
    }),
    {
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      sugarG: 0,
      fiberG: 0,
      omega3Mg: 0,
      cholineMg: 0,
    }
  );
}

export interface WeeklyBalanceSummary {
  avgCalories: number;
  avgProteinG: number;
  avgSugarG: number;
  avgFiberG: number;
  categoryCounts: Record<FoodCategoryId, number>;
  totalMeals: number;
}

export function computeWeeklyBalance(plan: WeeklyMealPlan): WeeklyBalanceSummary {
  const categoryCounts: Record<FoodCategoryId, number> = {
    fish: 0,
    egg: 0,
    nuts: 0,
    vegetables: 0,
    fruits: 0,
  };

  let sumCalories = 0;
  let sumProtein = 0;
  let sumSugar = 0;
  let sumFiber = 0;

  for (const day of WEEK_DAYS) {
    const slots = plan.days[day.id];
    const dayTotals = computeDayNutrition(slots);
    sumCalories += dayTotals.calories;
    sumProtein += dayTotals.proteinG;
    sumSugar += dayTotals.sugarG;
    sumFiber += dayTotals.fiberG;

    (['breakfast', 'lunch', 'dinner', 'snack'] as MealSlot[]).forEach((slot) => {
      const menu = getMenuById(slots[slot]);
      categoryCounts[menu.categoryId] += 1;
    });
  }

  return {
    avgCalories: Math.round(sumCalories / 7),
    avgProteinG: Number((sumProtein / 7).toFixed(1)),
    avgSugarG: Number((sumSugar / 7).toFixed(1)),
    avgFiberG: Number((sumFiber / 7).toFixed(1)),
    categoryCounts,
    totalMeals: 28,
  };
}
