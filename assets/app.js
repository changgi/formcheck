/*!
 * app.js — Formcheck 화면. 셈은 formcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, LEVELS, toCsv, markerOf, VERSION } from "./formcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const T = {
  ko: {
    ready: (s) => `문서 ${NF.format(s.lines)}줄 · 항목 ${NF.format(s.items)}개 · ${NF.format(s.chars)}자`,
    empty: "문서를 기다리는 중입니다.",
    noDoc: "점검할 문서가 없습니다.",
    emptyTable: "읽을 줄이 없습니다.",
    band: {
      ready: "결재에 올릴 수 있습니다 — 표시된 곳만 보세요",
      partial: "고칠 자리가 있습니다 — 순서대로 보세요",
      poor: "먼저 고칠 자리가 많습니다 — 높은 등급부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "고칠 자리를 찾지 못했습니다. 남은 것은 사람이 읽을 몫입니다.",
    names: {
      outline: "항목 부호", date: "날짜·시각", money: "금액", head: "제목·두문",
      attach: "붙임", end: "끝 표시", sentence: "문장", marks: "부호",
    },
    short: { outline: "항목", date: "날짜", money: "금액", head: "두문", attach: "붙임", end: "끝", sentence: "문장", marks: "부호" },
    code: {
      skipLevel: { title: "항목 단계 건너뜀", fix: (d) => `${NF.format(d.count)}곳 — 상위 단계를 거치지 않고 내려갔습니다` },
      orderBroken: { title: "항목 순서 어긋남", fix: (d) => `${NF.format(d.count)}곳 — 숫자·가나다 순서가 이어지지 않습니다` },
      singleItem: { title: "항목 하나에 기호", fix: () => "항목이 하나뿐이면 기호를 붙이지 않습니다" },
      dateFormat: { title: "날짜 표기", fix: (d) => `${NF.format(d.count)}곳 — 2026. 12. 9. 꼴이 아닙니다` },
      timeFormat: { title: "시각 표기", fix: (d) => `${NF.format(d.count)}곳 — 24시각제 15:20 꼴로 적습니다` },
      moneyForm: { title: "금액 표기", fix: (d) => `${NF.format(d.count)}곳 — 숫자 뒤 괄호에 한글 금액을 병기합니다` },
      titleDot: { title: "제목 끝 마침표", fix: () => "제목 끝에는 마침표를 찍지 않습니다" },
      titleLong: { title: "제목이 김", fix: (d) => `${NF.format(d.count)}곳 — 제목은 간결하게` },
      noReceiver: { title: "수신 없음", fix: () => "시행문에는 수신란을 둡니다" },
      attachFormat: { title: "붙임 표기", fix: (d) => `${NF.format(d.count)}곳 — ‘붙임 1. 명칭’ 꼴로 적습니다` },
      noEnd: { title: "끝 표시 없음", fix: () => "본문 마지막에 ‘끝.’을 찍습니다" },
      noSigner: { title: "발신명의 없음", fix: () => "끝 표시 위에 발신명의를 둡니다" },
      longSentence: { title: "80자 넘는 문장", fix: (d) => `${NF.format(d.count)}곳 — 한 문장이 깁니다` },
      bannedPhrase: { title: "상투어", fix: (d) => `${NF.format(d.count)}곳 — 뜻이 흐리는 표현입니다` },
      repeatPhrase: { title: "반복 어구", fix: (d) => `${NF.format(d.count)}곳 — 같은 어구가 되풀이됩니다` },
      bracket: { title: "괄호 짝", fix: (d) => `${NF.format(d.count)}곳 — 여는 괄호와 닫는 괄호가 맞지 않습니다` },
      symbol: { title: "전각 부호", fix: (d) => `${NF.format(d.count)}곳 — ％·： 대신 %·:를 씁니다` },
      tilde: { title: "물결표", fix: (d) => `${NF.format(d.count)}곳 — 기간은 ∼ 로 잇습니다` },
      spacing: { title: "띄어쓰기", fix: (d) => `${NF.format(d.count)}곳 — 연속 공백이 있습니다` },
    },
    ev: {
      outline: (v, r) => `${NF.format(r.stats.items)}개 항목 · 건너뜀 ${NF.format(cnt(r, "skipLevel"))} · 순서 ${NF.format(cnt(r, "orderBroken"))}`,
      date: (v, r) => `날짜 ${NF.format(cnt(r, "dateFormat"))}곳 · 시각 ${NF.format(cnt(r, "timeFormat"))}곳`,
      money: (v, r) => `금액 ${NF.format(cnt(r, "moneyForm"))}곳`,
      head: (v, r) => `제목·수신 ${NF.format(v.count || 0)}곳`,
      attach: (v, r) => `붙임 ${NF.format(cnt(r, "attachFormat"))}곳`,
      end: (v, r) => `끝 표시 ${NF.format(cnt(r, "noEnd"))}곳 · 발신명의 ${NF.format(cnt(r, "noSigner"))}곳`,
      sentence: (v, r) => `긴 문장 ${NF.format(cnt(r, "longSentence"))} · 상투어 ${NF.format(cnt(r, "bannedPhrase"))}곳`,
      marks: (v, r) => `괄호 ${NF.format(cnt(r, "bracket"))} · 부호 ${NF.format(cnt(r, "symbol") + cnt(r, "tilde"))}곳`,
    },
    next: {
      outline: "1., 가., 1), 가), (1), (가) 순서를 지키고, 상위 단계를 거친 뒤에 내려갑니다(시행규칙 제2조①). 같은 단계는 숫자·가나다 순으로 이어 씁니다.",
      date: "날짜는 연·월·일 글자를 생략하고 온점을 찍어 2026. 12. 9.처럼 쓰고, 시각은 24시각제 15:20으로 적습니다(규정 제7조⑤).",
      money: "금액은 아라비아 숫자로 쓰고, 숫자 뒤 괄호에 한글 금액을 병기합니다 — 금1,200,000원(금일백이십만원)(시행규칙 제2조②).",
      head: "제목은 끝에 마침표를 찍지 않고 간결하게 씁니다. 시행문에는 수신란을 두고, 수신자가 여럿이면 ‘수신자 참조’로 적습니다(시행규칙 제4조②).",
      attach: "붙임이 있으면 본문이 끝난 줄 다음에 ‘붙임’ 표시를 하고, 두 가지 이상이면 ‘붙임 1. … 2. …’처럼 항목을 나눕니다(시행규칙 제4조④).",
      end: "본문 마지막 글자에서 한 글자 띄우고 ‘끝.’을 찍고, 그 위에 발신명의를 둡니다(시행규칙 제4조⑤⑥).",
      sentence: "한 문장은 80자 안으로 줄이고, ‘것으로 사료됨’·‘되어짐’·‘에 의해’·‘하고자 함’ 같은 상투어를 풀어 씁니다(80자는 이 도구의 기준).",
      marks: "괄호와 따옴표를 닫고, 전각 ％·： 대신 %·:를, 기간은 ∼ 로 잇습니다.",
    },
    outlineNote: (n) => `${n}개 항목`,
    outlineEmpty: "항목 기호로 시작하는 줄이 없습니다.",
    legend: { ok: "정상", skip: "건너뜀", order: "순서" },
    levelName: (l) => `제${l}단계`,
    sentenceNote: (n) => `${n}줄 · 기준 80자`,
    fixedNote: (r) => (r.addEnd ? "끝 표시가 없습니다 — 날짜·부호만 바로잡았습니다" : "날짜·부호를 바로잡았습니다"),
    kLines: "본문 줄",
    kLong: "80자 초과",
    kItems: "항목 수",
    kChars: "글자",
    findNote: (n) => `${n}건`,
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "고칠 자리가 없습니다. 결재에 올려도 좋습니다.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`문서 ${NF.format(s.lines)}줄(${NF.format(s.chars)}자, 항목 ${NF.format(s.items)}개)을 여덟 신호로 점검했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})이고, 여덟 신호 감점의 합입니다.`);
      lines.push(`항목 부호는 여섯 단계까지 읽었고, 단계 건너뜀 ${NF.format(cnt(r, "skipLevel"))}곳·순서 어긋남 ${NF.format(cnt(r, "orderBroken"))}곳이 있습니다.`);
      lines.push(`날짜 표기 ${NF.format(cnt(r, "dateFormat"))}곳, 금액 ${NF.format(cnt(r, "moneyForm"))}곳, 붙임 ${NF.format(cnt(r, "attachFormat"))}곳, 끝 표시 ${NF.format(cnt(r, "noEnd"))}곳입니다.`);
      lines.push(`공백을 뺀 80자를 넘는 문장 ${NF.format(cnt(r, "longSentence"))}개와 상투어 ${NF.format(cnt(r, "bannedPhrase"))}곳이 있습니다(80자는 이 도구의 기준).`);
      lines.push("고친 미리보기는 날짜·시각·전각 부호·띄어쓰기만 기계적으로 바로잡은 것입니다. 항목 순서·붙임·문장은 사람이 고칩니다.");
      lines.push("이 점검표는 문서 내용의 정확성, 결재 절차, 기관별 서식을 대신하지 않습니다.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 본문을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    savedTxt: "TXT 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. TXT 파일인지 확인해 주세요.",
    fileBig: "파일이 2MB를 넘습니다. 본문만 복사해 주세요.",
    fileOk: () => "파일을 읽었습니다.",
    tableEmpty: "표시할 항목이 없습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.lines)} lines · ${NF.format(s.items)} items · ${NF.format(s.chars)} characters`,
    empty: "Waiting for a document.",
    noDoc: "No document to check.",
    emptyTable: "No readable lines.",
    band: {
      ready: "Ready to sign — check only the marked places",
      partial: "Some places to fix — go in order",
      poor: "Many places to fix — start with high",
    },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to fix. What remains is for a person to read.",
    names: {
      outline: "Item numbering", date: "Date and time", money: "Amounts", head: "Subject and header",
      attach: "Attachments", end: "End mark", sentence: "Sentences", marks: "Punctuation",
    },
    short: { outline: "Items", date: "Date", money: "Money", head: "Header", attach: "Attach", end: "End", sentence: "Text", marks: "Marks" },
    code: {
      skipLevel: { title: "Level skipped", fix: (d) => `${NF.format(d.count)} — went down without its parent level` },
      orderBroken: { title: "Numbering out of order", fix: (d) => `${NF.format(d.count)} — numbers or letters do not continue` },
      singleItem: { title: "Marker on a single item", fix: () => "A lone item needs no marker" },
      dateFormat: { title: "Date format", fix: (d) => `${NF.format(d.count)} — not in the form 2026. 12. 9.` },
      timeFormat: { title: "Time format", fix: (d) => `${NF.format(d.count)} — use 24-hour 15:20` },
      moneyForm: { title: "Amount format", fix: (d) => `${NF.format(d.count)} — add the amount in words in brackets` },
      titleDot: { title: "Full stop after the subject", fix: () => "A subject line takes no full stop" },
      titleLong: { title: "Subject too long", fix: (d) => `${NF.format(d.count)} — keep it short` },
      noReceiver: { title: "No recipient", fix: () => "A dispatch carries a recipient line" },
      attachFormat: { title: "Attachment format", fix: (d) => `${NF.format(d.count)} — write ‘Attachment 1. name’` },
      noEnd: { title: "No end mark", fix: () => "Close the body with ‘End.’" },
      noSigner: { title: "No sender", fix: () => "Put the sender above the end mark" },
      longSentence: { title: "Sentence over 80 characters", fix: (d) => `${NF.format(d.count)} — the sentence is long` },
      bannedPhrase: { title: "Set phrase", fix: (d) => `${NF.format(d.count)} — the wording blurs the meaning` },
      repeatPhrase: { title: "Repeated wording", fix: (d) => `${NF.format(d.count)} — the same phrase repeats` },
      bracket: { title: "Unbalanced brackets", fix: (d) => `${NF.format(d.count)} — an opening bracket is not closed` },
      symbol: { title: "Full-width symbol", fix: (d) => `${NF.format(d.count)} — use % and : instead of ％ and ：` },
      tilde: { title: "Range dash", fix: (d) => `${NF.format(d.count)} — join a range with ∼` },
      spacing: { title: "Double spaces", fix: (d) => `${NF.format(d.count)} — consecutive spaces` },
    },
    ev: {
      outline: (v, r) => `${NF.format(r.stats.items)} items · ${NF.format(cnt(r, "skipLevel"))} skipped · ${NF.format(cnt(r, "orderBroken"))} out of order`,
      date: (v, r) => `${NF.format(cnt(r, "dateFormat"))} dates · ${NF.format(cnt(r, "timeFormat"))} times`,
      money: (v, r) => `${NF.format(cnt(r, "moneyForm"))} amounts`,
      head: (v, r) => `${NF.format(v.count || 0)} header lines`,
      attach: (v, r) => `${NF.format(cnt(r, "attachFormat"))} attachment lines`,
      end: (v, r) => `${NF.format(cnt(r, "noEnd"))} end marks · ${NF.format(cnt(r, "noSigner"))} senders`,
      sentence: (v, r) => `${NF.format(cnt(r, "longSentence"))} long · ${NF.format(cnt(r, "bannedPhrase"))} set phrases`,
      marks: (v, r) => `${NF.format(cnt(r, "bracket"))} brackets · ${NF.format(cnt(r, "symbol") + cnt(r, "tilde"))} symbols`,
    },
    next: {
      outline: "Follow 1., 가., 1), 가), (1), (가) and go down only after the parent level. Keep each level in number or letter order (Enforcement Rule art. 2(1)).",
      date: "Write dates with full stops and spaces — 2026. 12. 9. — and times in 24 hours, 15:20 (Decree art. 7(5)).",
      money: "Write the amount in digits, then the amount in words in brackets — 금1,200,000원(금일백이십만원) (Rule art. 2(2)).",
      head: "No full stop at the end of the subject. A dispatch carries a recipient line; with several recipients write ‘see recipients’ (Rule art. 4(2)).",
      attach: "After the body, mark ‘붙임’ (attachment); with two or more, number them ‘1. … 2. …’ (Rule art. 4(4)).",
      end: "Leave one space after the last character and write ‘끝.’, with the sender above it (Rule art. 4(5)–(6)).",
      sentence: "Keep a sentence within 80 characters and unpack set phrases such as ‘it is thought’ or ‘by means of’ (80 characters is this tool's own line).",
      marks: "Close brackets and quotes; use % and : rather than ％ and ：; join a range with ∼.",
    },
    outlineNote: (n) => `${n} items`,
    outlineEmpty: "No line starts with an item marker.",
    legend: { ok: "In order", skip: "Skipped", order: "Out of order" },
    levelName: (label) => label,
    sentenceNote: (n) => `${n} lines · 80-character line`,
    fixedNote: (r) => (r.addEnd ? "No end mark — only dates and marks were corrected" : "Dates and marks corrected"),
    kLines: "Body lines",
    kLong: "Over 80",
    kItems: "Items",
    kChars: "Characters",
    findNote: (n) => `${n}`,
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to fix. It can go to signature.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Checked ${NF.format(s.lines)} lines (${NF.format(s.chars)} characters, ${NF.format(s.items)} items) against eight signals.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}), the sum of eight signal deductions.`);
      lines.push(`Read six levels of item markers; ${NF.format(cnt(r, "skipLevel"))} skipped a level and ${NF.format(cnt(r, "orderBroken"))} broke the order.`);
      lines.push(`${NF.format(cnt(r, "dateFormat"))} date formats, ${NF.format(cnt(r, "moneyForm"))} amounts, ${NF.format(cnt(r, "attachFormat"))} attachment lines and ${NF.format(cnt(r, "noEnd"))} end marks need checking.`);
      lines.push(`${NF.format(cnt(r, "longSentence"))} sentences exceed 80 characters without spaces and ${NF.format(cnt(r, "bannedPhrase"))} set phrases remain (80 characters is this tool's line).`);
      lines.push("The corrected preview fixes only dates, times, full-width symbols and spacing. Item order, attachments and sentences are for a person to fix.");
      lines.push("This checklist does not stand in for the accuracy of the content, the approval process or an agency's own form.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    savedTxt: "TXT file created.",
    fileError: "Could not read the file. Choose a TXT file.",
    fileBig: "The file is over 2 MB. Paste the body only.",
    fileOk: () => "File read.",
    tableEmpty: "No items to show.",
  },
};

const t = T[EN ? "en" : "ko"];

const cnt = (r, code) => {
  const f = r.findings.find((x) => x.code === code);
  return f ? f.count : 0;
};

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  state = analyze(text);
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#outline-body").innerHTML = "";
  $("#sentence-body").innerHTML = "";
  $("#vdist").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#fixed-text").value = "";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderBars(r);
  renderFindings(r);
  renderVdist(r);
  renderOutline(r);
  renderSentences(r);
  renderFixes(r);
  renderReport(r);
  renderFixed(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.names[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = v.score.toFixed(1);
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = c.title;
    const where = document.createElement("span");
    where.className = "finding__line";
    const shown = f.rows.slice(0, 6).join(", ");
    where.textContent = EN ? `lines ${shown}${f.rows.length > 6 ? "…" : ""}` : `줄 ${shown}${f.rows.length > 6 ? "…" : ""}`;
    head.append(h, where);
    const text = document.createElement("p");
    text.textContent = c.fix(f, r);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderVdist(r) {
  const box = $("#vdist");
  box.innerHTML = "";
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  const fails = SIGNALS.filter((s) => r.signals[s.key].score < s.max * 0.9);
  const s = document.createElement("span");
  s.innerHTML = `<b>${pass}</b>`;
  s.append(document.createTextNode(EN ? " clear" : " 통과"));
  box.appendChild(s);
  for (const sig of fails.slice(0, 3)) {
    const e = document.createElement("span");
    const b = document.createElement("b");
    b.textContent = r.signals[sig.key].score.toFixed(1);
    e.append(b, document.createTextNode(" " + t.names[sig.key]));
    box.appendChild(e);
  }
}

function renderOutline(r) {
  const box = $("#outline-body");
  box.innerHTML = "";
  if (!r.items.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.outlineEmpty;
    box.appendChild(li);
    return;
  }
  const breakByRow = new Map(r.breaks.map((b) => [b.no, b]));
  for (const it of r.items) {
    const b = breakByRow.get(it.no);
    const li = document.createElement("li");
    li.className = "oline";
    li.dataset.level = String(it.level);
    li.dataset.state = b ? (b.kind === "skip" ? "skip" : "order") : "ok";
    const mark = document.createElement("span");
    mark.className = "oline__mark";
    mark.textContent = it.marker;
    const meta = document.createElement("span");
    meta.className = "oline__meta";
    meta.textContent = EN ? `L${it.level} · line ${it.no}` : `${t.levelName(it.level)} · ${it.no}줄`;
    const text = document.createElement("span");
    text.className = "oline__text";
    text.textContent = it.rest || "—";
    li.append(mark, meta, text);
    box.appendChild(li);
  }
  $("#outline-note").textContent = t.outlineNote(r.items.length);
}

function renderSentences(r) {
  const box = $("#sentence-body");
  box.innerHTML = "";
  const lens = r.lengths.filter((l) => l.len > 0);
  if (!lens.length) return;
  const W = 1000;
  const H = 200;
  const padL = 8;
  const padB = 24;
  const padT = 14;
  const n = lens.length;
  const gap = 6;
  const bw = (W - padL * 2 - gap * (n - 1)) / n;
  const max = Math.max(80, ...lens.map((l) => l.len));
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Characters per line against the 80-character line" : "줄마다의 글자 수와 80자 기준선");
  const plotH = H - padB - padT;
  const y0 = H - padB;
  const limitY = y0 - (plotH * 80) / max;
  const line = document.createElementNS(NS, "line");
  line.setAttribute("x1", "0");
  line.setAttribute("x2", String(W));
  line.setAttribute("y1", String(limitY));
  line.setAttribute("y2", String(limitY));
  line.setAttribute("class", "yd-limit");
  svg.appendChild(line);
  const tag = document.createElementNS(NS, "text");
  tag.setAttribute("x", "4");
  tag.setAttribute("y", String(limitY - 5));
  tag.setAttribute("class", "yd-limit-label");
  tag.textContent = EN ? "80 characters" : "80자";
  svg.appendChild(tag);
  lens.forEach((l, i) => {
    const h = (plotH * l.len) / max;
    const bar = document.createElementNS(NS, "rect");
    bar.setAttribute("x", String(padL + i * (bw + gap)));
    bar.setAttribute("y", String(y0 - h));
    bar.setAttribute("width", String(bw));
    bar.setAttribute("height", String(h));
    bar.setAttribute("rx", "2");
    bar.setAttribute("class", l.len > 80 ? "sc-long" : "sc-bar");
    svg.appendChild(bar);
    if (n <= 26) {
      const label = document.createElementNS(NS, "text");
      label.setAttribute("x", String(padL + i * (bw + gap) + bw / 2));
      label.setAttribute("y", String(H - 6));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "yd-decade");
      label.textContent = String(l.no);
      svg.appendChild(label);
    }
  });
  box.appendChild(svg);
  $("#sentence-note").textContent = t.sentenceNote(n);
  $("#k-lines").textContent = NF.format(r.stats.lines);
  $("#k-long").textContent = NF.format(cnt(r, "longSentence"));
  $("#k-items").textContent = NF.format(r.stats.items);
  $("#k-chars").textContent = NF.format(r.stats.chars);
}

function renderFixed(r) {
  $("#fixed-text").value = r.fixedText;
  $("#fixed-note").textContent = t.fixedNote(r);
}

function lost(score, max) {
  return Math.round((max - score) * 10) / 10;
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: lost(r.signals[s.key].score, s.max) })).sort((a, b) => b.lost - a.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost: v }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.names[s.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(v);
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.ev[s.key](r.signals[s.key], r);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title} — ${c.fix(f, r)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      $("#input-status").textContent = t.fileOk();
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-fixed").addEventListener("click", () => copyText($("#fixed-text").value, $("#fixed-status")));
  $("#download-fixed").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download(EN ? "formcheck-corrected.txt" : "formcheck-고친문서.txt", $("#fixed-text").value, "text/plain;charset=utf-8");
    $("#fixed-status").textContent = t.savedTxt;
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Document format check" : "공문서 서식 점검표"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("formcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("formcheck-findings.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy");
