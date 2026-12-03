import { useEffect, useState } from 'react';
import { ArrowRight, Dices, Plus, X } from 'lucide-react';
import { FOOD_CATEGORIES, FOOD_MENUS } from '../data/database';
import { FoodMenu, GoalType } from '../types/nutrition';
import { FoodImage } from './FoodImage';
import { Mascot } from './Mascot';

interface RandomMenuModalProps {
  activeGoal: GoalType;
  onClose: () => void;
  onSelectMenu: (menu: FoodMenu) => void;
  onQuickLog: (menu: FoodMenu) => void;
}

function pickRandomMenu(goal: GoalType, excludeId?: string): FoodMenu {
  const goalMatches = FOOD_MENUS.filter(
    (m) => m.targetGoals[0] === goal || m.targetGoals.includes(goal)
  );
  const pool = goalMatches.filter((m) => m.id !== excludeId);
  const source = pool.length > 0 ? pool : FOOD_MENUS;
  const idx = Math.floor(Math.random() * source.length);
  return source[idx];
}

export function RandomMenuModal({
  activeGoal,
  onClose,
  onSelectMenu,
  onQuickLog,
}: RandomMenuModalProps) {
  const [isThinking, setIsThinking] = useState(true);
  const [pickedMenu, setPickedMenu] = useState<FoodMenu>(() =>
    pickRandomMenu(activeGoal)
  );

  useEffect(() => {
    const timer = setTimeout(() => setIsThinking(false), 550);
    return () => clearTimeout(timer);
  }, []);

  const handleReroll = () => {
    setIsThinking(true);
    const next = pickRandomMenu(activeGoal, pickedMenu.id);
    setTimeout(() => {
      setPickedMenu(next);
      setIsThinking(false);
    }, 550);
  };

  const categoryName =
    FOOD_CATEGORIES.find((c) => c.id === pickedMenu.categoryId)?.nameTh ?? '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="random-menu-title"
    >
      <div className="w-full sm:max-w-lg bg-[#FFFBF2] rounded-t-3xl sm:rounded-3xl border border-[#F1E4D3] overflow-hidden shadow-xl animate-pop-in">
        <div className="p-5 border-b border-[#F1E4D3] bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Dices className="w-5 h-5 text-[#EA580C]" />
            <h3
              id="random-menu-title"
              className="font-display text-lg font-bold text-[#1E241E]"
            >
              สุ่มเมนูแนะนำกับน้องต้นกล้า
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสุ่มเมนู"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5C665C] hover:bg-[#FFF5EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {isThinking ? (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-4">
              <Mascot mood="thinking" size="xl" />
              <div>
                <p className="font-display text-lg font-bold text-[#1E241E]">
                  น้องต้นกล้ากำลังคิดเมนูที่เหมาะกับคุณ...
                </p>
                <p className="text-sm text-[#5C665C] mt-1">
                  เลือกเมนูที่สมดุลและเข้ากับเป้าหมายของคุณ
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-pop-in">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF5EA] border border-[#FED7AA]">
                <Mascot mood="recommend" size="sm" />
                <p className="text-xs sm:text-sm text-[#7C2D12] font-medium leading-relaxed">
                  แนะนำเมนูนี้เลย! {pickedMenu.goalReasons[activeGoal]}
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-[#F1E4D3] bg-white">
                <FoodImage
                  src={pickedMenu.imageUrl}
                  alt={pickedMenu.nameTh}
                  aspectClass="aspect-[16/10]"
                  className="w-full"
                />
                <div className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C665C] tabular-nums">
                    <span className="font-semibold text-[#166534]">
                      หมวด{categoryName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pickedMenu.nutrition.calories} kcal</span>
                    <span aria-hidden="true">·</span>
                    <span>โปรตีน {pickedMenu.nutrition.proteinG} ก.</span>
                    <span aria-hidden="true">·</span>
                    <span>น้ำตาล {pickedMenu.nutrition.sugarG} ก.</span>
                  </div>
                  <h4 className="font-display text-lg font-bold text-[#1E241E]">
                    {pickedMenu.nameTh}
                  </h4>
                  <p className="text-xs font-medium text-[#C2410C]">
                    {pickedMenu.shortTags.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleReroll}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FAF4E8] hover:bg-[#FFF0E0] border border-[#E7DEC9] text-[#1E241E] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Dices className="w-4 h-4" />
                  <span>สุ่มใหม่</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onQuickLog(pickedMenu);
                    onClose();
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#86EFAC] text-[#14532D] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>บันทึกเลย</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectMenu(pickedMenu);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>รายละเอียด</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
