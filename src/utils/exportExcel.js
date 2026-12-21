import writeExcelFile from 'write-excel-file/browser'
import { categories } from './achievements'

function sheet(sheet, columns, rows, amountIndex) {
  return {
    sheet,
    columns: columns.map((width) => ({ width })),
    stickyRowsCount: 1,
    orientation: 'landscape',
    data: rows.map((row, i) =>
      row.map((value, j) => {
        if (value == null) return null
        const numeric = typeof value === 'number'
        return {
          value,
          type: numeric ? Number : String,
          wrap: true,
          alignVertical: 'center',
          ...(i === 0
            ? { fontWeight: 'bold', backgroundColor: '#134E4A', textColor: '#FFFFFF' }
            : { backgroundColor: i % 2 ? '#F0FDFA' : '#FFFFFF' }),
          ...(numeric && j === amountIndex ? { format: '#,##0' } : {}),
        }
      }),
    ),
  }
}

export async function download({ title, issued, scope, years, totals, headers, detail }) {
  const summary = sheet(
    '실적 요약',
    [30, 48],
    [
      ['보고서', title],
      ['작성일', issued],
      ['조회 조건', scope],
      ['총 실적(건)', totals.count],
      ['연구비 합계(원)', totals.amount],
      ...categories.map((c, i) => [c + '(건)', totals.counts[i]]),
    ],
    1,
  )
  const annual = sheet(
    '연도별 집계',
    [14, ...categories.map(() => 22), 12, 22],
    [
      ['연도', ...categories, '합계(건)', '연구비(원)'],
      ...years.map((r) => [r.year, ...r.counts, r.count, r.amount]),
    ],
    categories.length + 2,
  )
  const list = sheet('실적 상세', [16, 22, 48, 28, 20, 18, 21, 50], [headers, ...detail], 6)
  await writeExcelFile([summary, annual, list]).toFile(title + '.xlsx')
}
