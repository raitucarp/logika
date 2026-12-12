import React from "react";
import Link from "next/link";
import {
  PiCodeBold,
  PiCoffeeDuotone,
  PiArrowSquareOutBold,
  PiHeartDuotone,
  PiArrowRightBold,
} from "react-icons/pi";

const SAWERIA_QR_URL =
  "https://saweria.co/widgets/qr?streamKey=5bb3165606b2e19bad39357e2deefcbe";

export function CreatorSupportGrid() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="h-14 w-14 rounded-2xl flex items-center justify-center font-display font-bold text-xl text-white shrink-0 shadow-sm"
              style={{ background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))" }}
            >
              RC
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold">@raitucarp</h2>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)", color: "var(--accent-secondary)" }}
                >
                  <PiCodeBold className="h-3.5 w-3.5" /> Full Stack Developer
                </span>
              </div>
              <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                Kreator & Pengembang · logika.raitucarp.name
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            <p>
              Halo! Saya <strong>@raitucarp</strong>, seorang <strong>developer full stack</strong> yang gemar membangun aplikasi web, antarmuka interaktif, eksperimen visual, dan sistem perangkat lunak dari sisi antarmuka hingga arsitektur belakang layar.
            </p>
            <p>
              Proyek <strong>Logika</strong> ini adalah bagian dari pembangunan karya dan portofolio saya—sebuah eksplorasi tentang bagaimana topik abstrak seperti logika formal dan teori himpunan dapat diterjemahkan menjadi pengalaman baca, permainan 3D, cerita sastra, animasi visual, dan pohon kemahiran yang menyenangkan bagi pembaca awam di Indonesia.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
          <a
            href="https://github.com/raitucarp"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            GitHub @raitucarp <PiArrowSquareOutBold className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://github.com/raitucarp/logika"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            Repositori Proyek <PiArrowSquareOutBold className="h-3.5 w-3.5" />
          </a>
          <Link href="/jelajah" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold" style={{ color: "var(--accent-secondary)" }}>
            Jelajahi Materi <PiArrowRightBold className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="lg:col-span-5 paper-card rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center justify-between gap-4">
        <div className="space-y-1.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)", color: "var(--accent-gold)" }}
          >
            <PiCoffeeDuotone className="h-3.5 w-3.5" /> Dukung Karya @raitucarp
          </span>
          <h2 className="font-display text-xl font-bold">Traktir Kopi via Saweria</h2>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Jika proyek ini bermanfaat atau menginspirasi, Anda dapat memindai kode QR di bawah ini untuk mendukung pengembangan bab-bab berikutnya.
          </p>
        </div>

        <div className="w-full max-w-[290px] rounded-2xl overflow-hidden shadow-inner bg-white p-2 border" style={{ borderColor: "var(--border-strong)" }}>
          <iframe src={SAWERIA_QR_URL} title="QR Code Saweria untuk @raitucarp" className="w-full h-[300px] border-0 rounded-xl" loading="lazy" referrerPolicy="no-referrer" />
        </div>

        <a href={SAWERIA_QR_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline" style={{ color: "var(--accent-primary)" }}>
          <PiHeartDuotone className="h-4 w-4" /> Buka halaman QR Saweria secara langsung
          <PiArrowSquareOutBold className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
