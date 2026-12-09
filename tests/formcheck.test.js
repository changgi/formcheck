import { describe, it, expect } from "vitest";
import {
  analyze, splitLines, markerOf, fixDates, fixMarks, gradeOf, toCsv,
  SIGNALS, LEVELS, validDate, RULE_DATE, VERSION,
} from "../assets/formcheck.js";
import { DOC_BUSY, DOC_CLEAN, DOC_BUSY_EN, DOC_CLEAN_EN, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);
const doc = (body) => analyze(body);

describe("줄·항목 읽기", () => {
  it("줄 번호를 1부터 매긴다", () => {
    const lines = splitLines("첫줄\n둘째줄\r\n셋째");
    expect(lines.length).toBe(3);
    expect(lines[2].no).toBe(3);
    expect(lines[2].text).toBe("셋째");
  });

  it("여섯 단계 부호를 읽는다", () => {
    expect(markerOf("1. 일시").level).toBe(1);
    expect(markerOf("가. 장소").level).toBe(2);
    expect(markerOf("1) 내용").level).toBe(3);
    expect(markerOf("가) 세부").level).toBe(4);
    expect(markerOf("(1) 항목").level).toBe(5);
    expect(markerOf("(가) 소항목").level).toBe(6);
    expect(markerOf("① 첫째").level).toBe(7);
    expect(markerOf("㉮ 가").level).toBe(8);
  });

  it("들여쓴 항목도 읽는다", () => {
    expect(markerOf("   가. 장소").level).toBe(2);
    expect(markerOf("\t(1) 항목").level).toBe(5);
  });

  it("영문 문서의 a., a), (a) 를 읽는다", () => {
    expect(markerOf("a. Date").level).toBe(2);
    expect(markerOf("b) Place").level).toBe(4);
    expect(markerOf("(c) Audience").level).toBe(6);
  });

  it("값을 숫자·가나다 순으로 센다", () => {
    expect(markerOf("3. 셋").value).toBe(3);
    expect(markerOf("다. 셋").value).toBe(3);
    expect(markerOf("(2) 둘").value).toBe(2);
    expect(markerOf("(나) 둘").value).toBe(2);
    expect(markerOf("c. third").value).toBe(3);
  });

  it("기호가 없는 줄은 null", () => {
    expect(markerOf("본문 문장입니다.")).toBe(null);
    expect(markerOf("")).toBe(null);
    expect(markerOf("- 붙임 참조")).toBe(null);
  });

  it("단계 정의는 여덟 개", () => {
    expect(LEVELS.length).toBe(8);
    expect(LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("날짜·부호 바로잡기", () => {
  it("빈 칸 없는 날짜를 규정 꼴로", () => {
    expect(fixDates("2026.12.9. 회의")).toBe("2026. 12. 9. 회의");
  });

  it("하이픈 날짜를 규정 꼴로", () => {
    expect(fixDates("2026-12-9 개최")).toBe("2026. 12. 9. 개최");
  });

  it("한글 날짜를 규정 꼴로", () => {
    expect(fixDates("2026년 12월 15일까지")).toBe("2026. 12. 15.까지");
  });

  it("오전·오후 시각을 24시각제로", () => {
    expect(fixDates("오후 3시 20분")).toBe("15:20");
    expect(fixDates("오전 9시")).toBe("09:00");
  });

  it("규정 꼴은 건드리지 않는다", () => {
    expect(fixDates("2026. 12. 9. 회의")).toBe("2026. 12. 9. 회의");
    expect(validDate("2026. 12. 9.")).toBe(true);
    expect(validDate("2026.12.9.")).toBe(false);
    expect(validDate("2026. 12. 09.")).toBe(false);
  });

  it("전각 부호와 연속 공백을 바로잡는다", () => {
    expect(fixMarks("목표 95％  달성")).toBe("목표 95% 달성");
    expect(fixMarks("문의：담당자")).toBe("문의:담당자");
  });

  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(97)).toBe("A+");
    expect(gradeOf(93)).toBe("A");
    expect(gradeOf(85)).toBe("B");
    expect(gradeOf(75)).toBe("C");
    expect(gradeOf(60)).toBe("D");
    expect(gradeOf(59.9)).toBe("F");
  });
});

describe("표본 점검", () => {
  it("손볼 문서는 58.0 F, 발견 12", () => {
    const r = analyze(DOC_BUSY);
    expect(r.score).toBe(58);
    expect(r.grade).toBe("F");
    expect(r.findings.length).toBe(12);
  });

  it("정리된 문서는 100.0 A+", () => {
    const r = analyze(DOC_CLEAN);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.band).toBe("ready");
  });

  it("영문 표본도 같은 점수", () => {
    expect(analyze(DOC_BUSY_EN).score).toBe(58);
    expect(analyze(DOC_CLEAN_EN).score).toBe(100);
    expect(analyze(DOC_BUSY_EN).findings.length).toBe(12);
  });

  it("국문·영문 표본의 발견 코드가 같다", () => {
    expect(analyze(DOC_BUSY_EN).findings.map((f) => f.code)).toEqual(analyze(DOC_BUSY).findings.map((f) => f.code));
  });

  it("표본 선택기", () => {
    expect(sample("busy", "ko")).toBe(DOC_BUSY);
    expect(sample("clean", "en")).toBe(DOC_CLEAN_EN);
    expect(sample("없는것", "ko")).toBe(DOC_BUSY);
  });

  it("신호는 여덟 개, 합이 100", () => {
    expect(SIGNALS.length).toBe(8);
    expect(SIGNALS.reduce((a, s) => a + s.max, 0)).toBe(100);
  });

  it("손볼 문서의 신호 점수", () => {
    const r = analyze(DOC_BUSY);
    expect(r.signals.outline.score).toBe(4.5);
    expect(r.signals.date.score).toBe(8.5);
    expect(r.signals.money.score).toBe(8.5);
    expect(r.signals.attach.score).toBe(8.5);
    expect(r.signals.end.score).toBe(3);
    expect(r.signals.marks.score).toBe(5.5);
  });

  it("항목 18개를 다섯 단계로 읽는다", () => {
    const r = analyze(DOC_BUSY);
    expect(r.stats.items).toBe(18);
    expect(r.stats.levels).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("발견 규칙", () => {
  it("단계 건너뜀을 잡는다", () => {
    const r = doc("1. 첫째\n 가) 바로 넷째 단계");
    expect(codes(r)).toContain("skipLevel");
  });

  it("순서가 어긋난 항목을 잡는다", () => {
    const r = doc("1. 하나\n3. 셋");
    expect(codes(r)).toContain("orderBroken");
  });

  it("같은 단계의 정상 순서는 통과", () => {
    const r = doc("1. 하나\n2. 둘\n 가. 가\n 나. 나");
    expect(codes(r)).not.toContain("orderBroken");
    expect(codes(r)).not.toContain("skipLevel");
  });

  it("날짜 표기를 잡는다", () => {
    expect(codes(doc("일시: 2026.12.9."))).toContain("dateFormat");
    expect(codes(doc("기한: December 15, 2026"))).toContain("dateFormat");
    expect(codes(doc("일시: 2026. 12. 9."))).not.toContain("dateFormat");
  });

  it("금액 병기를 잡는다", () => {
    expect(codes(doc("예산: 일금 1,200,000 원"))).toContain("moneyForm");
    expect(codes(doc("예산: 금1,200,000원(금일백이십만원)"))).not.toContain("moneyForm");
    expect(codes(doc("Budget: KRW 1200000"))).toContain("moneyForm");
    expect(codes(doc("Budget: KRW 1,200,000"))).not.toContain("moneyForm");
  });

  it("끝 표시와 발신명의를 잡는다", () => {
    const r = doc("1. 본문\n끝");
    expect(codes(r)).toContain("noEnd");
    const ok = doc("1. 본문\n\n한빛시장\n끝.");
    expect(codes(ok)).not.toContain("noEnd");
    expect(codes(ok)).not.toContain("noSigner");
  });

  it("붙임 표기를 잡는다", () => {
    expect(codes(doc("1. 본문\n붙임"))).toContain("attachFormat");
    expect(codes(doc("1. 본문\n붙임 계획서 1부."))).not.toContain("attachFormat");
    expect(codes(doc("1. 본문\n\n붙임 1. 계획서 1부.\n\n한빛시장\n끝."))).not.toContain("attachFormat");
  });

  it("80자 넘는 문장을 잡는다", () => {
    const long = "가".repeat(90);
    const r = doc(`1. ${long}\n끝.`);
    expect(codes(r)).toContain("longSentence");
  });

  it("상투어를 잡는다", () => {
    expect(codes(doc("1. 검토한 것으로 사료됨\n끝."))).toContain("bannedPhrase");
    expect(codes(doc("1. 자료는 배포되어짐\n끝."))).toContain("bannedPhrase");
  });

  it("괄호 짝을 잡는다", () => {
    expect(codes(doc("1. 문의(02-123-4567\n끝."))).toContain("bracket");
    expect(codes(doc("1. 문의(02-123-4567)\n끝."))).not.toContain("bracket");
  });

  it("항목 기호의 괄호는 짝으로 세지 않는다", () => {
    const r = doc("1. 본문\n 가) 세부\n 나) 세부\n\n한빛시장\n끝.");
    expect(codes(r)).not.toContain("bracket");
  });

  it("전각 부호와 물결표를 잡는다", () => {
    expect(codes(doc("1. 목표 95％\n끝."))).toContain("symbol");
    expect(codes(doc("1. 기간 12. 10.~12. 15.\n끝."))).toContain("tilde");
  });

  it("빈 문서는 empty", () => {
    expect(analyze("   ").error).toBe("empty");
  });
});

describe("고친 미리보기와 내보내기", () => {
  it("미리보기는 날짜·부호만 바로잡는다", () => {
    const r = analyze(DOC_BUSY);
    expect(r.fixedText).toContain("2026. 12. 9.");
    expect(r.fixedText).toContain("95%");
    expect(r.fixedText).not.toContain("％");
    expect(r.addEnd).toBe(true);
  });

  it("정리된 문서는 끝 표시가 있어 addEnd 가 false", () => {
    expect(analyze(DOC_CLEAN).addEnd).toBe(false);
  });

  it("점검표 문장은 일곱 줄", () => {
    expect(analyze(DOC_BUSY).stats.lines).toBeGreaterThan(10);
    expect(RULE_DATE).toBe("2026-12-09");
    expect(VERSION).toBe("1.0.0");
  });

  it("CSV 는 머리글·BOM·발견을 담는다", () => {
    const r = analyze(DOC_BUSY);
    const csv = toCsv(r, "ko");
    expect(csv.startsWith("\ufeff")).toBe(true);
    expect(csv.split("\n")[0]).toContain("영역");
    expect(csv.trim().split("\n").length).toBe(r.findings.length + 1);
  });

  it("영문 CSV", () => {
    expect(toCsv(analyze(DOC_BUSY_EN), "en").split("\n")[0]).toContain("finding");
  });

  it("빈 결과는 빈 문자열", () => {
    expect(toCsv(null)).toBe("");
  });
});
