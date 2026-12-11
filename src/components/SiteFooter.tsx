import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      className="border-t py-12 mt-16"
      style={{
        borderColor: "var(--border-hairline)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <div className="font-display text-xl font-bold">Logika</div>
          <p className="mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Ruang belajar penalaran berbahasa Indonesia yang ramah, interaktif, dan terbuka bagi siapa saja yang ingin berpikir lebih jernih.
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--ink-muted)" }}>
            Jelajah Cepat
          </div>
          <ul className="space-y-2" style={{ color: "var(--ink-secondary)" }}>
            <li>
              <Link href="/peta" className="hover:underline">
                Peta Petualangan
              </Link>
            </li>
            <li>
              <Link href="/jelajah" className="hover:underline">
                Daftar Bab
              </Link>
            </li>
            <li>
              <Link href="/profil" className="hover:underline">
                Pohon Kemahiran & Lencana
              </Link>
            </li>
            <li>
              <Link href="/teori-himpunan-naif/himpunan/ekstensionalitas" className="hover:underline">
                Ekstensionalitas
              </Link>
            </li>
            <li>
              <Link href="/teori-himpunan-naif/himpunan/himpunan-bagian" className="hover:underline">
                Himpunan Bagian dan Himpunan Kuasa
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="hover:underline font-medium" style={{ color: "var(--accent-primary)" }}>
                Tentang @raitucarp & Dukungan
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--ink-muted)" }}>
            Tentang & Sumber Pustaka
          </div>
          <p className="text-xs leading-relaxed mb-2.5" style={{ color: "var(--ink-secondary)" }}>
            Karya & portofolio oleh{" "}
            <Link href="/tentang" className="underline font-semibold" style={{ color: "var(--accent-primary)" }}>
              @raitucarp
            </Link>{" "}
            (Full Stack Developer).
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Sebagian materi diadaptasi ke Bahasa Indonesia dari{" "}
            <a
              href="https://openlogicproject.org/"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Open Logic Project
            </a>{" "}
            (
            <a
              href="https://github.com/OpenLogicProject/OpenLogic/"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              pustaka sumber
            </a>
            ) berlisensi{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              CC BY 4.0
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
