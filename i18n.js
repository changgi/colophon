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
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 간행물": "03 — Publications",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"12행 · 12열": "12 rows · 12 columns",
"15일": "15 days",
"2025년 업무계획": "Work plan for 2025",
"2025년 하반기 업무계획": "Work plan, second half 2025",
"3곳": "3 places",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 미만": "under 90",
"90점 이상": "90 or above",
"CSV 저장": "Save CSV",
"Colophon 홈": "Colophon home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「공공기록물 관리에 관한 법률」 제22조와 같은 법 시행령 제55조는 간행물을 발간한 뒤 15일이 지나기 전까지 관할 기록관(또는 특수기록관), 영구기록물관리기관, 중앙기록물관리기관에 보내도록 합니다. 이 도구는 세 곳의 송부일자를 발간일자와 견주어 늦은 날수와 빠진 곳을 셉니다. 송부 공문이 실제로 접수됐는지는 알 수 없습니다.": "Article 22 of the Public Records Management Act and Article 55 of its Enforcement Decree require a publication to reach the records centre (or special records centre), the permanent records authority and the central records authority before 15 days have passed since issue. This tool compares the three deposit dates with the issue date and counts the days late and the missing places. It cannot tell whether a deposit letter actually arrived.",
"가장 낮은 행": "lowest row",
"간행물": "Publications",
"간행물 발간 대장": "Publication ledger",
"간행물 발간 대장에서 발간등록번호 구성·발간주기 기호·ISBN/ISSN·발간 뒤 15일 안의 세 곳 송부·기재 항목을 여덟 신호로 판정하고, 어긋난 행과 늦은 송부를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a publication ledger on the four-part registration number, the frequency code, ISBN/ISSN, the three deposits within 15 days of issue and the recorded fields, and points at the rows that are wrong. It neither stores nor sends the ledger.",
"간행물 발간 대장을 그대로 넣으면 행마다 여덟 신호 — 발간등록번호 네 마디 구성, 발간주기 구분기호, 번호의 고유·계속 사용, ISBN·ISSN 체크섬, 발간 뒤 15일 안의 세 곳 송부, 기재 항목, 표기 명칭, 일자 — 를 견주어 어느 간행물의 번호와 송부가 어긋났는지 가려냅니다. 어긋난 행 번호와 늦은 날수를 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the publication ledger as it is: for each row Colophon compares eight signals — the four parts of the registration number, the frequency code, whether a serial keeps its first number, the ISBN/ISSN checksum, the three deposits within 15 days of issue, the recorded fields, the label name and the dates — and shows which publication's number or deposit is wrong. The row numbers and the days late are written beside it, with an order to fix them. The ledger is neither stored nor sent.",
"간행물 발간등록 판정": "Publication registration check",
"규칙": "Rules",
"기록관리 업무 편람": "Records management handbook",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"단행본": "Monographs",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger input",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"등록됐는가": "on the register",
"막대 하나가 간행물 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 행부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one publication and its length is that row's score. Fixing the lowest rows first raises the whole ledger fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 간행물명, 발간기관, 발간부서, 발간일자, 발간등록번호, 발간주기, ISBN/ISSN, 쪽수, 표기명칭, 송부 기록관, 송부 영구기록물관리기관, 송부 중앙기록물관리기관. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — title, publisher, department, issue date, registration number, frequency, ISBN/ISSN, pages, label, deposit to the records centre, deposit to the permanent archive, deposit to the central archive. Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 간행물마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 송부일자 한 열만 있어도 세 곳에 같은 날 송부한 것으로 보며, 송부처를 따로 적으면 곳마다 견줍니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per publication is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. A single deposit-date column is read as the same day for all three places; separate columns are compared place by place. The ledger is read in the browser only.",
"명칭·일자": "label & date",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(행 수, 발간주기 구성, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 발간등록을 대신하지 않고, 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — row count, frequency mix, the rules applied and their source. This report does not replace registration; it leaves the evidence to bring to a review meeting.",
"문제 유형 필터": "Filter by problem type",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발간 대장을 그대로 넣으세요": "Paste the publication ledger as it is",
"발간등록 정합 점수": "Registration compliance score",
"발간등록번호": "Registration number",
"발간등록번호는 네 마디다": "The registration number has four parts",
"발간주기": "Frequency",
"발간한 간행물은": "Is every publication",
"발감등록번호는 네 마디다": "The registration number has four parts",
"발견한 것": "What was found",
"버전": "Version",
"번호": "Numbers",
"번호 구성": "Number format",
"번호와 식별번호": "Numbers and identifiers",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 간행물입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented publication from an invented institution.",
"비우기": "Clear",
"사용 안내": "User guide",
"송부": "Deposit",
"송부 기한": "deposit deadline",
"송부 적시": "deposits on time",
"송부는 발간 뒤 15일, 세 곳": "Deposits within 15 days, to three places",
"송부처": "deposit places",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"식별번호": "Identifiers",
"심각도 필터": "Filter by severity",
"어느 간행물부터 손볼까": "Which publication to fix first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"연속간행물": "Serials",
"영구기록물관리기관 기호(2자리) - 발행기관 기관코드(7자리) - 등록일련번호(6자리) - 발간주기 구분기호(2자리)로 봅니다. 마지막 두 자리는 01 단행본부터 15 4년간까지의 주기 기호이며, 대장에 적은 발간주기와 같은지도 견줍니다. 연속간행물은 최초에 부여받은 번호를 계속 쓰므로, 같은 제목·같은 주기의 행이 다른 번호를 쓰면 지적합니다.": "It is read as permanent records authority code (2 digits) – issuing body code (7) – serial (6) – frequency code (2). The last two digits run from 01 monograph to 15 every four years, and are compared with the frequency written in the ledger. A serial keeps the number it was first given, so rows with the same title and frequency carrying different numbers are flagged.",
"옛 번호": "old number",
"이 대장은 등록 요건을 갖췄나": "Does this ledger meet the registration rules",
"이 도구는 대장에 적힌 값만 봅니다. 표지·판권면에 실제로 찍힌 글자와 위치, 발간등록번호를 부여받은 이력, 송부 공문의 접수 여부, 비밀 간행물의 예외는 확인하지 못합니다. 기관의 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see what is printed on the cover or imprint page, where, the history of the number's issue, whether a deposit letter arrived, or the exception for classified publications. When an institution's own guidance differs, follow that guidance.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(표지에 실제로 찍힌 글자, 발간등록번호를 부여받은 이력, 송부 공문의 접수 여부)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: what is actually printed on the cover, the history of the number's issue, and whether a deposit letter arrived.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged rows move.",
"주기 기호": "Frequency code",
"주요 섹션": "Main sections",
"중복": "duplicate",
"지적 17건": "17 findings",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛공원관리공단 2025년 대장": "Sample · Hanbit Park Management Corporation, 2025 ledger",
"표본 — 등록 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
"표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
"표본 발간 대장 판정 요약": "Sample ledger verdict summary",
"할 일": "To do",
"행 평균": "row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Colophon — is this publication on the register";
  var META_EN = {"og:locale": "en_US", "og:title": "Is this publication on the register", "og:description": "Paste a publication ledger and Colophon checks the four-part registration number, the frequency code, ISBN/ISSN checksums, the three deposits within 15 days of issue, the recorded fields and the label name — with the rows that are wrong. The ledger is never sent.", "twitter:title": "Colophon — is this publication on the register", "twitter:description": "Registration numbers, frequency codes, ISSN and deposit deadlines on one screen. In the browser only.", "description": "Judge a publication ledger on the four-part registration number, the frequency code, ISBN/ISSN, the three deposits within 15 days of issue, the recorded fields and the label name, and see which rows are wrong. The ledger never leaves the browser."};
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
