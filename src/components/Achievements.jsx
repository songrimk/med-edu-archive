import { useState } from 'react'
import { FileSpreadsheet, FileText, Plus, Pencil, Trash2, X } from 'lucide-react'
import RecordForm, { useRecordSave } from './RecordForm'
import { currentDay } from '../utils/records'
import {
  categories,
  compareYears,
  isGrant,
  makeReport,
  selectAchievements,
  won,
} from '../utils/achievements'

const input =
  'mt-1 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal focus:ring-2 focus:ring-teal-500'
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs'
const button =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50'
const subtypes = {
  '논문 게재': ['SCI', 'SCIE', 'SSCI', 'Scopus', 'KCI', '기타'],
  '학술대회 발표': ['국내 구두', '국내 포스터', '국제 구두', '국제 포스터', '기타'],
  연구과제: ['수주', '참여'],
  '의학교육 프로그램': ['개발', '운영', '평가'],
}

function Editor({ initial, year, sources, onSave, onClose }) {
  const today = currentDay()
  const [draft, setDraft] = useState(
    initial || {
      title: '',
      category: categories[0],
      date: year && year !== 'unknown' && !today.startsWith(year) ? '' : today,
      organization: '',
      role: '',
      notes: '',
      amount: '',
      indexing: '',
    },
  )
  const { submit, saving, failed, close } = useRecordSave(onSave, onClose)
  const change = (patch) => setDraft((prev) => ({ ...prev, ...patch }))
  const bind = (key) => ({
    value: draft[key] ?? '',
    onChange: (e) => change({ [key]: e.target.value }),
  })
  function save(e) {
    e.preventDefault()
    submit({
      ...draft,
      title: draft.title.trim(),
      isPublic: false,
      docType: 'achievement',
      amount:
        isGrant(draft) && draft.amount !== '' && draft.amount != null ? Number(draft.amount) : null,
    })
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="실적 입력"
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-bold">{initial ? '실적 수정' : '새 실적 등록'}</h2>
          <button aria-label="닫기" onClick={close} disabled={saving}>
            <X size={20} />
          </button>
        </div>
        <RecordForm onSubmit={save} saving={saving} failed={failed}>
          {!initial && !!sources.length && (
            <label className="block text-sm">
              기존 연구·센터 업무에서 제목 가져오기
              <select
                className={input}
                value=""
                onChange={(e) => {
                  const source = sources.find((s) => s.id === e.target.value)
                  if (source) change({ title: source.title })
                }}
              >
                <option value="">선택 사항</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="grid gap-3 text-sm font-medium sm:grid-cols-2">
            <label>
              실적 유형
              <select
                className={input}
                value={draft.category}
                onChange={(e) => change({ category: e.target.value, indexing: '', amount: '' })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              실적일
              <input
                type="date"
                min="1000-01-01"
                max={today}
                required
                className={input}
                {...bind('date')}
              />
            </label>
            <label className="sm:col-span-2">
              실적명
              <input
                className={input}
                required
                pattern=".*\S.*"
                maxLength={250}
                {...bind('title')}
              />
            </label>
            <label>
              기관·학술지
              <input className={input} maxLength={150} {...bind('organization')} />
            </label>
            <label>
              구분·등재지
              <input
                className={input}
                list="achievement-kinds"
                placeholder={subtypes[draft.category]?.slice(0, 2).join(', ') || '세부 구분'}
                maxLength={60}
                {...bind('indexing')}
              />
            </label>
            <datalist id="achievement-kinds">
              {subtypes[draft.category]?.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
            <label>
              역할
              <input className={input} maxLength={80} {...bind('role')} />
            </label>
            {isGrant(draft) && (
              <label>
                해당 연도 연구비(원)
                <input
                  type="number"
                  min="0"
                  max="999999999999"
                  step="1"
                  className={input}
                  {...bind('amount')}
                />
              </label>
            )}
            <label className="sm:col-span-2">
              비고
              <textarea className={input} rows={3} maxLength={500} {...bind('notes')} />
            </label>
          </div>
          <p className="text-xs text-slate-500">
            관리자 전용으로 저장됩니다. 실적일에 따라 조회 연도가 결정됩니다.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className={button}>
              취소
            </button>
            <button type="submit" className={button + ' bg-teal-700 text-white'}>
              실적 저장
            </button>
          </div>
        </RecordForm>
      </div>
    </div>
  )
}

export default function Achievements({ items, all, year, sources, ready, onSave, onRemove }) {
  const [editor, setEditor] = useState(null)
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const rows = selectAchievements(items, category, query)
  const report = makeReport(rows, year, category, query)
  const comparison = compareYears(selectAchievements(all, category, query))
  const max = Math.max(1, ...comparison.map((r) => r.count))
  async function download(kind) {
    setBusy(kind)
    setError('')
    try {
      const exporter =
        kind === 'PDF' ? await import('../utils/exportPdf') : await import('../utils/exportExcel')
      await exporter.download(report)
    } catch {
      setError(
        '파일을 만들지 못했습니다. 연결 상태와 다운로드 권한을 확인한 뒤 다시 시도해 주세요.',
      )
    } finally {
      setBusy('')
    }
  }
  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-slate-900 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-teal-300">관리자 전용 · 비공개</p>
            <h2 className="mt-1 text-xl font-bold">연간 연구·업무 실적</h2>
          </div>
          <button
            className={button + ' bg-teal-600 hover:bg-teal-500'}
            disabled={!ready}
            onClick={() => setEditor({})}
          >
            <Plus size={16} />
            실적 등록
          </button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-700 pt-4 sm:grid-cols-4">
          {[
            ['조회 실적', rows.length + '건'],
            ['논문 게재', report.totals.counts[0] + '편'],
            ['학술대회 발표', report.totals.counts[1] + '건'],
            ['연구비 합계', won(report.totals.amount)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-slate-300">{label}</p>
              <p className="mt-1 break-words text-lg font-bold">{value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={panel}>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="유형 필터"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">전체 유형</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            type="search"
            aria-label="실적 검색"
            className="min-w-0 flex-auto rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="실적명, 기관, 역할 검색"
            maxLength={80}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="flex gap-2">
            {[
              ['엑셀', FileSpreadsheet],
              ['PDF', FileText],
            ].map(([kind, Icon]) => (
              <button
                key={kind}
                disabled={!ready || !!busy || !rows.length}
                className={button + ' bg-teal-50 text-teal-800 hover:bg-teal-100'}
                onClick={() => download(kind)}
              >
                <Icon size={16} />
                {busy === kind ? '생성 중…' : kind + ' 다운로드'}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500" aria-live="polite">
          {ready
            ? '보고서에는 현재 목록 ' +
              rows.length +
              '건과 비고가 포함됩니다. 파일은 이 기기에서 생성됩니다.'
            : '실적 자료의 서버 동기화가 완료되면 등록과 다운로드가 가능합니다.'}
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c, i) => (
            <span key={c} className="rounded-lg bg-slate-100 px-2 py-1 text-xs">
              {c} <b>{report.totals.counts[i]}</b>
            </span>
          ))}
        </div>
        {!rows.length && (
          <p className="py-8 text-center text-sm text-slate-500">
            {all.length
              ? '조회 조건에 맞는 실적이 없습니다.'
              : '실적 등록에서 완료한 연구·업무를 추가하세요. 기존 프로젝트는 자동 집계되지 않습니다.'}
          </p>
        )}
        {rows.map((item) => (
          <article
            className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm"
            key={item.id}
          >
            <div className="min-w-0 flex-1 break-words">
              <p className="text-xs font-medium text-teal-700">
                {item.date} · {item.category} {item.indexing}
              </p>
              <h3 className="my-1 font-bold">{item.title}</h3>
              <p className="text-slate-600">
                {[
                  item.organization,
                  item.role,
                  isGrant(item) && item.amount != null && won(item.amount),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {item.notes && (
                <p className="mt-1 whitespace-pre-wrap text-xs text-slate-500">{item.notes}</p>
              )}
            </div>
            <button
              aria-label="실적 수정"
              className="p-2 hover:text-teal-700"
              disabled={!ready}
              onClick={() => setEditor(item)}
            >
              <Pencil size={16} />
            </button>
            <button
              aria-label="실적 휴지통으로 이동"
              className="p-2 hover:text-rose-700"
              disabled={!ready}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 size={16} />
            </button>
          </article>
        ))}
      </div>
      {!!comparison.length && (
        <div className={panel}>
          <h3 className="font-bold">연도별 비교</h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">전체 연도 · 유형 및 검색어 적용</p>
          {comparison.map((r) => (
            <div key={r.year} className="mt-3 flex items-center gap-3 text-sm">
              <span>{r.year}년</span>
              <div className="h-2 flex-1 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600"
                  style={{ width: (r.count / max) * 100 + '%' }}
                />
              </div>
              <strong>{r.count}건</strong>
              <span className="text-xs text-slate-500">{won(r.amount)}</span>
            </div>
          ))}
        </div>
      )}
      {editor && (
        <Editor
          initial={editor.id ? editor : null}
          year={year}
          sources={sources}
          onClose={() => setEditor(null)}
          onSave={async (entry) => {
            const ok = await onSave(entry)
            if (ok) {
              setCategory('')
              setQuery('')
            }
            return ok
          }}
        />
      )}
    </section>
  )
}
