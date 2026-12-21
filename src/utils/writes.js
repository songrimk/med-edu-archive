import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { lifecycle, splitNotes } from './records'

export async function writeRecord(name, action, item) {
  const { id, updatedAt, notesMissing, ...original } = item
  if (notesMissing) throw new Error('비공개 미팅 기록을 불러온 뒤 다시 시도해 주세요.')
  const adding = action === 'add'
  const ref = adding ? doc(collection(db, name)) : doc(db, name, id)
  await runTransaction(db, async (tx) => {
    const fields = { ...original }
    if (!adding) {
      const snapshot = await tx.get(ref)
      const stored = snapshot.data()
      if (
        !stored ||
        (stored.updatedAt && !stored.updatedAt.isEqual(updatedAt)) ||
        Boolean(stored.trashed) !== (action === 'restore')
      ) {
        throw new Error('다른 변경사항이 있습니다. 최신 항목을 다시 열어 확인해 주세요.')
      }
    }
    const stamp = { updatedAt: serverTimestamp() }
    if (action === 'trash' || action === 'restore') {
      tx.update(ref, { ...stamp, ...lifecycle(action) })
      return
    }
    if (name === 'projects') {
      const parts = splitNotes(fields)
      if (parts.privateNotes.length || fields.notesSeparated) {
        tx.set(doc(db, name, 'notes_' + ref.id), {
          docType: 'meeting_notes',
          parentId: ref.id,
          isPublic: false,
          meetings: parts.privateNotes,
          ...stamp,
        })
      }
      Object.assign(fields, parts.fields)
    }
    if (adding) tx.set(ref, { ...fields, createdAtMs: Date.now(), ...stamp })
    else tx.update(ref, { ...fields, ...stamp })
  })
}
