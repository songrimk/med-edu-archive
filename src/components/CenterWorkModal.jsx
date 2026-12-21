import RecordForm, { useRecordSave } from './RecordForm'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { CENTER_WORK_AREAS, CENTER_WORK_STATUSES } from '../data/sampleData'

export default function CenterWorkModal({ isOpen, onClose, onSave, editingItem }) {
  const [title, setTitle] = useState('')
  const [area, setArea] = useState(CENTER_WORK_AREAS[0])
  const [status, setStatus] = useState(CENTER_WORK_STATUSES[0])
  const [progress, setProgress] = useState(0)
  const [dueDate, setDueDate] = useState('')
  const [collaborators, setCollaborators] = useState('')
  const [summary, setSummary] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const {submit, saving, failed, close} = useRecordSave(onSave, onClose)
  const [shareMeetings,setShareMeetings] = useState(false)
  useEffect(() => {
    setShareMeetings(editingItem?.shareMeetings === true)
    if (editingItem) {
      setTitle(editingItem.title || '')
      setArea(editingItem.area || CENTER_WORK_AREAS[0])
      setStatus(editingItem.status || CENTER_WORK_STATUSES[0])
      setProgress(Number(editingItem.progress) || 0)
      setDueDate(editingItem.dueDate || '')
      setCollaborators(editingItem.collaborators || '')
      setSummary(editingItem.summary || '')
      setIsPublic(Boolean(editingItem.isPublic))
    } else {
      setTitle('')
      setArea(CENTER_WORK_AREAS[0])
      setStatus('진행 중')
      setProgress(20)
      setDueDate('')
      setCollaborators('')
      setSummary('')
      setIsPublic(false)
    }
  }, [editingItem, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    submit({
      id: editingItem ? editingItem.id : `cw-${Date.now()}`,
      docType: 'center_work',
      title: title.trim(),
      area,
      status,
      progress:
        status === '완료'
          ? 100
          : Math.min(100, Math.max(0, Number(progress) || 0)),
      dueDate,
      collaborators: collaborators.trim(),
      summary: summary.trim(),
      isPublic,
      shareMeetings: isPublic && shareMeetings,
      tasks: editingItem?.tasks || [],
      meetings: editingItem?.meetings || [],
    })

  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="center-work-modal-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 id="center-work-modal-title" className="text-lg font-bold text-slate-900">
            {editingItem ? '의학교육센터 실무 수정' : '새 의학교육센터 실무 추가'}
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
            <label htmlFor="cw-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              실무 업무명 <span className="text-rose-500">*</span>
            </label>
            <input
              id="cw-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 2027-1학기 신임교수 교수법 워크숍(FD) 운영"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cw-area" className="mb-1.5 block text-sm font-medium text-slate-700">
                업무 영역
              </label>
              <select
                id="cw-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                {CENTER_WORK_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cw-status" className="mb-1.5 block text-sm font-medium text-slate-700">
                진행 상태
              </label>
              <select
                id="cw-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              >
                {CENTER_WORK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cw-due" className="mb-1.5 block text-sm font-medium text-slate-700">
                목표 마감일
              </label>
              <input
                id="cw-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="cw-progress" className="mb-1.5 block text-sm font-medium text-slate-700">
                진행률 ({status === '완료' ? 100 : progress}%)
              </label>
              <input
                id="cw-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={status === '완료' ? 100 : progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-2.5 w-full accent-teal-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cw-collab" className="mb-1.5 block text-sm font-medium text-slate-700">
              담당 · 협업 부서
            </label>
            <input
              id="cw-collab"
              type="text"
              value={collaborators}
              onChange={(e) => setCollaborators(e.target.value)}
              placeholder="예: 의학교육센터 팀, 교무부, 임상술기센터"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="cw-summary" className="mb-1.5 block text-sm font-medium text-slate-700">
              업무 내용 요약
            </label>
            <textarea
              id="cw-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="주요 추진 방향, 행정 절차, 참고 사항을 적어주세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="cw-public"
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <label htmlFor="cw-public" className="text-sm text-slate-700">
              방문자에게도 공개 표시 (체크 해제 시 관리자만 열람)
            </label>
          </div>

          {isPublic && <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
            <p>로그인하지 않은 사람도 본문과 할 일을 볼 수 있습니다.</p>
            <label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={shareMeetings} onChange={e=>setShareMeetings(e.target.checked)} /> 기존 및 향후 미팅 기록도 모두 공개</label>
            <p className="mt-1 text-xs">체크하지 않고 저장하면 미팅 기록은 비공개로 분리됩니다.</p>
          </div>}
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
