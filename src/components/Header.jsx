import {
  BookOpen,
  Building2,
  CalendarDays,
  FileText,
  FolderKanban,
  Lightbulb,
  LogIn,
  LogOut,
  ShieldCheck,
} from 'lucide-react'

export default function Header({
  activeTab,
  onTabChange,
  projectsCount,
  centerWorksCount,
  researchCount,
  schedulesCount,
  ideasCount,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
}) {
  const renderAuthButton = () => {
    if (authLoading) {
      return (
        <span className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs text-slate-300">
          확인 중...
        </span>
      )
    }

    if (user) {
      return (
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs xl:inline-flex">
            {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />}
            <span className="max-w-[120px] truncate font-medium text-slate-100">
              {user.displayName || user.email}
            </span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                isAdmin
                  ? 'bg-teal-500/20 text-teal-300'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {isAdmin ? '관리자' : '읽기 전용'}
            </span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            로그아웃
          </button>
        </div>
      )
    }

    return (
      <button
        type="button"
        onClick={onLogin}
        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-teal-500"
      >
        <LogIn className="h-3.5 w-3.5" />
        Google 로그인
      </button>
    )
  }

  const tabs = [
    {
      id: 'projects',
      label: '연구 프로젝트',
      count: projectsCount,
      icon: FolderKanban,
      activeIconColor: 'text-teal-700',
      inactiveIconColor: 'text-teal-400',
    },
    {
      id: 'center',
      label: '센터 실무',
      count: centerWorksCount,
      icon: Building2,
      activeIconColor: 'text-indigo-700',
      inactiveIconColor: 'text-indigo-300',
    },
    {
      id: 'research',
      label: '연구 자료',
      count: researchCount,
      icon: FileText,
      activeIconColor: 'text-teal-700',
      inactiveIconColor: 'text-teal-400',
    },
    {
      id: 'schedules',
      label: '과제·논문·학회',
      count: schedulesCount,
      icon: CalendarDays,
      activeIconColor: 'text-rose-600',
      inactiveIconColor: 'text-rose-400',
    },
    {
      id: 'ideas',
      label: '아이디어·초고',
      count: ideasCount,
      icon: Lightbulb,
      activeIconColor: 'text-amber-600',
      inactiveIconColor: 'text-amber-400',
    },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0F172A]/95 text-white backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-teal-400 ring-1 ring-slate-700 shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  의학교육 연구 아카이브
                </h1>
                <p className="text-xs text-slate-300">
                  Medical Education Research &amp; Content Studio
                </p>
              </div>
            </div>

            <div className="lg:hidden">{renderAuthButton()}</div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <nav
              aria-label="주요 메뉴"
              className="flex w-full flex-wrap gap-1 rounded-xl bg-slate-800/90 p-1 ring-1 ring-slate-700/80 lg:w-auto lg:flex-nowrap"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-all sm:text-sm lg:flex-initial ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? tab.activeIconColor : tab.inactiveIconColor
                      }`}
                    />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isActive
                          ? 'bg-teal-50 text-teal-800'
                          : 'bg-slate-700 text-slate-200'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div className="hidden lg:block">{renderAuthButton()}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
