/*!
 * formcheck.js — 공문서 서식·표기 점검 엔진 (의존 0, 브라우저·Node 공용)
 *
 * 입력: 기안문·시행문 본문(text). 출력: 신호 8종의 점수, 줄 번호가 붙은 발견,
 *       항목 부호 계층, 문장 길이, 고친 미리보기, 점검표 문장.
 *
 * 근거: 「행정업무의 운영 및 혁신에 관한 규정」 제7조(문서 작성의 일반원칙),
 *       같은 규정 시행규칙 제2조(공문서 작성의 방법)·제4조(기안문의 구성).
 *       규정이 정하지 않은 문장 길이·표현 기준은 이 도구가 정한 실무 기준입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "outline", max: 12.5 },
  { key: "date", max: 12.5 },
  { key: "money", max: 12.5 },
  { key: "head", max: 12.5 },
  { key: "attach", max: 12.5 },
  { key: "end", max: 12.5 },
  { key: "sentence", max: 12.5 },
  { key: "marks", max: 12.5 },
];

/* 시행규칙 제2조① — 여덟 단계 항목 부호 */
export const LEVELS = [
  { level: 1, name: "1.", ko: "첫째 항목", en: "first level", re: /^(\d{1,2})\.\s+/ },
  { level: 2, name: "가.", ko: "둘째 항목", en: "second level", re: /^([가-하])\.\s+/ },
  { level: 3, name: "1)", ko: "셋째 항목", en: "third level", re: /^(\d{1,2})\)\s+/ },
  { level: 4, name: "가)", ko: "넷째 항목", en: "fourth level", re: /^([가-하])\)\s+/ },
  { level: 5, name: "(1)", ko: "다섯째 항목", en: "fifth level", re: /^\((\d{1,2})\)\s+/ },
  { level: 6, name: "(가)", ko: "여섯째 항목", en: "sixth level", re: /^\(([가-하])\)\s+/ },
  { level: 7, name: "①", ko: "일곱째 항목", en: "seventh level", re: /^([①②③④⑤⑥⑦⑧⑨⑩])\s*/ },
  { level: 8, name: "㉮", ko: "여덟째 항목", en: "eighth level", re: /^([㉮㉯㉰㉱㉲])\s*/ },
];

const HANGUL_ORDER = "가나다라마바사아자차카타파하";
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩";
const CIRCLED_HANGUL = "㉮㉯㉰㉱㉲";

const PEN = { high: 8, med: 4, low: 1.5 };

const norm = (s) => String(s == null ? "" : s).replace(/\u00a0/g, " ");
const trim = (s) => norm(s).replace(/\s+$/, "");

export function splitLines(text) {
  const raw = norm(text).replace(/\r\n?/g, "\n");
  return raw.split("\n").map((line, i) => ({ no: i + 1, text: trim(line) }));
}

export function markerOf(line) {
  const s = trim(line).replace(/^\s+/, "");
  if (!s) return null;
  for (const L of LEVELS) {
    const m = s.match(L.re);
    if (m) {
      let value = 0;
      const tok = m[1];
      if (L.level === 1 || L.level === 3 || L.level === 5) value = Number(tok);
      else if (L.level === 2 || L.level === 4 || L.level === 6) value = HANGUL_ORDER.indexOf(tok) + 1;
      else if (L.level === 7) value = CIRCLED.indexOf(tok) + 1;
      else value = CIRCLED_HANGUL.indexOf(tok) + 1;
      if (!value) continue;
      return { level: L.level, value, marker: m[0].trim(), name: L.name, rest: s.slice(m[0].length) };
    }
  }
  /* 영문 문서는 같은 계층을 a., a), (a) 로 적는다 */
  const latin = [
    { level: 2, re: /^([a-h])\.\s+/i },
    { level: 4, re: /^([a-h])\)\s+/i },
    { level: 6, re: /^\(([a-h])\)\s+/i },
  ];
  for (const L of latin) {
    const m = s.match(L.re);
    if (m) return { level: L.level, value: m[1].toLowerCase().charCodeAt(0) - 96, marker: m[0].trim(), name: "", rest: s.slice(m[0].length) };
  }
  return null;
}

export function gradeOf(score) {
  if (score >= 97) return "A+";
  if (score >= 93) return "A";
  if (score >= 85) return "B";
  if (score >= 75) return "C";
  if (score >= 60) return "D";
  return "F";
}

function bandOf(score) {
  if (score >= 97) return "ready";
  if (score >= 80) return "partial";
  return "poor";
}

/* ── 정규화 도우미 ───────────────────────────────────────────────────── */
const DATE_OK = /^\d{4}\.\s(?:1[0-2]|[1-9])\.\s(?:3[01]|[12]\d|[1-9])\.$/;
const DATE_COMPACT = /(\d{4})\.(\d{1,2})\.(\d{1,2})\.?/g;
const DATE_DASH = /(\d{4})-(\d{1,2})-(\d{1,2})/g;
const DATE_KO = /(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/g;
const TIME_KO = /(오전|오후)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g;

export function validDate(s) {
  return DATE_OK.test(trim(s));
}

export function fixDates(s) {
  let out = norm(s);
  out = out.replace(DATE_DASH, (m, y, mo, d) => `${y}. ${Number(mo)}. ${Number(d)}.`);
  out = out.replace(DATE_COMPACT, (m, y, mo, d) => `${y}. ${Number(mo)}. ${Number(d)}.`);
  out = out.replace(DATE_KO, (m, y, mo, d) => `${y}. ${Number(mo)}. ${Number(d)}.`);
  out = out.replace(TIME_KO, (m, ampm, h, mi) => {
    let hh = Number(h) % 12;
    if (ampm === "오후") hh += 12;
    return `${String(hh).padStart(2, "0")}:${String(Number(mi || 0)).padStart(2, "0")}`;
  });
  return out;
}

export function fixMarks(s) {
  return norm(s)
    .replace(/％/g, "%")
    .replace(/：/g, ":")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+$/g, "");
}

const BANNED = [
  { re: /것으로\s*(?:사료|판단)됨/, ko: "‘것으로 사료됨’은 ‘판단됩니다’로", en: "‘it is thought’ — say ‘we judge’" },
  { re: /되어짐/, ko: "이중 피동 ‘되어짐’", en: "double passive ‘되어짐’" },
  { re: /에\s*의해/, ko: "‘에 의해’는 ‘으로’로", en: "‘by means of’ — use ‘by’" },
  { re: /하고자\s*함/, ko: "‘하고자 함’은 ‘하려 합니다’로", en: "‘and so wish’ — say ‘we will’" },
  { re: /에\s*있어서/, ko: "‘에 있어서’는 ‘에서’로", en: "‘in the case of’ — use ‘in’" },
  { re: /관련하여/, ko: "‘관련하여’는 문장을 풀어 씁니다", en: "‘regarding’ — rewrite the sentence" },
  { re: /\bit is (?:thought|considered|believed)\b/i, ko: "‘것으로 사료됨’은 ‘판단됩니다’로", en: "‘it is thought’ — say ‘we judge’" },
  { re: /\bto be (?:implemented|carried out)\b/i, ko: "이중 피동", en: "passive wording" },
  { re: /\bby means of\b/i, ko: "‘에 의해’는 ‘으로’로", en: "‘by means of’ — use ‘by’" },
  { re: /\band so wish to\b/i, ko: "‘하고자 함’은 ‘하려 합니다’로", en: "‘and so wish to’ — say ‘we will’" },
];

export function analyze(text) {
  const raw = norm(text);
  if (!raw.trim()) return { ok: false, error: "empty" };
  const lines = splitLines(text).filter((l) => l.text !== "" || l.no);

  const findings = [];
  const add = (key, code, severity, rows, extra = {}) => {
    if (!rows || !rows.length) return;
    findings.push({ key, code, severity, rows: rows.map((r) => (typeof r === "number" ? r : r.no)), count: rows.length, data: extra });
  };

  /* ── 1. 항목 부호 ─────────────────────────────────────────────────── */
  const items = [];
  for (const l of lines) {
    const m = markerOf(l.text);
    if (m) items.push({ ...m, no: l.no, text: l.text });
  }
  const stack = [];
  const breaks = [];
  const skipShown = new Set();
  const lastAtLevel = new Map();
  for (const it of items) {
    for (const k of [...lastAtLevel.keys()]) if (k > it.level) lastAtLevel.delete(k);
    while (stack.length && stack[stack.length - 1].level >= it.level) stack.pop();
    const parentLevel = stack.length ? stack[stack.length - 1].level : 0;
    if (it.level > parentLevel + 1 && it.level !== 1) {
      const sig = `${parentLevel}-${it.level}`;
      if (!skipShown.has(sig)) {
        skipShown.add(sig);
        breaks.push({ no: it.no, kind: "skip", from: parentLevel, to: it.level });
      }
    }
    const prev = lastAtLevel.get(it.level);
    if (prev && prev.value + 1 !== it.value) {
      breaks.push({ no: it.no, kind: "order", expect: prev.value + 1, got: it.value });
    }
    lastAtLevel.set(it.level, { value: it.value, no: it.no });
    stack.push(it);
  }
  const skipRows = breaks.filter((b) => b.kind === "skip");
  const orderRows = breaks.filter((b) => b.kind === "order");
  add("outline", "skipLevel", skipRows.length ? "med" : "low", skipRows, { count: skipRows.length });
  add("outline", "orderBroken", orderRows.length ? "med" : "low", orderRows, { count: orderRows.length });
  if (items.length === 1) add("outline", "singleItem", "low", [items[0]], {});

  /* ── 2. 날짜·시각 ──────────────────────────────────────────────────── */
  const badDates = [];
  const badTimes = [];
  for (const l of lines) {
    // 정상 표기를 지운 뒤 남은 날짜 비슷한 것을 찾는다
    const stripped = l.text.replace(/\d{4}\.\s(?:1[0-2]|[1-9])\.\s(?:3[01]|[12]\d|[1-9])\./g, "");
    const monthName = /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s*\d{4}\b/i;
    if (/\d{4}\.\d{1,2}\.\d{1,2}/.test(stripped) || /\d{4}-\d{1,2}-\d{1,2}/.test(stripped) || /\d{4}년\s*\d{1,2}월\s*\d{1,2}일/.test(stripped) || monthName.test(stripped)) {
      badDates.push({ no: l.no, text: l.text });
    }
    if (TIME_KO.test(l.text)) {
      TIME_KO.lastIndex = 0;
      badTimes.push({ no: l.no, text: l.text });
    }
    TIME_KO.lastIndex = 0;
  }
  add("date", "dateFormat", badDates.length ? "med" : "low", badDates);
  add("date", "timeFormat", badTimes.length ? "low" : "low", badTimes);

  /* ── 3. 금액 ───────────────────────────────────────────────────────── */
  const moneyRows = [];
  const moneyBad = [];
  for (const l of lines) {
    const hasMoney = /\d[\d,]*\s*원|\d+\s*만\s*원|일금|KRW\s?\d|₩\s?\d/.test(l.text);
    if (!hasMoney) continue;
    moneyRows.push({ no: l.no, text: l.text });
    const koreanWon = /원/.test(l.text);
    const okForm = koreanWon ? /금\s?\d[\d,]*\s?원\s*\(\s*금[가-힣\s]+원\s*\)/.test(l.text) : true;
    const ilgeum = /일금/.test(l.text);
    const withoutGroups = l.text.replace(/\d{1,3}(?:,\d{3})+/g, "");
    const noComma = /\d{4,}/.test(withoutGroups);
    const spaceWon = /\d\s+원/.test(l.text);
    if (!okForm || ilgeum || noComma || spaceWon) {
      moneyBad.push({ no: l.no, text: l.text, okForm, ilgeum, noComma, spaceWon });
    }
  }
  add("money", "moneyForm", moneyBad.length ? "med" : "low", moneyBad, { total: moneyRows.length });

  /* ── 4. 제목·두문 ──────────────────────────────────────────────────── */
  const titleLine = lines.find((l) => /^제\s*목\s*[:：]/.test(l.text));
  const title = titleLine ? titleLine.text.replace(/^제\s*목\s*[:：]\s*/, "") : "";
  const titleLong = title && title.length > 60;
  const titleDot = title && /[.。]$/.test(title);
  add("head", "titleDot", titleDot ? "low" : "low", titleDot ? [titleLine] : []);
  add("head", "titleLong", titleLong ? "low" : "low", titleLong ? [titleLine] : []);
  const hasRecv = lines.some((l) => /^수신\s*[:：]/.test(l.text));
  const looksDispatch = lines.some((l) => /^시행\s*[:：]/.test(l.text)) || /(발신|시행)/.test(raw);
  if (looksDispatch && !hasRecv) add("head", "noReceiver", "med", [{ no: titleLine ? titleLine.no : 1, text: lines[0] ? lines[0].text : "" }]);

  /* ── 5. 붙임 ───────────────────────────────────────────────────────── */
  const attachLines = lines.filter((l) => /^(?:붙임|attachment)/i.test(l.text));
  const bodyMentions = lines.filter((l) => /(?:붙임|attachment)/i.test(l.text) && !/^(?:붙임|attachment)/i.test(l.text));
  const attachBad = [];
  for (const l of attachLines) {
    const count = (l.text.match(/\d+\.\s/g) || []).length;
    const single = /^(?:붙임|attachment)\s*(?:1\.|:)?\s*\S+/i.test(l.text);
    if (!single && !count) attachBad.push({ no: l.no, text: l.text, why: "format" });
    if (count >= 2 && !/^(?:붙임|attachment)\s*1\./i.test(l.text)) attachBad.push({ no: l.no, text: l.text, why: "numbering" });
  }
  if (bodyMentions.length && !attachLines.length) {
    for (const l of bodyMentions) attachBad.push({ no: l.no, text: l.text, why: "missingBlock" });
  }
  add("attach", "attachFormat", attachBad.length ? "med" : "low", attachBad);

  /* ── 6. 끝 표시·발신명의 ───────────────────────────────────────────── */
  const bodyLines = lines.filter((l) => l.text !== "");
  const last = bodyLines[bodyLines.length - 1];
  const endOk = last && /(?:끝|end)\.?\s*$/i.test(last.text);
  const endDot = last && /(?:끝|end)\.\s*$/i.test(last.text);
  const endRows = [];
  if (!endOk || !endDot) endRows.push(last || { no: 1, text: "" });
  add("end", "noEnd", endRows.length ? "high" : "low", endRows);
  const signIdx = bodyLines.findIndex((l) => l === last);
  const signNeighborhood = bodyLines.slice(Math.max(0, signIdx - 4), signIdx + 1).map((l) => l.text);
  const hasSigner = signNeighborhood.some((t) => /(?:장|원장|과장|국장|실장|단장|관장|소장|센터장)$/.test(t.replace(/[^\가-힣]/g, "")))
    || signNeighborhood.some((t) => /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$/.test(t.trim()));
  if (!hasSigner) add("end", "noSigner", "low", last ? [last] : []);

  /* ── 7. 문장 ───────────────────────────────────────────────────────── */
  const longRows = [];
  const bannedRows = [];
  const repeatRows = [];
  for (const l of lines) {
    if (!l.text) continue;
    if (markerOf(l.text)) {
      // 항목 문장은 기호를 뺀 길이로 본다
    }
    const body = l.text.replace(/^(?:\(?[\d가-하]+\)?[.)]\s+|[\u2460-\u2473\u326e-\u3272]\s*)/, "");
    const sentences = body.split(/(?<=[.?!])\s+/).filter(Boolean);
    for (const s of sentences) {
      const len = s.replace(/\s/g, "").length;
      if (len > 80) longRows.push({ no: l.no, text: s.slice(0, 60) + (s.length > 60 ? "…" : ""), len });
    }
    for (const b of BANNED) {
      if (b.re.test(l.text)) bannedRows.push({ no: l.no, text: l.text, why: b.ko });
    }
    const dup = (l.text.match(/에\s*대하(?:여|는)/g) || []).length;
    if (dup >= 3) repeatRows.push({ no: l.no, text: l.text, count: dup });
  }
  add("sentence", "longSentence", longRows.length ? "med" : "low", longRows, { limit: 80 });
  add("sentence", "bannedPhrase", bannedRows.length ? "low" : "low", bannedRows);
  add("sentence", "repeatPhrase", repeatRows.length ? "low" : "low", repeatRows);

  /* ── 8. 부호·띄어쓰기 ──────────────────────────────────────────────── */
  const markRows = [];
  const symbolRows = [];
  const tildeRows = [];
  const spacingRows = [];
  for (const l of lines) {
    if (!l.text) continue;
    const body = l.text.replace(/^\s+/, "").replace(/^(?:\([\dA-Za-z가-하]+\)|[\dA-Za-z가-하]+[.)]|[①-⑳㉮-㉲])\s*/, "");
    const t = body;
    const open = (t.match(/\(/g) || []).length;
    const close = (t.match(/\)/g) || []).length;
    const dq = (t.match(/[“”"]/g) || []).length;
    const sq = (t.match(/[‘’']/g) || []).length;
    const half = (t.match(/[「」『』]/g) || []).length;
    if (open !== close || dq % 2 === 1 || sq % 2 === 1 || half % 2 === 1) markRows.push({ no: l.no, text: l.text, why: "bracket" });
    if (/％|：/.test(t)) symbolRows.push({ no: l.no, text: l.text, why: "symbol" });
    if (/\d\.?\s*~\s*\d/.test(t)) tildeRows.push({ no: l.no, text: l.text, why: "tilde" });
    if (/\s{2,}/.test(t)) spacingRows.push({ no: l.no, text: l.text, why: "doubleSpace" });
  }
  add("marks", "bracket", markRows.length ? "med" : "low", markRows);
  add("marks", "symbol", symbolRows.length ? "low" : "low", symbolRows);
  add("marks", "tilde", tildeRows.length ? "low" : "low", tildeRows);
  add("marks", "spacing", spacingRows.length ? "low" : "low", spacingRows);

  /* ── 점수 ─────────────────────────────────────────────────────────── */
  const signals = {};
  for (const s of SIGNALS) {
    const own = findings.filter((f) => f.key === s.key);
    const ded = Math.min(s.max, own.reduce((a, f) => a + PEN[f.severity], 0));
    signals[s.key] = { score: Math.round(Math.max(0, s.max - ded) * 10) / 10, max: s.max };
  }
  const score = Math.round(SIGNALS.reduce((a, s) => a + signals[s.key].score, 0) * 10) / 10;
  const grade = gradeOf(score);

  /* ── 고친 미리보기 ────────────────────────────────────────────────── */
  const fixedLines = lines.map((l) => {
    let t = fixDates(l.text);
    t = fixMarks(t);
    if (/^일금\s*/.test(t)) t = t.replace(/^일금\s*/, "금");
    return t;
  });
  const fixedText = fixedLines.join("\n").replace(/\s+$/, "");
  const addEnd = !/끝\.\s*$/.test(fixedText);

  /* ── 줄 길이 분포(문장 섹션용) ────────────────────────────────────── */
  const lengths = lines.filter((l) => l.text).map((l) => ({ no: l.no, len: l.text.replace(/\s/g, "").length }));

  const stats = {
    lines: bodyLines.length,
    chars: raw.replace(/\s/g, "").length,
    items: items.length,
    levels: [...new Set(items.map((i) => i.level))].sort((a, b) => a - b),
    dates: (raw.match(/\d{4}\.\s(?:1[0-2]|[1-9])\.\s(?:3[01]|[12]\d|[1-9])\./g) || []).length,
    attachments: attachLines.length,
    long: longRows.length,
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((x, y) => {
    const ix = SIGNALS.findIndex((s) => s.key === x.key);
    const iy = SIGNALS.findIndex((s) => s.key === y.key);
    if (ix !== iy) return ix - iy;
    return order[x.severity] - order[y.severity];
  });

  return {
    ok: true,
    version: VERSION,
    ruleDate: RULE_DATE,
    lines,
    items,
    breaks,
    findings: findings.filter((f) => f.count > 0),
    signals,
    score,
    grade,
    band: bandOf(score),
    stats,
    lengths,
    fixedText,
    addEnd,
    title,
    titleLine: titleLine ? titleLine.no : null,
  };
}

function csvCell(v) {
  const s = String(v == null ? "" : v);
  return /[",\n\t]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function toCsv(result, lang = "ko") {
  if (!result || result.ok === false) return "";
  const head = lang === "en"
    ? ["area", "finding", "severity", "lines", "detail"]
    : ["영역", "발견", "심각도", "줄", "내용"];
  const lines = [head.map(csvCell).join(",")];
  for (const f of result.findings) {
    lines.push([f.key, f.code, f.severity, f.rows.join(" "), f.data && f.data.why ? f.data.why : ""].map(csvCell).join(","));
  }
  return "\ufeff" + lines.join("\n") + "\n";
}
