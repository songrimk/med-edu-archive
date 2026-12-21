import {getStoredGeminiKey,saveStoredGeminiKey} from '../utils/gemini'
import { ongoing, currentDay } from '../utils/records'
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardList,
  FolderKanban,
  Globe,
  KeyRound,
  Lightbulb,
  Loader2,
  Lock,
  MessageSquareText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { RESEARCH_STAGES } from '../data/sampleData'
import {
  analyzePortfolioWithGemini,
  analyzeResearchPortfolio,
} from '../utils/researchAnalyzer'
import ProjectModal from './ProjectModal'

export default function ProjectsTab({
  projects,
  researchItems,
  schedules,
  isAdmin,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [selectedStage, setSelectedStage] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)

  const [newTaskInputs, setNewTaskInputs] = useState({})
  const [newMeetingForms, setNewMeetingForms] = useState({})
  const [openMeetingFormId, setOpenMeetingFormId] = useState(null)

  const [geminiApiKey, setGeminiApiKey] = useState(
    () => getStoredGeminiKey(),
  )
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiResult, setAiResult] = useState(null)

  const analysis = useMemo(
    () => analyzeResearchPortfolio(projects, researchItems, schedules),
    [projects, researchItems, schedules],
  )

  const handleSaveApiKey = (val) => {
    setGeminiApiKey(val)
    saveStoredGeminiKey(val)
  }

  const handleRunAiAnalysis = async () => {
    if (!geminiApiKey.trim()) {
      setShowKeyInput(true)
      setAiError('먼저 Gemini API 키를 입력해 주세요.')
      return
    }
    setAiError('')
    if (!window.confirm('선택 범위의 프로젝트, 할 일, 공개 미팅 기록, 연구 자료와 일정을 Google Gemini에 전송합니다. 개인정보나 미공개 연구 내용이 포함되어 있지 않은지 확인하세요. 계속할까요?')) return
    setAiLoading(true)
    try {
      const result = await analyzePortfolioWithGemini(
        geminiApiKey,
        projects,
        researchItems,
        schedules,
      )
      setAiResult(result)
    } catch (error) {
      setAiError(error.message || 'AI 분석 중 오류가 발생했습니다.')
    } finally {
      setAiLoading(false)
    }
  }

  const filteredProjects = useMemo(() => {
    if (selectedStage === '전체') return projects
    return projects.filter((p) => p.stage === selectedStage)
  }, [projects, selectedStage])

  const handleOpenAdd = () => {
    if (!isAdmin) return
    setEditingProject(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (project) => {
    if (!isAdmin) return
    setEditingProject(project)
    setIsModalOpen(true)
  }

  const handleSaveProject = async (saved) => {
    if (!isAdmin) return
    if (editingProject) {
      return onUpdate({ ...editingProject, ...saved })
    } else {
      return onAdd(saved)
    }
  }

  const handleToggleTask = async (project, taskId) => {
    if (!isAdmin) return
    const updatedTasks = (project.tasks || []).map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t,
    )
    await onUpdate({ ...project, tasks: updatedTasks })
  }

  const handleAddTask = async (project, customText) => {
    if (!isAdmin) return
    const text = (customText ?? newTaskInputs[project.id] ?? '').trim()
    if (!text) return
    const updatedTasks = [
      ...(project.tasks || []),
      { id: `t-${Date.now()}`, text, done: false },
    ]
    if (!await onUpdate({ ...project, tasks: updatedTasks })) return
    if (customText === undefined) {
      setNewTaskInputs((prev) => ({ ...prev, [project.id]: '' }))
    }
  }

  const handleDeleteTask = async (project, taskId) => {
    if (!isAdmin) return
    if (!window.confirm('이 세부 기록은 휴지통에 보관되지 않습니다. 삭제할까요?')) return
    const updatedTasks = (project.tasks || []).filter((t) => t.id !== taskId)
    await onUpdate({ ...project, tasks: updatedTasks })
  }

  const handleAddMeeting = async (project) => {
    if (!isAdmin) return
    const form = newMeetingForms[project.id] || {}
    const notes = (form.notes || '').trim()
    if (!notes) return

    const today = currentDay()
    const newMeeting = {
      id: `m-${Date.now()}`,
      date: form.date || today,
      attendees: (form.attendees || '').trim() || '연구진 미팅',
      notes,
    }
    const updatedMeetings = [newMeeting, ...(project.meetings || [])]
    if (!await onUpdate({ ...project, meetings: updatedMeetings })) return
    setNewMeetingForms((prev) => ({ ...prev, [project.id]: {} }))
    setOpenMeetingFormId(null)
  }

  const handleDeleteMeeting = async (project, meetingId) => {
    if (!isAdmin) return
    if (!window.confirm('이 세부 기록은 휴지통에 보관되지 않습니다. 삭제할까요?')) return
    const updatedMeetings = (project.meetings || []).filter(
      (m) => m.id !== meetingId,
    )
    await onUpdate({ ...project, meetings: updatedMeetings })
  }

  const getMatchedDocs = (project) => {
    const keywords = (project.keywords || []).map((k) => k.toLowerCase())
    if (keywords.length === 0) return []
    return researchItems.filter((doc) => {
      const tags = (doc.tags || []).map((t) => t.toLowerCase())
      const title = (doc.title || '').toLowerCase()
      return keywords.some((kw) => tags.includes(kw) || title.includes(kw))
    })
  }

  return (
    <section className="space-y-6">
      {/* 1. 연구 진행 현황 요약 지표 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FolderKanban className="h-4 w-4 text-teal-600" />
            진행 중인 연구 주제
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {projects.filter(ongoing).length}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <BarChart3 className="h-4 w-4 text-indigo-600" />
            전체 평균 진행률
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analysis.avgProgress}
            <span className="ml-0.5 text-sm font-normal text-slate-500">%</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ClipboardList className="h-4 w-4 text-amber-600" />
            남은 연구 업무
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analysis.pendingTasks}
            <span className="ml-1 text-sm font-normal text-slate-500">
              건 (완료 {analysis.completedTasks})
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CalendarClock className="h-4 w-4 text-rose-600" />
            45일 이내 주요 일정
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {analysis.upcomingSchedulesCount}
            <span className="ml-1 text-sm font-normal text-slate-500">건</span>
          </p>
        </div>
      </div>

      {/* 2. 연구자료·미팅 기록 분석 및 후속 업무 도출 패널 */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-5 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold sm:text-base">
                연구자료·미팅 기록 분석 및 후속 업무 도출
              </h2>
              <p className="text-xs text-slate-300">
                기본 자동 분석과 함께 Gemini AI 심층 분석으로 연구 맥락을 종합 진단할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKeyInput((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/20"
            >
              <KeyRound className="h-3.5 w-3.5 text-teal-300" />
              {geminiApiKey ? 'API 키 변경' : 'Gemini API 키 설정'}
            </button>
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleRunAiAnalysis}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-500 disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {aiLoading ? 'AI 심층 분석 중...' : 'Gemini AI 심층 분석'}
            </button>
          </div>
        </div>

        {/* Gemini API 키 입력 영역 (메모리에만 유지) */}
        {showKeyInput && (
          <div className="mt-4 rounded-xl border border-white/15 bg-white/5 p-3.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => handleSaveApiKey(e.target.value)}
                placeholder="발급받은 Gemini API 키 입력 (새로고침 시 삭제)"
                className="flex-1 rounded-lg border border-white/20 bg-slate-950/60 px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-teal-400"
              />
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-medium text-teal-300 underline hover:text-teal-200"
              >
                무료 API 키 발급받기 ↗
              </a>
            </div>
          </div>
        )}

        {aiError && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
            <span>{aiError}</span>
          </div>
        )}

        {/* Gemini AI 심층 분석 결과 */}
        {aiResult && (
          <div className="mt-4 space-y-3 rounded-xl border border-teal-400/30 bg-white/10 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                Gemini AI 심층 분석 리포트
              </span>
            </div>
            <p className="text-xs leading-relaxed text-white sm:text-sm">
              {aiResult.executiveSummary}
            </p>

            {aiResult.keyInsights?.length > 0 && (
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-[11px] font-semibold text-teal-200">
                  <Lightbulb className="h-3.5 w-3.5" />
                  연구자료·미팅 연결 인사이트
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-200">
                  {aiResult.keyInsights.map((ins, i) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiResult.risksAndGaps?.length > 0 && (
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  일정·진행 보완 포인트
                </p>
                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-200">
                  {aiResult.risksAndGaps.map((risk, i) => (
                    <li key={i}>{risk}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiResult.suggestedTasks?.length > 0 && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold text-teal-200">
                  AI 도출 후속 연구 업무
                </p>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {aiResult.suggestedTasks.map((sug, idx) => {
                    const targetProj = projects.find(
                      (p) =>
                        p.id === sug.projectId || p.title === sug.projectTitle,
                    )
                    return (
                      <div
                        key={idx}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/40 p-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[11px] font-medium text-teal-300">
                              {sug.projectTitle}
                            </span>
                            <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                              {sug.priority || '보통'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-white">
                            {sug.taskText}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-300">
                            {sug.reason}
                          </p>
                        </div>
                        {isAdmin && targetProj && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAddTask(targetProj, sug.taskText)
                            }
                            className="inline-flex w-fit items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-teal-500"
                          >
                            <Plus className="h-3 w-3" />
                            해야할 업무에 바로 추가
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {analysis.suggestions.length === 0 ? (
          <p className="mt-4 rounded-xl bg-white/5 px-4 py-3 text-xs text-slate-300">
            현재 모든 연구 주제의 핵심 후속 업무가 잘 정리되어 있습니다. 새 미팅 기록이나 연구 주제를 추가하면 자동으로 후속 업무가 도출됩니다.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {analysis.suggestions.slice(0, 6).map((sug) => {
              const targetProj = projects.find((p) => p.id === sug.projectId)
              return (
                <div
                  key={sug.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-medium text-teal-300">
                        {sug.projectTitle}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          sug.priority === '높음'
                            ? 'bg-rose-500/20 text-rose-200'
                            : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        우선순위: {sug.priority}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {sug.taskText}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      근거: {sug.reason}
                    </p>
                  </div>

                  {isAdmin && targetProj && (
                    <button
                      type="button"
                      onClick={() => handleAddTask(targetProj, sug.taskText)}
                      className="inline-flex w-fit items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-teal-500"
                    >
                      <Plus className="h-3 w-3" />
                      해야할 업무에 바로 추가
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* 3. 단계별 필터 및 새 연구 주제 추가 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...RESEARCH_STAGES].map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setSelectedStage(stage)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedStage === stage
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {stage}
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
            새 연구 주제 추가
          </button>
        )}
      </div>

      {/* 4. 연구 주제 카드 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
          연구 프로젝트를 불러오는 중입니다...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FolderKanban className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            해당 단계의 연구 주제가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredProjects.map((project) => {
            const matchedDocs = getMatchedDocs(project)
            const tasks = project.tasks || []
            const meetings = project.meetings || []
            const meetingForm = newMeetingForms[project.id] || {}

            return (
              <article
                key={project.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                {/* 헤더 라인 */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
                        {project.stage}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          project.isPublic
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                        }`}
                      >
                        {project.isPublic ? (
                          <>
                            <Globe className="h-3 w-3" /> 공개
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> 비공개
                          </>
                        )}
                      </span>
                      {project.targetJournal && (
                        <span className="text-xs font-medium text-slate-500">
                          목표 저널: {project.targetJournal}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {project.title}
                    </h3>
                    {project.summary && (
                      <p className="text-sm text-slate-600">{project.summary}</p>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(project)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="연구 주제 수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(project.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="연구 주제 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* 진행률 바 */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">연구 진행률</span>
                    <span className="font-bold text-teal-700">
                      {project.progress || 0}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </div>

                {/* 2단 상세 영역: 해야할 업무 & 미팅 기록 */}
                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 lg:grid-cols-2">
                  {/* 해야 할 업무 */}
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      <ClipboardList className="h-4 w-4 text-teal-700" />
                      해야 할 업무 ({tasks.filter((t) => !t.done).length}건 남음)
                    </h4>

                    {tasks.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        등록된 업무가 없습니다.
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
                              onClick={() => handleToggleTask(project, task.id)}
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
                                onClick={() => handleDeleteTask(project, task.id)}
                                className="text-slate-400 hover:text-rose-600"
                                title="업무 삭제"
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
                          value={newTaskInputs[project.id] || ''}
                          onChange={(e) =>
                            setNewTaskInputs((prev) => ({
                              ...prev,
                              [project.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleAddTask(project)
                            }
                          }}
                          placeholder="새 업무 입력 후 Enter..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-teal-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTask(project)}
                          className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                        >
                          추가
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 미팅 기록 */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <MessageSquareText className="h-4 w-4 text-indigo-600" />
                        미팅 기록 ({meetings.length})
                      </h4>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMeetingFormId(
                              openMeetingFormId === project.id ? null : project.id,
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          미팅 추가
                        </button>
                      )}
                    </div>

                    {isAdmin && openMeetingFormId === project.id && (
                      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-semibold text-slate-600">{project.isPublic && project.shareMeetings ? '이 기록은 저장 즉시 누구나 열람할 수 있습니다.' : '저장 시 모든 미팅 기록은 관리자만 열람할 수 있습니다.'}</p>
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
                                [project.id]: {
                                  ...meetingForm,
                                  date: e.target.value,
                                },
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="참석자 (예: 김교수, 박연구원)"
                            value={meetingForm.attendees || ''}
                            onChange={(e) =>
                              setNewMeetingForms((prev) => ({
                                ...prev,
                                [project.id]: {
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
                          placeholder="논의 내용 및 결정 사항을 기록하세요..."
                          value={meetingForm.notes || ''}
                          onChange={(e) =>
                            setNewMeetingForms((prev) => ({
                              ...prev,
                              [project.id]: {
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
                            onClick={() => handleAddMeeting(project)}
                            className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                          >
                            기록 저장
                          </button>
                        </div>
                      </div>
                    )}

                    {meetings.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        아직 기록된 미팅이 없습니다.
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
                                  onClick={() =>
                                    handleDeleteMeeting(project, m.id)
                                  }
                                  className="text-slate-400 hover:text-rose-600"
                                  title="미팅 기록 삭제"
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

                {/* 연관 연구 자료 */}
                {matchedDocs.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <BookOpen className="h-3.5 w-3.5 text-teal-700" />
                      연결된 아카이브 연구 자료 ({matchedDocs.length}건)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {matchedDocs.map((doc) => (
                        <span
                          key={doc.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                        >
                          {doc.title}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {isAdmin && (
        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveProject}
          editingItem={editingProject}
        />
      )}
    </section>
  )
}
