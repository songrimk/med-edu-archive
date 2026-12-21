import RecordForm, { useRecordSave } from './RecordForm'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

export default function ResearchModal({ isOpen, onClose, onSave, editingItem }) {
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const {submit, saving, failed, close} = useRecordSave(onSave, onClose)
  const [researchYear,setResearchYear] = useState('')
  useEffect(() => {
    setResearchYear(editingItem?.researchYear || '')
    if (editingItem) {
      setTitle(editingItem.title || '')
      setSummary(editingItem.summary || '')
      setTagsInput((editingItem.tags || []).join(', '))
      setLinkUrl(editingItem.linkUrl || '')
      setIsPublic(Boolean(editingItem.isPublic))
    } else {
      setTitle('')
      setSummary('')
      setTagsInput('')
      setLinkUrl('')
      setIsPublic(false)
    }
  }, [editingItem, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !summary.trim()) return

    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    submit({
      id: editingItem ? editingItem.id : `res-${Date.now()}`,
      title: title.trim(),
      summary: summary.trim(),
      tags: tags.length > 0 ? tags : ['기타'],
      linkUrl: linkUrl.trim(),
      isPublic,
      researchYear,
    })

  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="research-modal-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="research-modal-title" className="text-lg font-bold text-slate-900">
            {editingItem ? '연구 자료 수정' : '새 연구 자료 추가'}
          </h2>
          <button
            type="button"
            onClick={close} disabled={saving}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <RecordForm onSubmit={handleSubmit} saving={saving} failed={failed}>
          <div>
            <label htmlFor="res-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              연구 제목 <span className="text-rose-500">*</span>
            </label>
            <input
              id="res-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: CPX 피드백이 임상추론에 미치는 영향"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="res-summary" className="mb-1.5 block text-sm font-medium text-slate-700">
              연구 요약 <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="res-summary"
              rows={4}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="연구 배경, 방법, 주요 시사점을 간단히 정리해 주세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="res-tags" className="mb-1.5 block text-sm font-medium text-slate-700">
              태그 <span className="text-xs font-normal text-slate-400">(쉼표로 구분)</span>
            </label>
            <input
              id="res-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: CPX, 피드백, 임상실습"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="res-link" className="mb-1.5 block text-sm font-medium text-slate-700">
              외부 파일 / 논문 링크 URL
            </label>
            <input
              id="res-link"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://pubmed.ncbi.nlm.nih.gov/..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <label className="block text-sm font-medium">연구·발표 연도
            <input type="number" min="1000" max="9999" placeholder="비워두면 등록 연도 사용" className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2" value={researchYear} onChange={e=>setResearchYear(e.target.value)} />
          </label>
          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="res-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <label htmlFor="res-public" className="text-sm text-slate-700">
              공개 자료로 표시 (체크 해제 시 비공개 상태로 저장)
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={close} disabled={saving}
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
        </RecordForm>
      </div>
    </div>
  )
}
