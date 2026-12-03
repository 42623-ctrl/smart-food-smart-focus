import { useMemo, useState } from 'react';
import { Check, Loader2, Plus, Search, X } from 'lucide-react';
import { FOOD_MENUS, MEAL_SLOT_LABELS } from '../data/database';
import { FoodMenu, MealLogEntry, MealSlot } from '../types/nutrition';
import { FoodImage } from './FoodImage';

interface QuickLogModalProps {
  initialMenu?: FoodMenu | null;
  editingEntry?: MealLogEntry | null;
  onClose: () => void;
  onConfirmLog: (menu: FoodMenu, mealSlot: MealSlot, servings: number) => void;
  onConfirmEdit?: (logId: string, mealSlot: MealSlot, servings: number) => void;
}

const SERVING_OPTIONS = [0.5, 1, 1.5, 2];

export function QuickLogModal({
  initialMenu = null,
  editingEntry = null,
  onClose,
  onConfirmLog,
  onConfirmEdit,
}: QuickLogModalProps) {
  const [selectedMenu, setSelectedMenu] = useState<FoodMenu | null>(() => {
    if (editingEntry) {
      return FOOD_MENUS.find((m) => m.id === editingEntry.menuId) ?? FOOD_MENUS[0];
    }
    return initialMenu;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mealSlot, setMealSlot] = useState<MealSlot>(
    editingEntry?.mealSlot ?? 'lunch'
  );
  const [servings, setServings] = useState<number>(
    editingEntry?.servings ?? 1
  );
  const [isSaving, setIsSaving] = useState(false);

  const filteredMenus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FOOD_MENUS;
    return FOOD_MENUS.filter(
      (m) =>
        m.nameTh.toLowerCase().includes(q) ||
        m.shortTags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleConfirm = () => {
    if (!selectedMenu || isSaving) return;
    setIsSaving(true);
    setTimeout(() => {
      if (editingEntry && onConfirmEdit) {
        onConfirmEdit(editingEntry.id, mealSlot, servings);
      } else {
        onConfirmLog(selectedMenu, mealSlot, servings);
      }
      setIsSaving(false);
      onClose();
    }, 220);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
    >
      <div className="w-full sm:max-w-xl max-h-[88vh] bg-[#FFFBF2] rounded-t-3xl sm:rounded-3xl border border-[#F1E4D3] flex flex-col overflow-hidden shadow-xl animate-pop-in">
        {/* Header */}
        <div className="p-5 border-b border-[#F1E4D3] flex items-center justify-between gap-3 bg-white">
          <div>
            <h3
              id="quick-log-title"
              className="font-display text-lg font-bold text-[#1E241E]"
            >
              {editingEntry
                ? 'แก้ไขรายการอาหารที่บันทึก'
                : selectedMenu
                ? 'บันทึกมื้ออาหารใน 1 ขั้นตอน'
                : 'บันทึกอาหารด่วน'}
            </h3>
            <p className="text-xs text-[#5C665C] mt-0.5">
              {selectedMenu
                ? selectedMenu.nameTh
                : 'เลือกเมนูอาหารหรือของว่างที่รับประทาน'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5C665C] hover:bg-[#FFF5EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {!selectedMenu ? (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-[#78716C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="พิมพ์ชื่อเมนูหรือของว่าง..."
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-white border border-[#DED2BE] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                />
              </div>

              <div className="space-y-2.5">
                {filteredMenus.map((menu) => (
                  <button
                    key={menu.id}
                    type="button"
                    onClick={() => setSelectedMenu(menu)}
                    className="w-full text-left p-3 rounded-2xl bg-white border border-[#F1E4D3] hover:border-[#FB923C] transition-colors flex items-center gap-3.5 cursor-pointer"
                  >
                    <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0">
                      <FoodImage
                        src={menu.imageUrl}
                        alt={menu.nameTh}
                        aspectClass="aspect-[4/3]"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-bold text-[#1E241E] truncate">
                        {menu.nameTh}
                      </p>
                      <p className="text-xs text-[#5C665C] tabular-nums mt-0.5">
                        {menu.nutrition.calories} kcal · โปรตีน {menu.nutrition.proteinG} ก. · น้ำตาล {menu.nutrition.sugarG} ก.
                      </p>
                    </div>
                    <span className="min-h-[36px] px-3 rounded-xl bg-[#FFF5EA] text-[#C2410C] text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                      <Plus className="w-3.5 h-3.5" />
                      <span>เลือก</span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white border border-[#F1E4D3]">
                <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0">
                  <FoodImage
                    src={selectedMenu.imageUrl}
                    alt={selectedMenu.nameTh}
                    aspectClass="aspect-[4/3]"
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-base font-bold text-[#1E241E] line-clamp-2">
                    {selectedMenu.nameTh}
                  </p>
                  <p className="text-xs text-[#5C665C] mt-1 tabular-nums">
                    {Math.round(selectedMenu.nutrition.calories * servings)} kcal · โปรตีน{' '}
                    {(selectedMenu.nutrition.proteinG * servings).toFixed(1)} ก. · น้ำตาล{' '}
                    {(selectedMenu.nutrition.sugarG * servings).toFixed(1)} ก.
                  </p>
                </div>
                {!editingEntry && !initialMenu && (
                  <button
                    type="button"
                    onClick={() => setSelectedMenu(null)}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#C2410C] hover:bg-[#FFF5EA] cursor-pointer shrink-0"
                  >
                    เปลี่ยนเมนู
                  </button>
                )}
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#1E241E] mb-2">
                  เลือกมื้ออาหาร / ของว่าง
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(MEAL_SLOT_LABELS) as MealSlot[]).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setMealSlot(slot)}
                      aria-pressed={mealSlot === slot}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        mealSlot === slot
                          ? 'bg-[#FFEDD5] border-[#EA580C] text-[#9A3412] font-semibold'
                          : 'bg-white border-[#DED2BE] text-[#4A554A]'
                      }`}
                    >
                      {MEAL_SLOT_LABELS[slot]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#1E241E] mb-2">
                  ปริมาณที่รับประทาน
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {SERVING_OPTIONS.map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setServings(qty)}
                      aria-pressed={servings === qty}
                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs sm:text-sm font-numeric font-medium transition-colors cursor-pointer tabular-nums ${
                        servings === qty
                          ? 'bg-[#EA580C] border-[#EA580C] text-white font-semibold'
                          : 'bg-white border-[#DED2BE] text-[#4A554A]'
                      }`}
                    >
                      {qty} ที่
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {selectedMenu && (
          <div className="p-4 sm:p-5 border-t border-[#F1E4D3] bg-white">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSaving}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] disabled:opacity-75 text-white font-display font-semibold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>
                    {editingEntry
                      ? 'บันทึกการแก้ไข'
                      : `ยืนยันบันทึก (${Math.round(
                          selectedMenu.nutrition.calories * servings
                        )} kcal)`}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
