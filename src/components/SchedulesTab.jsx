import { useMemo, useState } from 'react'
import {
  Calendar,
  ExternalLink,
  FolderKanban,
  Globe,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { SCHEDULE_TYPES } from '../data/sampleData'
import ScheduleModal from './ScheduleModal'

function getDdayBadge(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24))

  if (diff === 0) {
    return { label: 'D-Day', style: 'bg-rose-600 text-white' }
  }
  if (diff > 0 && diff <= 14) {
    return { label: `D-${diff}`, style: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' }
  }
  if (diff > 14) {
    return { label: `D-${diff}`, style: 'bg-teal-50 text-teal-800 ring-1 ring-teal-200' }
  }
  return { label: `D+${Math.abs(diff)} (지남)`, style: 'bg-slate-100 text-slate-500' }
}

export default function SchedulesTab({
  schedules,
  projects,
  isAdmin,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [selectedType, setSelectedType] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const sortedSchedules = useMemo(() => {
    const filtered =
      selectedType === '전체'
        ? schedules
        : schedules.filter((s) => s.type === selectedType)
    return [...filtered].sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  }, [schedules, selectedType])

  const handleOpenAdd = () => {
    if (!isAdmin) return
    setEditingItem(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (item) => {
    if (!isAdmin) return
    setEditingItem(item)
    setIsModalOpen(true)
  }

  const handleSave = async (saved) => {
    if (!isAdmin) return
    if (editingItem) {
      return onUpdate({ ...editingItem, ...saved })
    } else {
      return onAdd(saved)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...SCHEDULE_TYPES].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                selectedType === type
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            새 일정 추가 (과제·논문·학회)
          </button>
        )}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
          일정을 불러오는 중입니다...
        </div>
      ) : sortedSchedules.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Calendar className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            등록된 연구과제 신청, 논문 투고 또는 학술대회 일정이 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSchedules.map((item) => {
            const dday = getDdayBadge(item.date)
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-200 hover:shadow-md sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {dday && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${dday.style}`}
                      >
                        {dday.label}
                      </span>
                    )}
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {item.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.isPublic
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.isPublic ? (
                        <>
                          <Globe className="h-3 w-3" /> 공개
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" /> 비공개
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-teal-600" />
                      {item.date}
                    </span>
                    {item.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {item.location}
                      </span>
                    )}
                    {item.projectTitle && (
                      <span className="inline-flex items-center gap-1 text-teal-700">
                        <FolderKanban className="h-3.5 w-3.5" />
                        {item.projectTitle}
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-xs leading-relaxed text-slate-600">
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                    >
                      사이트 바로가기
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="일정 수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="일정 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {isAdmin && (
        <ScheduleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          editingItem={editingItem}
          projects={projects}
        />
      )}
    </section>
  )
}
