import { useState } from 'react';
import {
  CheckCircle2,
  Home,
  LogOut,
  MessageSquarePlus,
  Star,
} from 'lucide-react';
import {
  DailyHabitRecord,
  MealLogEntry,
  SatisfactionSurvey,
  UserProfile,
} from '../../types/nutrition';
import { getTodayISO } from '../../utils/storage';
import { Mascot } from '../Mascot';

interface SummaryScreenProps {
  userProfile: UserProfile;
  latestSurvey: SatisfactionSurvey | null;
  allSurveys: SatisfactionSurvey[];
  mealLogs: MealLogEntry[];
  habitRecords: Record<string, DailyHabitRecord>;
  onSaveImprovementFocus: (surveyId: string, focusItems: string[]) => void;
  onGoHome: () => void;
  onExitApp: () => void;
}

const IMPROVEMENT_AREAS = [
  'เพิ่มเมนูอาหารวัยเรียนให้หลากหลายขึ้น',
  'ปรับคำอธิบายสารอาหารให้เข้าใจง่ายขึ้น',
  'ปรับคำแนะนำอาหารตามเป้าหมายให้แม่นยำขึ้น',
  'ปรับปรุงการค้นหาและการจัดวางหน้าจอ',
];

export function SummaryScreen({
  userProfile,
  latestSurvey,
  allSurveys,
  mealLogs,
  habitRecords,
  onSaveImprovementFocus,
  onGoHome,
  onExitApp,
}: SummaryScreenProps) {
  const [selectedAreas, setSelectedAreas] = useState<string[]>(
    latestSurvey?.improvementFocus ?? []
  );
  const [savedFeedbackLoop, setSavedFeedbackLoop] = useState(false);

  const todayISO = getTodayISO();
  const todaysMealCount = mealLogs.filter((m) => m.dateISO === todayISO).length;
  const todaysHabits = habitRecords[todayISO]?.completedHabits.length ?? 0;

  const needsImprovementLoop =
    latestSurvey !== null && latestSurvey.averageScore < 3.5;

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
    );
    setSavedFeedbackLoop(false);
  };

  const handleSaveLoop = () => {
    if (!latestSurvey) return;
    onSaveImprovementFocus(latestSurvey.id, selectedAreas);
    setSavedFeedbackLoop(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-6">
      {/* Thank You Header Card with Mascot Thanking Pose */}
      <section className="rounded-3xl bg-gradient-to-br from-[#ECFDF5] via-[#FFFBF2] to-[#FFF3E3] border border-[#BBF7D0] p-6 sm:p-8 text-center space-y-4">
        <div className="flex justify-center">
          <Mascot mood="thanking" size="xl" />
        </div>

        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#166534]">
          <CheckCircle2 className="w-4 h-4" />
          <span>บันทึกผลการประเมินความพึงพอใจสำเร็จ</span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          ขอบคุณมากนะ, {userProfile.name}!
        </h2>

        <p className="text-sm sm:text-base text-[#1E4D2B] max-w-xl mx-auto leading-relaxed">
          น้องต้นกล้าได้รับความคิดเห็นของคุณเรียบร้อยแล้ว
          ขอให้สนุกกับการเลือกอาหารที่มีประโยชน์และสดใสกับการเรียนในทุกๆ วัน
        </p>
      </section>

      {/* Evaluation Results Breakdown */}
      {latestSurvey && (
        <section className="card-cute p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1E4D3] pb-4">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E241E]">
                สรุปคะแนนที่คุณประเมิน
              </h3>
              <p className="text-xs sm:text-sm text-[#5C665C]">
                บันทึกข้อมูลเรียบร้อยแล้ว (รวมทั้งหมด {allSurveys.length} ครั้ง)
              </p>
            </div>
            <div className="flex items-center gap-2 bg-[#FFF5EA] px-4 py-2 rounded-2xl border border-[#FED7AA] shrink-0">
              <Star className="w-5 h-5 text-[#EA580C] fill-[#EA580C]" />
              <span className="font-numeric text-lg font-bold text-[#9A3412] tabular-nums">
                {latestSurvey.averageScore.toFixed(2)} / 5.00
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
            <ScoreRow label="ความสวยงามและน่าใช้งาน" score={latestSurvey.designScore} />
            <ScoreRow label="ความง่ายในการใช้งาน" score={latestSurvey.usabilityScore} />
            <ScoreRow label="ประโยชน์ของข้อมูล" score={latestSurvey.accuracyScore} />
            <ScoreRow label="ความพึงพอใจโดยรวม" score={latestSurvey.overallScore} />
          </dl>

          {latestSurvey.quickFeedbackTags &&
            latestSurvey.quickFeedbackTags.length > 0 && (
              <div className="text-sm text-[#166534] font-medium">
                หัวข้อที่เลือก: {latestSurvey.quickFeedbackTags.join(' · ')}
              </div>
            )}

          {latestSurvey.comment && (
            <div className="p-4 rounded-2xl bg-[#FAF4E8] border border-[#F1E4D3] space-y-1">
              <p className="text-xs font-semibold text-[#5C665C]">
                ข้อเสนอแนะเพิ่มเติม
              </p>
              <p className="text-sm text-[#1E241E] leading-relaxed">
                &ldquo;{latestSurvey.comment}&rdquo;
              </p>
            </div>
          )}
        </section>
      )}

      {/* Adaptive Feedback Loop */}
      {needsImprovementLoop && latestSurvey && (
        <section className="bg-[#FFF7ED] rounded-3xl border border-[#FDBA74] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <MessageSquarePlus className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#9A3412]">
                เราพร้อมปรับปรุงข้อมูลและคำแนะนำให้ดีขึ้น
              </h3>
              <p className="text-sm text-[#7C2D12] mt-1">
                เนื่องจากคะแนนเฉลี่ยอยู่ที่ {latestSurvey.averageScore.toFixed(2)}{' '}
                กรุณาเลือกส่วนที่คุณต้องการให้ปรับปรุงเพิ่มเติม
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {IMPROVEMENT_AREAS.map((area) => {
              const checked = selectedAreas.includes(area);
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleArea(area)}
                  aria-pressed={checked}
                  className={`min-h-[44px] px-4 py-2.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#EA580C] border-[#EA580C] text-white font-semibold'
                      : 'bg-white border-[#FDBA74] text-[#4A554A] hover:bg-[#FFF0E0]'
                  }`}
                >
                  {area}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSaveLoop}
              disabled={selectedAreas.length === 0}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#C2410C] disabled:bg-[#D6CCBA] text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              {savedFeedbackLoop
                ? 'บันทึกหัวข้อปรับปรุงแล้ว'
                : 'บันทึกข้อเสนอแนะเพื่อปรับปรุง'}
            </button>
          </div>
        </section>
      )}

      {/* Daily Usage Recap */}
      <section className="card-cute p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-sm">
        <span className="text-[#4A554A]">
          สรุปการใช้งานวันนี้ · บันทึกอาหารแล้ว{' '}
          <strong className="font-numeric text-[#1E241E] tabular-nums">
            {todaysMealCount}
          </strong>{' '}
          มื้อ · ปฏิบัติพฤติกรรมการกินดี{' '}
          <strong className="font-numeric text-[#166534] tabular-nums">
            {todaysHabits}
          </strong>{' '}
          ข้อ
        </span>
      </section>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onGoHome}
          className="flex-1 min-h-[48px] px-6 py-3 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-semibold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Home className="w-5 h-5" />
          <span>กลับสู่หน้าหลัก</span>
        </button>

        <button
          type="button"
          onClick={onExitApp}
          className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#FAF4E8] hover:bg-[#F3EADF] border border-[#DED2BE] text-[#1E241E] font-medium text-base transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-5 h-5" />
          <span>ออกจากแอปพลิเคชัน</span>
        </button>
      </div>
    </div>
  );
}

function ScoreRow({ label, score }: { label: string; score: number }) {
  return (
    <div className="p-3.5 rounded-2xl bg-[#FAF4E8] border border-[#F1E4D3] flex items-center justify-between gap-2">
      <dt className="text-[#4A554A]">{label}</dt>
      <dd className="font-numeric font-bold text-[#C2410C] tabular-nums shrink-0">
        {score} / 5 ดาว
      </dd>
    </div>
  );
}
