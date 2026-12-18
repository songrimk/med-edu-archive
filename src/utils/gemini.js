export const GEMINI_KEY_STORAGE = 'med_edu_gemini_key'
export const GEMINI_MODEL = 'gemini-3.5-flash-lite'

export function getStoredGeminiKey() {
  return localStorage.getItem(GEMINI_KEY_STORAGE) || ''
}

export function saveStoredGeminiKey(apiKey) {
  localStorage.setItem(GEMINI_KEY_STORAGE, apiKey.trim())
}

export function removeStoredGeminiKey() {
  localStorage.removeItem(GEMINI_KEY_STORAGE)
}

export async function generateIdeaDraftWithGemini({
  apiKey,
  generationType,
  topic,
  selectedResearch,
  extraInstructions,
}) {
  const cleanKey = (apiKey || '').trim()
  if (!cleanKey) {
    throw new Error("먼저 'AI 키 설정'에서 Gemini API 키를 입력하고 저장해 주세요.")
  }

  const researchContext = selectedResearch
    ? `\n[참고 연구 자료]\n- 제목: ${selectedResearch.title}\n- 요약: ${selectedResearch.summary}\n`
    : ''

  const extraContext = extraInstructions?.trim()
    ? `\n[추가 요청사항]\n${extraInstructions.trim()}\n`
    : ''

  const prompt = `당신은 의학교육학 교수의 연구와 교육 콘텐츠 작성을 돕는 전문 에디터 AI입니다.
아래 조건에 맞춰 한국어로 바로 활용할 수 있는 완성도 높은 초고를 작성해 주세요.

- 생성 유형: ${generationType}
- 주제/키워드: ${topic || '(선택된 참고 연구 자료 기반)'}
${researchContext}${extraContext}
응답은 반드시 아래 JSON 형식으로만 작성해 주세요:
{
  "title": "생성된 콘텐츠의 매력적이고 명확한 제목 1줄",
  "content": "본문 내용 (줄바꿈과 소제목을 활용해 읽기 쉽게 구성)"
}`

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(cleanKey)}`

  let response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      }),
    })
  } catch {
    throw new Error(
      'AI 서버와 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.',
    )
  }

  if (!response.ok) {
    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403
    ) {
      throw new Error(
        'API 키가 올바르지 않거나 사용 권한이 없습니다. Google AI Studio에서 키를 다시 확인해 주세요.',
      )
    }
    if (response.status === 429) {
      throw new Error(
        '요청이 너무 많거나 무료 사용 한도를 잠시 초과했습니다. 1분 정도 뒤에 다시 시도해 주세요.',
      )
    }
    throw new Error(
      'AI 서버와 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.',
    )
  }

  const data = await response.json()
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!rawText) {
    throw new Error(
      'AI 서버와 연결하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.',
    )
  }

  try {
    const parsed = JSON.parse(rawText)
    return {
      title: parsed.title || `${topic || selectedResearch?.title || 'AI 생성'} 초고`,
      content: parsed.content || rawText,
    }
  } catch {
    return {
      title: `${topic || selectedResearch?.title || 'AI 생성'} 초고`,
      content: rawText,
    }
  }
}
