import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseRegno, parseDate, isbn13Check, issnCheck,
  periodOfRow, identKind, gradeOf, toCsv, AXES, PERIODS, DEADLINE_DAYS, VERSION,
} from "../assets/colophon.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"Hanbit Park News, April 2025",Hanbit,2026-04-01', ",")).toEqual([
      "Hanbit Park News, April 2025", "Hanbit", "2026-04-01",
    ]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("간행물명\t발간등록번호\n가\t11-1371000-000031-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].regno).toBe("11-1371000-000031-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("제목,발행일,등록번호\n가,2026-01-02,11-1371000-000031-01");
    expect(t.rows[0].title).toBe("가");
    expect(t.rows[0].issuedRaw).toBe("2026-01-02");
  });
  it("송부일자 한 열을 세 곳에 쓴다", () => {
    const t = parseTable("간행물명,송부일자\n가,2026-01-10");
    expect(t.rows[0].deposits.map((d) => d.raw)).toEqual(["2026-01-10", "2026-01-10", "2026-01-10"]);
  });
});

describe("발간등록번호", () => {
  it("네 마디를 나눈다", () => {
    const p = parseRegno("11-1371000-000031-01");
    expect(p.ok).toBe(true);
    expect(p.agency).toBe("11");
    expect(p.org).toBe("1371000");
    expect(p.serial).toBe("000031");
    expect(p.code).toBe("01");
    expect(p.period.ko).toBe("단행본");
  });
  it("세 마디는 옛 번호로 가른다", () => {
    expect(parseRegno("11-1371000-000021").reason).toBe("old");
  });
  it("일련번호 자릿수가 모자라면 shape", () => {
    expect(parseRegno("11-1371000-0003-01").reason).toBe("serial");
  });
  it("빈 값은 missing", () => {
    expect(parseRegno("").reason).toBe("missing");
  });
  it("주기 기호 이름을 읽는다", () => {
    expect(PERIODS["06"].ko).toBe("월간");
    expect(PERIODS["15"].ko).toBe("4년간");
    expect(Object.keys(PERIODS)).toHaveLength(15);
  });
  it("공백이 섞여도 읽는다", () => {
    expect(parseRegno(" 11-1371000-000031-01 ").ok).toBe(true);
  });
});

describe("ISBN·ISSN", () => {
  it("맞는 ISBN-13", () => {
    expect(isbn13Check("979-11-0000-001-4").ok).toBe(true);
  });
  it("틀린 체크섬", () => {
    expect(isbn13Check("979-11-0000-012-9").reason).toBe("checksum");
  });
  it("자릿수가 모자라면 shape", () => {
    expect(isbn13Check("979-11-0000-01").reason).toBe("shape");
  });
  it("978·979 접두사가 아니면 prefix", () => {
    expect(isbn13Check("9781100000015").ok).toBe(true);
    expect(isbn13Check("1231100000014").reason).toBe("prefix");
  });
  it("맞는 ISSN", () => {
    expect(issnCheck("2799-1237").ok).toBe(true);
  });
  it("틀린 ISSN 기호", () => {
    expect(issnCheck("2799-1246").reason).toBe("checksum");
  });
  it("ISBN·ISSN을 값에서 가려낸다", () => {
    expect(identKind({ ident: "ISBN 979-11-0000-001-4" }).isbn).toContain("979");
    expect(identKind({ ident: "ISSN 2799-1237" }).issn).toContain("2799");
  });
});

describe("날짜", () => {
  it("대시·점·한글 표기를 읽는다", () => {
    expect(parseDate("2026-12-09")).not.toBeNull();
    expect(parseDate("2026.12.09")).not.toBeNull();
    expect(parseDate("2026년 12월 9일")).not.toBeNull();
  });
  it("없는 날짜는 null", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("25. 10. 2.")).toBeNull();
    expect(parseDate("2 October 2025")).toBeNull();
  });
  it("발간주기를 이름으로 읽는다", () => {
    expect(periodOfRow({ periodRaw: "월간" }).code).toBe("06");
    expect(periodOfRow({ periodRaw: "Monthly" }).code).toBe("06");
    expect(periodOfRow({ periodRaw: "격주간" }).code).toBe("04");
    expect(periodOfRow({ periodRaw: "알 수 없음" }).known).toBe(false);
  });
});

describe("표본 판정", () => {
  it("손볼 곳이 많은 대장은 66.0 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(66);
    expect(r.grade).toBe("C");
    expect(r.stats.rows).toBe(12);
    expect(r.stats.books).toBe(8);
    expect(r.stats.serials).toBe(4);
    expect(r.stats.depositUnits).toBe(36);
    expect(r.stats.onTime).toBe(26);
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(66);
  });
  it("갖춘 대장은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.axes.ident).toBe(15);
    expect(r.axes.deposit).toBe(15);
  });
  it("영문 갖춘 대장도 100.0", () => {
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("여덟 축의 합이 점수", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = AXES.reduce((s, a) => s + r.axes[a.key], 0);
    expect(Math.round(sum * 10) / 10).toBe(r.score);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("송부 기한은 15일", () => {
    expect(DEADLINE_DAYS).toBe(15);
  });
  it("옛 번호·중복·체크섬·지연을 모두 찾는다", () => {
    const codes = run(SAMPLE_BAD_KO).findings.map((f) => f.code);
    for (const c of ["regno_old", "dup_book", "isbn_checksum", "issn_checksum", "deposit_late", "deposit_missing", "label_wrong", "date_unparsable", "date_future"]) {
      expect(codes).toContain(c);
    }
  });
  it("연속간행물이 최초 번호를 계속 쓰면 지적하지 않는다", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.findings.map((f) => f.code)).not.toContain("serial_reuse");
    expect(r.findings.map((f) => f.code)).not.toContain("dup_book");
  });
  it("행 점수는 0~100", () => {
    for (const row of run(SAMPLE_BAD_KO).rowScore) {
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeLessThanOrEqual(100);
    }
  });
  it("가장 낮은 행은 첫 행", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.i).toBe(1);
  });
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
});

describe("내보내기", () => {
  it("CSV는 머리글 + 행 수만큼", () => {
    const r = run(SAMPLE_BAD_KO);
    const lines = toCsv(r).trim().split("\n");
    expect(lines).toHaveLength(13);
    expect(lines[0]).toContain("발간등록번호");
  });
  it("쉼표가 든 간행물명을 따옴표로 감싼다", () => {
    const r = run(SAMPLE_BAD_EN);
    expect(toCsv(r, "en")).toContain('"Hanbit Park News, April 2025"');
  });
  it("규칙 날짜와 버전", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(run(SAMPLE_BAD_KO).ruleDate).toBe("2026-12-09");
  });
});
