import { useState } from 'react';
import { BookOpenCheck, Check, Plus, ShieldCheck } from 'lucide-react';
import {
  FOOD_CATEGORIES,
  MEAL_SLOT_LABELS,
} from '../../data/database';
import { FoodMenu, MealSlot } from '../../types/nutrition';
import { FoodImage } from '../FoodImage';

interface FoodDetailScreenProps {
  menu: FoodMenu;
  onLogMeal: (menu: FoodMenu, mealSlot: MealSlot, servings: number) => void;
  onBack: () => void;
}

const SERVING_OPTIONS = [0.5, 1, 1.5, 2];

export function FoodDetailScreen({
  menu,
  onLogMeal,
  onBack,
}: FoodDetailScreenProps) {
  const [mealSlot, setMealSlot] = useState<MealSlot>('lunch');
  const [servings, setServings] = useState<number>(1);
  const [justLogged, setJustLogged] = useState(false);

  const category = FOOD_CATEGORIES.find((c) => c.id === menu.categoryId);
  const sugarTeaspoons = (menu.nutrition.sugarG / 4).toFixed(1);
  const sugarDailyPct = Math.round((menu.nutrition.sugarG / 24) * 100);

  const handleAddMeal = () => {
    onLogMeal(menu, mealSlot, servings);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 2200);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Image & Meal Logging Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl overflow-hidden border border-[#EDE3D2] bg-[#FFFDF8]">
            <FoodImage
              src={menu.imageUrl}
              alt={menu.nameTh}
              aspectClass="aspect-[4/3]"
              className="w-full"
            />
          </div>

          {/* Sugar Highlight Card */}
          <div
            className={`p-5 rounded-3xl border ${
              menu.sugarLevel === 'low'
                ? 'bg-[#E9F7EE] border-[#C6EAD3]'
                : 'bg-[#FFF7ED] border-[#FED7AA]'
            }`}
          >
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="font-display text-base font-bold text-[#1E241E]">
                ปริมาณน้ำตาลในเมนูนี้
              </h3>
              <span
                className={`text-xs font-semibold ${
                  menu.sugarLevel === 'low'
                    ? 'text-[#166534]'
                    : 'text-[#9A3412]'
                }`}
              >
                {menu.sugarLevel === 'low' ? 'ระดับน้ำตาลต่ำ' : 'ระดับน้ำตาลปานกลาง'}
              </span>
            </div>
            <p className="font-numeric text-2xl font-bold text-[#1E241E] tabular-nums">
              {menu.nutrition.sugarG} กรัม{' '}
              <span className="text-sm font-normal text-[#4A554A]">
                (ประมาณ {sugarTeaspoons} ช้อนชา · {sugarDailyPct}% ของเกณฑ์ ≤ 24 ก./วัน)
              </span>
            </p>
          </div>

          {/* Log Meal to Daily Calculator */}
          <div className="bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-5 space-y-4">
            <h3 className="font-display text-base font-bold text-[#1E241E]">
              บันทึกเข้าสู่ตัวคำนวณสารอาหารวันนี้
            </h3>

            <div>
              <span className="block text-xs font-semibold text-[#5C665C] mb-2">
                เลือกมื้ออาหาร
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(MEAL_SLOT_LABELS) as MealSlot[]).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setMealSlot(slot)}
                    aria-pressed={mealSlot === slot}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      mealSlot === slot
                        ? 'bg-[#FFF0E0] border-[#EA580C] text-[#9A3412] font-semibold'
                        : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#C7B89E]'
                    }`}
                  >
                    {MEAL_SLOT_LABELS[slot]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#5C665C] mb-2">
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

            <button
              type="button"
              onClick={handleAddMeal}
              className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {justLogged ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>บันทึกเรียบร้อยแล้ว</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>
                    บันทึก ({Math.round(menu.nutrition.calories * servings)} kcal)
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Detailed Nutrition, Ingredients & Benefits */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-cute p-6 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#166534] font-medium">
                <span>หมวด{category?.nameTh ?? menu.categoryId}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#5C665C]">{menu.servingLabel}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E241E] leading-tight">
                {menu.nameTh}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#C2410C]">
                {menu.shortTags.join(' · ')}
              </p>
              <p className="text-sm sm:text-base text-[#4A554A] leading-relaxed">
                {menu.shortDescTh}
              </p>
            </div>

            {/* Nutrition Facts Table */}
            <div className="pt-4 border-t border-[#EDE3D2]">
              <h3 className="font-display text-base font-bold text-[#1E241E] mb-3">
                คุณค่าทางโภชนาการต่อ 1 หน่วยบริโภค
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <NutrientBox
                  label="พลังงาน"
                  value={`${menu.nutrition.calories}`}
                  unit="kcal"
                />
                <NutrientBox
                  label="โปรตีน"
                  value={`${menu.nutrition.proteinG}`}
                  unit="กรัม"
                />
                <NutrientBox
                  label="คาร์โบไฮเดรต"
                  value={`${menu.nutrition.carbsG}`}
                  unit="กรัม"
                />
                <NutrientBox
                  label="ไขมันรวม"
                  value={`${menu.nutrition.fatG}`}
                  unit="กรัม"
                />
                <NutrientBox
                  label="ใยอาหาร"
                  value={`${menu.nutrition.fiberG}`}
                  unit="กรัม"
                />
                <NutrientBox
                  label="น้ำตาล"
                  value={`${menu.nutrition.sugarG}`}
                  unit="กรัม"
                />
                <NutrientBox
                  label="โอเมก้า-3"
                  value={`${menu.nutrition.omega3Mg}`}
                  unit="มก."
                />
                <NutrientBox
                  label="โคลีน"
                  value={`${menu.nutrition.cholineMg}`}
                  unit="มก."
                />
              </div>
            </div>

            {/* Key Ingredients */}
            <div className="pt-4 border-t border-[#EDE3D2]">
              <h3 className="font-display text-base font-bold text-[#1E241E] mb-2.5">
                ส่วนประกอบสำคัญ
              </h3>
              <ul className="space-y-1.5 text-sm text-[#4A554A] list-disc list-inside">
                {menu.keyIngredients.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Brain Nutrients Received */}
            <div className="pt-4 border-t border-[#EDE3D2]">
              <h3 className="font-display text-base font-bold text-[#1E241E] mb-2">
                สารอาหารเด่นที่ได้รับ
              </h3>
              <p className="text-sm font-medium text-[#166534]">
                {menu.brainNutrients.join(' · ')}
              </p>
            </div>

            {/* Benefits (non-exaggerated, evidence-based wording) */}
            <div className="pt-4 border-t border-[#EDE3D2] space-y-2">
              <h3 className="font-display text-base font-bold text-[#1E241E]">
                ประโยชน์ของอาหารต่อร่างกายและสมอง
              </h3>
              <p className="text-sm sm:text-base text-[#4A554A] leading-relaxed">
                {menu.benefitsTh}
              </p>
              <p className="text-xs text-[#5C665C] pt-1">
                {menu.suitableAgeNote}
              </p>
            </div>

            {/* Verifiable Source & Medical Disclaimer */}
            <div className="pt-4 border-t border-[#EDE3D2] space-y-2 text-xs text-[#5C665C]">
              <div className="flex items-start gap-2">
                <BookOpenCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                <span>แหล่งข้อมูลอ้างอิง: {menu.sourceRef}</span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                <span>
                  หมายเหตุ: ข้อมูลนี้มีวัตถุประสงค์เพื่อให้ความรู้ทางโภชนาการสำหรับวัยเรียนเท่านั้น
                  อาหารแต่ละชนิดไม่ได้มีฤทธิ์รักษาโรคหรือเพิ่มความสามารถทางสมองได้โดยตรง
                  ควรรับประทานอาหารครบ 5 หมู่ ร่วมกับการพักผ่อนและออกกำลังกายอย่างเหมาะสม
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-start">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#FAF4E8] hover:bg-[#FFF0E0] border border-[#EDE3D2] text-[#1E241E] text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              กลับไปยังรายการอาหาร
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NutrientBox({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="p-3 rounded-2xl bg-[#FAF4E8] border border-[#EDE3D2]">
      <p className="text-xs text-[#5C665C]">{label}</p>
      <p className="font-numeric text-lg font-bold text-[#1E241E] mt-0.5 tabular-nums">
        {value}{' '}
        <span className="text-xs font-normal text-[#5C665C]">{unit}</span>
      </p>
    </div>
  );
}
