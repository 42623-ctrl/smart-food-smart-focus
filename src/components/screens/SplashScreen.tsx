import { ArrowRight, Sparkles } from 'lucide-react';
import { SPLASH_HERO_IMAGE } from '../../data/database';
import { UserProfile } from '../../types/nutrition';
import { FoodImage } from '../FoodImage';
import { Mascot } from '../Mascot';

interface SplashScreenProps {
  existingProfile: UserProfile | null;
  onStart: () => void;
  onQuickResume: () => void;
}

export function SplashScreen({
  existingProfile,
  onStart,
  onQuickResume,
}: SplashScreenProps) {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#FFFBF2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Artwork + Mascot Column */}
        <div className="lg:col-span-6 lg:order-2 flex flex-col items-center">
          <div className="relative w-full max-w-sm sm:max-w-md">
            <div className="rounded-3xl overflow-hidden bg-[#FFF6E8] border border-[#F1E4D3] shadow-[0_12px_36px_-12px_rgba(234,88,12,0.18)]">
              <FoodImage
                src={SPLASH_HERO_IMAGE}
                alt="ภาพประกอบสมองและอาหารที่มีประโยชน์ต่อการทำงานของสมอง"
                aspectClass="aspect-square"
                className="w-full"
              />
            </div>

            {/* Greeting Mascot Companion Card overlapping bottom corner */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 bg-white rounded-3xl border border-[#FED7AA] p-3.5 shadow-md flex items-center gap-3 max-w-xs">
              <Mascot mood="greeting" size="sm" />
              <div>
                <p className="font-display text-xs font-bold text-[#EA580C]">
                  สวัสดี! เราคือ &ldquo;น้องต้นกล้า&rdquo;
                </p>
                <p className="text-xs text-[#4A554A] leading-snug">
                  พร้อมช่วยจัดเมนูวัยเรียนและเติมพลังสมองไปด้วยกันนะ
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Brand & Action Column */}
        <div className="lg:col-span-6 lg:order-1 flex flex-col items-start text-left">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] mb-2">
            <Sparkles className="w-4 h-4 text-[#16A34A]" />
            <span>โภชนาการวัยเรียน · คู่มืออาหารเพื่อสมาธิและสมอง</span>
          </p>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E241E] leading-tight tracking-tight mb-4">
            Smart Food Smart Focus
          </h1>

          <p className="text-base sm:text-lg text-[#4A554A] leading-relaxed mb-6 max-w-xl">
            สมาร์ตฟู้ด สมาร์ตโฟกัส — แอปพลิเคชันแนะนำอาหารสำหรับวัยเรียนอายุ 13–18 ปี
            ช่วยวางแผนมื้ออาหาร 7 วัน คำนวณสารอาหารต่อวัน สนุกกับภารกิจสะสมเหรียญตรา
            และเรียนรู้โภชนาการอย่างเข้าใจง่าย
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#5C665C] mb-8">
            <span>แผนอาหาร 7 วัน</span>
            <span aria-hidden="true">·</span>
            <span>บันทึกอาหารใน 2 ขั้นตอน</span>
            <span aria-hidden="true">·</span>
            <span>ควิซ &amp; ภารกิจประจำวัน</span>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="min-h-[50px] px-7 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white font-display font-semibold text-base transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>เริ่มต้นใช้งาน</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {existingProfile && (
              <button
                type="button"
                onClick={onQuickResume}
                className="min-h-[50px] px-5 py-3 rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#86EFAC] text-[#14532D] font-semibold text-sm transition-colors flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>เข้าหน้าหลัก ({existingProfile.name})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
