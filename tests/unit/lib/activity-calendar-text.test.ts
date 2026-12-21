import { describe, expect, it } from "vitest";
import { studyCalendarOf } from "@/lib/gamification/activity-calendar";
import { WEEKDAY_NAMES, dayDetailOf, monthLabelsOf } from "@/lib/gamification/activity-calendar-text";

describe("kata-kata kalender belajar", () => {
  it("menamai baris dari Senin sampai Minggu dalam Bahasa Indonesia", () => {
    expect(WEEKDAY_NAMES).toEqual(["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]);
  });

  it("merinci satu hari dengan format, poin, dan tanggal lengkap", () => {
    const busyDay = { date: "2026-12-19", formats: 3, points: 1200, level: 2 };
    const quietDay = { date: "2026-12-20", formats: 0, points: 0, level: 0 };
    expect(dayDetailOf(busyDay)).toBe("3 format selesai · 1.200 poin, Sabtu, 19 Desember 2026");
    expect(dayDetailOf(quietDay)).toBe("Belum belajar, Minggu, 20 Desember 2026");
  });

  it("memberi nama bulan hanya pada minggu pertama tiap bulan", () => {
    const labels = monthLabelsOf(studyCalendarOf("2026-12-20", new Map()));
    const named = labels.filter(Boolean);
    expect(labels).toHaveLength(53);
    expect(named.length).toBeGreaterThanOrEqual(12);
    expect(labels[labels.length - 1] === "" || labels[labels.length - 1] === "Des").toBe(true);
  });
});
