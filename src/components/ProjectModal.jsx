import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { RESEARCH_STAGES } from '../data/sampleData'

export default function ProjectModal({ isOpen, onClose, onSave, editingItem }) {
  const [title, setTitle] = useState('')
  const [stage, setStage] = useState(RESEARCH_STAGES[0])
  const [progress, setProgress] = useState(20)
  const [targetJournal, setTargetJournal] = useState('')
  const [summary, setSummary] = useState('')
  const [keywordsInput, setKeywordsInput] = useState('')
  const [isPublic, setIsPublic] = useState(true)

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title || '')
      setStage(editingItem.stage || RESEARCH_STAGES[0])
      setProgress(Number(editingItem.progress) || 0)
      setTargetJournal(editingItem.targetJournal || '')
      setSummary(editingItem.summary || '')
      setKeywordsInput((editingItem.keywords || []).join(', '))
      setIsPublic(Boolean(editingItem.isPublic))
    } else {
      setTitle('')
      setStage(RESEARCH_STAGES[0])
      setProgress(20)
      setTargetJournal('')
      setSummary('')
      setKeywordsInput('')
      setIsPublic(true)
    }
  }, [editingItem, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const keywords = keywordsInput
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    onSave({
      id: editingItem ? editingItem.id : `proj-${Date.now()}`,
      title: title.trim(),
      stage,
      progress: Math.min(100, Math.max(0, Number(progress) || 0)),
      targetJournal: targetJournal.trim(),
      summary: summary.trim(),
      keywords,
      isPublic,
      tasks: editingItem?.tasks || [],
      meetings: editingItem?.meetings || [],
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="project-modal-title" className="text-lg font-bold text-slate-900">
            {editingItem ? '연구 주제 수정' : '새 연구 주제 추가'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="proj-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              연구 주제명 <span className="text-rose-500">*</span>
            </label>
            <input
              id="proj-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: CPX 구조화 피드백과 임상수행 자기효능감 연구"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-stage" className="mb-1.5 block text-sm font-medium text-slate-700">
                현재 연구 단계
              </label>
              <select
                id="proj-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                {RESEARCH_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="proj-progress" className="mb-1.5 block text-sm font-medium text-slate-700">
                진행률 ({progress}%)
              </label>
              <input
                id="proj-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-2 w-full accent-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="proj-journal" className="mb-1.5 block text-sm font-medium text-slate-700">
              목표 학술지 / 논문 투고처
            </label>
            <input
              id="proj-journal"
              type="text"
              value={targetJournal}
              onChange={(e) => setTargetJournal(e.target.value)}
              placeholder="예: Korean Journal of Medical Education (KJME)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="proj-summary" className="mb-1.5 block text-sm font-medium text-slate-700">
              연구 목표 및 현황 요약
            </label>
            <textarea
              id="proj-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="연구 대상, 주요 가설, 현재 진행 상황을 간략히 적어주세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="proj-keywords" className="mb-1.5 block text-sm font-medium text-slate-700">
              핵심 키워드 <span className="text-xs font-normal text-slate-400">(연구자료 자동 연결용, 쉼표 구분)</span>
            </label>
            <input
              id="proj-keywords"
              type="text"
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              placeholder="예: CPX, 피드백, 임상실습"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="proj-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <label htmlFor="proj-public" className="text-sm text-slate-700">
              공개 프로젝트로 표시 (체크 해제 시 관리자만 열람)
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {editingItem ? '수정 저장' : '추가하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
