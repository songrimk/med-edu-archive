import test from 'node:test'
import assert from 'node:assert/strict'
import { filterByYear } from './yearFilter.js'

const createdAtMs = Date.parse('2025-12-31T15:00:00Z')
const groups = {
  projects: [{ createdAtMs, meetings: [{ date: '2027-01-02' }, { date: '2027-02-01' }] }],
  center: [{ createdAtMs, dueDate: '2027-03-10' }, { createdAtMs }],
  research: [{ createdAtMs }, {}],
  schedules: [{ createdAtMs, date: '2027-04-12' }],
  ideas: [{ createdAtMs, createdAt: '2024-10-01' }],
}

test('전체 연도는 원본을 유지하고 연도 미상을 마지막에 표시한다', () => {
  const { visible, options } = filterByYear(groups, '')
  assert.deepEqual(visible, groups)
  assert.deepEqual(options, ['2027', '2026', '2024', 'unknown'])
  assert.deepEqual(filterByYear(groups, 'unknown').visible.research, [{}])
})

test('마감일, 일정일, 작성일을 우선하고 등록일은 한국 시간으로 계산한다', () => {
  const { visible } = filterByYear(groups, '2026')
  assert.deepEqual(visible.projects, groups.projects)
  assert.deepEqual(visible.center, [groups.center[1]])
  assert.deepEqual(visible.research, [groups.research[0]])
  assert.deepEqual(visible.schedules, [])
  assert.deepEqual(visible.ideas, [])
  assert.deepEqual(filterByYear(groups, '2024').visible.ideas, groups.ideas)
})

test('미팅이 여러 건이어도 프로젝트는 한 번만 포함한다', () => {
  const { visible } = filterByYear(groups, '2027')
  assert.deepEqual(visible.projects, groups.projects)
  assert.deepEqual(visible.center, [groups.center[0]])
  assert.deepEqual(visible.schedules, groups.schedules)
})
