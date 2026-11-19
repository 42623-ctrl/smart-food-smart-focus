import { ReactNode } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Home,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { ScreenId, UserProfile } from '../types/nutrition';

interface AppShellProps {
  currentScreen: ScreenId;
  screenTitle: string;
  canGoBack: boolean;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  userProfile: UserProfile | null;
  toastMessage: string | null;
  children: ReactNode;
}

const NAV_ITEMS: { id: ScreenId; label: string; mobileLabel: string; icon: typeof Home }[] = [
  { id: 'home', label: 'หน้าหลัก', mobileLabel: 'หน้าหลัก', icon: Home },
  { id: 'search', label: 'ค้นหาเมนู', mobileLabel: 'ค้นหา', icon: Search },
  { id: 'recommended', label: 'เมนูแนะนำ', mobileLabel: 'แนะนำ', icon: Sparkles },
  { id: 'planner', label: 'แผน 7 วัน', mobileLabel: 'แผน 7 วัน', icon: CalendarDays },
  { id: 'nutrition', label: 'โภชนาการ', mobileLabel: 'ความรู้', icon: BookOpen },
  { id: 'survey', label: 'ประเมินผล', mobileLabel: 'ประเมิน', icon: ClipboardCheck },
];

export function AppShell({
  currentScreen,
  screenTitle,
  canGoBack,
  onBack,
  onNavigate,
  userProfile,
  toastMessage,
  children,
}: AppShellProps) {
  const showNavigation =
    currentScreen !== 'splash' && currentScreen !== 'profile';

  const showBottomTabs =
    showNavigation &&
    currentScreen !== 'detail' &&
    currentScreen !== 'summary';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2] text-[#1E241E]">
      {/* Desktop Top Bar (3-zone contract) */}
      {showNavigation && (
        <header className="hidden lg:block sticky top-0 z-30 bg-[#FFFBF2]/95 backdrop-blur-md border-b border-[#EDE3D2]">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-lg font-bold tracking-tight text-[#1E241E] hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Smart Food Smart Focus
            </button>

            <nav className="flex items-center gap-5" aria-label="เมนูหลัก">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  currentScreen === item.id ||
                  (item.id === 'survey' && currentScreen === 'summary');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`min-h-[44px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      isActive
                        ? 'text-[#C2410C] border-[#EA580C]'
                        : 'text-[#4A554A] border-transparent hover:text-[#1E241E]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>{userProfile ? userProfile.name : 'ข้อมูลผู้ใช้'}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile Compact Header (non-sticky when bottom bar is shown so sticky surface <= 10% viewport) */}
      {showNavigation && (
        <header
          className={`lg:hidden ${
            showBottomTabs ? 'relative' : 'sticky top-0 z-30'
          } bg-[#FFFBF2]/95 backdrop-blur-md border-b border-[#EDE3D2]`}
        >
          <div className="px-4 h-13 flex items-center justify-between gap-2">
            <div className="min-w-[44px] flex items-center justify-start">
              {canGoBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="ย้อนกลับหน้าก่อนหน้า"
                  className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#1E241E] hover:bg-[#FFF0E0] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-[#FFF0E0] border border-[#FED7AA] flex items-center justify-center text-[#C2410C] font-display font-bold text-sm">
                  SF
                </div>
              )}
            </div>

            <h1 className="font-display text-base font-semibold text-[#1E241E] truncate text-center">
              {screenTitle}
            </h1>

            <div className="min-w-[44px] flex items-center justify-end">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                aria-label="แก้ไขข้อมูลผู้ใช้งาน"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#4A554A] hover:bg-[#E9F7EE] hover:text-[#166534] transition-colors cursor-pointer"
              >
                <User className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Desktop Back Bar for sub-screens */}
      {showNavigation && canGoBack && (
        <div className="hidden lg:block max-w-7xl w-full mx-auto px-6 pt-6">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 -ml-3 inline-flex items-center gap-2 text-sm font-medium text-[#4A554A] hover:text-[#C2410C] transition-colors rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ย้อนกลับ</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 w-full ${
          showBottomTabs ? 'pb-22 lg:pb-12' : 'pb-8 lg:pb-12'
        }`}
      >
        {children}
      </main>

      {/* Mobile Bottom Thumb Navigation Bar */}
      {showBottomTabs && (
        <nav
          aria-label="แถบนำทางด้านล่าง"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFBF2]/95 backdrop-blur-md border-t border-[#EDE3D2]"
        >
          <div className="grid grid-cols-6 items-center h-16 max-w-lg mx-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[44px] h-full flex flex-col items-center justify-center px-0.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#C2410C]'
                      : 'text-[#5C665C] hover:text-[#1E241E]'
                  }`}
                >
                  <Icon
                    className="w-5 h-5 shrink-0"
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />
                  <span
                    className={`text-[10px] mt-1 whitespace-nowrap truncate max-w-full ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {item.mobileLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 bg-[#1E241E] text-[#FFFBF2] px-4 py-3 rounded-2xl shadow-lg border border-[#364036] text-sm font-medium flex items-center justify-between gap-3"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
