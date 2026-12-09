#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Colophon 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Colophon — is this publication on the register",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Is this publication on the register",
        "og:description": "Paste a publication ledger and Colophon checks the four-part registration number, the frequency code, ISBN/ISSN checksums, the three deposits within 15 days of issue, the recorded fields and the label name — with the rows that are wrong. The ledger is never sent.",
        "twitter:title": "Colophon — is this publication on the register",
        "twitter:description": "Registration numbers, frequency codes, ISSN and deposit deadlines on one screen. In the browser only.",
        "description": "Judge a publication ledger on the four-part registration number, the frequency code, ISBN/ISSN, the three deposits within 15 days of issue, the recorded fields and the label name, and see which rows are wrong. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Colophon 홈": "Colophon home",
    "간행물 발간등록 판정": "Publication registration check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "간행물": "Publications",
    "번호": "Numbers",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "대장 넣기로 바로 가기": "Skip to the ledger input",
    # ── 히어로 ───────────────────────────────────────────────────
    "발간한 간행물은": "Is every publication",
    "등록됐는가": "on the register",
    "간행물 발간 대장을 그대로 넣으면 행마다 여덟 신호 — 발간등록번호 네 마디 구성, 발간주기 구분기호, 번호의 고유·계속 사용, ISBN·ISSN 체크섬, 발간 뒤 15일 안의 세 곳 송부, 기재 항목, 표기 명칭, 일자 — 를 견주어 어느 간행물의 번호와 송부가 어긋났는지 가려냅니다. 어긋난 행 번호와 늦은 날수를 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the publication ledger as it is: for each row Colophon compares eight signals — the four parts of the registration number, the frequency code, whether a serial keeps its first number, the ISBN/ISSN checksum, the three deposits within 15 days of issue, the recorded fields, the label name and the dates — and shows which publication's number or deposit is wrong. The row numbers and the days late are written beside it, with an order to fix them. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "15일": "15 days",
    "송부 기한": "deposit deadline",
    "3곳": "3 places",
    "송부처": "deposit places",
    "전송": "sent",
    "표본 · 한빛공원관리공단 2025년 대장": "Sample · Hanbit Park Management Corporation, 2025 ledger",
    "12행 · 12열": "12 rows · 12 columns",
    "지적 17건": "17 findings",
    "번호 구성": "Number format",
    "주기 기호": "Frequency code",
    "식별번호": "Identifiers",
    "2025년 업무계획": "Work plan for 2025",
    "옛 번호": "old number",
    "2025년 하반기 업무계획": "Work plan, second half 2025",
    "중복": "duplicate",
    "기록관리 업무 편람": "Records management handbook",
    "명칭·일자": "label & date",
    "단행본": "Monographs",
    "연속간행물": "Serials",
    "송부 적시": "deposits on time",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "발간 대장을 그대로 넣으세요": "Paste the publication ledger as it is",
    "머리글 한 줄과 간행물마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 송부일자 한 열만 있어도 세 곳에 같은 날 송부한 것으로 보며, 송부처를 따로 적으면 곳마다 견줍니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per publication is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. A single deposit-date column is read as the same day for all three places; separate columns are compared place by place. The ledger is read in the browser only.",
    "간행물 발간 대장": "Publication ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
    "표본 — 등록 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 간행물명, 발간기관, 발간부서, 발간일자, 발간등록번호, 발간주기, ISBN/ISSN, 쪽수, 표기명칭, 송부 기록관, 송부 영구기록물관리기관, 송부 중앙기록물관리기관. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — title, publisher, department, issue date, registration number, frequency, ISBN/ISSN, pages, label, deposit to the records centre, deposit to the permanent archive, deposit to the central archive. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 등록 요건을 갖췄나": "Does this ledger meet the registration rules",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(표지에 실제로 찍힌 글자, 발간등록번호를 부여받은 이력, 송부 공문의 접수 여부)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: what is actually printed on the cover, the history of the number's issue, and whether a deposit letter arrived.",
    "발간등록 정합 점수": "Registration compliance score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Filter by severity",
    # ── 03 간행물 ────────────────────────────────────────────────
    "03 — 간행물": "03 — Publications",
    "어느 간행물부터 손볼까": "Which publication to fix first",
    "막대 하나가 간행물 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 행부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one publication and its length is that row's score. Fixing the lowest rows first raises the whole ledger fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "행 평균": "row average",
    "가장 낮은 행": "lowest row",
    "90점 미만": "under 90",
    "번호와 식별번호": "Numbers and identifiers",
    "문제 유형 필터": "Filter by problem type",
    "송부": "Deposit",
    "발간주기": "Frequency",
    "발간등록번호": "Registration number",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged rows move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(행 수, 발간주기 구성, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 발간등록을 대신하지 않고, 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — row count, frequency mix, the rules applied and their source. This report does not replace registration; it leaves the evidence to bring to a review meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "발감등록번호는 네 마디다": "The registration number has four parts",
    "발간등록번호는 네 마디다": "The registration number has four parts",
    "영구기록물관리기관 기호(2자리) - 발행기관 기관코드(7자리) - 등록일련번호(6자리) - 발간주기 구분기호(2자리)로 봅니다. 마지막 두 자리는 01 단행본부터 15 4년간까지의 주기 기호이며, 대장에 적은 발간주기와 같은지도 견줍니다. 연속간행물은 최초에 부여받은 번호를 계속 쓰므로, 같은 제목·같은 주기의 행이 다른 번호를 쓰면 지적합니다.": "It is read as permanent records authority code (2 digits) – issuing body code (7) – serial (6) – frequency code (2). The last two digits run from 01 monograph to 15 every four years, and are compared with the frequency written in the ledger. A serial keeps the number it was first given, so rows with the same title and frequency carrying different numbers are flagged.",
    "송부는 발간 뒤 15일, 세 곳": "Deposits within 15 days, to three places",
    "「공공기록물 관리에 관한 법률」 제22조와 같은 법 시행령 제55조는 간행물을 발간한 뒤 15일이 지나기 전까지 관할 기록관(또는 특수기록관), 영구기록물관리기관, 중앙기록물관리기관에 보내도록 합니다. 이 도구는 세 곳의 송부일자를 발간일자와 견주어 늦은 날수와 빠진 곳을 셉니다. 송부 공문이 실제로 접수됐는지는 알 수 없습니다.": "Article 22 of the Public Records Management Act and Article 55 of its Enforcement Decree require a publication to reach the records centre (or special records centre), the permanent records authority and the central records authority before 15 days have passed since issue. This tool compares the three deposit dates with the issue date and counts the days late and the missing places. It cannot tell whether a deposit letter actually arrived.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 간행물입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented publication from an invented institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 표지·판권면에 실제로 찍힌 글자와 위치, 발간등록번호를 부여받은 이력, 송부 공문의 접수 여부, 비밀 간행물의 예외는 확인하지 못합니다. 기관의 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see what is printed on the cover or imprint page, where, the history of the number's issue, whether a deposit letter arrived, or the exception for classified publications. When an institution's own guidance differs, follow that guidance.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "간행물 발간 대장에서 발간등록번호 구성·발간주기 기호·ISBN/ISSN·발간 뒤 15일 안의 세 곳 송부·기재 항목을 여덟 신호로 판정하고, 어긋난 행과 늦은 송부를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a publication ledger on the four-part registration number, the frequency code, ISBN/ISSN, the three deposits within 15 days of issue and the recorded fields, and points at the rows that are wrong. It neither stores nor sends the ledger.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 발간 대장 판정 요약": "Sample ledger verdict summary",
    "여덟 신호 가운데 넷": "Four of the eight signals",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
