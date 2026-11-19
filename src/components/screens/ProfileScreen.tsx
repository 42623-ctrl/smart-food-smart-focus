import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, UserCheck } from 'lucide-react';
import { calculateDailyTargets } from '../../data/database';
import { GenderType, UserProfile } from '../../types/nutrition';

interface ProfileScreenProps {
  initialProfile: UserProfile | null;
  canGoBack: boolean;
  onBack: () => void;
  onSaveProfile: (profile: UserProfile) => void;
}

const GENDER_OPTIONS: { value: GenderType; label: string }[] = [
  { value: 'male', label: 'ชาย' },
  { value: 'female', label: 'หญิง' },
  { value: 'other', label: 'ไม่ระบุ' },
];

export function ProfileScreen({
  initialProfile,
  canGoBack,
  onBack,
  onSaveProfile,
}: ProfileScreenProps) {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [ageInput, setAgeInput] = useState(
    initialProfile ? String(initialProfile.age) : ''
  );
  const [gender, setGender] = useState<GenderType | ''>(
    initialProfile?.gender ?? ''
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const parsedAge = Number(ageInput);
  const hasValidPreviewAge =
    Number.isFinite(parsedAge) && parsedAge >= 5 && parsedAge <= 99;
  const previewTargets = calculateDailyTargets(
    hasValidPreviewAge ? Math.round(parsedAge) : 15,
    (gender || 'other') as GenderType,
    initialProfile?.activeGoal ?? 'focus'
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage('กรุณากรอกชื่อผู้ใช้งานก่อนดำเนินการต่อ');
      return;
    }

    if (!ageInput.trim() || !Number.isFinite(parsedAge)) {
      setErrorMessage('กรุณากรอกอายุเป็นตัวเลขให้ครบถ้วน');
      return;
    }

    if (parsedAge < 5 || parsedAge > 99) {
      setErrorMessage('กรุณากรอกอายุระหว่าง 5 ถึง 99 ปี');
      return;
    }

    if (!gender) {
      setErrorMessage('กรุณาเลือกเพศเพื่อคำนวณเกณฑ์สารอาหารที่เหมาะสม');
      return;
    }

    setErrorMessage(null);
    onSaveProfile({
      name: trimmedName,
      age: Math.round(parsedAge),
      gender,
      activeGoal: initialProfile?.activeGoal ?? 'focus',
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFBF2] px-4 py-6 sm:px-6 lg:py-12">
      <div className="max-w-4xl mx-auto">
        {canGoBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 -ml-3 mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#4A554A] hover:text-[#C2410C] transition-colors rounded-xl cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ย้อนกลับ</span>
          </button>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7 bg-[#FFFDF8] rounded-3xl border border-[#EDE3D2] p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0E0] text-[#C2410C] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#1E241E]">
                  ข้อมูลผู้ใช้งาน
                </h1>
                <p className="text-sm text-[#5C665C]">
                  ใช้สำหรับคำนวณปริมาณสารอาหารต่อวันและคัดเลือกเมนูที่เหมาะกับวัยของคุณ
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="user-name"
                  className="block text-sm font-semibold text-[#1E241E] mb-2"
                >
                  ชื่อหรือชื่อเล่น
                </label>
                <input
                  id="user-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="เช่น ต้นกล้า, น้ำใส"
                  maxLength={40}
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white border border-[#DED2BE] text-[#1E241E] placeholder:text-[#8E968E] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-transparent text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="user-age"
                  className="block text-sm font-semibold text-[#1E241E] mb-2"
                >
                  อายุ (ปี)
                </label>
                <input
                  id="user-age"
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={99}
                  value={ageInput}
                  onChange={(e) => {
                    setAgeInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="เช่น 15"
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white border border-[#DED2BE] text-[#1E241E] placeholder:text-[#8E968E] focus:outline-none focus:ring-2 focus:ring-[#EA580C] focus:border-transparent text-base tabular-nums"
                />
                <p className="text-xs text-[#5C665C] mt-1.5">
                  รองรับข้อมูลวัยเรียนและผู้ใช้งานทั่วไปอายุ 5–99 ปี
                </p>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#1E241E] mb-2">
                  เพศ
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {GENDER_OPTIONS.map((opt) => {
                    const selected = gender === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setGender(opt.value);
                          if (errorMessage) setErrorMessage(null);
                        }}
                        aria-pressed={selected}
                        className={`min-h-[48px] px-3 py-2.5 rounded-2xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#FFF0E0] border-[#EA580C] text-[#9A3412] font-semibold'
                            : 'bg-white border-[#DED2BE] text-[#4A554A] hover:border-[#C7B89E]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[50px] px-6 py-3.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] text-white font-display font-semibold text-base transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>ยืนยันและเข้าสู่หน้าหลัก</span>
              </button>
            </form>
          </div>

          {/* Live Daily Requirement Preview */}
          <div className="lg:col-span-5 bg-[#E9F7EE] rounded-3xl border border-[#C6EAD3] p-6 sm:p-7">
            <p className="text-xs font-semibold text-[#166534] mb-1">
              ตัวอย่างการคำนวณเบื้องต้น
            </p>
            <h2 className="font-display text-lg font-bold text-[#14532D] mb-2">
              {hasValidPreviewAge
                ? previewTargets.ageGroupLabel
                : 'เกณฑ์มาตรฐานวัยเรียน (15 ปี)'}
            </h2>
            <p className="text-sm text-[#1E4D2B] mb-5 leading-relaxed">
              ระบบจะใช้ข้อมูลอายุและเพศของคุณเพื่อคำนวณปริมาณพลังงานและสารอาหารแนะนำต่อวันอัตโนมัติ
            </p>

            <dl className="space-y-3 border-t border-[#C6EAD3] pt-4">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">พลังงานแนะนำต่อวัน</dt>
                <dd className="font-numeric font-semibold text-[#14532D] tabular-nums">
                  {previewTargets.calories.toLocaleString()} kcal
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">โปรตีนที่ควรได้รับ</dt>
                <dd className="font-numeric font-semibold text-[#14532D] tabular-nums">
                  {previewTargets.proteinG} กรัม
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">คาร์โบไฮเดรต</dt>
                <dd className="font-numeric font-semibold text-[#14532D] tabular-nums">
                  {previewTargets.carbsG} กรัม
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">ไขมันรวม</dt>
                <dd className="font-numeric font-semibold text-[#14532D] tabular-nums">
                  {previewTargets.fatG} กรัม
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">น้ำตาลเติมแต่งสูงสุด</dt>
                <dd className="font-numeric font-semibold text-[#9A3412] tabular-nums">
                  ≤ {previewTargets.sugarMaxG} กรัม (6 ช้อนชา)
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-[#1E4D2B]">น้ำดื่มแนะนำ</dt>
                <dd className="font-numeric font-semibold text-[#14532D] tabular-nums">
                  {previewTargets.waterGlasses} แก้ว/วัน
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#2F6842] mt-5 pt-4 border-t border-[#C6EAD3]">
              {previewTargets.referenceNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
