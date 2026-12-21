import { currentDay } from '../utils/records'
import { useMemo, useState } from 'react'
import {
  Building2,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardList,
  Globe,
  Lock,
  MessageSquareText,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import { CENTER_WORK_AREAS } from '../data/sampleData'
import CenterWorkModal from './CenterWorkModal'

function getStatusBadgeStyle(status) {
  if (status === '완료') {
    return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
  }
  if (status === '진행 중') {
    return 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
  }
  return 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
}

export default function CenterWorksTab({
  works,
  isAdmin,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [selectedArea, setSelectedArea] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const [newTaskInputs, setNewTaskInputs] = useState({})
  const [newMeetingForms, setNewMeetingForms] = useState({})
  const [openMeetingFormId, setOpenMeetingFormId] = useState(null)

  const stats = useMemo(() => {
    const total = works.length
    const inProgress = works.filter((w) => w.status === '진행 중').length
    const completed = works.filter((w) => w.status === '완료').length
    const pendingTasks = works.reduce(
      (sum, w) => sum + (w.tasks || []).filter((t) => !t.done).length,
      0,
    )
    return { total, inProgress, completed, pendingTasks }
  }, [works])

  const filteredWorks = useMemo(() => {
    if (selectedArea === '전체') return works
    return works.filter((w) => w.area === selectedArea)
  }, [works, selectedArea])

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

  const handleToggleTask = async (work, taskId) => {
    if (!isAdmin) return
    const updatedTasks = (work.tasks || []).map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t,
    )
    await onUpdate({ ...work, tasks: updatedTasks })
  }

  const handleAddTask = async (work) => {
    if (!isAdmin) return
    const text = (newTaskInputs[work.id] || '').trim()
    if (!text) return
    const updatedTasks = [
      ...(work.tasks || []),
      { id: `cwt-${Date.now()}`, text, done: false },
    ]
    if (!await onUpdate({ ...work, tasks: updatedTasks })) return
    setNewTaskInputs((prev) => ({ ...prev, [work.id]: '' }))
  }

  const handleDeleteTask = async (work, taskId) => {
    if (!isAdmin) return
    if (!window.confirm('이 세부 기록은 휴지통에 보관되지 않습니다. 삭제할까요?')) return
    const updatedTasks = (work.tasks || []).filter((t) => t.id !== taskId)
    await onUpdate({ ...work, tasks: updatedTasks })
  }

  const handleAddMeeting = async (work) => {
    if (!isAdmin) return
    const form = newMeetingForms[work.id] || {}
    const notes = (form.notes || '').trim()
    if (!notes) return

    const today = currentDay()
    const newMeeting = {
      id: `cwm-${Date.now()}`,
      date: form.date || today,
      attendees: (form.attendees || '').trim() || '센터 협의',
      notes,
    }
    const updatedMeetings = [newMeeting, ...(work.meetings || [])]
    if (!await onUpdate({ ...work, meetings: updatedMeetings })) return
    setNewMeetingForms((prev) => ({ ...prev, [work.id]: {} }))
    setOpenMeetingFormId(null)
  }

  const handleDeleteMeeting = async (work, meetingId) => {
    if (!isAdmin) return
    if (!window.confirm('이 세부 기록은 휴지통에 보관되지 않습니다. 삭제할까요?')) return
    const updatedMeetings = (work.meetings || []).filter(
      (m) => m.id !== meetingId,
    )
    await onUpdate({ ...work, meetings: updatedMeetings })
  }

  return (
    <section className="space-y-6">
      {/* 상단 요약 카드 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Building2 className="h-4 w-4 text-teal-600" />
            전체 센터 실무
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.total}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ClipboardList className="h-4 w-4 text-indigo-600" />
            진행 중인 실무
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.inProgress}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            완료된 실무
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.completed}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Circle className="h-4 w-4 text-amber-600" />
            남은 세부 할 일
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.pendingTasks}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>
      </div>

      {/* 영역 필터 및 추가 버튼 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...CENTER_WORK_AREAS].map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedArea(area)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedArea === area
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {area}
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
            새 센터 실무 추가
          </button>
        )}
      </div>

      {/* 실무 카드 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
          의학교육센터 실무 목록을 불러오는 중입니다...
        </div>
      ) : filteredWorks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Building2 className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            등록된 의학교육센터 실무가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredWorks.map((work) => {
            const tasks = work.tasks || []
            const meetings = work.meetings || []
            const meetingForm = newMeetingForms[work.id] || {}

            return (
              <article
                key={work.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {work.area}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeStyle(
                          work.status,
                        )}`}
                      >
                        {work.status}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                          work.isPublic
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {work.isPublic ? (
                          <>
                            <Globe className="h-3 w-3" /> 공개
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> 비공개
                          </>
                        )}
                      </span>
                      {work.dueDate && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-teal-600" />
                          마감: {work.dueDate}
                        </span>
                      )}
                      {work.collaborators && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {work.collaborators}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {work.title}
                    </h3>
                    {work.summary && (
                      <p className="text-sm text-slate-600">{work.summary}</p>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(work)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="실무 수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(work.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="실무 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* 진행률 바 */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">업무 진행률</span>
                    <span className="font-bold text-teal-700">
                      {work.progress || 0}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${work.progress || 0}%` }}
                    />
                  </div>
                </div>

                {/* 세부 할 일 & 협의 기록 */}
                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 lg:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      <ClipboardList className="h-4 w-4 text-teal-700" />
                      세부 할 일 ({tasks.filter((t) => !t.done).length}건 남음)
                    </h4>

                    {tasks.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        등록된 세부 할 일이 없습니다.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {tasks.map((task) => (
                          <li
                            key={task.id}
                            className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                          >
                            <button
                              type="button"
                              disabled={!isAdmin}
                              onClick={() => handleToggleTask(work, task.id)}
                              className="flex flex-1 items-start gap-2 text-left disabled:cursor-default"
                            >
                              {task.done ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                              ) : (
                                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <span
                                className={
                                  task.done
                                    ? 'text-slate-400 line-through'
                                    : 'text-slate-700'
                                }
                              >
                                {task.text}
                              </span>
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(work, task.id)}
                                className="text-slate-400 hover:text-rose-600"
                                title="할 일 삭제"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {isAdmin && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newTaskInputs[work.id] || ''}
                          onChange={(e) =>
                            setNewTaskInputs((prev) => ({
                              ...prev,
                              [work.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleAddTask(work)
                            }
                          }}
                          placeholder="새 세부 할 일 입력 후 Enter..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-teal-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTask(work)}
                          className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                        >
                          추가
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <MessageSquareText className="h-4 w-4 text-indigo-600" />
                        협의·회의 기록 ({meetings.length})
                      </h4>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMeetingFormId(
                              openMeetingFormId === work.id ? null : work.id,
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          기록 추가
                        </button>
                      )}
                    </div>

                    {isAdmin && openMeetingFormId === work.id && (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-semibold text-slate-600">{work.isPublic && work.shareMeetings ? '이 기록은 저장 즉시 누구나 열람할 수 있습니다.' : '저장 시 모든 미팅 기록은 관리자만 열람할 수 있습니다.'}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="date"
                            value={
                              meetingForm.date ||
                              currentDay()
                            }
                            onChange={(e) =>
                              setNewMeetingForms((prev) => ({
                                ...prev,
                                [work.id]: {
                                  ...meetingForm,
                                  date: e.target.value,
                                },
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="참석자/부서"
                            value={meetingForm.attendees || ''}
                            onChange={(e) =>
                              setNewMeetingForms((prev) => ({
                                ...prev,
                                [work.id]: {
                                  ...meetingForm,
                                  attendees: e.target.value,
                                },
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="협의 내용 및 결정 사항을 기록하세요..."
                          value={meetingForm.notes || ''}
                          onChange={(e) =>
                            setNewMeetingForms((prev) => ({
                              ...prev,
                              [work.id]: {
                                ...meetingForm,
                                notes: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setOpenMeetingFormId(null)}
                            className="rounded-lg px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddMeeting(work)}
                            className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            기록 저장
                          </button>
                        </div>
                      </div>
                    )}

                    {meetings.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        아직 등록된 협의 기록이 없습니다.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {meetings.map((m) => (
                          <div
                            key={m.id}
                            className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 text-slate-500">
                              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                                <Users className="h-3.5 w-3.5 text-slate-400" />
                                {m.date} · {m.attendees}
                              </span>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMeeting(work, m.id)}
                                  className="text-slate-400 hover:text-rose-600"
                                  title="기록 삭제"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="mt-1.5 leading-relaxed text-slate-600">
                              {m.notes}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {isAdmin && (
        <CenterWorkModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          editingItem={editingItem}
        />
      )}
    </section>
  )
}
