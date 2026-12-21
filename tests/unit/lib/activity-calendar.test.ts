import { flatten, last, map } from "lodash-es";
import { afterEach, describe, expect, it } from "vitest";
import {
  dailyTotalsOf,
  daysMovedByKey,
  lastDateOfYear,
  levelOf,
  localDateOf,
  type CalendarDay,
  studyCalendarOf,
  yearsWithStudy,
} from "@/lib/gamification/activity-calendar";

const readDate = ({ date }: CalendarDay) => date;

describe("kalender belajar", () => {
  const originalZone = process.env.TZ;
  const restoreZone = () => {
    process.env.TZ = originalZone;
  };
  afterEach(restoreZone);

  it("menghitung hari menurut tanggal perangkat, juga di dekat tengah malam", () => {
    const lateEvening = new Date(2026, 11, 20, 23, 30);
    const justAfterMidnight = new Date(2026, 11, 21, 0, 10);
    expect(localDateOf(lateEvening)).toBe("2026-12-20");
    expect(localDateOf(justAfterMidnight)).toBe("2026-12-21");
    const pages = [{ completedAt: lateEvening.toISOString() }, { completedAt: justAfterMidnight.toISOString() }];
    const totals = dailyTotalsOf(pages, [{ xp: 30, createdAt: lateEvening.toISOString() }]);
    expect(totals.get("2026-12-20")).toEqual({ formats: 1, points: 30 });
    expect(totals.get("2026-12-21")).toEqual({ formats: 1, points: 0 });
  });

  it("memakai zona waktu perangkat: satu saat yang sama jatuh di tanggal berbeda", () => {
    const moment = "2026-12-20T20:00:00.000Z";
    process.env.TZ = "Asia/Jakarta";
    const jakartaTotals = dailyTotalsOf([{ completedAt: moment }], []);
    process.env.TZ = "America/Los_Angeles";
    const losAngelesTotals = dailyTotalsOf([{ completedAt: moment }], []);
    expect([...jakartaTotals.keys()]).toEqual(["2026-12-21"]);
    expect([...losAngelesTotals.keys()]).toEqual(["2026-12-20"]);
  });

  it("menyusun 53 minggu dari Senin, berakhir pada hari terakhir", () => {
    const calendar = studyCalendarOf("2026-12-20", new Map());
    expect(calendar.weeks).toHaveLength(53);
    expect(new Date(2026, 11, 20).getDay()).toBe(0);
    expect(last(calendar.weeks)).toHaveLength(7);
    const firstDay = calendar.weeks[0][0].date;
    const [year, month, day] = map(firstDay.split("-"), Number);
    expect(new Date(year, month - 1, day).getDay()).toBe(1);
    expect(last(flatten(calendar.weeks))?.date).toBe("2026-12-20");
    const dates = map(flatten(calendar.weeks), readDate);
    expect(new Set(dates).size).toBe(dates.length);
  });

  it("memotong minggu terakhir di hari ini dan menghitung hari aktif serta rangkaian terpanjang", () => {
    const busy = { formats: 2, points: 40 };
    const totals = new Map([
      ["2026-12-14", busy],
      ["2026-12-15", busy],
      ["2026-12-16", busy],
      ["2026-12-18", busy],
    ]);
    const calendar = studyCalendarOf("2026-12-18", totals);
    expect(last(calendar.weeks)).toHaveLength(5);
    expect(calendar.activeDays).toBe(4);
    expect(calendar.longestRun).toBe(3);
  });

  it("menaikkan warna menurut banyaknya format, dan poin saja tetap terlihat", () => {
    const levelOfFormats = (formats: number) => levelOf({ formats, points: 0 });
    expect(map([0, 1, 2, 3, 4, 7, 12], levelOfFormats)).toEqual([0, 1, 2, 2, 3, 4, 4]);
    expect(levelOf({ formats: 0, points: 15 })).toBe(1);
  });

  it("menawarkan pilihan tahun hanya bila datanya lebih dari setahun", () => {
    const one = { formats: 1, points: 0 };
    expect(yearsWithStudy(new Map([["2026-03-01", one]]))).toEqual([]);
    expect(
      yearsWithStudy(
        new Map([
          ["2025-03-01", one],
          ["2026-03-01", one],
        ])
      )
    ).toEqual([2026, 2025]);
    expect(lastDateOfYear(2025, "2026-12-20")).toBe("2025-12-31");
    expect(lastDateOfYear(2026, "2026-12-20")).toBe("2026-12-20");
  });

  it("memindahkan pilihan sehari dengan panah atas-bawah dan seminggu dengan kiri-kanan", () => {
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"];
    expect(map(keys, daysMovedByKey)).toEqual([-1, 1, -7, 7, null]);
  });
});
