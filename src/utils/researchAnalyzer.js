/**
 * 축적된 연구 프로젝트, 미팅 기록, 연구 자료, 일정을 종합 분석해
 * 연구 진행 현황 요약 및 후속 연구 업무(Action Items)를 도출합니다.
 */
export function analyzeResearchPortfolio(projects, researchItems, schedules) {
  const totalProjects = projects.length
  const avgProgress =
    totalProjects > 0
      ? Math.round(
          projects.reduce((sum, p) => sum + (Number(p.progress) || 0), 0) /
            totalProjects,
        )
      : 0

  const allTasks = projects.flatMap((p) => p.tasks || [])
  const pendingTasks = allTasks.filter((t) => !t.done).length
  const completedTasks = allTasks.filter((t) => t.done).length

  const totalMeetings = projects.reduce(
    (sum, p) => sum + (p.meetings ? p.meetings.length : 0),
    0,
  )

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const upcomingSchedules = (schedules || []).filter((s) => {
    if (!s.date) return false
    const d = new Date(s.date)
    const diffDays = Math.ceil((d - today) / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 45
  })

  const suggestions = []

  projects.forEach((project) => {
    const existingTaskTexts = (project.tasks || []).map((t) =>
      t.text.toLowerCase(),
    )
    const meetings = project.meetings || []
    const latestMeeting = meetings[0] || meetings[meetings.length - 1]
    const stage = project.stage || ''

    const addSuggestionIfNew = (taskText, reason, priority = '보통') => {
      const alreadyExists = existingTaskTexts.some(
        (existing) =>
          existing.includes(taskText.slice(0, 8).toLowerCase()) ||
          taskText.toLowerCase().includes(existing.slice(0, 8)),
      )
      if (!alreadyExists) {
        suggestions.push({
          id: `sug-${project.id}-${suggestions.length}`,
          projectId: project.id,
          projectTitle: project.title,
          taskText,
          reason,
          priority,
        })
      }
    }

    // 1. 미팅 기록 키워드 기반 후속 업무 도출
    if (meetings.length === 0) {
      addSuggestionIfNew(
        '공동연구자 킥오프 미팅 일정 잡기 및 역할 분담 정리',
        '아직 등록된 미팅 기록이 없어 초기 연구 정렬이 필요합니다.',
        '높음',
      )
    } else if (latestMeeting?.notes) {
      const notes = latestMeeting.notes
      if (notes.includes('통계') || notes.includes('분석')) {
        addSuggestionIfNew(
          '미팅 논의 기반 통계 분석 결과표 및 검정 수치 최종 검증',
          `최근 미팅(${latestMeeting.date})에서 통계·분석 관련 후속 작업이 언급되었습니다.`,
          '높음',
        )
      }
      if (notes.includes('영문') || notes.includes('교정')) {
        addSuggestionIfNew(
          '원고 영문 교정 의뢰 및 저널 투고 규정(Author Guidelines) 점검',
          `최근 미팅(${latestMeeting.date})에서 영문 교정 필요성이 논의되었습니다.`,
          '높음',
        )
      }
      if (notes.includes('설문') || notes.includes('응답')) {
        addSuggestionIfNew(
          '설문 응답률 모니터링 및 미응답자 리마인드 발송',
          `최근 미팅(${latestMeeting.date})에서 설문 데이터 확보 방안이 논의되었습니다.`,
          '보통',
        )
      }
      if (notes.includes('고찰') || notes.includes('이론') || notes.includes('문헌')) {
        addSuggestionIfNew(
          '고찰(Discussion) 이론적 배경 보강을 위한 핵심 문헌 요약 추가',
          `최근 미팅(${latestMeeting.date})에서 고찰·이론 보완이 요청되었습니다.`,
          '보통',
        )
      }
    }

    // 2. 연구 단계 기반 후속 업무 도출
    if (stage === '기획·IRB') {
      addSuggestionIfNew(
        'IRB 심의 서류(연구계획서·동의서·증례기록지) 최종 점검 및 제출',
        '현재 [기획·IRB] 단계로, 승인 완료 후 자료수집 진입이 가능합니다.',
        '높음',
      )
    } else if (stage === '자료수집') {
      addSuggestionIfNew(
        '수집 데이터 중간 클리닝 및 결측치·이상치 점검',
        '현재 [자료수집] 단계에서 데이터 품질을 미리 확보하면 분석이 빨라집니다.',
        '보통',
      )
    } else if (stage === '논문 작성') {
      addSuggestionIfNew(
        '투고 체크리스트(IRB 승인번호, 이해상충, CRediT 역할) 확인',
        '현재 [논문 작성] 단계로, 투고 직전 필수 행정 항목을 점검할 시점입니다.',
        '보통',
      )
    } else if (stage === '투고·심사') {
      addSuggestionIfNew(
        '심사의견(Reviewer Comments) 대응표(Response Letter) 템플릿 준비',
        '현재 [투고·심사] 단계로, 수정(Revision) 요청 시 빠른 대응을 준비하세요.',
        '보통',
      )
    }

    // 3. 축적된 연구자료와의 연계성 점검
    const projectKeywords = (project.keywords || []).map((k) => k.toLowerCase())
    const matchedDocs = (researchItems || []).filter((doc) => {
      const docTags = (doc.tags || []).map((t) => t.toLowerCase())
      const titleLower = (doc.title || '').toLowerCase()
      return projectKeywords.some(
        (kw) => docTags.includes(kw) || titleLower.includes(kw),
      )
    })

    if (matchedDocs.length === 0 && projectKeywords.length > 0) {
      addSuggestionIfNew(
        `[${project.keywords[0]}] 관련 핵심 선행연구 자료 2~3편 아카이브에 추가`,
        '현재 연구 주제 키워드와 연결된 연구 자료가 아직 아카이브에 없습니다.',
        '보통',
      )
    }
  })

  return {
    totalProjects,
    avgProgress,
    pendingTasks,
    completedTasks,
    totalMeetings,
    upcomingSchedulesCount: upcomingSchedules.length,
    suggestions,
  }
}
