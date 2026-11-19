import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { FOOD_CATEGORIES, FOOD_MENUS } from '../../data/database';
import { FoodCategoryId, FoodMenu } from '../../types/nutrition';
import { FoodImage } from '../FoodImage';

interface SearchScreenProps {
  selectedCategory: FoodCategoryId | 'all';
  onCategoryChange: (cat: FoodCategoryId | 'all') => void;
  onSelectMenu: (menu: FoodMenu) => void;
  onQuickLogMenu: (menu: FoodMenu) => void;
}

export function SearchScreen({
  selectedCategory,
  onCategoryChange,
  onSelectMenu,
  onQuickLogMenu,
}: SearchScreenProps) {
  const [query, setQuery] = useState('');
  const [lowSugarOnly, setLowSugarOnly] = useState(false);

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
      if (!q) return true;

      const haystack = [
        menu.nameTh,
        menu.shortDescTh,
        ...menu.keyIngredients,
        ...menu.brainNutrients,
        categoryNameMap[menu.categoryId] ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, selectedCategory, lowSugarOnly, categoryNameMap]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <header className="space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E]">
          ค้นหาเมนูอาหารเพื่อสมอง
        </h2>
        <p className="text-sm sm:text-base text-[#5C665C]">
          ค้นหาจากชื่อเมนู ส่วนประกอบ หรือเลือกกรองตามหมวดหมู่และปริมาณน้ำตาล
        </p>
      </header>

      {/* Search & Filter Controls */}
      <div className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-[#78716C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเมนู เช่น ปลาแซลมอน, ไข่ตุ๋น, โอเมก้า-3, บรอกโคลี..."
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
                ? 'bg-[#E9F7EE] border-[#166534] text-[#14532D] font-semibold'
                : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#86EFAC]'
            }`}
          >
            น้ำตาลต่ำ (≤ 5 ก.)
          </button>
        </div>

        {/* Category Filter Tabs */}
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
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-[#5C665C]">
        <span className="tabular-nums">
          พบ {filteredMenus.length} เมนูอาหาร
        </span>
      </div>

      {/* Menu Grid */}
      {filteredMenus.length === 0 ? (
        <div className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-10 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#1E241E]">
            ไม่พบเมนูที่ตรงกับคำค้นหา
          </p>
          <p className="text-sm text-[#5C665C]">
            ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูเมนูอาหารทั้งหมด
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLowSugarOnly(false);
              onCategoryChange('all');
            }}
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
              className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md"
            >
              <div>
                <FoodImage
                  src={menu.imageUrl}
                  alt={menu.nameTh}
                  aspectClass="aspect-[4/3]"
                  className="w-full"
                />
                <div className="p-5 space-y-2.5">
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

                  <p className="text-sm text-[#4A554A] leading-relaxed line-clamp-2">
                    {menu.shortDescTh}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectMenu(menu)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  ดูรายละเอียดอาหาร
                </button>
                <button
                  type="button"
                  onClick={() => onQuickLogMenu(menu)}
                  title="บันทึกมื้อนี้ลงในตัวคำนวณสารอาหารวันนี้"
                  aria-label={`บันทึก ${menu.nameTh} วันนี้`}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#E9F7EE] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>บันทึก</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
