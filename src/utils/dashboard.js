import { ongoing } from './records.js'

export const labels = {
  achievements: '연간 실적',
  projects: '연구 프로젝트',
  center: '센터 업무',
  research: '연구 자료',
  schedules: '과제·논문·학회',
  ideas: '아이디어·초고',
}

export function overview(groups, today) {
  const rows = Object.entries(groups).flatMap(([tab, items]) =>
    items.map((item) => ({
      tab,
      item,
      key: tab + '-' + item.id,
      modified: item.updatedAt?.toMillis?.() || item.createdAtMs || 0,
    })),
  )
  const events = rows
    .flatMap((row) => {
      const { tab, item } = row
      if (tab === 'center' && item.dueDate)
        return [{ ...row, date: item.dueDate, done: item.status === '완료' }]
      if (tab === 'schedules' && item.date) return [{ ...row, date: item.date }]
      return []
    })
    .sort((a, b) => a.date.localeCompare(b.date))
  const tasks = rows
    .filter(({ tab, item }) =>
      tab === 'projects' ? ongoing(item) : tab === 'center' && item.status !== '완료',
    )
    .flatMap((row) =>
      (row.item.tasks || []).filter((t) => !t.done).map((task) => ({ ...row, task })),
    )
  const overdue = events.filter((e) => e.tab === 'center' && !e.done && e.date < today)
  const upcoming = events.filter((e) => !e.done && e.date >= today && daysUntil(e.date, today) <= 7)
  return { rows, events, tasks, overdue, upcoming }
}

export function daysUntil(date, today) {
  return (Date.parse(date) - Date.parse(today)) / 86400000
}

export function searchRows(rows, query) {
  const words = query.trim().toLowerCase().split(/\s+/)
  return rows.filter(({ item, tab }) => {
    const text = [
      labels[tab],
      item.title,
      item.summary,
      item.content,
      item.notes,
      item.tags,
      item.keywords,
      item.area,
      item.stage,
      item.status,
      item.targetJournal,
      item.location,
      item.category,
      item.organization,
      item.role,
      item.indexing,
      item.type,
      item.projectTitle,
      item.collaborators,
      item.date,
      item.dueDate,
      item.researchYear,
      ...(item.tasks || []).map((t) => t.text),
      ...(item.meetings || []).map((m) => [m.date, m.notes, m.attendees].join(' ')),
    ]
      .flat()
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
