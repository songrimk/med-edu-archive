import { useEffect, useState } from 'react'
import { Eye, EyeOff, KeyRound, ShieldCheck, Trash2, X } from 'lucide-react'
import {
  getStoredGeminiKey,
  removeStoredGeminiKey,
  saveStoredGeminiKey,
} from '../utils/gemini'

export default function ApiKeyModal({ isOpen, onClose, onKeyChange }) {
  const [inputKey, setInputKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    if (isOpen) {
      setInputKey(getStoredGeminiKey())
      setShowKey(false)
      setStatusMessage('')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = (e) => {
    e.preventDefault()
    if (!inputKey.trim()) {
      setStatusMessage('API 키를 입력해 주세요.')
      return
    }
    saveStoredGeminiKey(inputKey)
    onKeyChange?.(inputKey.trim())
    onClose()
  }

  const handleDelete = () => {
    removeStoredGeminiKey()
    setInputKey('')
    onKeyChange?.('')
    setStatusMessage('저장된 API 키를 삭제했습니다.')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-teal-700" />
            <h2 id="api-key-modal-title" className="text-lg font-bold text-slate-900">
              AI 키 설정 (Gemini API)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 px-6 py-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-800">
              무료 API 키 발급 방법
            </p>
            <p className="mt-1">
              Google AI Studio(
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-teal-700 underline hover:text-teal-800"
              >
                aistudio.google.com
              </a>
              )에 Google 계정으로 로그인한 뒤 <strong>Create API key</strong>를 눌러 발급받은 키를 붙여넣으세요.
            </p>
          </div>

          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Gemini API 키
            </label>
            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="발급받은 Gemini API 키를 입력하세요"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                aria-label={showKey ? 'API 키 숨기기' : 'API 키 보기'}
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <p>
              키는 현재 페이지 메모리에서만 사용하며 새로고침하면 삭제됩니다. AI 실행 시 Google로 전송됩니다.
            </p>
          </div>

          {statusMessage && (
            <p className="text-xs font-medium text-rose-600">{statusMessage}</p>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              키 삭제
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                현재 페이지에서 사용
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
