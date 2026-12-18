export const INITIAL_RESEARCH_ITEMS = [
  {
    id: 'res-1',
    title: '임상수행평가(CPX) 이후 구조화된 교수 피드백이 의과대학생의 진료수행 자기효능감에 미치는 영향',
    summary:
      '의학과 4학년 학생들을 대상으로 CPX 직후 1:1 구조화된 피드백(Pendleton 모델 변형)을 제공했을 때, 병력청취 및 환자-의사관계 영역의 자기효능감과 재평가 성취도가 유의하게 향상됨을 분석한 연구입니다.',
    tags: ['CPX', '피드백', '임상실습'],
    linkUrl: 'https://pubmed.ncbi.nlm.nih.gov/',
    isPublic: true,
  },
  {
    id: 'res-2',
    title: '역량기반 의학교육(CBME) 전환을 위한 통합 교육과정 설계 및 EPA 평가 프레임워크',
    summary:
      '졸업 후 기본의학교육(BME)에서 전공의 수련으로 이어지는 연속적 역량 개발을 위해, 핵심 임상술기 중심의 신뢰할 수 있는 전문직 활동(EPA) 12개 항목을 도출하고 단계별 성취 기준을 제시한 교육과정 설계 보고서입니다.',
    tags: ['CBME', '교육과정', 'EPA'],
    linkUrl: 'https://scholar.google.com/',
    isPublic: true,
  },
  {
    id: 'res-3',
    title: '표준화 환자(SP)를 활용한 나쁜 소식 전하기(SPIKES) 의사소통 교육 사례 및 성찰일지 질적 분석',
    summary:
      '암 진단 고지 시나리오 기반 의사소통 실습 후 학생들이 작성한 성찰일지 140편을 주제 분석하여, 공감 표현의 어려움과 감정적 소진에 대한 교육적 개입 포인트를 도출했습니다.',
    tags: ['의사소통', '표준화환자', '의료인문학'],
    linkUrl: 'https://koreamed.org/',
    isPublic: true,
  },
  {
    id: 'res-4',
    title: '생성형 AI 기반 가상환자 시뮬레이션의 본과 3학년 임상추론 훈련 적용 가능성 탐색',
    summary:
      '내과계 감별진단 모듈에 대화형 가상환자를 도입하여 학생들의 질문 전략과 진단 정확도 변화를 파일럿 측정한 내부 검토용 연구 자료입니다.',
    tags: ['AI교육', '임상추론', '시뮬레이션'],
    linkUrl: 'https://eric.ed.gov/',
    isPublic: false,
  },
]

export const INITIAL_IDEA_ITEMS = [
  {
    id: 'idea-1',
    title: 'CPX 피드백, "잘했다" 대신 무엇을 말할 것인가? (교수개발 뉴스레터)',
    category: '교수법 칼럼',
    content:
      '임상실습 지도교수님들이 가장 자주 묻는 질문 중 하나는 "짧은 시간 안에 학생에게 상처를 주지 않으면서도 핵심을 짚어주는 피드백 방법"입니다. 관찰 사실(Behavior) → 영향(Impact) → 다음 행동 제안(Next Step)의 3단계 공식을 실제 CPX 사례 2가지와 함께 소개하는 칼럼을 구상 중입니다.',
    createdAt: '2026-12-10',
    isPublic: true,
  },
  {
    id: 'idea-2',
    title: '의학교육에서 생성형 AI를 활용한 형성평가 문항 개발 및 검증 가이드라인',
    category: '논문·초록 초고',
    content:
      '2027년 춘계 의학교육학술대회 발표 초록 초안입니다. Bloom의 교육목표 분류학 중 적용·분석 수준에 해당하는 임상 증례 문항(K-type 및 확장선다형)을 AI로 초안 생성한 뒤, 내용타당도 지수(CVI)를 통해 교수가 최종 검수하는 워크플로우를 제안합니다.',
    createdAt: '2026-12-14',
    isPublic: false,
  },
  {
    id: 'idea-3',
    title: '신입 의대생을 위한 자기주도학습(SDL)과 학습 포트폴리오 작성 워크숍',
    category: '강의·워크숍 기획',
    content:
      '예과에서 본과로 진입하는 학생들이 방대한 학습량 앞에서 번아웃을 겪지 않도록, 주간 학습 목표 설정과 메타인지 점검표를 직접 작성해 보는 90분 참여형 워크숍 커리큘럼 아이디어입니다.',
    createdAt: '2026-12-16',
    isPublic: true,
  },
]

export const IDEA_CATEGORIES = [
  '논문·초록 초고',
  '강의·워크숍 기획',
  '교수법 칼럼',
  '블로그·뉴스레터',
  '기타',
]
