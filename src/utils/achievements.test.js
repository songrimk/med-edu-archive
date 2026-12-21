import test from 'node:test'
import assert from 'node:assert/strict'
import { compareYears, makeReport, selectAchievements } from './achievements.js'
import { filterByYear } from './yearFilter.js'
import { searchRows, overview } from './dashboard.js'

const items = [
  { category: '연구과제', title: '교수 개발', amount: 12000000, date: '2024-12-31', role: '책임자' },
  { category: '논문 게재', title: '교수 개발', amount: 900, indexing: 'SCIE', date: '2025-01-01' },
  { category: '연구과제', title: '평가 연구', amount: 3500, date: '2025-03-01' },
]

test('실적일로 연도를 구분하고 해당 연도 연구비만 합산한다', () => {
  const { visible } = filterByYear({ achievements: items }, '2025')
  const report = makeReport(visible.achievements, '2025', '', '')
  assert.equal(report.totals.count, 2)
  assert.equal(report.totals.amount, 3500)
  assert.deepEqual(report.totals.counts, [1, 0, 1, 0, 0, 0, 0])
  assert.equal(report.detail[0][6], null)
  assert.deepEqual(compareYears(items).map(row => [row.year, row.amount]), [
    ['2025', 3500], ['2024', 12000000],
  ])
})

test('유형과 검색어로 좁힌 목록과 보고서가 일치한다', () => {
  const rows = selectAchievements(items, '연구과제', '교수 책임자')
  const report = makeReport(rows, '', '연구과제', '교수 책임자')
  assert.equal(report.detail.length, 1)
  assert.equal(report.detail[0][6], 12000000)
  assert.equal(report.years.length, 1)
  assert.equal(selectAchievements(items, '', 'scie').length, 1)
  assert.equal(selectAchievements(items, '', '')[0].date, '2025-03-01')
})

test('실적은 대시보드 검색에 포함하고 마감 일정으로 중복 집계하지 않는다', () => {
  const { rows, events } = overview({ achievements: items }, '2024-12-31')
  assert.equal(searchRows(rows, '연간 실적 SCIE').length, 1)
  assert.equal(events.length, 0)
})
