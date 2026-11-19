import { ArrowRight, Brain, Leaf } from 'lucide-react';
import { SPLASH_HERO_IMAGE } from '../../data/database';
import { UserProfile } from '../../types/nutrition';
import { FoodImage } from '../FoodImage';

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
        {/* Artwork Column */}
        <div className="lg:col-span-6 lg:order-2 flex justify-center">
          <div className="w-full max-w-sm sm:max-w-md rounded-3xl overflow-hidden bg-[#FFF6E8] border border-[#EDE3D2] shadow-sm">
            <FoodImage
              src={SPLASH_HERO_IMAGE}
              alt="ภาพประกอบสมองและอาหารที่มีประโยชน์ต่อการทำงานของสมอง"
              aspectClass="aspect-square"
              className="w-full"
            />
          </div>
        </div>

        {/* Brand & Action Column */}
        <div className="lg:col-span-6 lg:order-1 flex flex-col items-start text-left">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shadow-sm">
              <Brain className="w-6 h-6" strokeWidth={2} />
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#E9F7EE] border border-[#BBF7D0] text-[#166534] flex items-center justify-center">
              <Leaf className="w-5 h-5" strokeWidth={2} />
            </div>
          </div>

          <p className="text-sm font-medium text-[#166534] mb-2">
            โภชนาการวัยเรียน · คู่มืออาหารเพื่อสมาธิและสมอง
          </p>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1E241E] leading-tight tracking-tight mb-4">
            Smart Food Smart Focus
          </h1>

          <p className="text-base sm:text-lg text-[#4A554A] leading-relaxed mb-6 max-w-xl">
            สมาร์ตฟู้ด สมาร์ตโฟกัส — แอปพลิเคชันแนะนำอาหารที่มีประโยชน์ต่อสมอง
            คำนวณความต้องการสารอาหารต่อวัน ติดตามพฤติกรรมการกิน
            และเรียนรู้คุณค่าทางโภชนาการสำหรับวัยเรียนอย่างเข้าใจง่าย
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#5C665C] mb-8">
            <span>คำนวณสารอาหารรายวัน</span>
            <span aria-hidden="true">·</span>
            <span>ติดตามพฤติกรรมการกิน</span>
            <span aria-hidden="true">·</span>
            <span>ฐานข้อมูลเมนูแนะนำรายบุคคล</span>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] text-white font-display font-semibold text-base transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>เริ่มต้นใช้งาน</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {existingProfile && (
              <button
                type="button"
                onClick={onQuickResume}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#E9F7EE] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] font-medium text-sm transition-colors flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0"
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
