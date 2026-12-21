import { currentDay } from '../utils/records'
import RecordForm, { useRecordSave } from './RecordForm'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'

export default function IdeaModal({ isOpen, onClose, onSave, editingItem }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(IDEA_CATEGORIES[0])
  const [content, setContent] = useState('')
  const [createdAt, setCreatedAt] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const {submit, saving, failed, close} = useRecordSave(onSave, onClose)
  useEffect(() => {
    const today = currentDay()
    if (editingItem) {
      setTitle(editingItem.title || '')
      setCategory(editingItem.category || IDEA_CATEGORIES[0])
      setContent(editingItem.content || '')
      setCreatedAt(editingItem.createdAt || today)
      setIsPublic(Boolean(editingItem.isPublic))
    } else {
      setTitle('')
      setCategory(IDEA_CATEGORIES[0])
      setContent('')
      setCreatedAt(today)
      setIsPublic(false)
    }
  }, [editingItem, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    submit({
      id: editingItem ? editingItem.id : `idea-${Date.now()}`,
      title: title.trim(),
      category,
      content: content.trim(),
      createdAt,
      isPublic,
    })

  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="idea-modal-title" className="text-lg font-bold text-slate-900">
            {editingItem ? '아이디어·초고 수정' : '새 아이디어·초고 작성'}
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
            <label htmlFor="idea-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              제목 <span className="text-rose-500">*</span>
            </label>
            <input
              id="idea-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: CPX 피드백 교수개발 뉴스레터 초안"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="idea-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                분류
              </label>
              <select
                id="idea-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                {IDEA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="idea-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                작성일
              </label>
              <input
                id="idea-date"
                type="date"
                value={createdAt}
                onChange={(e) => setCreatedAt(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="idea-content" className="mb-1.5 block text-sm font-medium text-slate-700">
              본문 내용 <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="idea-content"
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="강의 아이디어, 논문 초록, 칼럼 초고 등을 자유롭게 기록해 보세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="idea-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <label htmlFor="idea-public" className="text-sm text-slate-700">
              공개 초고로 표시 (체크 해제 시 비공개)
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
              {editingItem ? '수정 저장' : '작성 완료'}
            </button>
          </div>
        </RecordForm>
      </div>
    </div>
  )
}
