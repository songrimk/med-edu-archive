// Private notes must never be embedded in a publicly readable Firestore document.
export function joinProjects(rows, admin) {
  const notes = new Map(
    rows.filter((r) => r.docType === 'meeting_notes').map((r) => [r.parentId, r.meetings]),
  )
  return rows
    .filter((r) => r.docType !== 'meeting_notes')
    .map((row) => ({
      ...row,
      notesMissing: Boolean(admin && row.notesSeparated && !notes.has(row.id)),
      meetings: admin && row.notesSeparated ? notes.get(row.id) || [] : row.meetings || [],
    }))
}

export function splitNotes(item) {
  const shared = item.isPublic === true && item.shareMeetings === true
  const meetings = item.meetings || []
  return {
    fields: {
      meetings: shared ? meetings : [],
      notesSeparated: !shared && meetings.length > 0,
      shareMeetings: shared,
    },
    privateNotes: shared ? [] : meetings,
  }
}

export function lifecycle(action) {
  return { isPublic: false, trashed: action === 'trash' }
}

export function currentDay(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(date)
}

export function ongoing(p) {
  return !['게재 완료', '보류'].includes(p.stage) && Number(p.progress || 0) < 100
}
