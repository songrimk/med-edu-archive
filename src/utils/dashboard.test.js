import test from 'node:test'
import assert from 'node:assert/strict'
import { currentDay, joinProjects, lifecycle, ongoing, splitNotes } from './records.js'
import { overview, searchRows } from './dashboard.js'
import { filterByYear } from './yearFilter.js'

test('미팅 공개는 프로젝트 공개와 미팅 공개를 모두 선택한 경우에만 허용한다', () => {
  const meetings = [{ notes: '개인 메모', date: '2025-11-03' }]
  for (const isPublic of [true, false])
    for (const shareMeetings of [true, false, undefined]) {
      const { fields, privateNotes } = splitNotes({ isPublic, shareMeetings, meetings })
      const rows = [
        { id: 'p', isPublic, ...fields },
        { parentId: 'p', docType: 'meeting_notes', isPublic: false, meetings: privateNotes },
      ]
      const guest = joinProjects(
        rows.filter((row) => row.isPublic),
        false,
      )
      const admin = joinProjects(rows, true)
      assert.deepEqual(
        admin.map((p) => p.meetings),
        [meetings],
      )
      assert.equal(
        searchRows(overview({ projects: guest }, '2025-11-04').rows, '개인 메모').length,
        isPublic && shareMeetings ? 1 : 0,
      )
    }
})

test('휴지통 이동 및 복원은 공개 설정을 해제한다', () => {
  assert.deepEqual(lifecycle('trash'), { isPublic: false, trashed: true })
  assert.deepEqual(lifecycle('restore'), { isPublic: false, trashed: false })
})

test('한국 시간 기준 연말과 발표 연도 우선 처리', () => {
  assert.equal(currentDay(new Date('2026-12-31T15:00Z')), '2027-01-01')
  const research = [{ createdAtMs: Date.UTC(2026, 3), researchYear: '2023' }]
  assert.deepEqual(filterByYear({ research }, '2023').visible.research, research)
  assert.deepEqual(filterByYear({ research }, '2026').visible.research, [])
})

test('지난 학회와 완료된 업무를 기한 초과에서 제외하고 7일째까지 집계한다', () => {
  const { overdue, upcoming, tasks, rows } = overview(
    {
      center: [
        { title: '워크숍', dueDate: '2025-12-29', tasks: [{ text: '강사 연락' }] },
        { status: '완료', dueDate: '2025-12-30' },
      ],
      schedules: [
        { date: '2025-12-20' },
        { date: '2025-12-31' },
        { date: '2026-01-07' },
        { date: '2026-01-08' },
      ],
    },
    '2025-12-31',
  )
  assert.equal(overdue.length, 1)
  assert.equal(tasks.length, 1)
  assert.deepEqual(
    upcoming.map((e) => e.date),
    ['2025-12-31', '2026-01-07'],
  )
  assert.equal(searchRows(rows, '연락 워크숍').length, 1)
})

test('완료와 보류 상태를 진행 중 건수에서 제외한다', () => {
  assert.equal(
    [{ stage: '게재 완료' }, { stage: '보류' }, { progress: 100 }, { stage: '기획·IRB' }].filter(
      ongoing,
    ).length,
    1,
  )
})
