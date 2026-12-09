/* 표본 기안문 — build_samples.py 가 만든다. 가상 기관(한빛시)의 가상 문서입니다. */
export const SAMPLES = {
  "ko": {
    "busy": "한빛시 공고 제2026-118호\n\n제목: 2026년 기록관리 교육 운영 계획 알림\n\n수신: 각 부서장\n\n1. 관련: 기록관리 업무 지침\n2. 2026년 기록관리 교육을 아래와 같이 운영하고자 함.\n 가. 일시: 2026.12.9.(수) 14:00\n 나. 장소: 한빛시청 3층 대강당\n 다. 대상: 전 직원\n3) 교육 내용\n 가) 기록물 정리와 편철\n 나) 전자기록물 이관 절차\n  (1) 이관 목록 작성\n  (2) 이관 검수\n 라. 교육비: 일금 1,200,000 원\n3. 교육 신청은 2026년 12월 15일까지 담당자에게 제출하여 주시기 바라며, 교육에 참석하지 못하는 직원은 사전에 담당자에게 연락하여 주시고, 교육 당일에는 신분증을 지참하여 주시기 바라며, 교육 수료 후에는 만족도 조사에 반드시 참여하여 주시기 바랍니다.\n4. 행정사항\n 가) 교육 자료는 당일 배포되어짐\n 나) 만족도 목표: 95％\n 다) 신청 기간: 12. 10.~12. 15.\n 라) 문의: 기록관리과 담당자(☎ 02-123-4567\n6. 붙임 교육 운영 계획 1부. 끝\n",
    "clean": "한빛시 기록관리과\n\n제목: 2026년 기록관리 교육 운영 계획 알림\n\n수신: 각 부서장\n\n1. 관련: 기록관리 업무 지침\n2. 2026년 기록관리 교육을 아래와 같이 운영합니다.\n 가. 일시: 2026. 12. 9.(수) 14:00\n 나. 장소: 한빛시청 3층 대강당\n 다. 대상: 전 직원\n 라. 교육비: 금1,200,000원(금일백이십만원)\n3. 교육 신청은 2026. 12. 15.까지 담당자에게 제출하여 주시기 바랍니다.\n4. 행정사항\n 가. 교육 자료는 당일 배포합니다.\n 나. 문의: 기록관리과 담당자(☎ 02-123-4567)\n\n붙임 1. 교육 운영 계획 1부.\n\n한빛시장\n끝.\n"
  },
  "en": {
    "busy": "Hanbit City Notice No. 2026-118\n\nSubject: 2026 records management training plan\n\nRecipient: All division heads\n\n1. Reference: records management guidance\n2. The 2026 records management training will be run as follows.\n a. Date: 2026.12.9.(Wed) 14:00\n b. Place: Hanbit City Hall, 3F auditorium\n c. Audience: all staff\n3) Programme\n a) Arranging and filing records\n b) Transferring electronic records\n  (1) Build the transfer list\n  (2) Inspect the transfer\n d. Budget: KRW 1200000\n3. Applications are due by December 15, 2026, and staff who cannot attend should contact the officer in advance, and on the day staff should bring identification, and after the training all staff must complete the satisfaction survey.\n4. Administration\n a) Materials are handed out on the day\n b) It is thought that 95％ satisfaction will be reached\n c) Application period: 12. 10.~12. 15.\n d) Contact: Records Division (☎ 02-123-4567\n6. Attachment: training plan, 1 copy. End\n",
    "clean": "Hanbit City Records Division\n\nSubject: 2026 records management training plan\n\nRecipient: All division heads\n\n1. Reference: records management guidance\n2. The 2026 records management training will be run as follows.\n a. Date: 2026. 12. 9.(Wed) 14:00\n b. Place: Hanbit City Hall, 3F auditorium\n c. Audience: all staff\n d. Budget: KRW 1,200,000\n3. Applications are due by 2026. 12. 15.\n4. Administration\n a. Materials will be handed out on the day.\n b. Contact: Records Division (☎ 02-123-4567)\n\nAttachment 1. Training plan, 1 copy.\n\nHanbit City Mayor\nEnd.\n"
  }
};

export function sample(kind, lang = 'ko') {
  const set = SAMPLES[lang] || SAMPLES.ko;
  return set[kind] || set.busy;
}

export const DOC_BUSY = SAMPLES.ko.busy;
export const DOC_CLEAN = SAMPLES.ko.clean;
export const DOC_BUSY_EN = SAMPLES.en.busy;
export const DOC_CLEAN_EN = SAMPLES.en.clean;
