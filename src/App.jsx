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
import ResearchTab from './components/ResearchTab'
import IdeasTab from './components/IdeasTab'
import { INITIAL_IDEA_ITEMS, INITIAL_RESEARCH_ITEMS } from './data/sampleData'

function sortByNewest(items) {
  return [...items].sort((a, b) => {
    const timeA = a.updatedAt?.toMillis?.() || a.createdAtMs || 0
    const timeB = b.updatedAt?.toMillis?.() || b.createdAtMs || 0
    return timeB - timeA
  })
}

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [researchItems, setResearchItems] = useState([])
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
    const archivesRef = collection(db, 'archives')
    const ideasRef = collection(db, 'ideas')

    const archivesQuery = isAdmin
      ? archivesRef
      : query(archivesRef, where('isPublic', '==', true))
    const ideasQuery = isAdmin
      ? ideasRef
      : query(ideasRef, where('isPublic', '==', true))

    const unsubArchives = onSnapshot(
      archivesQuery,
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

    const unsubIdeas = onSnapshot(
      ideasQuery,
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
      unsubArchives()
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

      if (researchItems.length === 0) {
        INITIAL_RESEARCH_ITEMS.forEach((item, index) => {
          const docRef = doc(collection(db, 'archives'))
          const { id, ...rest } = item
          batch.set(docRef, {
            ...rest,
            createdAtMs: now - index * 1000,
            updatedAt: serverTimestamp(),
          })
        })
      }

      if (ideaItems.length === 0) {
        INITIAL_IDEA_ITEMS.forEach((item, index) => {
          const docRef = doc(collection(db, 'ideas'))
          const { id, ...rest } = item
          batch.set(docRef, {
            ...rest,
            createdAtMs: now - index * 1000,
            updatedAt: serverTimestamp(),
          })
        })
      }

      await batch.commit()
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    } finally {
      setIsSeeding(false)
    }
  }

  const handleAddResearch = async (newItem) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      const { id, ...rest } = newItem
      await addDoc(collection(db, 'archives'), {
        ...rest,
        createdAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleUpdateResearch = async (updatedItem) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      const { id, ...rest } = updatedItem
      await updateDoc(doc(db, 'archives', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleDeleteResearch = async (id) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      await deleteDoc(doc(db, 'archives', id))
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleAddIdea = async (newItem) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      const { id, ...rest } = newItem
      await addDoc(collection(db, 'ideas'), {
        ...rest,
        createdAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleUpdateIdea = async (updatedItem) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      const { id, ...rest } = updatedItem
      await updateDoc(doc(db, 'ideas', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      })
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const handleDeleteIdea = async (id) => {
    if (!isAdmin) return
    setErrorMessage('')
    try {
      await deleteDoc(doc(db, 'ideas', id))
    } catch (error) {
      setErrorMessage(getFirebaseErrorMessage(error))
    }
  }

  const showSeedBanner =
    isAdmin &&
    !dataLoading &&
    (researchItems.length === 0 || ideaItems.length === 0)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={researchItems.length}
        ideasCount={ideaItems.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-8 sm:px-6 lg:px-8">
        {/* 쉬운 한국어 오류 안내 배너 */}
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

        {/* 일반 Google 계정 로그인 시 읽기 전용 안내 */}
        {user && !isAdmin && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>읽기 전용 계정입니다.</strong> 작성/수정은 관리자(
              {ADMIN_EMAIL})만 가능합니다.
            </p>
          </div>
        )}

        {/* 관리자 전용: Firestore 초기 샘플 데이터 넣기 안내 */}
        {showSeedBanner && (
          <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-teal-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
              <div>
                <p className="text-sm font-bold text-teal-950">
                  아직 Firestore 데이터베이스가 비어 있습니다
                </p>
                <p className="mt-0.5 text-xs text-teal-800">
                  의학교육학 샘플 연구 자료와 아이디어 초고를 버튼 한 번으로 데이터베이스에 채워 넣을 수 있습니다.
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

        {activeTab === 'research' ? (
          <ResearchTab
            items={researchItems}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={handleAddResearch}
            onUpdate={handleUpdateResearch}
            onDelete={handleDeleteResearch}
          />
        ) : (
          <IdeasTab
            items={ideaItems}
            isAdmin={isAdmin}
            loading={dataLoading}
            onAdd={handleAddIdea}
            onUpdate={handleUpdateIdea}
            onDelete={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        의학교육 연구 아카이브 · Firebase 실시간 데이터베이스 연동됨
      </footer>
    </div>
  )
}
