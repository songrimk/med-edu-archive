import { useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  CalendarDays,
  ClipboardList,
  FolderKanban,
  Building2,
} from 'lucide-react'
import { currentDay, ongoing } from '../utils/records'
import { overview, labels, searchRows, daysUntil } from '../utils/dashboard'

const panel = 'min-w-0 rounded-2xl bg-white border border-slate-200 shadow-xs p-4 sm:p-5'
const muted = 'text-xs text-slate-500'
const pad = (n) => String(n).padStart(2, '0')

function Calendar({ events, today, year, open }) {
  const fixed = Number(year) || 0
  const [month, setMonth] = useState(() => {
    const start =
      fixed && fixed !== Number(today.slice(0, 4)) ? events[0]?.date || year + '-01-01' : today
    return start.slice(0, 7)
  })
  const [day, setDay] = useState('')
  const [y, m] = month.split('-').map(Number)
  const size = new Date(y, m, 0).getDate()
  const first = new Date(y, m - 1, 1).getDay()
  const monthly = events.filter((e) => e.date.startsWith(month))
  const selected = monthly.filter((e) => !day || e.date === day)
  function move(delta) {
    const next = new Date(y, m - 1 + delta, 1)
    setMonth(next.getFullYear() + '-' + pad(next.getMonth() + 1))
    setDay('')
  }
  return (
    <section className={panel}>
      <div className="flex items-center justify-between">
        <h2 className="font-bold">통합 일정</h2>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <button
            aria-label="이전 달"
            className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-25"
            disabled={!!fixed && m === 1}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={16} />
          </button>
          {y}년 {m}월
          <button
            aria-label="다음 달"
            className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-25"
            disabled={!!fixed && m === 12}
            onClick={() => move(1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm mt-3">
        {Array.from('일월화수목금토', (d) => (
          <span className="py-1 text-xs text-slate-500" key={d}>
            {d}
          </span>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={'space' + i} />
        ))}
        {Array.from({ length: size }, (_, i) => {
          const date = month + '-' + pad(i + 1)
          const items = monthly.filter((e) => e.date === date)
          return (
            <button
              key={date}
              aria-label={date + ' 일정 ' + items.length + '건'}
              aria-pressed={day === date}
              className={
                'rounded-lg pt-1.5 pb-1 ' +
                (day === date
                  ? 'bg-slate-900 text-white'
                  : date === today
                    ? 'bg-teal-100 text-teal-900 font-bold'
                    : 'hover:bg-slate-100')
              }
              onClick={() => setDay(day === date ? '' : date)}
            >
              {i + 1}
              <span className="mt-1 flex h-1 justify-center gap-1">
                {items.some((e) => e.tab === 'center') && (
                  <span className="w-1.5 rounded-full bg-indigo-400" />
                )}
                {items.some((e) => e.tab === 'schedules') && (
                  <span className="w-1.5 rounded-full bg-teal-500" />
                )}
              </span>
            </button>
          )
        })}
      </div>
      <div className="my-3 flex items-center gap-3 text-xs font-medium">
        <span className="text-teal-700">● 연구 일정</span>
        <span className="text-indigo-600">● 센터 마감</span>
        <button onClick={() => setDay('')} className="ml-auto rounded-lg bg-slate-100 px-2 py-1.5">
          월 전체 {monthly.length}건
        </button>
      </div>
      <div className="max-h-56 overflow-auto">
        {!selected.length && <p className={muted}>해당 기간에 일정이 없습니다.</p>}
        {selected.map((e) => (
          <button
            key={e.key}
            className="flex w-full items-center gap-3 border-t border-slate-100 py-3 text-left text-sm hover:text-teal-700"
            onClick={() => open(e)}
          >
            <span className={e.tab === 'center' ? 'text-indigo-600' : 'text-teal-700'}>
              {e.date.slice(5).replace('-', '/')}
            </span>
            <span className="truncate">{e.item.title}</span>
            <span className="ml-auto shrink-0 text-xs">
              {e.done
                ? '완료'
                : e.date === today
                  ? '오늘'
                  : e.date > today
                    ? 'D-' + daysUntil(e.date, today)
                    : e.tab === 'center'
                      ? '기한 지남'
                      : '지난 일정'}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Dashboard({ groups, year, navigate, admin }) {
  const today = currentDay()
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('upcoming')
  const { rows, events, tasks, upcoming, overdue } = overview(groups, today)
  const results = query.trim() ? searchRows(rows, query) : []
  const recent = rows
    .filter((r) => r.modified)
    .sort((a, b) => b.modified - a.modified)
    .slice(0, 5)
  const progress = [...rows.filter((r) => r.tab === 'projects' || r.tab === 'center')]
  const lists = {
    upcoming,
    overdue,
    tasks,
    projects: progress.filter((r) => r.tab === 'projects' && ongoing(r.item)),
    center: progress.filter((r) => r.tab === 'center' && r.item.status !== '완료'),
  }
  const open = (row) => navigate(row.tab, row.item.id)
  const exposed = rows.filter(
    ({ item }) => item.isPublic && !item.shareMeetings && item.meetings?.length,
  )
  const cards = [
    [
      '진행 연구',
      groups.projects.filter(ongoing).length,
      FolderKanban,
      'projects',
      'bg-teal-50 text-teal-700',
    ],
    [
      '미완료 센터 업무',
      groups.center.filter((w) => w.status !== '완료').length,
      Building2,
      'center',
      'bg-indigo-50 text-indigo-700',
    ],
    ['남은 할 일', tasks.length, ClipboardList, 'tasks', 'bg-amber-50 text-amber-700'],
    ['오늘부터 7일 이내', upcoming.length, CalendarDays, 'upcoming', 'bg-rose-50 text-rose-700'],
  ]
  function itemList(list) {
    return (
      <div className="max-h-80 overflow-auto divide-y divide-slate-100">
        {list.map((row) => (
          <button
            key={row.key + (row.task?.id || '')}
            onClick={() => open(row)}
            className="flex items-center gap-3 w-full text-left py-3 text-sm hover:text-teal-700"
          >
            <div className="min-w-0 flex-1">
              <p className={muted}>
                {labels[row.tab]}{' '}
                {row.task
                  ? ' · ' + row.item.title
                  : row.date
                    ? ' · ' + row.date
                    : row.modified
                      ? ' · ' + currentDay(new Date(row.modified))
                      : ''}
              </p>
              <p className="mt-1 font-medium break-words">{row.task?.text || row.item.title}</p>
            </div>
            {row.date && (
              <span className="text-xs font-bold text-teal-700">
                {row.date === today
                  ? '오늘'
                  : row.date < today
                    ? '지연 ' + daysUntil(today, row.date) + '일'
                    : 'D-' + daysUntil(row.date, today)}
              </span>
            )}
            <ArrowUpRight size={15} className="shrink-0 text-slate-400" />
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 rounded-2xl bg-slate-900 px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-xs font-medium text-teal-300">
            {today.replaceAll('-', '. ')} · 한국 시간
          </p>
          <h1 className="mt-1 text-xl font-bold">연구·업무 대시보드</h1>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-slate-600 focus-within:ring-2 focus-within:ring-teal-400 sm:w-1/2">
          <Search size={18} />
          <input
            type="search"
            aria-label="통합 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="전체 메뉴에서 제목, 내용, 태그 검색"
            className="w-full min-w-0 text-sm outline-none"
          />
          {query && (
            <button aria-label="검색 초기화" onClick={() => setQuery('')}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      {query.trim() && (
        <section className={panel}>
          <h2 className="font-bold" aria-live="polite">
            검색 결과 {results.length}건
          </h2>
          {itemList(results)}
        </section>
      )}
      {admin && !!exposed.length && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <strong>기존 공개 미팅 기록 확인</strong>
          <p>
            아래 항목의 미팅 기록은 현재 공개되어 있습니다. 항목을 열고 수정 화면에서 미팅 공개를
            해제한 상태로 저장하세요.
          </p>
          {itemList(exposed)}
        </section>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, count, Icon, target, color]) => (
          <button
            key={target}
            className={panel + ' text-left hover:border-teal-400'}
            onClick={() => {
              setMode(target)
              document.getElementById('priority').scrollIntoView({ block: 'nearest' })
            }}
          >
            <span className="flex items-center justify-between gap-1 text-xs font-medium text-slate-600 sm:text-sm">
              {label}
              <span className={'rounded-lg p-2 ' + color}>
                <Icon size={17} />
              </span>
            </span>
            <span className="text-2xl font-bold">{count}</span>
            <span className="ml-1 text-xs text-slate-500">건</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <section className={panel}>
            <h2 id="priority" className="font-bold">
              우선 확인할 업무
            </h2>
            <div className="mt-3 flex flex-wrap gap-1 text-xs font-semibold">
              {Object.entries({
                upcoming: '7일 일정',
                overdue: '센터 기한 초과',
                tasks: '할 일',
                projects: '진행 연구',
                center: '센터 업무',
              }).map(([id, label]) => (
                <button
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => setMode(id)}
                  className={
                    'rounded-lg px-2 py-2 ' +
                    (mode === id ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600')
                  }
                >
                  {label} {lists[id].length}
                </button>
              ))}
            </div>
            {lists[mode].length ? (
              itemList(lists[mode])
            ) : (
              <p className="mt-5 text-sm text-slate-500">해당하는 항목이 없습니다.</p>
            )}
          </section>
          <section className={panel}>
            <h2 className="mb-3 font-bold">연구·센터 진행률</h2>
            {!progress.length && <p className={muted}>표시할 연구나 업무가 없습니다.</p>}
            <div className="max-h-60 overflow-auto">
              {progress.map((row) => {
                const value = Number(row.item.progress) || 0
                return (
                  <button
                    key={row.key}
                    onClick={() => open(row)}
                    className="mb-3 block w-full text-left text-sm"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="truncate">{row.item.title}</span>
                      <span className="shrink-0 text-xs">
                        {row.item.stage || row.item.status} · {value}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                      <div
                        className={
                          'h-full rounded-full ' +
                          (row.tab === 'center' ? 'bg-indigo-500' : 'bg-teal-600')
                        }
                        style={{ width: value + '%' }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </div>
        <Calendar events={events} year={year} today={today} open={open} />
        <section className={panel}>
          <h2 className="font-bold">최근 수정한 항목</h2>
          {recent.length ? itemList(recent) : <p className={muted}>최근 기록이 없습니다.</p>}
        </section>
        <section className={panel}>
          <h2 className="font-bold">월별 연구 일정 및 센터 마감</h2>
          <p className="mt-1 text-xs text-slate-500">
            {year ? (year === 'unknown' ? '연도 미상' : year + '년') : '전체 연도 합산'} · 총{' '}
            {events.length}건
          </p>
          <div className="mt-4 flex h-40 items-end gap-1">
            {Array.from(
              { length: 12 },
              (_, i) => events.filter((e) => Number(e.date.slice(5, 7)) === i + 1).length,
            ).map((count, i, counts) => (
              <div className="flex flex-1 flex-col items-center gap-2 text-xs" key={i}>
                <span>{count}</span>
                <span
                  className="w-full max-w-7 rounded-t-md bg-teal-600"
                  style={{ height: 2 + (count / Math.max(1, ...counts)) * 100 }}
                />
                <span className="text-slate-500">{i + 1}월</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
