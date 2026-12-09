/*!
 * app.js — Colophon 화면. 셈은 colophon.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, PERIODS, parseRegno, periodOfRow, identKind, VERSION, RULE_DATE, DEADLINE_DAYS } from "./colophon.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const FIELD_NAMES = {
  ko: { title: "간행물명", publisher: "발간기관", dept: "발간부서", issued: "발간일자", pages: "쪽수" },
  en: { title: "title", publisher: "publisher", dept: "department", issued: "issue date", pages: "pages" },
};

const T = {
  ko: {
    ready: (s) => `간행물 ${NF.format(s.stats.rows)}건 · 단행본 ${NF.format(s.stats.books)} · 연속간행물 ${NF.format(s.stats.serials)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 간행물명(또는 발간등록번호) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 표지와 송부 공문을 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    fields: FIELD_NAMES.ko,
    code: {
      regno_missing: { title: () => "발간등록번호가 없습니다", text: (d) => `${NF.format(d.n)}건에 번호가 비어 있습니다. 발간 전에 관할 영구기록물관리기관에서 번호를 부여받으세요.` },
      regno_old: { title: () => "옛 체계의 번호입니다", text: (d) => `${NF.format(d.n)}건이 세 마디입니다. 2000년 이후 발간등록번호는 2-7-6-2 네 마디이므로 새 번호를 부여받아야 합니다.` },
      regno_shape: { title: () => "번호 마디 구성이 어긋났습니다", text: (d) => `${NF.format(d.n)}건이 2-7-6-2 자리에 맞지 않습니다(예: ${d.sample || "0003-01"}). 등록일련번호는 6자리, 주기 기호는 2자리입니다.` },
      period_unknown: { title: () => "발간주기를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건의 발간주기 “${d.sample || "—"}”이 지침의 이름이 아닙니다. 단행본·월간·연간처럼 적으세요.` },
      period_code_unknown: { title: () => "주기 기호가 01~15 밖입니다", text: (d) => `${NF.format(d.n)}건의 마지막 두 자리 ${d.code}가 발간주기 구분기호가 아닙니다.` },
      period_mismatch: { title: () => "주기 기호와 대장의 발간주기가 다릅니다", text: (d) => `${NF.format(d.n)}건에서 대장은 “${d.ledger}”, 번호는 ${d.code} ${d.codeName}입니다. 둘 중 하나가 틀렸습니다.` },
      dup_book: { title: () => "같은 번호를 두 번 썼습니다", text: (d) => `${NF.format(d.n)}건이 같은 발간등록번호를 씁니다. 단행본은 간행물마다 새 번호를 받아야 합니다.` },
      dup_regno: { title: () => "번호가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 번호를 씁니다.` },
      serial_reuse: { title: () => "연속간행물 번호가 바뀌었습니다", text: (d) => `${NF.format(d.n)}건이 처음 번호 ${d.first} 대신 ${d.now}를 씁니다. 연속간행물은 최초 번호를 계속 씁니다(제목·기관·주기가 바뀌면 재신청).` },
      isbn_missing: { title: () => "단행본에 ISBN이 없습니다", text: (d) => `${NF.format(d.n)}건입니다. 단행본은 ISBN-13을 받아 판권면에 적습니다.` },
      isbn_shape: { title: () => "ISBN 자릿수가 맞지 않습니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. ISBN-13은 13자리입니다.` },
      isbn_checksum: { title: () => "ISBN 체크섬이 틀렸습니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 마지막 한 자리가 계산과 다릅니다 — 전사 오류일 수 있습니다.` },
      issn_missing: { title: () => "연속간행물에 ISSN이 없습니다", text: (d) => `${NF.format(d.n)}건입니다. 연속간행물은 ISSN(8자리)을 받아 적습니다.` },
      issn_checksum: { title: () => "ISSN 체크기호가 틀렸습니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 마지막 기호가 계산과 다릅니다.` },
      deposit_missing: { title: () => "송부 기록이 없습니다", text: (d) => `${NF.format(d.n)}건에 ${d.place || "세 곳"} 송부일자가 비어 있습니다. 세 곳 모두에 보내야 합니다.` },
      deposit_late: { title: () => "송부가 15일을 넘겼습니다", text: (d) => `${NF.format(d.n)}건이 ${d.place || "한 곳"}에 ${NF.format(d.days || 0)}일 만에 보냈습니다. 발간 뒤 15일이 지나기 전에 보내야 합니다.` },
      deposit_early: { title: () => "송부일이 발간일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건의 ${d.place || "한 곳"} 송부일이 발간일보다 ${NF.format(d.days || 0)}일 앞입니다. 날짜를 확인하세요.` },
      field_missing: { title: () => "기재 항목이 비었습니다", text: (d) => `${NF.format(d.n)}건에서 ${(d.fields || []).map((f) => FIELD_NAMES.ko[f] || f).join("·")}가 비었습니다.` },
      label_wrong: { title: () => "표기 명칭이 다릅니다", text: (d) => `${NF.format(d.n)}건이 “${d.sample || "—"}”로 적혀 있습니다. “발간등록번호”로만 표기하며, “행정간행물등록번호” 같은 이름은 쓸 수 없습니다.` },
      label_missing: { title: () => "표기 명칭이 비었습니다", text: (d) => `${NF.format(d.n)}건입니다. 표지에 “발간등록번호”라고 쓰고 그 아래 번호를 적습니다.` },
      date_unparsable: { title: () => "발간일자를 읽지 못했습니다", text: (d) => `${NF.format(d.n)}건: “${d.sample || "—"}”. 2026-12-09 또는 2026.12.09 형식으로 적어 주세요.` },
      date_future: { title: () => "발간일자가 미래입니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 오늘 이후 날짜는 대장에 올 수 없습니다.` },
      date_old: { title: () => "발간일자가 2000년 이전입니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 발간등록번호 체계는 2000년 이후 번호입니다.` },
      date_mixed: { title: () => "날짜 형식이 섞였습니다", text: (d) => `대장에 ${(d.styles || []).join("·")} 형식이 섞였습니다. 한 형식으로 맞추세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 표지와 송부 공문을 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      number: "옛 세 마디 번호는 새 체계로 다시 부여받습니다. 등록일련번호 6자리와 주기 기호 2자리를 채웁니다.",
      period: "발간주기 이름과 마지막 두 자리를 맞춥니다(단행본 01, 월간 06, 연간 10).",
      unique: "단행본은 간행물마다 새 번호를, 연속간행물은 최초 번호를 계속 씁니다.",
      ident: "ISBN·ISSN을 판권면에서 그대로 옮기고, 마지막 한 자리를 다시 계산해 확인합니다.",
      deposit: "발간일 + 15일을 넘기지 않도록 세 곳 송부일자를 채웁니다.",
      fields: "간행물명·발간기관·발간부서·발간일자·쪽수를 채웁니다.",
      label: "표지에 “발간등록번호”라고만 적고 그 아래 번호를 씁니다.",
      dates: "날짜를 한 형식(2026-12-09)으로 맞추고 미래 날짜를 고칩니다.",
    },
    report: (r) => [
      `간행물 ${NF.format(r.stats.rows)}건(단행본 ${NF.format(r.stats.books)}·연속간행물 ${NF.format(r.stats.serials)})의 발간등록번호·식별번호·송부 기록을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `발간등록번호 구성이 맞는 행은 ${NF.format(r.stats.numbers)}건, 발간일로부터 ${DEADLINE_DAYS}일 안에 세 곳에 송부된 기록은 ${NF.format(r.stats.onTime)}/${NF.format(r.stats.depositUnits)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "이 도구는 대장에 적힌 값만 봅니다. 표지에 실제로 찍힌 글자와 위치, 번호를 부여받은 이력, 송부 공문의 접수, 비밀 간행물의 예외는 확인하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 제22조·시행령 제55조와 국가기록원 「간행물 발간등록 및 송부지침」입니다.",
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 표의 판정 칸이 “확인”이면 그 행의 번호·식별번호·송부 중 하나가 어긋났습니다.` : "—"),
    band: {
      ready: "그대로 등록·송부해도 되는 대장 — 남은 것은 표지 확인",
      partial: "손볼 행이 있는 대장 — 점수가 낮은 행부터",
      poor: "먼저 고칠 곳이 많은 대장 — 번호와 송부",
    },
    headers: { row: "행", title: "간행물명", period: "발간주기", regno: "발간등록번호", ident: "ISBN·ISSN", deposit: "송부", verdict: "판정" },
    verdict: { ok: "정상", check: "확인", bad: "번호", missing: "없음" },
    kpiWorst: (t, s) => `${t} ${s}`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} publications · ${NF.format(s.stats.books)} monographs · ${NF.format(s.stats.serials)} serials · rules ${s.ruleDate}`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No title (or registration number) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the cover and the deposit letters by eye.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    fields: FIELD_NAMES.en,
    code: {
      regno_missing: { title: () => "No registration number", text: (d) => `${NF.format(d.n)} rows have no number. A number is issued by the permanent records authority before publication.` },
      regno_old: { title: () => "The old three-part number", text: (d) => `${NF.format(d.n)} rows use three parts. Since 2000 the number has four parts, 2-7-6-2, so a new number is needed.` },
      regno_shape: { title: () => "The parts do not fit", text: (d) => `${NF.format(d.n)} rows do not fit 2-7-6-2 (for example ${d.sample || "0003-01"}). The serial is six digits and the frequency code two.` },
      period_unknown: { title: () => "Frequency not recognised", text: (d) => `${NF.format(d.n)} rows use “${d.sample || "—"}”, which is not one of the guidance names. Write Monograph, Monthly, Annual and so on.` },
      period_code_unknown: { title: () => "Frequency code outside 01–15", text: (d) => `${NF.format(d.n)} rows end in ${d.code}, which is not a frequency code.` },
      period_mismatch: { title: () => "Code and ledger frequency differ", text: (d) => `In ${NF.format(d.n)} rows the ledger says “${d.ledgerEn || d.ledger}” and the number says ${d.code} ${d.codeNameEn || d.codeName}. One of the two is wrong.` },
      dup_book: { title: () => "The same number used twice", text: (d) => `${NF.format(d.n)} rows share one registration number. Each monograph needs its own.` },
      dup_regno: { title: () => "Numbers overlap", text: (d) => `${NF.format(d.n)} rows share one number.` },
      serial_reuse: { title: () => "A serial changed its number", text: (d) => `${NF.format(d.n)} rows use ${d.now} instead of the first number ${d.first}. A serial keeps its first number unless the title, publisher or frequency changes.` },
      isbn_missing: { title: () => "A monograph without an ISBN", text: (d) => `${NF.format(d.n)} rows. A monograph carries an ISBN-13 on its imprint page.` },
      isbn_shape: { title: () => "ISBN length is wrong", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. An ISBN-13 has thirteen digits.` },
      isbn_checksum: { title: () => "ISBN checksum fails", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. The last digit does not match the calculation — possibly a transcription error.` },
      issn_missing: { title: () => "A serial without an ISSN", text: (d) => `${NF.format(d.n)} rows. A serial carries an ISSN of eight characters.` },
      issn_checksum: { title: () => "ISSN check character fails", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. The last character does not match the calculation.` },
      deposit_missing: { title: () => "No deposit recorded", text: (d) => `${NF.format(d.n)} rows have no date for the ${d.placeEn || d.place || "three places"}. All three must receive a copy.` },
      deposit_late: { title: () => "Deposit past 15 days", text: (d) => `${NF.format(d.n)} rows reached the ${d.placeEn || d.place || "place"} after ${NF.format(d.days || 0)} days. It must arrive within 15 days of issue.` },
      deposit_early: { title: () => "Deposit before issue", text: (d) => `In ${NF.format(d.n)} rows the ${d.placeEn || d.place || "place"} date is ${NF.format(d.days || 0)} days before the issue date. Check the dates.` },
      field_missing: { title: () => "A recorded field is empty", text: (d) => `${NF.format(d.n)} rows lack ${(d.fields || []).map((f) => FIELD_NAMES.en[f] || f).join(", ")}.` },
      label_wrong: { title: () => "The label name is different", text: (d) => `${NF.format(d.n)} rows say “${d.sample || "—"}”. The label is “Government Publications Registration Number” (GPRN) and no other name.` },
      label_missing: { title: () => "No label name", text: (d) => `${NF.format(d.n)} rows. The cover carries the label and the number beneath it.` },
      date_unparsable: { title: () => "The issue date cannot be read", text: (d) => `${NF.format(d.n)} rows: “${d.sample || "—"}”. Write 2026-12-09 or 2026.12.09.` },
      date_future: { title: () => "The issue date is in the future", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. A date after today cannot be in the ledger.` },
      date_old: { title: () => "Issue date before 2000", text: (d) => `${NF.format(d.n)} rows: ${d.sample || "—"}. The 2000-onward numbering applies.` },
      date_mixed: { title: () => "Date formats are mixed", text: (d) => `The ledger mixes ${(d.styles || []).join(" / ")} formats. Pick one.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the cover and the deposit letters by eye.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      number: "Old three-part numbers are reissued. Fill the six-digit serial and the two-digit frequency code.",
      period: "Match the frequency name and the last two digits (monograph 01, monthly 06, annual 10).",
      unique: "Give each monograph a new number; keep the first number for a serial.",
      ident: "Copy the ISBN or ISSN from the imprint page and recompute the last character.",
      deposit: "Fill the three deposit dates so that none passes issue date + 15 days.",
      fields: "Fill the title, publisher, department, issue date and page count.",
      label: "Print only the official label name, with the number beneath it.",
      dates: "Write dates in one format (2026-12-09) and correct any future date.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} publications (${NF.format(r.stats.books)} monographs, ${NF.format(r.stats.serials)} serials) were judged on registration numbers, identifiers and deposits against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.numbers)} rows carry a well-formed registration number, and ${NF.format(r.stats.onTime)} of ${NF.format(r.stats.depositUnits)} deposits reached their place within ${DEADLINE_DAYS} days of issue.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "This tool sees only the values written in the ledger. It cannot see what is printed on the cover, the history of the number's issue, whether a deposit letter arrived, or the exception for classified publications. The rules follow Article 22 of the Public Records Management Act, Article 55 of its Enforcement Decree and the National Archives' publication registration guidance.",
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. A verdict of “check” means one of the number, identifier or deposit is wrong in that row.` : "—"),
    band: {
      ready: "A ledger fit to register and send — what remains is the cover check",
      partial: "Rows to work on — start with the lowest score",
      poor: "Many places to fix first — numbers and deposits",
    },
    headers: { row: "Row", title: "Publication", period: "Frequency", regno: "Registration no.", ident: "ISBN · ISSN", deposit: "Deposit", verdict: "Verdict" },
    verdict: { ok: "ok", check: "check", bad: "number", missing: "missing" },
    kpiWorst: (t, s) => `${t} ${s}`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function rowVerdict(r, row) {
  const p = parseRegno(row.regno);
  const cat = periodOfRow(row);
  const ident = r.identTable.find((x) => x.i === row.i);
  const dep = r.depositTable.find((x) => x.i === row.i);
  const numberBad = !p.ok || (p.ok && p.period && p.period.ko !== cat.name);
  const identBad = ident && ident.status !== "ok";
  const depBad = !dep || dep.onTime < 3;
  if (numberBad && !identBad && !depBad) return "bad";
  if (identBad && !numberBad && !depBad) return "bad";
  if (numberBad || identBad || depBad) return "check";
  return "ok";
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    const p = parseRegno(row.regno);
    const cat = periodOfRow(row);
    const ident = r.identTable.find((x) => x.i === row.i);
    const dep = r.depositTable.find((x) => x.i === row.i);
    if (codeFilter === "number") return !p.ok || (p.ok && p.period && p.period.ko !== cat.name);
    if (codeFilter === "ident") return ident && ident.status !== "ok";
    return !dep || dep.onTime < 3;
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const p = parseRegno(row.regno);
    const cat = periodOfRow(row);
    const ident = r.identTable.find((x) => x.i === row.i) || {};
    const dep = r.depositTable.find((x) => x.i === row.i) || { onTime: 0 };
    const verdict = rowVerdict(r, row);
    const cells = [
      [EN ? `${row.i}. ${row.title}` : `${row.i}. ${row.title}`, ""],
      [EN ? (PERIODS[cat.code] ? PERIODS[cat.code].en : cat.name || row.periodRaw || "—") : cat.name || row.periodRaw || "—", ""],
      [row.regno || "—", p.ok ? "" : "bad"],
      [row.ident || "—", ident.status === "ok" ? "" : "bad"],
      [`${dep.onTime}/3`, dep.onTime < 3 ? "bad" : ""],
      [t.verdict[verdict], verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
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

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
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

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Publication registration verdict — Colophon" : "간행물 발간등록 판정 — Colophon"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("colophon-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("colophon-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
