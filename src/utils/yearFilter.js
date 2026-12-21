const koreanYear = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', year: 'numeric' })

function dateYear(value) {
  return /^(\d{4})(?:-|$)/.exec(value)?.[1]
}

function itemYears(tab, item) {
  const ms = item.createdAtMs
  const registered = Number.isFinite(ms) ? koreanYear.format(ms) : undefined
  switch (tab) {
    case 'projects':
      return [registered, ...(item.meetings || []).map((meeting) => dateYear(meeting.date))]
    case 'center':
      return [dateYear(item.dueDate) || registered]
    case 'achievements':
    case 'schedules':
      return [dateYear(item.date) || registered]
    case 'ideas':
      return [dateYear(item.createdAt) || registered]
    case 'research':
      return [dateYear(item.researchYear) || registered]
  }
}

export function filterByYear(groups, selectedYear) {
  const years = new Set()
  const visible = {}
  for (const [tab, items] of Object.entries(groups)) {
    visible[tab] = items.filter((item) => {
      const matches = itemYears(tab, item).filter(Boolean)
      if (!matches.length) matches.push('unknown')
      matches.forEach((year) => years.add(year))
      return !selectedYear || matches.includes(selectedYear)
    })
  }
  // Keep the current selection visible even if the last matching record was removed.
  if (selectedYear) years.add(selectedYear)
  const hasUnknown = years.delete('unknown')
  const options = [...years].sort().reverse()
  if (hasUnknown) options.push('unknown')
  return { visible, options }
}
