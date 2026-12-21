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

export const RESEARCH_STAGES = [
  '기획·IRB',
  '자료수집',
  '데이터 분석',
  '논문 작성',
  '투고·심사',
  '게재 완료',
  '보류',
]

export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    title: 'CPX 구조화 피드백과 임상수행 자기효능감 종단 연구',
    stage: '논문 작성',
    progress: 72,
    targetJournal: 'Korean Journal of Medical Education (KJME)',
    summary:
      '임상실습 4학년 학생 대상 구조화 피드백 개입 효과를 사전-사후-추적 검사로 비교하고, KJME 원저 투고를 준비 중입니다.',
    keywords: ['CPX', '피드백', '임상실습'],
    isPublic: true,
    tasks: [
      { id: 't-1', text: 'SPSS 반복측정 분산분석 결과표 영문 정리', done: true },
      { id: 't-2', text: '고찰(Discussion) 섹션 선행문헌 5편 추가 인용', done: false },
      { id: 't-3', text: '영문 교정 의뢰 및 공동저자 최종 회람', done: false },
    ],
    meetings: [
      {
        id: 'm-1',
        date: '2026-12-12',
        attendees: '김송림 교수, 내과학교실 박OO 교수, 연구원 이OO',
        notes:
          '통계 분석 결과 재평가 점수의 유의한 상승(p<0.01) 확인. 투고 전 고찰 부분에 자기조절학습 이론 연결 필요. 다음 주까지 초록 및 영문 교정 견적 확인하기로 함.',
      },
    ],
  },
  {
    id: 'proj-2',
    title: '생성형 AI 가상환자 기반 임상추론 훈련 효과 파일럿',
    stage: '자료수집',
    progress: 40,
    targetJournal: 'Medical Teacher',
    summary:
      '본과 3학년 내과계 실습 학생 45명을 대상으로 AI 가상환자 시뮬레이션 로그와 진단 정확도를 수집 중입니다.',
    keywords: ['AI교육', '임상추론', '시뮬레이션'],
    isPublic: false,
    tasks: [
      { id: 't-4', text: 'IRB 변경승인(추가 설문 문항) 서류 제출', done: true },
      { id: 't-5', text: '2차 실습 조 학생 대상 만족도 설문 링크 발송', done: false },
    ],
    meetings: [
      {
        id: 'm-2',
        date: '2026-12-15',
        attendees: '김송림 교수, 교육공학 자문 최OO 교수',
        notes:
          '학생들이 가상환자와의 대화에서 감별진단 질문 수가 초반보다 증가함. 설문 응답률 제고를 위해 실습 종료 직후 5분 QR 설문 시간 배정하기로 결정. 파일럿 종료 후 통계 검정 설계 필요.',
      },
    ],
  },
  {
    id: 'proj-3',
    title: 'CBME 기반 핵심 임상술기 EPA 평가 루브릭 타당화',
    stage: '기획·IRB',
    progress: 25,
    targetJournal: 'BMC Medical Education',
    summary:
      '델파이(Delphi) 조사를 통해 12개 핵심 EPA 항목의 내용타당도를 검증하기 위한 연구 프로토콜을 수립하고 있습니다.',
    keywords: ['CBME', 'EPA', '교육과정'],
    isPublic: true,
    tasks: [
      { id: 't-6', text: '전문가 패널 15인 섭외 명단 확정', done: false },
      { id: 't-7', text: 'IRB 신규 심의 신청서 초안 작성', done: false },
    ],
    meetings: [],
  },
]

export const SCHEDULE_TYPES = ['연구과제 신청', '논문 투고', '학술대회', 'IRB·기타']

export const INITIAL_SCHEDULES = [
  {
    id: 'sch-0',
    title: '한국연구재단(NRF) 기본연구 신규과제 신청 마감',
    type: '연구과제 신청',
    date: '2027-01-30',
    location: '범부처통합연구지원시스템(IRIS)',
    projectTitle: 'CBME 기반 핵심 임상술기 EPA 평가 루브릭 타당화',
    linkUrl: 'https://www.iris.go.kr/',
    notes: '연구계획서(15p 이내), 산학협력단 사전 검토 및 기관 승인 마감일(마감 3일 전) 엄수',
    isPublic: true,
  },
  {
    id: 'sch-1',
    title: '한국의학교육학회(KAME) 춘계학술대회 초록 접수 마감',
    type: '학술대회',
    date: '2027-01-20',
    location: '서울 (대한의사협회 / 온라인 접수)',
    projectTitle: '생성형 AI 가상환자 기반 임상추론 훈련 효과 파일럿',
    linkUrl: 'https://www.kame.or.kr/',
    notes: '파일럿 중간 결과 기반 구연 발표 초록 제출 목표',
    isPublic: true,
  },
  {
    id: 'sch-2',
    title: 'KJME 원저 투고 목표일 (CPX 구조화 피드백 연구)',
    type: '논문 투고',
    date: '2027-01-10',
    location: '온라인 투고 시스템',
    projectTitle: 'CPX 구조화 피드백과 임상수행 자기효능감 종단 연구',
    linkUrl: 'https://www.kjme.kr/',
    notes: '영문 교정 및 저자 기여도 확인서(CRediT) 준비 필수',
    isPublic: true,
  },
  {
    id: 'sch-3',
    title: 'AMEE 2027 국제의학교육학술대회 초록 제출 마감',
    type: '학술대회',
    date: '2027-02-15',
    location: '유럽 (국제학술대회)',
    projectTitle: 'CBME 기반 핵심 임상술기 EPA 평가 루브릭 타당화',
    linkUrl: 'https://amee.org/',
    notes: 'Short Communication 또는 E-Poster 세션 지원 검토',
    isPublic: true,
  },
]

export const CENTER_WORK_AREAS = [
  '교수개발(FD)',
  '교육과정·평가',
  '임상실습·CPX/OSCE',
  '학생지원·멘토링',
  '인증평가·위원회',
  '기타 행정',
]

export const CENTER_WORK_STATUSES = ['진행 전', '진행 중', '완료']

export const INITIAL_CENTER_WORKS = [
  {
    id: 'cw-1',
    docType: 'center_work',
    title: '2027-1학기 신임교수 교수법 워크숍(FD) 기획 및 운영',
    area: '교수개발(FD)',
    status: '진행 중',
    progress: 60,
    dueDate: '2027-02-10',
    collaborators: '의학교육센터 팀, 교무부',
    summary:
      '신임 임상·기초 교원을 대상으로 학생 참여형 수업(TBL/PBL) 및 피드백 기법 워크숍을 운영합니다.',
    isPublic: false,
    tasks: [
      { id: 'cwt-1', text: '외부 특강 연자 섭외 및 일정 확정', done: true },
      { id: 'cwt-2', text: '워크숍 실습 자료집 및 만족도 설문지 제작', done: false },
      { id: 'cwt-3', text: '교원 대상 참가 안내 공문 발송', done: false },
    ],
    meetings: [
      {
        id: 'cwm-1',
        date: '2026-12-16',
        attendees: '센터장, 김송림 교수, 행정담당자',
        notes: '오전 이론 + 오후 소그룹 피드백 시뮬레이션으로 3시간 구성 확정.',
      },
    ],
  },
  {
    id: 'cw-2',
    docType: 'center_work',
    title: '본과 3·4학년 임상수행평가(CPX) 채점표 개정 및 SP 교육',
    area: '임상실습·CPX/OSCE',
    status: '진행 중',
    progress: 45,
    dueDate: '2027-01-25',
    collaborators: '임상술기센터, 각 임상과 책임교수',
    summary:
      '국시 출제 경향 반영을 위해 주요 증례 12개 스테이션의 환자-의사관계(PPI) 체크리스트를 보완합니다.',
    isPublic: false,
    tasks: [
      { id: 'cwt-4', text: '기존 채점표 문항별 변별도 분석 자료 공유', done: true },
      { id: 'cwt-5', text: '표준화 환자(SP) 오리엔테이션 일정 공지', done: false },
    ],
    meetings: [],
  },
  {
    id: 'cw-3',
    docType: 'center_work',
    title: '의학교육 평가인증 자체평가보고서 교육성과 지표 취합',
    area: '인증평가·위원회',
    status: '진행 전',
    progress: 15,
    dueDate: '2027-03-15',
    collaborators: '평가인증 TFT, 학생부',
    summary:
      '졸업역량 달성도, 학습환경 설문 결과 등 최근 3개년 정량·정성 지표를 정리합니다.',
    isPublic: false,
    tasks: [
      { id: 'cwt-6', text: '부서별 기초 통계 자료 요청 양식 배포', done: false },
    ],
    meetings: [],
  },
]
