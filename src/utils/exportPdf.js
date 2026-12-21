import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import fontUrl from '@expo-google-fonts/nanum-gothic/400Regular/NanumGothic_400Regular.ttf?url'
import { categories, won } from './achievements'

async function loadFont() {
  const response = await fetch(fontUrl)
  if (!response.ok) throw new Error('Font unavailable')
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export async function download({ title, scope, issued, years, totals, headers, detail }) {
  const doc = new jsPDF({
    orientation: 'landscape',
    format: 'a4',
    putOnlyUsedFonts: true,
    compress: true,
  })
  doc.addFileToVFS('Nanum.ttf', await loadFont())
  doc.addFont('Nanum.ttf', 'Nanum', 'normal')
  doc.setFont('Nanum', 'normal')
  doc.setProperties({ title })
  const table = {
    margin: { left: 14, right: 14, top: 18, bottom: 16 },
    styles: {
      font: 'Nanum',
      fontStyle: 'normal',
      fontSize: 9,
      cellPadding: 2.5,
      valign: 'middle',
      textColor: '#1e293b',
    },
    headStyles: { fontStyle: 'normal', fillColor: '#115e59', textColor: '#ffffff' },
    alternateRowStyles: { fillColor: '#f1f5f9' },
    rowPageBreak: 'avoid',
  }
  doc.setTextColor('#0f172a').setFontSize(19).text(title, 14, 22)
  doc.setFontSize(10).text('작성일  ' + issued, 283, 21, { align: 'right' })
  const lines = doc.splitTextToSize(scope, 260)
  doc.text(lines, 14, 31)
  const top = 35 + lines.length * 4
  doc.setFillColor('#e6f5f3').roundedRect(14, top, 269, 14, 2, 2, 'F')
  doc
    .setFontSize(12)
    .setTextColor('#115e59')
    .text(
      '총 실적  ' + totals.count + '건      /      연구비 합계  ' + won(totals.amount),
      19,
      top + 9,
    )
  autoTable(doc, {
    ...table,
    startY: top + 19,
    head: [['연도', ...categories, '합계', '연구비(원)']],
    body: years.map((r) => [r.year, ...r.counts, r.count, r.amount.toLocaleString('ko-KR')]),
    styles: { ...table.styles, fontSize: 8, halign: 'center' },
  })
  autoTable(doc, {
    ...table,
    startY: doc.lastAutoTable.finalY + 8,
    head: [headers],
    body: detail.map((row) =>
      row.map((v) => (typeof v === 'number' ? v.toLocaleString('ko-KR') : (v ?? ''))),
    ),
    columnStyles: {
      0: { cellWidth: 24 },
      1: { cellWidth: 27 },
      2: { cellWidth: 54 },
      3: { cellWidth: 32 },
      4: { cellWidth: 25 },
      5: { cellWidth: 22 },
      6: { cellWidth: 30, halign: 'right' },
      7: { cellWidth: 55 },
    },
  })
  const count = doc.getNumberOfPages()
  for (let i = 1; i <= count; i++) {
    doc.setPage(i)
    doc.setTextColor('#475569').setFontSize(9)
    if (i > 1) doc.text(title, 14, 12)
    doc.text('의학교육 연구 및 업무 관리시스템   /   관리자용', 14, 202)
    doc.text(i + ' / ' + count, 283, 202, { align: 'right' })
  }
  doc.save(title + '.pdf')
}
