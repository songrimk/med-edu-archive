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
        <span className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-400">
          확인 중...
        </span>
      )
    }

    if (user) {
      return (
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:inline-flex">
            {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />}
            <span className="max-w-[140px] truncate font-medium text-slate-700">
              {user.displayName || user.email}
            </span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                isAdmin
                  ? 'bg-teal-100 text-teal-800'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {isAdmin ? '관리자' : '읽기 전용'}
            </span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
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
        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-slate-800"
      >
        <LogIn className="h-3.5 w-3.5" />
        Google 로그인
      </button>
    )
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-teal-400 shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  의학교육 연구 아카이브
                </h1>
                <p className="text-xs text-slate-500">
                  Medical Education Research &amp; Content Studio
                </p>
              </div>
            </div>

            <div className="sm:hidden">{renderAuthButton()}</div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <nav
              aria-label="주요 메뉴"
              className="flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto"
            >
              <button
                type="button"
                onClick={() => onTabChange('research')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all sm:flex-initial ${
                  activeTab === 'research'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="h-4 w-4 text-teal-700" />
                <span>연구 자료</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === 'research'
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-slate-200/70 text-slate-600'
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
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Lightbulb className="h-4 w-4 text-amber-600" />
                <span>콘텐츠 아이디어·초고</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === 'ideas'
                      ? 'bg-teal-50 text-teal-800'
                      : 'bg-slate-200/70 text-slate-600'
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
