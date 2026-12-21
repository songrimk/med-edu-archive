import Achievements from './components/Achievements'
import Dashboard from './components/Dashboard'
import { joinProjects } from './utils/records'
import { writeRecord } from './utils/writes'
import { removeStoredGeminiKey } from './utils/gemini'
import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore'
import { AlertCircle, CalendarDays, DatabaseZap, Info, X } from 'lucide-react'
import { ADMIN_EMAIL, auth, db, getFirebaseErrorMessage, googleProvider } from './firebase'
import { filterByYear } from './utils/yearFilter'
import Header from './components/Header'
import ProjectsTab from './components/ProjectsTab'
import CenterWorksTab from './components/CenterWorksTab'
import ResearchTab from './components/ResearchTab'
import SchedulesTab from './components/SchedulesTab'
import IdeasTab from './components/IdeasTab'
import {
  INITIAL_CENTER_WORKS,
  INITIAL_IDEA_ITEMS,
  INITIAL_PROJECTS,
  INITIAL_RESEARCH_ITEMS,
  INITIAL_SCHEDULES,
} from './data/sampleData'

const yearBasis = {
  dashboard: '연구와 업무 현황',
  trash: '모든 연도 · 비공개 복원',
  projects: '등록일 또는 미팅일 기준 · 프로젝트 전체 기록 표시',
  center: '마감일 기준 · 마감일이 없으면 등록일',
  achievements: '실적일 기준 · 관리자 전용',
  research: '연구·발표 연도 기준 · 미지정 시 등록일',
  schedules: '일정 날짜 기준',
  ideas: '작성일 기준',
}

function sortByNewest(items) {
  return [...items].sort((a, b) => {
    const timeA = a.updatedAt?.toMillis?.() || a.createdAtMs || 0
    const timeB = b.updatedAt?.toMillis?.() || b.createdAtMs || 0
    return timeB - timeA
  })
}

export default function App() {
  const [selectedYear, setSelectedYear] = useState('')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [cached, setCached] = useState({})
  const [records, setRecords] = useState({})
  const [focusId, setFocusId] = useState('')
  function navigate(tab, id = '') {
    setActiveTab(tab)
    setFocusId(id)
    window.scrollTo(0, 0)
  }

  const [errorMessage, setErrorMessage] = useState('')
  const [isSeeding, setIsSeeding] = useState(false)

  const isAdmin = Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase())

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) removeStoredGeminiKey()
      setCached({})
      setRecords({})
      setFocusId('')
      setActiveTab('dashboard')
      setSelectedYear('')
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (authLoading) return

    const stops = ['projects', 'archives', 'schedules', 'ideas'].map((name) => {
      const ref = collection(db, name)
      const source = isAdmin ? ref : query(ref, where('isPublic', '==', true))
      return onSnapshot(
        source,
        { includeMetadataChanges: true },
        (snapshot) => {
          setCached((prev) => ({ ...prev, [name]: snapshot.metadata.fromCache }))
          const items = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }))
          setRecords((prev) => ({ ...prev, [name]: sortByNewest(items) }))
        },
        (error) => {
          setRecords((prev) => ({ ...prev, [name]: null }))
          setErrorMessage(getFirebaseErrorMessage(error))
        },
      )
    })
    return () => stops.forEach((stop) => stop())
  }, [authLoading, isAdmin, user])

  const dataLoading = Object.keys(records).length < 4
  const syncing = Object.values(cached).some(Boolean)
  const incomplete = Object.values(records).includes(null)
  const active = (name) =>
    (records[name] || []).filter((item) => !item.trashed && (isAdmin || item.isPublic))
  const projects = joinProjects(active('projects'), isAdmin)
  const archives = active('archives')
  const researchItems = archives.filter((item) => item.docType !== 'achievement')
  const achievements = isAdmin ? archives.filter((item) => item.docType === 'achievement') : []
  const schedules = active('schedules')
  const ideaItems = active('ideas')
  const trash = isAdmin
    ? Object.entries(records).flatMap(([name, rows]) =>
        (rows || []).filter((row) => row.trashed).map((row) => ({ name, row })),
      )
    : []

  const handleLogin = async () => {
    setErrorMessage('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleLogout = async () => {
    setErrorMessage('')
    try {
      removeStoredGeminiKey()
      await signOut(auth)
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleSeedSamples = async () => {
    if (!isAdmin || isSeeding) return
    if (!window.confirm('비어 있는 항목에 비공개 샘플을 추가할까요?')) return
    setErrorMessage('')
    setIsSeeding(true)
    try {
      const batch = writeBatch(db)
      const now = Date.now()

      const seedCollection = (colName, currentList, initialList) => {
        if (currentList.length === 0) {
          initialList.forEach((item, index) => {
            const docRef = doc(collection(db, colName))
            const { id, ...rest } = item
            batch.set(docRef, {
              ...rest,
              isPublic: false,
              createdAtMs: now - index * 1000,
              updatedAt: serverTimestamp(),
            })
          })
        }
      }

      seedCollection('projects', researchProjects, INITIAL_PROJECTS)
      seedCollection('projects', centerWorks, INITIAL_CENTER_WORKS)
      seedCollection('archives', researchItems, INITIAL_RESEARCH_ITEMS)
      seedCollection('schedules', schedules, INITIAL_SCHEDULES)
      seedCollection('ideas', ideaItems, INITIAL_IDEA_ITEMS)

      await batch.commit()
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    } finally {
      setIsSeeding(false)
    }
  }

  async function save(name, action, item) {
    if (!isAdmin) return false
    setErrorMessage('')
    try {
      await writeRecord(name, action, item)
      if (action === 'trash' || action === 'add') setFocusId('')
      return true
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
      return false
    }
  }

  const createCrudHandlers = (name) => ({
    add: (item) => save(name, 'add', item),
    update: (item) => save(name, 'update', item),
    remove: (id) => {
      const item = records[name].find((row) => row.id === id)
      if (
        item &&
        window.confirm(
          '“' + item.title + '” 항목을 휴지통으로 이동할까요? 공개 목록에서도 사라집니다.',
        )
      ) {
        return save(name, 'trash', item)
      }
    },
  })

  const projectCrud = createCrudHandlers('projects')
  const researchCrud = createCrudHandlers('archives')
  const scheduleCrud = createCrudHandlers('schedules')
  const ideaCrud = createCrudHandlers('ideas')

  const researchProjects = projects.filter((p) => p.docType !== 'center_work')
  const centerWorks = projects.filter((p) => p.docType === 'center_work')

  const { visible, options } = filterByYear(
    {
      projects: researchProjects,
      center: centerWorks,
      research: researchItems,
      achievements,
      schedules,
      ideas: ideaItems,
    },
    selectedYear,
  )

  const focused = (list) => (focusId ? list.filter((item) => item.id === focusId) : list)
  const showSeedBanner =
    isAdmin &&
    !dataLoading &&
    !incomplete &&
    !syncing &&
    !trash.length &&
    activeTab === 'dashboard' &&
    (researchProjects.length === 0 ||
      centerWorks.length === 0 ||
      researchItems.length === 0 ||
      schedules.length === 0 ||
      ideaItems.length === 0)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={navigate}
        trashCount={trash.length}
        projectsCount={visible.projects.length}
        centerWorksCount={visible.center.length}
        achievementCount={visible.achievements.length}
        researchCount={visible.research.length}
        schedulesCount={visible.schedules.length}
        ideasCount={visible.ideas.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <main
        key={user?.uid || 'guest'}
        className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-8 sm:px-6 lg:px-8"
      >
        {errorMessage && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p className="leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="rounded-lg p-1 text-rose-500 transition hover:bg-rose-100"
              aria-label="오류 안내 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {user && !isAdmin && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>읽기 전용 계정입니다.</strong> 작성/수정은 관리자(
              {ADMIN_EMAIL})만 가능합니다.
            </p>
          </div>
        )}

        {showSeedBanner && (
          <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-teal-950">
                  빈 메뉴에 비공개 샘플을 추가할 수 있습니다
                </p>
                <p className="mt-0.5 text-xs text-teal-800">
                  아직 데이터가 없는 연구 프로젝트, 연구 자료, 논문·학회 일정, 아이디어 초고를 한
                  번에 추가합니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeedSamples}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-60"
            >
              <DatabaseZap className="h-4 w-4" />
              {isSeeding ? '넣는 중...' : '샘플 데이터 한 번에 넣기'}
            </button>
          </div>
        )}

        {syncing && !incomplete && (
          <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            서버와 동기화 중입니다. 연결되기 전에는 자료와 집계가 일부 누락될 수 있습니다.
          </p>
        )}
        {incomplete && (
          <p role="alert" className="text-sm text-rose-700">
            일부 자료를 불러오지 못했습니다. 집계가 불완전합니다.
          </p>
        )}
        {activeTab !== 'trash' && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <CalendarDays aria-hidden="true" className="h-4 w-4 text-teal-700" />
              조회 연도
              <select
                value={selectedYear}
                onChange={(event) => {
                  setFocusId('')
                  setSelectedYear(event.target.value)
                }}
                aria-describedby="year-basis"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 shadow-xs focus:ring-2 focus:ring-teal-500"
              >
                <option value="">전체 연도</option>
                {options.map((year) => (
                  <option key={year} value={year}>
                    {year === 'unknown' ? '연도 미상' : `${year}년`}
                  </option>
                ))}
              </select>
            </label>
            <span id="year-basis" className="text-xs text-slate-500">
              {yearBasis[activeTab]}
            </span>
            {selectedYear && (
              <button
                type="button"
                onClick={() => {
                  setFocusId('')
                  setSelectedYear('')
                }}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                전체 연도 보기
              </button>
            )}
          </div>
        )}
        {activeTab === 'dashboard' &&
          (dataLoading ? (
            <p role="status">현황을 불러오는 중입니다…</p>
          ) : (
            <Dashboard
              key={selectedYear}
              groups={visible}
              year={selectedYear}
              navigate={navigate}
              admin={isAdmin}
            />
          ))}
        {activeTab === 'trash' && isAdmin && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">휴지통 · 전체 연도</h2>
            <p className="my-3 text-sm text-slate-500">
              복원한 항목은 비공개로 유지됩니다. 공개하려면 복원 후 수정하세요.
            </p>
            {!trash.length && <p>휴지통이 비어 있습니다.</p>}
            {trash.map(({ name, row }) => (
              <div
                key={name + row.id}
                className="flex items-center justify-between gap-3 border-t border-slate-100 py-3 text-sm"
              >
                <span>{row.title}</span>
                <button
                  className="shrink-0 rounded-lg bg-teal-700 px-3 py-2 text-white"
                  onClick={() => save(name, 'restore', row)}
                >
                  복원
                </button>
              </div>
            ))}
          </section>
        )}
        {focusId && (
          <button className="text-sm font-semibold text-teal-700" onClick={() => setFocusId('')}>
            선택한 항목만 표시 중 · 목록 전체 보기
          </button>
        )}

        {activeTab === 'achievements' && isAdmin && (
          <Achievements
            items={focused(visible.achievements)}
            all={achievements}
            sources={projects}
            year={selectedYear}
            ready={!!records.archives && !cached.archives}
            onSave={async (entry) => {
              const ok = await (entry.id ? researchCrud.update(entry) : researchCrud.add(entry))
              if (ok && selectedYear) setSelectedYear(entry.date.slice(0, 4))
              return ok
            }}
            onRemove={researchCrud.remove}
          />
        )}
        {activeTab === 'projects' && (
          <ProjectsTab
            key={selectedYear}
            projects={focused(visible.projects)}
            researchItems={visible.research}
            schedules={visible.schedules}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={projectCrud.add}
            onUpdate={projectCrud.update}
            onDelete={projectCrud.remove}
          />
        )}

        {activeTab === 'center' && (
          <CenterWorksTab
            works={focused(visible.center)}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={projectCrud.add}
            onUpdate={projectCrud.update}
            onDelete={projectCrud.remove}
          />
        )}

        {activeTab === 'research' && (
          <ResearchTab
            items={focused(visible.research)}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={researchCrud.add}
            onUpdate={researchCrud.update}
            onDelete={researchCrud.remove}
          />
        )}

        {activeTab === 'schedules' && (
          <SchedulesTab
            schedules={focused(visible.schedules)}
            projects={projects}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={scheduleCrud.add}
            onUpdate={scheduleCrud.update}
            onDelete={scheduleCrud.remove}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeasTab
            items={focused(visible.ideas)}
            researchItems={visible.research}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={ideaCrud.add}
            onUpdate={ideaCrud.update}
            onDelete={ideaCrud.remove}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        의학교육 연구 및 업무 관리시스템 · 통합 연구·업무 관리
      </footer>
    </div>
  )
}
