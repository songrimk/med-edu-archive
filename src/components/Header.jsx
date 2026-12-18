import { BookOpen, FileText, Lightbulb, LogIn, LogOut, ShieldCheck } from 'lucide-react'

export default function Header({
  activeTab,
  onTabChange,
  researchCount,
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
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs sm:inline-flex">
            {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />}
            <span className="max-w-[140px] truncate font-medium text-slate-100">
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

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0F172A]/95 text-white backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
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

            <div className="sm:hidden">{renderAuthButton()}</div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <nav
              aria-label="주요 메뉴"
              className="flex w-full rounded-xl bg-slate-800/90 p-1 ring-1 ring-slate-700/80 sm:w-auto"
            >
              <button
                type="button"
                onClick={() => onTabChange('research')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all sm:flex-initial ${
                  activeTab === 'research'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText
                  className={`h-4 w-4 ${
                    activeTab === 'research' ? 'text-teal-700' : 'text-teal-400'
                  }`}
                />
                <span>연구 자료</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === 'research'
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {researchCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onTabChange('ideas')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all sm:flex-initial ${
                  activeTab === 'ideas'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Lightbulb
                  className={`h-4 w-4 ${
                    activeTab === 'ideas' ? 'text-amber-600' : 'text-amber-400'
                  }`}
                />
                <span>콘텐츠 아이디어·초고</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === 'ideas'
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {ideasCount}
                </span>
              </button>
            </nav>

            <div className="hidden sm:block">{renderAuthButton()}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
