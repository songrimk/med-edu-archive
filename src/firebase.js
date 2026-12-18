import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// 관리자 Google 이메일 (이 계정으로 로그인했을 때만 작성/수정/삭제 가능)
export const ADMIN_EMAIL = 'songrimk@gmail.com'

const firebaseConfig = {
  apiKey: 'AIzaSyCW3vkn7Wp20WYwh5jtXZ_Sd6hZncEvMds',
  authDomain: 'mededu-489ab.firebaseapp.com',
  projectId: 'mededu-489ab',
  storageBucket: 'mededu-489ab.firebasestorage.app',
  messagingSenderId: '430016707560',
  appId: '1:430016707560:web:f7fce2f650a75de368025d',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const db = getFirestore(app)

export function getFirebaseErrorMessage(error) {
  const code = error?.code || ''
  switch (code) {
    case 'permission-denied':
      return '데이터베이스 접근 권한이 없습니다. Firebase 콘솔의 Firestore [규칙(Rules)] 탭에 관리자 이메일이 올바르게 등록되었는지 확인해 주세요.'
    case 'auth/unauthorized-domain':
      return '현재 접속한 사이트 주소가 Firebase에 등록되지 않았습니다. Firebase 콘솔 → Authentication → Settings → [승인된 도메인]에 Vercel 주소를 추가해 주세요.'
    case 'auth/popup-blocked':
      return '브라우저에서 로그인 팝업이 차단되었습니다. 주소창 오른쪽의 팝업 차단 아이콘을 눌러 허용한 뒤 다시 시도해 주세요.'
    case 'auth/popup-closed-by-user':
      return '로그인 창이 닫혀 로그인이 취소되었습니다. 다시 시도해 주세요.'
    case 'auth/network-request-failed':
      return '인터넷 연결이 불안정합니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.'
    case 'unavailable':
      return 'Firebase 서버와 일시적으로 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
    default:
      return `요청을 처리하는 중 문제가 발생했습니다. (${error?.message || '알 수 없는 오류'})`
  }
}
