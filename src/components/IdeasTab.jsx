import { useMemo, useState } from 'react'
import {
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Globe,
  Lock,
  Search,
  Lightbulb,
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'
import IdeaModal from './IdeaModal'

export default function IdeasTab({
  items,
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

  const categories = ['전체', ...IDEA_CATEGORIES]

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
      await onUpdate(savedItem)
    } else {
      await onAdd(savedItem)
    }
  }

  return (
    <section className="space-y-6">
      {/* 4교시 Gemini AI 기능 예고 배너 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-teal-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                3단계 · Gemini AI 연동 예정
              </span>
              <h2 className="text-sm font-bold sm:text-base">
                4교시 AI 초고 생성 기능 추가 예정
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
              앞으로 이 공간에서 연구 자료를 바탕으로 학술대회 초록, 교수법 뉴스레터, 강의안 초고를 AI로 자동 생성할 수 있습니다.
            </p>
          </div>
        </div>
      </div>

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
              ? '오른쪽 상단의 "새 아이디어·초고 작성" 버튼으로 첫 메모를 남겨보세요.'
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
                      title="삭제"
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
        <IdeaModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          editingItem={editingItem}
        />
      )}
    </section>
  )
}
