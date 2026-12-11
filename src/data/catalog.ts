export type FormatSlug =
  | "landing"
  | "interaktif"
  | "cerpen"
  | "fabel"
  | "puisi"
  | "ayat"
  | "sokrates"
  | "utas"
  | "aforisme"
  | "kesadaran"
  | "lagu"
  | "rakit"
  | "imajinasi"
  | "animasi"
  | "faq"
  | "pelajari";

export interface FormatDefinition {
  index: number;
  slug: FormatSlug;
  title: string;
  shortTitle: string;
  description: string;
  xp: number;
  minutes: number;
  category: "Pengantar" | "Kisah" | "Renungan" | "Eksperimen" | "Rujukan";
  tone: string;
  icon: string;
  gradient: string;
}

export const FORMAT_SEQUENCE: FormatDefinition[] = [
  {
    index: 1,
    slug: "landing",
    title: "Pengantar Ringan",
    shortTitle: "Pengantar",
    description: "Mulai dari analogi sehari-hari, cerita singkat, dan gambaran visual yang hangat sebelum masuk ke simbol.",
    xp: 40,
    minutes: 5,
    category: "Pengantar",
    tone: "Hangat & Akrab",
    icon: "Compass",
    gradient: "from-orange-500/15 via-amber-500/10 to-transparent",
  },
  {
    index: 2,
    slug: "interaktif",
    title: "Ruang Main & Simulasi",
    shortTitle: "Ruang Main",
    description: "Coba ubah, acak, dan uji sendiri cara kerja konsepnya lewat permainan langsung yang bisa disentuh.",
    xp: 75,
    minutes: 7,
    category: "Eksperimen",
    tone: "Taktil & Seru",
    icon: "Gamepad2",
    gradient: "from-emerald-500/15 via-teal-500/10 to-transparent",
  },
  {
    index: 3,
    slug: "cerpen",
    title: "Cerita Pendek",
    shortTitle: "Cerpen",
    description: "Ikuti kisah hangat berlatar keseharian di Nusantara, lalu temukan bagaimana alurnya mencerminkan hukum logika.",
    xp: 120,
    minutes: 15,
    category: "Kisah",
    tone: "Sastra Indonesia",
    icon: "BookOpen",
    gradient: "from-amber-600/15 via-orange-400/10 to-transparent",
  },
  {
    index: 4,
    slug: "fabel",
    title: "Dongeng Bergambar",
    shortTitle: "Dongeng Anak",
    description: "Buku cerita bergambar ceria dengan bahasa sederhana untuk anak kecil dan keluarga.",
    xp: 50,
    minutes: 5,
    category: "Kisah",
    tone: "Ceria & Imajinatif",
    icon: "Sparkles",
    gradient: "from-yellow-500/20 via-amber-400/10 to-transparent",
  },
  {
    index: 5,
    slug: "puisi",
    title: "Puisi",
    shortTitle: "Puisi",
    description: "Resapi maknanya pelan-pelan lewat barisan sajak yang tenang dan gambar tinta yang lapang.",
    xp: 45,
    minutes: 4,
    category: "Kisah",
    tone: "Liris & Teduh",
    icon: "Feather",
    gradient: "from-slate-500/15 via-indigo-400/10 to-transparent",
  },
  {
    index: 6,
    slug: "ayat",
    title: "Ayat Renungan",
    shortTitle: "Ayat Renungan",
    description: "Untaian ayat alegoris bernomor yang memandang ketertiban logika dengan rasa takjub dan hening.",
    xp: 45,
    minutes: 4,
    category: "Renungan",
    tone: "Alegoris & Hening",
    icon: "ScrollText",
    gradient: "from-amber-500/15 via-yellow-500/10 to-transparent",
  },
  {
    index: 7,
    slug: "sokrates",
    title: "Bincang Sokrates",
    shortTitle: "Bincang Sokrates",
    description: "Percakapan tanya-jawab tempat Anda ikut memilih tanggapan untuk menguji keyakinan sampai ke akarnya.",
    xp: 65,
    minutes: 6,
    category: "Renungan",
    tone: "Kritis & Mengalir",
    icon: "MessagesSquare",
    gradient: "from-rose-500/15 via-orange-400/10 to-transparent",
  },
  {
    index: 8,
    slug: "utas",
    title: "Utas Santai",
    shortTitle: "Utas Santai",
    description: "Obrolan ringan bergaya linimasa media sosial lengkap dengan sahut-sahutan komentar yang akrab.",
    xp: 35,
    minutes: 4,
    category: "Pengantar",
    tone: "Santai & Akrab",
    icon: "Hash",
    gradient: "from-sky-500/15 via-cyan-400/10 to-transparent",
  },
  {
    index: 9,
    slug: "aforisme",
    title: "Untaian Singkat",
    shortTitle: "Aforisme",
    description: "Kalimat-kalimat pendek yang tajam dan padat untuk merangkum gagasan besar dalam sekali tarik napas.",
    xp: 35,
    minutes: 3,
    category: "Renungan",
    tone: "Padat & Tajam",
    icon: "Quote",
    gradient: "from-violet-500/15 via-purple-400/10 to-transparent",
  },
  {
    index: 10,
    slug: "kesadaran",
    title: "Aliran Pikiran",
    shortTitle: "Aliran Pikiran",
    description: "Catatan batin yang mengalir panjang, mengajak Anda merasakan momen saat sebuah konsep tiba-tiba menjadi jernih.",
    xp: 50,
    minutes: 6,
    category: "Kisah",
    tone: "Mengalir & Dalam",
    icon: "Waves",
    gradient: "from-teal-500/15 via-emerald-400/10 to-transparent",
  },
  {
    index: 11,
    slug: "lagu",
    title: "Lirik & Nada",
    shortTitle: "Lirik Lagu",
    description: "Bait berima yang dinyanyikan bersama iringan akor lembut agar gagasannya mudah melekat di ingatan.",
    xp: 45,
    minutes: 4,
    category: "Kisah",
    tone: "Musikal & Puitis",
    icon: "Music",
    gradient: "from-fuchsia-500/15 via-rose-400/10 to-transparent",
  },
  {
    index: 12,
    slug: "rakit",
    title: "Panduan Rakit",
    shortTitle: "Panduan Rakit",
    description: "Ubah gagasan abstrak menjadi perkakas yang bisa dipasang langkah demi langkah sambil dicentang.",
    xp: 60,
    minutes: 5,
    category: "Eksperimen",
    tone: "Praktis & Runtut",
    icon: "Wrench",
    gradient: "from-amber-500/20 via-yellow-400/10 to-transparent",
  },
  {
    index: 13,
    slug: "imajinasi",
    title: "Bayangan Terpandu",
    shortTitle: "Bayangan Terpandu",
    description: "Sesi membayangkan pelan-pelan secara bertahap agar bentuk gagasannya terasa hidup di benak Anda.",
    xp: 55,
    minutes: 5,
    category: "Renungan",
    tone: "Tenang & Jernih",
    icon: "Eye",
    gradient: "from-emerald-500/15 via-green-400/10 to-transparent",
  },
  {
    index: 14,
    slug: "animasi",
    title: "Animasi Visual",
    shortTitle: "Animasi Visual",
    description: "Saksikan langkah pembuktian dan pergerakan simbol secara berurutan yang bisa diputar, dijeda, dan digeser.",
    xp: 70,
    minutes: 5,
    category: "Eksperimen",
    tone: "Jernih & Presisi",
    icon: "PlayCircle",
    gradient: "from-indigo-500/15 via-blue-400/10 to-transparent",
  },
  {
    index: 15,
    slug: "faq",
    title: "Tanya Jawab",
    shortTitle: "Tanya Jawab",
    description: "Kumpulan pertanyaan yang paling sering muncul—mulai dari rasa penasaran dasar hingga jebakan yang sering mengecoh.",
    xp: 55,
    minutes: 7,
    category: "Rujukan",
    tone: "Tuntas & Rapi",
    icon: "HelpCircle",
    gradient: "from-cyan-500/15 via-sky-400/10 to-transparent",
  },
  {
    index: 16,
    slug: "pelajari",
    title: "Bacaan Lengkap",
    shortTitle: "Bacaan Lengkap",
    description: "Naskah akademik utuh beserta rumus formal dan tautan pustaka asli bagi yang ingin mendalami sampai tuntas.",
    xp: 80,
    minutes: 9,
    category: "Rujukan",
    tone: "Mendalam & Otentik",
    icon: "GraduationCap",
    gradient: "from-stone-500/15 via-amber-500/10 to-transparent",
  },
];

export interface SectionNode {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  originalTitle: string;
  texPath: string;
  githubUrl: string;
  partSlug: string;
  chapterSlug: string;
  status: "live" | "coming-soon";
  summary: string;
  heroImage?: string;
  estimatedTotalXp: number;
  questName: string;
}

export interface ChapterNode {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  partSlug: string;
  status: "live" | "coming-soon";
  description: string;
  sections: SectionNode[];
}

export interface PartNode {
  order: number;
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  realmName: string;
  biome: string;
  description: string;
  status: "live" | "coming-soon";
  chapterCount: number;
  sectionCount: number;
  mapCoords: { x: number; y: number };
  heroImage?: string;
  chapters: ChapterNode[];
}

export const OPENLOGIC_PARTS: PartNode[] = [
  {
    order: 1,
    id: "sfr",
    slug: "teori-himpunan-naif",
    title: "Teori Himpunan Naif",
    originalTitle: "Naïve Set Theory",
    realmName: "Pesisir Himpunan Awal",
    biome: "Teluk Batu Karang & Mercusuar",
    description: "Gerbang pertama menuju penalaran jernih: mengenal kumpulan benda, kesamaan isi, ketercakupan, relasi, fungsi, hingga ukuran ketakhinggaan.",
    status: "live",
    chapterCount: 6,
    sectionCount: 46,
    mapCoords: { x: 15, y: 66 },
    heroImage: "/images/site/part-sfr-hero.webp",
    chapters: [
      {
        id: "sfr-set",
        slug: "himpunan",
        title: "Himpunan",
        originalTitle: "Sets",
        partSlug: "teori-himpunan-naif",
        status: "live",
        description: "Mengenal apa itu himpunan, kesamaan isi, himpunan bagian, himpunan kuasa, operasi gabungan-irisan, hingga paradoks Russell.",
        sections: [
          {
            id: "sfr-set-bas",
            slug: "ekstensionalitas",
            title: "Ekstensionalitas",
            shortTitle: "Ekstensionalitas",
            originalTitle: "Extensionality",
            texPath: "content/sets-functions-relations/sets/basics.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/basics.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "live",
            summary: "Mengapa dua kumpulan dianggap satu dan sama persis semata-mata karena isinya sama—tak peduli urutan, pengulangan, atau cara menyebutnya.",
            heroImage: "/images/ekstensionalitas/hero.webp",
            estimatedTotalXp: 925,
            questName: "Dermaga Kembar Identik",
          },
          {
            id: "sfr-set-sub",
            slug: "himpunan-bagian",
            title: "Himpunan Bagian dan Himpunan Kuasa",
            shortTitle: "Himpunan Bagian & Kuasa",
            originalTitle: "Subsets and Power Sets",
            texPath: "content/sets-functions-relations/sets/subsets.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/subsets.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "live",
            summary: "Membandingkan himpunan lewat relasi 'termuat di dalam', membedakan anggota dan himpunan bagian, serta membangkitkan seluruh kemungkinan dalam Himpunan Kuasa.",
            heroImage: "/images/himpunan-bagian/hero.webp",
            estimatedTotalXp: 925,
            questName: "Menara Delapan Laci",
          },
          {
            id: "sfr-set-imp",
            slug: "himpunan-penting",
            title: "Beberapa Himpunan Penting",
            shortTitle: "Himpunan Penting",
            originalTitle: "Some Important Sets",
            texPath: "content/sets-functions-relations/sets/important-sets.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/important-sets.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "live",
            summary: "Bilangan asli, bulat, rasional, real, biner, untai berhingga, hingga barisan tak hingga sebagai batu bata dunia matematika.",
            heroImage: "/images/himpunan-penting/hero.webp",
            estimatedTotalXp: 925,
            questName: "Lumbung Bilangan",
          },
          {
            id: "sfr-set-uni",
            slug: "gabungan-dan-irisan",
            title: "Gabungan dan Irisan",
            shortTitle: "Gabungan & Irisan",
            originalTitle: "Unions and Intersections",
            texPath: "content/sets-functions-relations/sets/unions-and-intersections.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/unions-and-intersections.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "live",
            summary: "Menyatukan, menyaring titik temu, menggeneralisasi operasi atas keluarga himpunan, dan mengurangkan himpunan lewat selisih.",
            heroImage: "/images/gabungan-dan-irisan/hero.webp",
            estimatedTotalXp: 925,
            questName: "Simpang Dua Sungai",
          },
          {
            id: "sfr-set-pro",
            slug: "pasangan-dan-produk",
            title: "Pasangan Terurut dan Produk Kartesius",
            shortTitle: "Pasangan & Produk",
            originalTitle: "Pairs, Tuples, Cartesian Products",
            texPath: "content/sets-functions-relations/sets/pairs-and-products.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/pairs-and-products.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "coming-soon",
            summary: "Saat urutan kembali penting: pasangan terurut, tupel, dan kisi koordinat.",
            estimatedTotalXp: 925,
            questName: "Jembatan Koordinat",
          },
          {
            id: "sfr-set-rus",
            slug: "paradoks-russell",
            title: "Paradoks Russell",
            shortTitle: "Paradoks Russell",
            originalTitle: "Russell's Paradox",
            texPath: "content/sets-functions-relations/sets/russells-paradox.tex",
            githubUrl: "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/russells-paradox.tex",
            partSlug: "teori-himpunan-naif",
            chapterSlug: "himpunan",
            status: "coming-soon",
            summary: "Retakan dramatis dalam teori himpunan naif: himpunan dari semua himpunan yang tidak memuat dirinya sendiri.",
            estimatedTotalXp: 925,
            questName: "Pusaran Cermin Russell",
          },
        ],
      },
      {
        id: "sfr-rel",
        slug: "relasi",
        title: "Relasi",
        originalTitle: "Relations",
        partSlug: "teori-himpunan-naif",
        status: "coming-soon",
        description: "Menghubungkan objek: refleksif, simetris, transitif, relasi ekuivalensi, dan urutan.",
        sections: [],
      },
      {
        id: "sfr-fun",
        slug: "fungsi",
        title: "Fungsi",
        originalTitle: "Functions",
        partSlug: "teori-himpunan-naif",
        status: "coming-soon",
        description: "Pemetaan injektif, surjektif, bijektif, dan komposisi fungsi.",
        sections: [],
      },
      {
        id: "sfr-siz",
        slug: "ukuran-himpunan",
        title: "Ukuran Himpunan",
        originalTitle: "The Size of Sets",
        partSlug: "teori-himpunan-naif",
        status: "coming-soon",
        description: "Kardinalitas, keterhitungan, argumen diagonal Cantor, dan teorema Cantor.",
        sections: [],
      },
      {
        id: "sfr-ari",
        slug: "aritmetisasi",
        title: "Aritmetisasi",
        originalTitle: "Arithmetization",
        partSlug: "teori-himpunan-naif",
        status: "coming-soon",
        description: "Membangun sistem bilangan dari himpunan dasar.",
        sections: [],
      },
      {
        id: "sfr-inf",
        slug: "ketakhinggaan",
        title: "Ketakhinggaan",
        originalTitle: "Infinite",
        partSlug: "teori-himpunan-naif",
        status: "coming-soon",
        description: "Menjelajahi tingkat-tingkat ketakhinggaan dan hotel Hilbert.",
        sections: [],
      },
    ],
  },
  {
    order: 2,
    id: "prop",
    slug: "logika-proposisional",
    title: "Logika Proposisional",
    originalTitle: "Propositional Logic",
    realmName: "Semenanjung Proposisi",
    biome: "Mercusuar Benar-Salah",
    description: "Sintaks, tabel kebenaran, deduksi alami, dan kelengkapan logika pernyataan.",
    status: "coming-soon",
    chapterCount: 7,
    sectionCount: 75,
    mapCoords: { x: 24, y: 54 },
    chapters: [],
  },
  {
    order: 3,
    id: "fol",
    slug: "logika-orde-pertama",
    title: "Logika Orde Pertama",
    originalTitle: "First-order Logic",
    realmName: "Dataran Kuantor",
    biome: "Lembah Predikat & Struktur",
    description: "Bahasa kuantor ∀ dan ∃, struktur semantik, deduksi, dan teorema kelengkapan.",
    status: "coming-soon",
    chapterCount: 11,
    sectionCount: 107,
    mapCoords: { x: 37, y: 38 },
    chapters: [],
  },
  {
    order: 4,
    id: "mod",
    slug: "teori-model",
    title: "Teori Model",
    originalTitle: "Model Theory",
    realmName: "Menara Observatorium",
    biome: "Puncak Kaca & Semesta Paralel",
    description: "Teorema Löwenheim-Skolem, isomorfisma, model non-standar, dan interpolasi.",
    status: "coming-soon",
    chapterCount: 4,
    sectionCount: 22,
    mapCoords: { x: 47, y: 24 },
    chapters: [],
  },
  {
    order: 5,
    id: "cmp",
    slug: "komputabilitas",
    title: "Komputabilitas",
    originalTitle: "Computability",
    realmName: "Bengkel Rekursif",
    biome: "Kincir Air & Roda Gigi",
    description: "Fungsi rekursif primitif, fungsi parsial rekursif, dan batas apa yang dapat dihitung.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 41,
    mapCoords: { x: 52, y: 54 },
    chapters: [],
  },
  {
    order: 6,
    id: "tur",
    slug: "mesin-turing",
    title: "Mesin Turing",
    originalTitle: "Turing Machines",
    realmName: "Benteng Pita Tak Berujung",
    biome: "Rel Mekanik & Menara Berhenti",
    description: "Mesin pita simbolik, masalah berhenti, dan batas keterputusan.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 19,
    mapCoords: { x: 63, y: 64 },
    chapters: [],
  },
  {
    order: 7,
    id: "inc",
    slug: "ketidaklengkapan",
    title: "Ketidaklengkapan",
    originalTitle: "Incompleteness",
    realmName: "Ngarai Gödel",
    biome: "Labirin Cermin Diri",
    description: "Pengodean Gödel dan dua Teorema Ketidaklengkapan yang mengguncang fondasi matematika.",
    status: "coming-soon",
    chapterCount: 5,
    sectionCount: 42,
    mapCoords: { x: 74, y: 50 },
    chapters: [],
  },
  {
    order: 8,
    id: "sol",
    slug: "logika-orde-kedua",
    title: "Logika Orde Kedua",
    originalTitle: "Second-order Logic",
    realmName: "Tebing Kuantor Tinggi",
    biome: "Jembatan Awan & Kategori",
    description: "Mengkuantifikasi himpunan dan relasi itu sendiri.",
    status: "coming-soon",
    chapterCount: 3,
    sectionCount: 15,
    mapCoords: { x: 58, y: 20 },
    chapters: [],
  },
  {
    order: 9,
    id: "lam",
    slug: "kalkulus-lambda",
    title: "Kalkulus Lambda",
    originalTitle: "The Lambda Calculus",
    realmName: "Pulau Abstraksi",
    biome: "Sungai Reduksi Beta",
    description: "Dunia tempat segala sesuatu adalah fungsi.",
    status: "coming-soon",
    chapterCount: 4,
    sectionCount: 38,
    mapCoords: { x: 66, y: 31 },
    chapters: [],
  },
  {
    order: 10,
    id: "mvl",
    slug: "logika-banyak-nilai",
    title: "Logika Banyak Nilai",
    originalTitle: "Many-valued Logic",
    realmName: "Teluk Spektrum",
    biome: "Pantai Kabut & Prisma",
    description: "Melampaui biner benar-salah menuju nilai kebenaran bertingkat.",
    status: "coming-soon",
    chapterCount: 4,
    sectionCount: 19,
    mapCoords: { x: 26, y: 74 },
    chapters: [],
  },
  {
    order: 11,
    id: "nml",
    slug: "logika-modal-normal",
    title: "Logika Modal Normal",
    originalTitle: "Normal Modal Logics",
    realmName: "Gugusan Dunia Mungkin",
    biome: "Kepulauan Kripke",
    description: "Niscaya dan mungkin: perjalanan antar dunia yang saling terhubung.",
    status: "coming-soon",
    chapterCount: 7,
    sectionCount: 60,
    mapCoords: { x: 45, y: 74 },
    chapters: [],
  },
  {
    order: 12,
    id: "aml",
    slug: "logika-modal-terapan",
    title: "Logika Modal Terapan",
    originalTitle: "Applied Modal Logic",
    realmName: "Menara Waktu",
    biome: "Jam Pasir & Ruang Pengetahuan",
    description: "Logika waktu, pengetahuan, dan kewajiban dalam penalaran sehari-hari.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 13,
    mapCoords: { x: 60, y: 82 },
    chapters: [],
  },
  {
    order: 13,
    id: "int",
    slug: "logika-intuisionistik",
    title: "Logika Intuisionistik",
    originalTitle: "Intuitionistic Logic",
    realmName: "Taman Konstruksi",
    biome: "Teras Batu & Jalan Bukti",
    description: "Kebenaran yang hanya diakui bila dapat dibangun secara nyata.",
    status: "coming-soon",
    chapterCount: 4,
    sectionCount: 20,
    mapCoords: { x: 76, y: 67 },
    chapters: [],
  },
  {
    order: 14,
    id: "ctf",
    slug: "kontrafaktual",
    title: "Logika Kontrafaktual",
    originalTitle: "Counterfactuals",
    realmName: "Tanjung Andai Kata",
    biome: "Cermin Cabang Takdir",
    description: "Menimbang pernyataan 'seandainya hal lain yang terjadi'.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 10,
    mapCoords: { x: 86, y: 58 },
    chapters: [],
  },
  {
    order: 15,
    id: "set",
    slug: "teori-himpunan-aksiomatik",
    title: "Teori Himpunan Aksiomatik",
    originalTitle: "Set Theory",
    realmName: "Benteng Aksioma",
    biome: "Piramida Kumulatif",
    description: "Aksioma ketat untuk menyembuhkan paradoks dan menata semesta himpunan.",
    status: "coming-soon",
    chapterCount: 9,
    sectionCount: 62,
    mapCoords: { x: 22, y: 28 },
    chapters: [],
  },
  {
    order: 16,
    id: "prf",
    slug: "teori-pembuktian",
    title: "Teori Pembuktian",
    originalTitle: "Proof Theory",
    realmName: "Katedral Deduksi",
    biome: "Pohon Bukti & Lengkungan Batu",
    description: "Mempelajari bentuk dan keindahan pembuktian itu sendiri.",
    status: "coming-soon",
    chapterCount: 5,
    sectionCount: 35,
    mapCoords: { x: 84, y: 36 },
    chapters: [],
  },
  {
    order: 17,
    id: "mth",
    slug: "metode-pembuktian",
    title: "Metode Pembuktian",
    originalTitle: "Methods",
    realmName: "Padepokan Induksi",
    biome: "Tangga Batu & Latihan",
    description: "Seni menyusun argumen yang jernih, induksi, dan pembuktian kontradiksi.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 16,
    mapCoords: { x: 11, y: 38 },
    chapters: [],
  },
  {
    order: 18,
    id: "his",
    slug: "sejarah-logika",
    title: "Sejarah Logika",
    originalTitle: "History",
    realmName: "Arsip Para Perintis",
    biome: "Dermaga Biografi",
    description: "Kisah hidup para pemikir besar yang menyusun bahasa penalaran modern.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 17,
    mapCoords: { x: 85, y: 18 },
    chapters: [],
  },
  {
    order: 19,
    id: "ref",
    slug: "referensi-notasi",
    title: "Glosarium & Simbol",
    originalTitle: "Reference",
    realmName: "Mercusuar Simbol",
    biome: "Pulau Kamus",
    description: "Daftar ringkas simbol dan istilah agar tidak pernah tersesat.",
    status: "coming-soon",
    chapterCount: 2,
    sectionCount: 2,
    mapCoords: { x: 87, y: 82 },
    chapters: [],
  },
];

export function getLiveSections(): SectionNode[] {
  const result: SectionNode[] = [];
  for (const part of OPENLOGIC_PARTS) {
    for (const chap of part.chapters) {
      for (const sec of chap.sections) {
        if (sec.status === "live") result.push(sec);
      }
    }
  }
  return result;
}

export function getAllSectionsForDropdown(): {
  partTitle: string;
  chapterTitle: string;
  section: SectionNode;
}[] {
  const items: { partTitle: string; chapterTitle: string; section: SectionNode }[] = [];
  for (const part of OPENLOGIC_PARTS) {
    for (const chap of part.chapters) {
      for (const sec of chap.sections) {
        items.push({
          partTitle: part.title,
          chapterTitle: chap.title,
          section: sec,
        });
      }
    }
  }
  return items;
}

export function getPartBySlug(slug: string): PartNode | undefined {
  return OPENLOGIC_PARTS.find((p) => p.slug === slug);
}

export function getSectionBySlugs(
  partSlug: string,
  chapterSlug: string,
  sectionSlug: string
): { part: PartNode; chapter: ChapterNode; section: SectionNode } | undefined {
  const part = OPENLOGIC_PARTS.find((p) => p.slug === partSlug);
  if (!part) return undefined;
  const chapter = part.chapters.find((c) => c.slug === chapterSlug);
  if (!chapter) return undefined;
  const section = chapter.sections.find((s) => s.slug === sectionSlug);
  if (!section) return undefined;
  return { part, chapter, section };
}

export function getFormatBySlug(slug: string): FormatDefinition | undefined {
  return FORMAT_SEQUENCE.find((f) => f.slug === slug);
}

export function getAdjacentFormats(slug: FormatSlug): {
  prev: FormatDefinition | null;
  next: FormatDefinition | null;
} {
  const idx = FORMAT_SEQUENCE.findIndex((f) => f.slug === slug);
  return {
    prev: idx > 0 ? FORMAT_SEQUENCE[idx - 1] : null,
    next: idx >= 0 && idx < FORMAT_SEQUENCE.length - 1 ? FORMAT_SEQUENCE[idx + 1] : null,
  };
}

export function getSectionUrl(sec: SectionNode, format?: FormatSlug): string {
  const base = `/${sec.partSlug}/${sec.chapterSlug}/${sec.slug}`;
  return format ? `${base}/${format}` : base;
}
