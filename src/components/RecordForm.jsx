import { useState } from 'react'

export default function RecordForm({ children, onSubmit, saving, failed }) {
  return (
    <form onSubmit={onSubmit}>
      <fieldset disabled={saving} className="min-w-0 space-y-4 px-6 py-5 disabled:opacity-70">
        {children}
      </fieldset>
      {saving && (
        <p role="status" className="px-6 pb-4 text-sm text-teal-700">
          저장 중입니다…
        </p>
      )}
      {failed && (
        <p role="alert" className="px-6 pb-4 text-sm text-rose-700">
          저장하지 못했습니다. 입력 내용은 유지됩니다. 연결과 권한을 확인하고, 다른 곳에서 수정한
          경우 최신 항목을 다시 열어 주세요.
        </p>
      )}
    </form>
  )
}

export function useRecordSave(onSave, onClose) {
  const [status, setStatus] = useState('')
  async function submit(fields) {
    if (status === 'saving') return
    setStatus('saving')
    try {
      if (await onSave(fields)) {
        setStatus('')
        onClose()
      } else setStatus('failed')
    } catch {
      setStatus('failed')
    }
  }
  return {
    submit,
    saving: status === 'saving',
    failed: status === 'failed',
    close: () => {
      if (status !== 'saving') {
        setStatus('')
        onClose()
      }
    },
  }
}
