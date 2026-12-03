import { ReactNode } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CalendarDays,
  Home,
  Plus,
  Search,
} from 'lucide-react';
import { ScreenId, UserProfile } from '../types/nutrition';

interface AppShellProps {
  currentScreen: ScreenId;
  screenTitle: string;
  canGoBack: boolean;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenQuickLog: () => void;
  userProfile: UserProfile | null;
  toastMessage: string | null;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: ScreenId;
  label: string;
  mobileLabel: string;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'หน้าหลัก', mobileLabel: 'หน้าหลัก', icon: Home },
  { id: 'search', label: 'ค้นหาอาหาร', mobileLabel: 'ค้นหา', icon: Search },
  { id: 'planner', label: 'แผนอาหาร 7 วัน', mobileLabel: 'แผน 7 วัน', icon: CalendarDays },
  { id: 'nutrition', label: 'ความรู้โภชนาการ', mobileLabel: 'ความรู้', icon: BookOpen },
  { id: 'profile_stats', label: 'โปรไฟล์ / สถิติ', mobileLabel: 'โปรไฟล์', icon: BarChart3 },
];

export function AppShell({
  currentScreen,
  screenTitle,
  canGoBack,
  onBack,
  onNavigate,
  onOpenQuickLog,
  userProfile,
  toastMessage,
  children,
}: AppShellProps) {
  const showNavigation =
    currentScreen !== 'splash' && currentScreen !== 'profile';

  const showBottomTabs = showNavigation;

  const isNavItemActive = (id: ScreenId) => {
    if (currentScreen === id) return true;
    if (id === 'home' && currentScreen === 'recommended') return true;
    if (id === 'search' && currentScreen === 'detail') return true;
    if (
      id === 'profile_stats' &&
      (currentScreen === 'survey' || currentScreen === 'summary')
    ) {
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2] text-[#1E241E]">
      {/* Desktop Top Bar (3-zone contract) */}
      {showNavigation && (
        <header className="hidden lg:block sticky top-0 z-30 bg-[#FFFBF2]/95 backdrop-blur-md border-b border-[#F1E4D3]">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-lg font-bold tracking-tight text-[#1E241E] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Smart Food Smart Focus
            </button>

            <nav className="flex items-center gap-6" aria-label="เมนูหลัก">
              {NAV_ITEMS.map((item) => {
                const isActive = isNavItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`min-h-[44px] px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                      isActive
                        ? 'text-[#C2410C] border-[#EA580C] font-semibold'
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
                onClick={onOpenQuickLog}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>บันทึกอาหารด่วน</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile & Tablet Compact Header */}
      {showNavigation && (
        <header className="lg:hidden relative bg-[#FFFBF2]/95 backdrop-blur-md border-b border-[#F1E4D3]">
          <div className="px-4 h-13 flex items-center justify-between gap-2">
            <div className="min-w-[44px] flex items-center justify-start">
              {canGoBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="ย้อนกลับหน้าก่อนหน้า"
                  className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#1E241E] hover:bg-[#FFEDD5] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  aria-label="กลับหน้าหลัก"
                  className="w-9 h-9 rounded-xl bg-[#FFEDD5] border border-[#FED7AA] flex items-center justify-center text-[#C2410C] font-display font-bold text-sm cursor-pointer"
                >
                  SF
                </button>
              )}
            </div>

            <h1 className="font-display text-base font-bold text-[#1E241E] truncate text-center">
              {screenTitle}
            </h1>

            <div className="min-w-[44px] flex items-center justify-end">
              {currentScreen !== 'home' ? (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  aria-label="กลับสู่หน้าหลัก"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#C2410C] hover:bg-[#FFEDD5] transition-colors cursor-pointer"
                >
                  <Home className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('profile_stats')}
                  aria-label="โปรไฟล์ของฉัน"
                  className="min-h-[44px] px-2.5 -mr-1 rounded-xl text-xs font-semibold text-[#166534] bg-[#DCFCE7] hover:bg-[#BBF7D0] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {userProfile ? userProfile.name : 'โปรไฟล์'}
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Desktop Back / Home Bar for sub-screens */}
      {showNavigation && canGoBack && (
        <div className="hidden lg:flex max-w-7xl w-full mx-auto px-6 pt-5 items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 -ml-3 inline-flex items-center gap-2 text-sm font-medium text-[#4A554A] hover:text-[#C2410C] transition-colors rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ย้อนกลับ</span>
          </button>

          {currentScreen !== 'home' && (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:bg-[#FFF5EA] transition-colors rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-4 h-4" />
              <span>กลับหน้าหลัก</span>
            </button>
          )}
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

      {/* Mobile & Tablet Bottom Navigation Bar (5 clear tabs) */}
      {showBottomTabs && (
        <nav
          aria-label="แถบนำทางด้านล่าง"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#F1E4D3] shadow-[0_-4px_20px_-6px_rgba(30,36,30,0.08)]"
        >
          <div className="grid grid-cols-5 items-center h-16 max-w-2xl mx-auto px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = isNavItemActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[44px] h-full flex flex-col items-center justify-center px-1 rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#EA580C]'
                      : 'text-[#5C665C] hover:text-[#1E241E]'
                  }`}
                >
                  <Icon
                    className="w-5 h-5 shrink-0"
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />
                  <span
                    className={`text-[11px] mt-1 whitespace-nowrap truncate max-w-full ${
                      isActive ? 'font-bold' : 'font-medium'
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
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 bg-[#1E241E] text-[#FFFBF2] px-4 py-3 rounded-2xl shadow-lg border border-[#364036] text-sm font-medium flex items-center justify-between gap-3 animate-pop-in"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
