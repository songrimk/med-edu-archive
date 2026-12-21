import { currentDay } from './records.js'

export const categories = [
  '논문 게재',
  '학술대회 발표',
  '연구과제',
  '의학교육 프로그램',
  '교수개발 워크숍',
  '위원회·회의',
  '기타 업무',
]
export const isGrant = (item) => item.category === '연구과제'
export const won = (amount) => amount.toLocaleString('ko-KR') + '원'

export function summarize(rows) {
  const counts = categories.map(
    (category) => rows.filter((item) => item.category === category).length,
  )
  const amount = rows.reduce((sum, item) => sum + (isGrant(item) ? Number(item.amount || 0) : 0), 0)
  return { count: rows.length, counts, amount }
}

export function compareYears(items) {
  const years = new Map()
  for (const item of items) {
    const year = item.date.slice(0, 4)
    if (!years.has(year)) years.set(year, [])
    years.get(year).push(item)
  }
  return Array.from(years, ([year, rows]) => ({ year, ...summarize(rows) })).sort((a, b) =>
    b.year.localeCompare(a.year),
  )
}

export function selectAchievements(items, category, query) {
  const terms = query.trim().toLowerCase().split(/\s+/)
  return items
    .filter((row) => {
      if (category && row.category !== category) return false
      const text = [
        row.title,
        row.organization,
        row.indexing,
        row.role,
        row.notes,
        row.category,
        row.date,
      ]
        .join(' ')
        .toLowerCase()
      return terms.every((term) => text.includes(term))
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function makeReport(rows, year, category, query) {
  const period = year ? year + '년' : '전체 연도'
  const title = period + ' 연구·업무 실적 보고서'
  const scope = [category || '전체 유형', query.trim() && '검색어 “' + query.trim() + '”']
    .filter(Boolean)
    .join(' / ')
  const issued = currentDay()
  const totals = summarize(rows)
  const years = compareYears(rows)
  const headers = [
    '실적일',
    '유형',
    '실적명',
    '기관·학술지',
    '구분·등재지',
    '역할',
    '연구비(원)',
    '비고',
  ]
  const detail = rows.map((r) => [
    r.date,
    r.category,
    r.title,
    r.organization,
    r.indexing,
    r.role,
    isGrant(r) ? r.amount : null,
    r.notes,
  ])
  return { title, scope, issued, totals, years, headers, detail }
}
