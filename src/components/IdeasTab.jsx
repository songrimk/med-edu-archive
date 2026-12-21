import { currentDay } from '../utils/records'
import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  Check,
  Copy,
  Database,
  Globe,
  KeyRound,
  Lightbulb,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'
import {
  generateIdeaDraftWithGemini,
  getStoredGeminiKey,
} from '../utils/gemini'
import ApiKeyModal from './ApiKeyModal'
import IdeaModal from './IdeaModal'

const GENERATION_TYPES = [
  { label: '강의/콘텐츠 아이디어 5가지', category: '강의·워크숍 기획' },
  { label: '뉴스레터/블로그 초고', category: '블로그·뉴스레터' },
  { label: '연구 요약·핵심 메시지', category: '논문·초록 초고' },
]

export default function IdeasTab({
  items,
  researchItems,
  isAdmin,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  // AI 키 설정 & 생성 상태 (관리자 전용)
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false)
  const [geminiKey, setGeminiKey] = useState(() => getStoredGeminiKey())
  const [generationType, setGenerationType] = useState(GENERATION_TYPES[0].label)
  const [selectedResearchId, setSelectedResearchId] = useState('')
  const [topicInput, setTopicInput] = useState('')
  const [extraInput, setExtraInput] = useState('')

  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [copied, setCopied] = useState(false)
  const [savingToDb, setSavingToDb] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')

  const categories = ['전체', ...IDEA_CATEGORIES]

  const selectedResearch = useMemo(
    () => (researchItems || []).find((r) => r.id === selectedResearchId) || null,
    [researchItems, selectedResearchId],
  )

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === '전체' || item.category === selectedCategory
      if (!matchesCat) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [items, searchQuery, selectedCategory])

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

  const handleSave = async (savedItem) => {
    if (!isAdmin) return
    if (editingItem) {
      return onUpdate({ ...editingItem, ...savedItem })
    } else {
      return onAdd(savedItem)
    }
  }

  const handleGenerate = async (e) => {
    e?.preventDefault()
    if (!isAdmin) return
    const currentKey = getStoredGeminiKey()
    setGeminiKey(currentKey)

    if (!currentKey) {
      setAiError("먼저 'AI 키 설정'에서 Gemini API 키를 입력하고 저장해 주세요.")
      return
    }
    if (!topicInput.trim() && !selectedResearch) {
      setAiError('주제/키워드를 입력하거나 참고할 연구 자료를 선택해 주세요.')
      return
    }

    setAiError('')
    setSavedNotice('')
    if (!window.confirm('입력한 주제, 추가 요청과 선택한 자료의 제목·요약을 Google Gemini에 전송합니다. 개인정보와 기밀 내용을 제거했나요?')) return
    setAiLoading(true)
    try {
      const result = await generateIdeaDraftWithGemini({
        apiKey: currentKey,
        generationType,
        topic: topicInput.trim(),
        selectedResearch,
        extraInstructions: extraInput.trim(),
      })
      setAiResult(result)
    } catch (error) {
      setAiError(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleCopyResult = async () => {
    if (!aiResult) return
    const text = `${aiResult.title}\n\n${aiResult.content}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setAiError('클립보드 복사에 실패했습니다. 직접 드래그하여 복사해 주세요.')
    }
  }

  const handleSaveAiToFirestore = async () => {
    if (!isAdmin || !aiResult || savingToDb) return
    setSavingToDb(true)
    setAiError('')
    try {
      const matchedType = GENERATION_TYPES.find((t) => t.label === generationType)
      const today = currentDay()
      const saved = await onAdd({
        title: aiResult.title,
        category: matchedType?.category || IDEA_CATEGORIES[0],
        content: aiResult.content,
        createdAt: today,
        isPublic: false,
      })
      if (!saved) {setAiError('저장하지 못했습니다. 다시 시도해 주세요.'); return}
      setSavedNotice('비공개로 저장했습니다.')
    } catch {
      setAiError('저장 중 오류가 발생했습니다. 다시 시도해 주세요.')
    } finally {
      setSavingToDb(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* 관리자 전용: Gemini 3.5 Flash Lite AI 아이디어·초고 생성 패널 */}
      {isAdmin && (
        <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-5 text-white shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
                    gemini-3.5-flash-lite
                  </span>
                  <h2 className="text-base font-bold">
                    AI 아이디어·초고 생성 스튜디오
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-300">
                  연구 자료나 키워드를 바탕으로 강의 아이디어, 뉴스레터 초고, 핵심 메시지를 즉시 생성합니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsKeyModalOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/20"
            >
              <KeyRound className="h-3.5 w-3.5 text-teal-300" />
              AI 키 설정
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  geminiKey
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {geminiKey ? '연결됨' : '미설정'}
              </span>
            </button>
          </div>

          <form onSubmit={handleGenerate} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="ai-gen-type"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  생성 유형 선택
                </label>
                <select
                  id="ai-gen-type"
                  value={generationType}
                  onChange={(e) => setGenerationType(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                >
                  {GENERATION_TYPES.map((t) => (
                    <option key={t.label} value={t.label} className="bg-slate-900">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-research-select"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  저장된 연구 자료에서 불러오기 (선택)
                </label>
                <select
                  id="ai-research-select"
                  value={selectedResearchId}
                  onChange={(e) => setSelectedResearchId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                >
                  <option value="" className="bg-slate-900">
                    선택 안 함 (직접 키워드 입력)
                  </option>
                  {(researchItems || []).map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      className="bg-slate-900"
                    >
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedResearch && (
              <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-100">
                <span className="font-semibold text-teal-300">
                  반영될 연구 요약:
                </span>{' '}
                {selectedResearch.summary}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="ai-topic"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  주제 / 키워드
                </label>
                <input
                  id="ai-topic"
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder="예: CPX 피드백 교수법, 역량기반 의학교육"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label
                  htmlFor="ai-extra"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  추가 요청사항 (선택)
                </label>
                <input
                  id="ai-extra"
                  type="text"
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  placeholder="예: 의과대학 본과 학생 눈높이로 친절하게"
                  className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-teal-400"
                />
              </div>
            </div>

            {aiError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
                <span>{aiError}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-500 disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AI가 초고를 작성 중입니다...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    AI 초고 생성하기
                  </>
                )}
              </button>
            </div>
          </form>

          {/* AI 생성 결과 영역 */}
          {aiResult && (
            <div className="mt-5 space-y-4 rounded-xl border border-white/15 bg-white p-5 text-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  AI 생성 결과
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleGenerate()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    다시 생성
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        복사됨
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        내용 복사
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingToDb}
                    onClick={handleSaveAiToFirestore}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5 text-teal-400" />
                    {savingToDb ? '저장 중...' : 'Firestore에 바로 저장'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {aiResult.title}
                </h3>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {aiResult.content}
                </p>
              </div>

              {savedNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {savedNotice}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 검색 및 작성 버튼 바 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="아이디어 제목, 본문, 분류 검색..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            새 아이디어·초고 작성
          </button>
        )}
      </div>

      {/* 분류 필터 */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 아이디어/초고 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
          아이디어·초고를 불러오는 중입니다...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Lightbulb className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            등록된 아이디어·초고가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isAdmin
              ? '위의 AI 초고 생성기 또는 "새 아이디어·초고 작성" 버튼을 이용해 보세요.'
              : '공개된 콘텐츠 아이디어가 등록될 때까지 기다려 주세요.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-200 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/80">
                    {item.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      item.isPublic
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {item.isPublic ? (
                      <>
                        <Globe className="h-3 w-3" />
                        공개
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        비공개
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.createdAt}
                  </span>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      title="수정"
                      aria-label="아이디어 수정"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="휴지통으로 이동"
                      aria-label="아이디어 삭제"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {item.content}
              </p>
            </article>
          ))}
        </div>
      )}

      {isAdmin && (
        <>
          <IdeaModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSave}
            editingItem={editingItem}
          />
          <ApiKeyModal
            isOpen={isKeyModalOpen}
            onClose={() => setIsKeyModalOpen(false)}
            onKeyChange={(newKey) => setGeminiKey(newKey)}
          />
        </>
      )}
    </section>
  )
}
