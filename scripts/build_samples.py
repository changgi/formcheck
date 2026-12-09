#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 기안문 2종(손볼 곳이 많은 문서·정리된 문서)과 samples.js 를 만든다.

  python3 scripts/build_samples.py

표본은 가상 기관(한빛시)의 가상 문서입니다. 실제 공문·개인정보를 쓰지 않습니다.
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

BUSY = """한빛시 공고 제2026-118호

제목: 2026년 기록관리 교육 운영 계획 알림

수신: 각 부서장

1. 관련: 기록관리 업무 지침
2. 2026년 기록관리 교육을 아래와 같이 운영하고자 함.
 가. 일시: 2026.12.9.(수) 14:00
 나. 장소: 한빛시청 3층 대강당
 다. 대상: 전 직원
3) 교육 내용
 가) 기록물 정리와 편철
 나) 전자기록물 이관 절차
  (1) 이관 목록 작성
  (2) 이관 검수
 라. 교육비: 일금 1,200,000 원
3. 교육 신청은 2026년 12월 15일까지 담당자에게 제출하여 주시기 바라며, 교육에 참석하지 못하는 직원은 사전에 담당자에게 연락하여 주시고, 교육 당일에는 신분증을 지참하여 주시기 바라며, 교육 수료 후에는 만족도 조사에 반드시 참여하여 주시기 바랍니다.
4. 행정사항
 가) 교육 자료는 당일 배포되어짐
 나) 만족도 목표: 95％
 다) 신청 기간: 12. 10.~12. 15.
 라) 문의: 기록관리과 담당자(☎ 02-123-4567
6. 붙임 교육 운영 계획 1부. 끝
"""

CLEAN = """한빛시 기록관리과

제목: 2026년 기록관리 교육 운영 계획 알림

수신: 각 부서장

1. 관련: 기록관리 업무 지침
2. 2026년 기록관리 교육을 아래와 같이 운영합니다.
 가. 일시: 2026. 12. 9.(수) 14:00
 나. 장소: 한빛시청 3층 대강당
 다. 대상: 전 직원
 라. 교육비: 금1,200,000원(금일백이십만원)
3. 교육 신청은 2026. 12. 15.까지 담당자에게 제출하여 주시기 바랍니다.
4. 행정사항
 가. 교육 자료는 당일 배포합니다.
 나. 문의: 기록관리과 담당자(☎ 02-123-4567)

붙임 1. 교육 운영 계획 1부.

한빛시장
끝.
"""


EN_BUSY = """Hanbit City Notice No. 2026-118

Subject: 2026 records management training plan

Recipient: All division heads

1. Reference: records management guidance
2. The 2026 records management training will be run as follows.
 a. Date: 2026.12.9.(Wed) 14:00
 b. Place: Hanbit City Hall, 3F auditorium
 c. Audience: all staff
3) Programme
 a) Arranging and filing records
 b) Transferring electronic records
  (1) Build the transfer list
  (2) Inspect the transfer
 d. Budget: KRW 1200000
3. Applications are due by December 15, 2026, and staff who cannot attend should contact the officer in advance, and on the day staff should bring identification, and after the training all staff must complete the satisfaction survey.
4. Administration
 a) Materials are handed out on the day
 b) It is thought that 95％ satisfaction will be reached
 c) Application period: 12. 10.~12. 15.
 d) Contact: Records Division (☎ 02-123-4567
6. Attachment: training plan, 1 copy. End
"""

EN_CLEAN = """Hanbit City Records Division

Subject: 2026 records management training plan

Recipient: All division heads

1. Reference: records management guidance
2. The 2026 records management training will be run as follows.
 a. Date: 2026. 12. 9.(Wed) 14:00
 b. Place: Hanbit City Hall, 3F auditorium
 c. Audience: all staff
 d. Budget: KRW 1,200,000
3. Applications are due by 2026. 12. 15.
4. Administration
 a. Materials will be handed out on the day.
 b. Contact: Records Division (☎ 02-123-4567)

Attachment 1. Training plan, 1 copy.

Hanbit City Mayor
End.
"""

def main() -> int:
    DATA.mkdir(exist_ok=True)
    (DATA / "doc-busy.txt").write_text(BUSY, encoding="utf-8")
    (DATA / "doc-clean.txt").write_text(CLEAN, encoding="utf-8")
    js = "/* 표본 기안문 — build_samples.py 가 만든다. 가상 기관(한빛시)의 가상 문서입니다. */\n"
    (DATA / "doc-busy-en.txt").write_text(EN_BUSY, encoding="utf-8")
    (DATA / "doc-clean-en.txt").write_text(EN_CLEAN, encoding="utf-8")
    js += "export const SAMPLES = " + json.dumps({"ko": {"busy": BUSY, "clean": CLEAN}, "en": {"busy": EN_BUSY, "clean": EN_CLEAN}}, ensure_ascii=False, indent=2) + ";\n\n"
    js += "export function sample(kind, lang = 'ko') {\n  const set = SAMPLES[lang] || SAMPLES.ko;\n  return set[kind] || set.busy;\n}\n\n"
    js += "export const DOC_BUSY = SAMPLES.ko.busy;\nexport const DOC_CLEAN = SAMPLES.ko.clean;\nexport const DOC_BUSY_EN = SAMPLES.en.busy;\nexport const DOC_CLEAN_EN = SAMPLES.en.clean;\n"
    (DATA / "samples.js").write_text(js, encoding="utf-8")
    print(f"wrote {DATA}/doc-*.txt and samples.js — busy {BUSY.count(chr(10))+1} lines, clean {CLEAN.count(chr(10))+1} lines")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
