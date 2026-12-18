import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { AlertCircle, DatabaseZap, Info, X } from 'lucide-react'
import {
  ADMIN_EMAIL,
  auth,
  db,
  getFirebaseErrorMessage,
  googleProvider,
} from './firebase'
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

function sortByNewest(items) {
  return [...items].sort((a, b) => {
    const timeA = a.updatedAt?.toMillis?.() || a.createdAtMs || 0
    const timeB = b.updatedAt?.toMillis?.() || b.createdAtMs || 0
    return timeB - timeA
  })
}

export default function App() {
  const [activeTab, setActiveTab] = useState('projects')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [projects, setProjects] = useState([])
  const [researchItems, setResearchItems] = useState([])
  const [schedules, setSchedules] = useState([])
  const [ideaItems, setIdeaItems] = useState([])
  const [dataLoading, setDataLoading] = useState(true)

  const [errorMessage, setErrorMessage] = useState('')
  const [isSeeding, setIsSeeding] = useState(false)

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  )

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (authLoading) return

    setDataLoading(true)
    const makeQuery = (colName) => {
      const ref = collection(db, colName)
      return isAdmin ? ref : query(ref, where('isPublic', '==', true))
    }

    const unsubProjects = onSnapshot(
      makeQuery('projects'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        setProjects(sortByNewest(list))
        setDataLoading(false)
      },
      (error) => {
        setErrorMessage(getFirebaseErrorMessage(error))
        setDataLoading(false)
      },
    )

    const unsubArchives = onSnapshot(
      makeQuery('archives'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        setResearchItems(sortByNewest(list))
        setDataLoading(false)
      },
      (error) => {
        setErrorMessage(getFirebaseErrorMessage(error))
        setDataLoading(false)
      },
    )

    const unsubSchedules = onSnapshot(
      makeQuery('schedules'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        setSchedules(list)
        setDataLoading(false)
      },
      (error) => {
        setErrorMessage(getFirebaseErrorMessage(error))
        setDataLoading(false)
      },
    )

    const unsubIdeas = onSnapshot(
      makeQuery('ideas'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        setIdeaItems(sortByNewest(list))
        setDataLoading(false)
      },
      (error) => {
        setErrorMessage(getFirebaseErrorMessage(error))
        setDataLoading(false)
      },
    )

    return () => {
      unsubProjects()
      unsubArchives()
      unsubSchedules()
      unsubIdeas()
    }
  }, [authLoading, isAdmin])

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
      await signOut(auth)
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleSeedSamples = async () => {
    if (!isAdmin || isSeeding) return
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

  const createCrudHandlers = (colName) => ({
    add: async (newItem) => {
      if (!isAdmin) return
      setErrorMessage('')
      try {
        const { id, ...rest } = newItem
        await addDoc(collection(db, colName), {
          ...rest,
          createdAtMs: Date.now(),
          updatedAt: serverTimestamp(),
        })
      } catch (error) {
        setErrorMessage(getFirebaseErrorMessage(error))
      }
    },
    update: async (updatedItem) => {
      if (!isAdmin) return
      setErrorMessage('')
      try {
        const { id, ...rest } = updatedItem
        await updateDoc(doc(db, colName, id), {
          ...rest,
          updatedAt: serverTimestamp(),
        })
      } catch (error) {
        setErrorMessage(getFirebaseErrorMessage(error))
      }
    },
    remove: async (id) => {
      if (!isAdmin) return
      setErrorMessage('')
      try {
        await deleteDoc(doc(db, colName, id))
      } catch (error) {
        setErrorMessage(getFirebaseErrorMessage(error))
      }
    },
  })

  const projectCrud = createCrudHandlers('projects')
  const researchCrud = createCrudHandlers('archives')
  const scheduleCrud = createCrudHandlers('schedules')
  const ideaCrud = createCrudHandlers('ideas')

  const researchProjects = projects.filter((p) => p.docType !== 'center_work')
  const centerWorks = projects.filter((p) => p.docType === 'center_work')

  const showSeedBanner =
    isAdmin &&
    !dataLoading &&
    (researchProjects.length === 0 ||
      centerWorks.length === 0 ||
      researchItems.length === 0 ||
      schedules.length === 0 ||
      ideaItems.length === 0)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        projectsCount={researchProjects.length}
        centerWorksCount={centerWorks.length}
        researchCount={researchItems.length}
        schedulesCount={schedules.length}
        ideasCount={ideaItems.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-8 sm:px-6 lg:px-8">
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
                  비어 있는 컬렉션에 샘플 데이터를 채울 수 있습니다
                </p>
                <p className="mt-0.5 text-xs text-teal-800">
                  아직 데이터가 없는 연구 프로젝트, 연구 자료, 논문·학회 일정, 아이디어 초고를 한 번에 추가합니다.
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

        {activeTab === 'projects' && (
          <ProjectsTab
            projects={researchProjects}
            researchItems={researchItems}
            schedules={schedules}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={projectCrud.add}
            onUpdate={projectCrud.update}
            onDelete={projectCrud.remove}
          />
        )}

        {activeTab === 'center' && (
          <CenterWorksTab
            works={centerWorks}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={projectCrud.add}
            onUpdate={projectCrud.update}
            onDelete={projectCrud.remove}
          />
        )}

        {activeTab === 'research' && (
          <ResearchTab
            items={researchItems}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={researchCrud.add}
            onUpdate={researchCrud.update}
            onDelete={researchCrud.remove}
          />
        )}

        {activeTab === 'schedules' && (
          <SchedulesTab
            schedules={schedules}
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
            items={ideaItems}
            researchItems={researchItems}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={ideaCrud.add}
            onUpdate={ideaCrud.update}
            onDelete={ideaCrud.remove}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        의학교육 연구 및 업무 관리시스템 · 통합 연구·업무 관리 및 실시간 데이터베이스 연동됨
      </footer>
    </div>
  )
}
