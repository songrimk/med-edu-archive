import { currentDay } from '../utils/records'
import RecordForm, { useRecordSave } from './RecordForm'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { SCHEDULE_TYPES } from '../data/sampleData'

export default function ScheduleModal({
  isOpen,
  onClose,
  onSave,
  editingItem,
  projects,
}) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState(SCHEDULE_TYPES[0])
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [projectTitle, setProjectTitle] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const {submit, saving, failed, close} = useRecordSave(onSave, onClose)
  useEffect(() => {
    const today = currentDay()
    if (editingItem) {
      setTitle(editingItem.title || '')
      setType(editingItem.type || SCHEDULE_TYPES[0])
      setDate(editingItem.date || today)
      setLocation(editingItem.location || '')
      setProjectTitle(editingItem.projectTitle || '')
      setLinkUrl(editingItem.linkUrl || '')
      setNotes(editingItem.notes || '')
      setIsPublic(Boolean(editingItem.isPublic))
    } else {
      setTitle('')
      setType(SCHEDULE_TYPES[0])
      setDate(today)
      setLocation('')
      setProjectTitle('')
      setLinkUrl('')
      setNotes('')
      setIsPublic(false)
    }
  }, [editingItem, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !date) return

    submit({
      id: editingItem ? editingItem.id : `sch-${Date.now()}`,
      title: title.trim(),
      type,
      date,
      location: location.trim(),
      projectTitle: projectTitle.trim(),
      linkUrl: linkUrl.trim(),
      notes: notes.trim(),
      isPublic,
    })

  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="schedule-modal-title" className="text-lg font-bold text-slate-900">
            {editingItem ? '연구·학회 일정 수정' : '새 연구과제·논문·학회 일정 추가'}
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
            <label htmlFor="sch-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              일정 제목 <span className="text-rose-500">*</span>
            </label>
            <input
              id="sch-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 한국연구재단 기본연구 신청 마감 / KAME 초록 마감"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sch-type" className="mb-1.5 block text-sm font-medium text-slate-700">
                구분
              </label>
              <select
                id="sch-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                {SCHEDULE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sch-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                마감일 / 일정 날짜 <span className="text-rose-500">*</span>
              </label>
              <input
                id="sch-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sch-location" className="mb-1.5 block text-sm font-medium text-slate-700">
                지원기관 / 장소 / 투고처
              </label>
              <input
                id="sch-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="예: 서울 / 온라인 투고 시스템"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="sch-project" className="mb-1.5 block text-sm font-medium text-slate-700">
                연결 연구 주제
              </label>
              <select
                id="sch-project"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                <option value="">선택 안 함</option>
                {(projects || []).map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sch-link" className="mb-1.5 block text-sm font-medium text-slate-700">
              학회 / 저널 안내 URL
            </label>
            <input
              id="sch-link"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://www.kame.or.kr/"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="sch-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
              준비 메모
            </label>
            <textarea
              id="sch-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="초록 분량, 제출 서류, 공동저자 확인 사항 등"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="sch-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <label htmlFor="sch-public" className="text-sm text-slate-700">
              공개 일정으로 표시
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
              {editingItem ? '수정 저장' : '일정 추가'}
            </button>
          </div>
        </RecordForm>
      </div>
    </div>
  )
}
