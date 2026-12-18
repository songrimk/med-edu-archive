import { useState } from 'react'
import Header from './components/Header'
import ResearchTab from './components/ResearchTab'
import IdeasTab from './components/IdeasTab'
import { INITIAL_RESEARCH_ITEMS, INITIAL_IDEA_ITEMS } from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [researchItems, setResearchItems] = useState(INITIAL_RESEARCH_ITEMS)
  const [ideaItems, setIdeaItems] = useState(INITIAL_IDEA_ITEMS)

  const handleAddResearch = (newItem) => {
    setResearchItems((prev) => [newItem, ...prev])
  }

  const handleUpdateResearch = (updatedItem) => {
    setResearchItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    )
  }

  const handleDeleteResearch = (id) => {
    setResearchItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleAddIdea = (newItem) => {
    setIdeaItems((prev) => [newItem, ...prev])
  }

  const handleUpdateIdea = (updatedItem) => {
    setIdeaItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    )
  }

  const handleDeleteIdea = (id) => {
    setIdeaItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={researchItems.length}
        ideasCount={ideaItems.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'research' ? (
          <ResearchTab
            items={researchItems}
            onAdd={handleAddResearch}
            onUpdate={handleUpdateResearch}
            onDelete={handleDeleteResearch}
          />
        ) : (
          <IdeasTab
            items={ideaItems}
            onAdd={handleAddIdea}
            onUpdate={handleUpdateIdea}
            onDelete={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        의학교육 연구 아카이브 · 1단계 로컬 샘플 모드 (새로고침 시 초기 샘플 데이터로 복원됩니다)
      </footer>
    </div>
  )
}
