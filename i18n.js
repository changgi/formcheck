/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 문서": "01 — Document",
"02 — 점수": "02 — Score",
"03 — 항목": "03 — Items",
"04 — 문장": "04 — Sentences",
"05 — 할 일": "05 — To do",
"06 — 점검표": "06 — Checklist",
"07 — 규칙": "07 — Rules",
"1곳": "1 place",
"21줄 · 발견 12": "21 lines · 12 findings",
"2곳": "2 places",
"80자": "80 characters",
"80자 문장 길이, 상투어 목록, 반복 어구 기준은 법령이 아니라 이 도구의 실무 기준입니다. 기관마다 서식·문구가 다를 수 있으므로 화면에 적힌 근거를 보고 담당자가 조정합니다. 문서 내용의 사실 여부, 결재 절차, 법적 효력은 판단하지 않습니다.": "The 80-character sentence length, the list of set phrases and the repeated-wording line are this tool's working standards, not statute. Forms and wording differ between agencies, so the officer adjusts them against the grounds shown here. The tool does not judge whether the content is true, the approval process or any legal effect.",
"80자 초과": "Over 80",
"CSV 저장": "Save CSV",
"Formcheck 홈": "Formcheck home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
"값": "Value",
"개조식으로 쓰면 한 문장이 짧아집니다. 이 도구는 공백을 뺀 80자를 넘는 문장과 상투어(‘것으로 사료됨’, ‘되어짐’, ‘에 의해’, ‘하고자 함’)를 짚습니다. 80자 기준은 법령이 아니라 이 도구의 실무 기준입니다.": "Itemised writing keeps each sentence short. This tool flags sentences longer than 80 characters without spaces and set phrases such as ‘it is thought’, double passives, ‘by means of’ and ‘and so wish to’. The 80-character line is this tool's own standard, not statute.",
"결재 전에 고칠 세 가지": "Three things to fix before signature",
"고친 미리보기": "Corrected preview",
"고칠 자리": "Places to fix",
"고칠 자리 12곳": "12 places to fix",
"공문 본문": "Document body",
"공문 한 장,": "One official document,",
"공문서 서식·표기 점검": "Official document form check",
"규정의 항목 부호는 1., 가., 1), 가), (1), (가) 순서입니다. 왼쪽 들여쓰기는 단계를 뜻하고, 같은 단계는 숫자·가나다 순으로 올라갑니다. 단계를 건너뛰거나 순서가 어긋난 줄을 표시합니다.": "The regulation's item markers run 1., 가., 1), 가), (1), (가). Indentation shows the level, and each level rises in number or in 가나다 order. Lines that skip a level or break the order are marked.",
"규정이 정한 것": "What the regulation sets",
"규칙": "Rules",
"글자": "Characters",
"금액": "Amounts",
"기안문·시행문의 서식과 표기를 줄 번호로 짚고 고친 미리보기와 점검표를 만드는 정적 페이지입니다. 문서를 고치거나 어디로 보내지 않습니다.": "A static page that checks the form and notation of a draft or dispatch by line number and produces a corrected preview and a checklist. It neither edits nor sends the document.",
"기안문을 그대로 넣으면 항목 부호의 단계와 순서가 맞는지, 날짜가 2026. 12. 9. 꼴인지, 금액에 한글 병기가 있는지, 붙임과 끝 표시가 규정대로인지, 문장이 너무 길지 않은지, 괄호와 부호가 짝을 맞추는지 줄 번호와 함께 짚습니다. 고친 미리보기와 점검표를 남깁니다.": "Paste a draft and it marks, line by line, whether item levels and order hold, whether dates read 2026. 12. 9., whether amounts carry the words in brackets, whether attachments and the end mark follow the rule, whether sentences run long, and whether brackets and symbols pair up. It leaves a corrected preview and a checklist.",
"기안문을 그대로 넣으세요": "Paste the draft as it is",
"긴 문장": "Long sentences",
"끝": "End",
"끝 표시": "End mark",
"날짜": "Dates",
"날짜 표기": "Date format",
"남은 확인 목록": "Remaining checks",
"낮음": "Low",
"내 문서 넣기": "Paste my document",
"높음": "High",
"단계 건너뜀": "Level skipped",
"단계 부호": "Levels",
"단계·순서 정상": "Level and order fine",
"두문": "Header",
"만든 사람": "Made by",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it does not",
"문서": "Document",
"문서 넣기로 바로 가기": "Skip to the document",
"문서 파일 고르기": "Choose a document file",
"문서가 5줄보다 적으면 점수를 40 이하로 제한합니다. 한글 파일(.hwp)은 지원하지 않으므로 본문을 복사해 붙여넣어 주세요. 고친 미리보기는 날짜·시각·부호·띄어쓰기만 기계적으로 바로잡은 것이며, 항목 순서·붙임·문장은 사람이 고쳐야 합니다.": "With fewer than five lines the score is capped at 40. Hangul word-processor files (.hwp) are not supported; copy the body and paste it. The corrected preview fixes only dates, times, symbols and spacing by machine; item order, attachments and sentences are for a person to fix.",
"문서는 남지 않는다": "Nothing is kept",
"문장": "Sentences",
"문장 복사": "Copy the note",
"문장마다 그 숫자가 나온 조건(줄 수·항목 수·규정 조항)을 함께 적습니다. 이 점검표는 문서의 내용이나 결재를 대신하지 않습니다.": "Every sentence carries the conditions behind its number — line count, item count, article. This checklist does not stand in for the content or the approval.",
"미리보기 복사": "Copy preview",
"바닥글 링크": "Footer links",
"바로 점검하기": "Check the sample",
"발견한 것": "What it found",
"버전 v1.0.0 · 외부 CDN 0 · 정적 페이지": "Version v1.0.0 · no external CDN · static page",
"보통": "Medium",
"본문 줄": "Body lines",
"부호": "Punctuation",
"붙여넣은 문서는 보내지 않고 이 화면에서만 읽습니다. 항목 부호는 1., 가., 1), 가), (1), (가) 여섯 단계까지 읽고, 날짜는 2026. 12. 9. 꼴을 기준으로 봅니다.": "A pasted document is read on this screen and not sent. Item markers are read through six levels — 1., 가., 1), 가), (1), (가) — and dates are judged against the form 2026. 12. 9.",
"붙여넣은 문서는 브라우저 안에서만 읽고, 점검이 끝나면 아무것도 저장하지 않습니다. 내려받는 미리보기·점검표는 사용자가 직접 저장할 때만 만들어집니다. 표본은 가상 기관(한빛시)의 가상 문서입니다.": "The document is read inside the browser and nothing is stored when the check ends. The preview and checklist are created only when you save them. Every sample belongs to a fictional agency, Hanbit City.",
"붙임": "Attachments",
"비우기": "Clear",
"사용 안내": "How to use",
"서식부터 맞춘다": "get the form right first",
"순서 어긋남": "Out of order",
"숫자에 근거를 붙여": "Give every number its ground",
"신호": "Signals",
"신호 요약": "Signal summary",
"심각도 필터": "Severity filter",
"어디부터 고칠까": "Where to start fixing",
"여덟 신호": "Eight signals",
"이 도구가 정한 것": "What this tool sets",
"이 도구는 브라우저에서 문서를 읽습니다. JavaScript를 켜 주세요.": "This tool reads the document in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print / PDF",
"전송": "Sent",
"전체": "All",
"점검 점수": "Check score",
"점검표": "Checklist",
"점검하기": "Check",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 판단하지 못한 것(내용의 정확성, 결재 절차, 기관별 서식)을 항상 함께 적습니다.": "The score is the sum of eight signals. Alongside it, the page always states what the tool cannot judge: whether the content is accurate, the approval process, and each agency's own form.",
"점수를 가장 많이 잃은 신호부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "The signals that lost the most points come first. Each leaves what to write down once the check is done.",
"제목·수신·본문·붙임·끝 표시가 있는 기안문이나 시행문이면 됩니다. 한글·워드에서 복사한 본문을 그대로 붙여넣어도 읽습니다. 문서는 저장되지도 전송되지도 않습니다.": "A draft or dispatch with a subject, recipient, body, attachments and an end mark is enough. Body text copied from a word processor can be pasted as is. The document is neither stored nor sent.",
"주요 섹션": "Main sections",
"줄마다의 길이": "Length of each line",
"판정 규칙": "Check rules",
"표본 · 한빛시 공고 제2026-118호": "Sample · Hanbit City Notice No. 2026-118",
"표본 — 손볼 곳이 많은 문서": "Sample — a document that needs work",
"표본 — 정리된 문서": "Sample — a tidy document",
"표본 기안문 점검 요약": "Sample draft check summary",
"한 줄이 길면 뜻이 흐려진다": "A long line blurs the meaning",
"할 일": "To do",
"항목": "Items",
"항목 계층": "Item hierarchy",
"항목 단계 건너뜀": "Item level skipped",
"항목 부호는 상위부터 1., 가., 1), 가), (1), (가), ①, ㉮ 순서로 표시합니다(「행정업무의 운영 및 혁신에 관한 규정 시행규칙」 제2조①). 날짜는 연·월·일 글자를 생략하고 그 자리에 온점을 찍어 2026. 12. 9.처럼 쓰며(같은 규정 제7조⑤), 금액은 아라비아 숫자 뒤에 괄호로 한글을 병기합니다(시행규칙 제2조②). 기안문은 두문·본문·결문으로 구성하고 본문 끝에 끝 표시를 합니다(시행규칙 제4조).": "Item markers run, from the top level down, 1., 가., 1), 가), (1), (가), ①, ㉮ (Enforcement Rule of the Regulations on the Operation and Innovation of Administrative Work, art. 2(1)). A date drops the words for year, month and day and puts a full stop in their place, as in 2026. 12. 9. (Decree art. 7(5)); an amount is written in digits and then in words in brackets (Rule art. 2(2)). A draft consists of header, body and closing, with an end mark after the body (Rule art. 4).",
"항목 수": "Items",
"항목은 여섯 단계까지, 순서대로": "Items run six levels, in order"
};
  var RULES = [];
  var TITLE_EN = "Formcheck — get the form of an official document right";
  var META_EN = {"og:locale": "en_US", "og:title": "Get the form of an official document right", "description": "Paste a Korean official draft to check item numbering, date and time format, amounts written in words, header, attachments and end mark, long sentences and punctuation — with line numbers, a corrected preview and a checklist. The document never leaves your browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
