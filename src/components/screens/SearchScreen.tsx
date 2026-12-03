import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Utensils, X } from 'lucide-react';
import {
  calculateDailyTargets,
  FOOD_CATEGORIES,
  FOOD_MENUS,
  LIFESTYLE_FILTERS,
  MEAL_SLOT_LABELS,
} from '../../data/database';
import {
  FoodCategoryId,
  FoodMenu,
  LifestyleTagId,
  MealLogEntry,
  UserProfile,
} from '../../types/nutrition';
import { getTodayISO } from '../../utils/storage';
import { FoodImage } from '../FoodImage';

interface SearchScreenProps {
  selectedCategory: FoodCategoryId | 'all';
  onCategoryChange: (cat: FoodCategoryId | 'all') => void;
  userProfile: UserProfile;
  mealLogs: MealLogEntry[];
  onSelectMenu: (menu: FoodMenu) => void;
  onQuickLogMenu: (menu: FoodMenu) => void;
  onEditMealLog: (entry: MealLogEntry) => void;
  onRemoveMealLog: (logId: string) => void;
}

export function SearchScreen({
  selectedCategory,
  onCategoryChange,
  userProfile,
  mealLogs,
  onSelectMenu,
  onQuickLogMenu,
  onEditMealLog,
  onRemoveMealLog,
}: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [lowSugarOnly, setLowSugarOnly] = useState(false);
  const [selectedLifestyle, setSelectedLifestyle] = useState<
    LifestyleTagId | 'all'
  >('all');

  const todayISO = getTodayISO();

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
        sugarG: acc.sugarG + item.nutrition.sugarG,
      }),
      { calories: 0, proteinG: 0, sugarG: 0 }
    );
  }, [todaysMeals]);

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of FOOD_CATEGORIES) {
      map[c.id] = c.nameTh;
    }
    return map;
  }, []);

  const filteredMenus = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_MENUS.filter((menu) => {
      if (selectedCategory !== 'all' && menu.categoryId !== selectedCategory) {
        return false;
      }
      if (lowSugarOnly && menu.nutrition.sugarG > 5) {
        return false;
      }
      if (
        selectedLifestyle !== 'all' &&
        !menu.lifestyleTags.includes(selectedLifestyle)
      ) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        menu.nameTh,
        menu.shortDescTh,
        ...menu.shortTags,
        ...menu.keyIngredients,
        ...menu.brainNutrients,
        categoryNameMap[menu.categoryId] ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, selectedCategory, lowSugarOnly, selectedLifestyle, categoryNameMap]);

  const resetAllFilters = () => {
    setQuery('');
    setLowSugarOnly(false);
    setSelectedLifestyle('all');
    onCategoryChange('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <header className="space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
          ค้นหาอาหารและบันทึกมื้อประจำวัน
        </h2>
        <p className="text-sm sm:text-base text-[#5C665C]">
          เลือกเมนูตามหมวดหมู่หรือไลฟ์สไตล์วัยเรียน พร้อมกด + บันทึกอาหารลงตัวสรุปรายวันได้ทันที
        </p>
      </header>

      {/* Daily Nutrition Summary Bar */}
      <section
        aria-label="สรุปสารอาหารที่บันทึกวันนี้"
        className="rounded-3xl bg-gradient-to-r from-[#FFF5EA] via-[#FFFFFF] to-[#ECFDF5] border border-[#FED7AA] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#9A3412]">
              สรุปการกินวันนี้ ({todaysMeals.length} รายการ)
            </p>
            <p className="font-display text-base sm:text-lg font-bold text-[#1E241E] tabular-nums">
              พลังงาน {Math.round(dailyTotals.calories).toLocaleString()} /{' '}
              {targets.calories.toLocaleString()} kcal
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm tabular-nums">
          <span>
            โปรตีน{' '}
            <strong className="font-numeric text-[#166534]">
              {dailyTotals.proteinG.toFixed(1)} / {targets.proteinG} ก.
            </strong>
          </span>
          <span aria-hidden="true" className="text-[#D6CCBA]">
            ·
          </span>
          <span>
            น้ำตาล{' '}
            <strong
              className={`font-numeric ${
                dailyTotals.sugarG > targets.sugarMaxG
                  ? 'text-[#DC2626]'
                  : 'text-[#C2410C]'
              }`}
            >
              {dailyTotals.sugarG.toFixed(1)} / {targets.sugarMaxG} ก.
            </strong>
          </span>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <div className="card-cute p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-[#78716C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเมนู เช่น ไข่ตุ๋น, แซนด์วิชทูน่า, ปลาทู, โอเมก้า-3..."
              aria-label="ค้นหาเมนูอาหาร"
              className="w-full min-h-[48px] pl-11 pr-11 py-2.5 rounded-2xl bg-white border border-[#DED2BE] text-[#1E241E] placeholder:text-[#8E968E] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-transparent text-sm sm:text-base"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="ล้างคำค้นหา"
                className="min-h-[44px] min-w-[44px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#78716C] hover:text-[#1E241E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLowSugarOnly((prev) => !prev)}
            aria-pressed={lowSugarOnly}
            className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              lowSugarOnly
                ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] font-semibold'
                : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#86EFAC]'
            }`}
          >
            น้ำตาลต่ำ (≤ 5 ก.)
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#5C665C]">หมวดหมู่อาหารหลัก</p>
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="หมวดหมู่อาหาร"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => onCategoryChange('all')}
              className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#EA580C] text-white font-semibold'
                  : 'bg-[#FAF4E8] text-[#4A554A] hover:bg-[#FFF0E0]'
              }`}
            >
              ทั้งหมด ({FOOD_MENUS.length})
            </button>
            {FOOD_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#EA580C] text-white font-semibold'
                      : 'bg-[#FAF4E8] text-[#4A554A] hover:bg-[#FFF0E0]'
                  }`}
                >
                  {cat.nameTh}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Student Lifestyle Filters */}
        <div className="space-y-2 pt-2 border-t border-[#F1E4D3]">
          <p className="text-xs font-semibold text-[#5C665C]">
            ตัวกรองไลฟ์สไตล์วัยเรียน
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedLifestyle('all')}
              aria-pressed={selectedLifestyle === 'all'}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedLifestyle === 'all'
                  ? 'bg-[#16A34A] border-[#16A34A] text-white font-semibold'
                  : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#86EFAC]'
              }`}
            >
              ทุกสไตล์
            </button>
            {LIFESTYLE_FILTERS.map((lf) => {
              const active = selectedLifestyle === lf.id;
              return (
                <button
                  key={lf.id}
                  type="button"
                  onClick={() =>
                    setSelectedLifestyle(active ? 'all' : lf.id)
                  }
                  aria-pressed={active}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#16A34A] border-[#16A34A] text-white font-semibold'
                      : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#86EFAC]'
                  }`}
                >
                  {lf.labelTh}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-[#5C665C]">
        <span className="tabular-nums">
          พบ {filteredMenus.length} เมนูอาหาร
        </span>
        {(query ||
          lowSugarOnly ||
          selectedLifestyle !== 'all' ||
          selectedCategory !== 'all') && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[40px] px-3 text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        )}
      </div>

      {/* Menu Grid */}
      {filteredMenus.length === 0 ? (
        <div className="card-cute p-10 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#1E241E]">
            ไม่พบเมนูที่ตรงกับเงื่อนไขที่เลือก
          </p>
          <p className="text-sm text-[#5C665C]">
            ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูเมนูอาหารทั้งหมด
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            แสดงเมนูทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMenus.map((menu) => (
            <article
              key={menu.id}
              className="card-cute overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
            >
              <div>
                <FoodImage
                  src={menu.imageUrl}
                  alt={menu.nameTh}
                  aspectClass="aspect-[4/3]"
                  className="w-full"
                />
                <div className="p-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C665C] tabular-nums">
                    <span className="font-semibold text-[#166534]">
                      หมวด{categoryNameMap[menu.categoryId]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{menu.nutrition.calories} kcal</span>
                    <span aria-hidden="true">·</span>
                    <span>โปรตีน {menu.nutrition.proteinG} ก.</span>
                    <span aria-hidden="true">·</span>
                    <span>น้ำตาล {menu.nutrition.sugarG} ก.</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#1E241E] leading-snug">
                    {menu.nameTh}
                  </h3>

                  <p className="text-xs font-medium text-[#C2410C]">
                    {menu.shortTags.join(' · ')}
                  </p>

                  <p className="text-sm text-[#4A554A] leading-relaxed line-clamp-2">
                    {menu.shortDescTh}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectMenu(menu)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FFF5EA] hover:bg-[#FFEDD5] text-[#9A3412] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  ดูรายละเอียด
                </button>
                <button
                  type="button"
                  onClick={() => onQuickLogMenu(menu)}
                  title="บันทึกมื้อนี้ลงในตัวคำนวณสารอาหารวันนี้"
                  aria-label={`บันทึกอาหาร ${menu.nameTh}`}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>บันทึกอาหาร</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Today's Logged Meals Management (Edit / Delete) */}
      <section className="card-cute p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1E241E]">
              รายการอาหารที่บันทึกวันนี้
            </h3>
            <p className="text-xs sm:text-sm text-[#5C665C]">
              แก้ไขมื้ออาหาร ปรับปริมาณที่ หรือลบรายการที่ไม่ต้องการได้ทันที
            </p>
          </div>
          <span className="font-numeric text-sm font-bold text-[#EA580C] tabular-nums shrink-0">
            {todaysMeals.length} รายการ
          </span>
        </div>

        {todaysMeals.length === 0 ? (
          <p className="text-sm text-[#5C665C] py-3">
            ยังไม่มีการบันทึกอาหารสำหรับวันนี้ กดปุ่ม &ldquo;+ บันทึกอาหาร&rdquo; บนเมนูที่รับประทานได้เลย
          </p>
        ) : (
          <ul className="divide-y divide-[#F1E4D3]">
            {todaysMeals.map((entry) => (
              <li
                key={entry.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-[#1E241E] truncate">
                    {entry.menuName}
                  </p>
                  <p className="text-xs sm:text-sm text-[#5C665C] tabular-nums">
                    {MEAL_SLOT_LABELS[entry.mealSlot]} · {entry.servings} ที่ ·{' '}
                    {Math.round(entry.nutrition.calories)} kcal · โปรตีน{' '}
                    {entry.nutrition.proteinG} ก. · น้ำตาล {entry.nutrition.sugarG} ก.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditMealLog(entry)}
                    aria-label={`แก้ไข ${entry.menuName}`}
                    className="min-h-[44px] px-3 rounded-xl bg-[#FAF4E8] hover:bg-[#FFF0E0] text-[#4A554A] hover:text-[#C2410C] text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveMealLog(entry.id)}
                    aria-label={`ลบ ${entry.menuName}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
