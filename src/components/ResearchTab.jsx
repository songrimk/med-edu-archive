import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  Globe,
  Lock,
  Tag,
  BookMarked,
} from 'lucide-react'
import ResearchModal from './ResearchModal'

export default function ResearchTab({
  items,
  isAdmin,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      ;(item.tags || []).forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchesTag =
        selectedTag === '전체' || (item.tags || []).includes(selectedTag)
      if (!matchesTag) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [items, searchQuery, selectedTag])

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

  return (
    <section className="space-y-6">
      {/* 상단 검색 및 추가 버튼 바 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="연구 제목, 요약, 태그로 검색..."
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
            새 연구 자료 추가
          </button>
        )}
      </div>

      {/* 태그 필터 */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <Tag className="h-3.5 w-3.5" />
          주제 태그:
        </span>
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setSelectedTag(tag)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedTag === tag
                ? 'bg-teal-700 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* 연구 자료 카드 목록 */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
          연구 자료를 불러오는 중입니다...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <BookMarked className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            표시할 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isAdmin
              ? '상단의 샘플 데이터 넣기 버튼 또는 새 연구 자료 추가 버튼을 눌러보세요.'
              : '검색 조건을 변경하거나 공개된 자료가 등록될 때까지 기다려 주세요.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-teal-200 hover:shadow-md"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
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

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="수정"
                        aria-label="연구 자료 수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="휴지통으로 이동"
                        aria-label="연구 자료 삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="text-base font-bold leading-snug text-slate-900">
                  {item.researchYear && <span className="mr-2 text-sm text-teal-700">{item.researchYear}년</span>}{item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(item.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                  >
                    원문/자료 보기
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {isAdmin && (
        <ResearchModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          editingItem={editingItem}
        />
      )}
    </section>
  )
}
