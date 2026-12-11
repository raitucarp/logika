import type { TopicContent } from "@/data/topic-schema";
import { HIMPUNAN_BAGIAN_SHORT_STORY } from "./himpunan-bagian-cerpen";

export const HIMPUNAN_BAGIAN_TOPIC: TopicContent = {
  sectionId: "sfr-set-sub",
  slug: "himpunan-bagian",
  partSlug: "teori-himpunan-naif",
  chapterSlug: "himpunan",
  title: "Himpunan Bagian dan Himpunan Kuasa",
  originalTitle: "Subsets and Power Sets",
  texPath: "content/sets-functions-relations/sets/subsets.tex",
  githubUrl:
    "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/subsets.tex",

  concepts: [
    {
      id: "sub-defn",
      kind: "Definisi",
      label: "Himpunan Bagian & Himpunan Bagian Sejati",
      formula: "A \\subseteq B, \\quad A \\not\\subseteq B, \\quad A \\subsetneq B",
      summary:
        "A adalah himpunan bagian dari B (A ⊆ B) jika setiap anggota A juga anggota B. Jika A ⊆ B dan A ≠ B, maka A disebut himpunan bagian sejati (A ⊊ B).",
    },
    {
      id: "sub-ex-1",
      kind: "Contoh",
      label: "Refleksivitas, Himpunan Kosong, dan Contoh Dasar",
      formula: "A \\subseteq A, \\quad \\emptyset \\subseteq A, \\quad \\{a,b\\} \\subseteq \\{a,b,c\\}, \\quad \\{a,b,e\\} \\not\\subseteq \\{a,b,c\\}",
      summary:
        "Setiap himpunan adalah himpunan bagian dirinya sendiri, ∅ himpunan bagian setiap himpunan, dan bilangan genap asli adalah himpunan bagian bilangan asli.",
    },
    {
      id: "sub-ex-2",
      kind: "Contoh",
      label: "Anggota (∈) vs. Himpunan Bagian (⊆)",
      formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\text{dan} \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
      summary:
        "2 adalah anggota bilangan bulat, himpunan genap adalah himpunan bagian bilangan bulat; tetapi satu himpunan dapat sekaligus menjadi anggota DAN himpunan bagian.",
    },
    {
      id: "sub-prop",
      kind: "Proposisi",
      label: "Kesamaan Himpunan sebagai Saling Termuat",
      formula: "A = B \\iff (A \\subseteq B \\land B \\subseteq A)",
      summary:
        "Ekstensionalitas langsung melahirkan proposisi bahwa dua himpunan sama jika dan hanya jika keduanya saling menjadi himpunan bagian.",
    },
    {
      id: "sub-quant",
      kind: "Definisi",
      label: "Kuantor Terbatas (Bounded Quantifiers)",
      formula: "(\\forall x \\in A)\\phi \\equiv \\forall x(x \\in A \\lif \\phi), \\quad (\\exists x \\in A)\\phi \\equiv \\exists x(x \\in A \\land \\phi)",
      summary:
        "Singkatan formal agar definisi himpunan bagian dapat ditulis ringkas sebagai A ⊆ B ↔ (∀x ∈ A) x ∈ B.",
    },
    {
      id: "sub-powerset",
      kind: "Definisi",
      label: "Himpunan Kuasa (Power Set)",
      formula: "\\Pow{A} = \\Setabs{B}{B \\subseteq A}",
      summary:
        "Himpunan yang anggotanya terdiri dari seluruh himpunan bagian dari A, dilambangkan ℘(A).",
    },
    {
      id: "sub-ex-3",
      kind: "Contoh",
      label: "Himpunan Kuasa dari {a, b, c}",
      formula: "\\Pow{\\{a,b,c\\}} = \\{\\emptyset, \\{a\\}, \\{b\\}, \\{c\\}, \\{a,b\\}, \\{b,c\\}, \\{a,c\\}, \\{a,b,c\\}\\}",
      summary:
        "Tiga anggota menghasilkan tepat 2³ = 8 himpunan bagian.",
    },
    {
      id: "sub-probs",
      kind: "Latihan",
      label: "Daftar 16 Subset {a,b,c,d} & Bukti |℘(A)| = 2ⁿ",
      formula: "|A| = n \\implies |\\Pow{A}| = 2^n",
      summary:
        "Mendaftar seluruh 16 himpunan bagian dari {a, b, c, d} dan membuktikan rumus umum 2ⁿ untuk himpunan beranggotakan n objek.",
    },
  ],

  /* 1. LANDING PAGE */
  landing: {
    eyebrow: "Teori Himpunan Naif · Bab 1 · Topik 02",
    headline: "Di Dalam Kotak Ada Kotak: Memahami Himpunan Bagian & Himpunan Kuasa",
    subheadline:
      "Setelah tahu kapan dua kumpulan itu sama, langkah berikutnya adalah membandingkannya: kapan seluruh isi kumpulan kecil termuat rapi di dalam kumpulan besar—dan berapa banyak kombinasi yang bisa kita bangun darinya?",
    heroImage: "/images/himpunan-bagian/hero.webp",
    takeaways: [
      {
        title: "Himpunan bagian (⊆) = semua isi A juga ada di B",
        detail:
          "Seperti daftar warga RT 01 yang seluruhnya pasti tercatat di daftar warga Kelurahan.",
      },
      {
        title: "Himpunan kosong (∅) selalu termuat di mana saja",
        detail:
          "Tanpa perlu syarat rumit, ∅ adalah himpunan bagian dari himpunan apa pun, dan setiap himpunan adalah himpunan bagian dirinya sendiri.",
      },
      {
        title: "Saling termuat = sama persis",
        detail:
          "Jika A ⊆ B dan sekaligus B ⊆ A, maka mustahil ada perbedaan—artinya A = B!",
      },
      {
        title: "Hati-hati membedakan ‘anggota’ (∈) dan ‘himpunan bagian’ (⊆)",
        detail:
          "Satu buah mangga adalah anggota keranjang buah, sedangkan kantong kecil berisi mangga adalah himpunan bagian—tapi kadang keduanya bisa terjadi bersamaan!",
      },
      {
        title: "Himpunan Kuasa ℘(A) = katalog semua kemungkinan pilihan",
        detail:
          "Ia mengumpulkan seluruh himpunan bagian yang mungkin dibuat dari A, mulai dari kosong sampai penuh.",
      },
      {
        title: "Aturan emas lipat dua: n anggota → 2ⁿ himpunan bagian",
        detail:
          "Setiap anggota punya 2 nasib (ikut atau tidak ikut), sehingga 3 anggota menghasilkan 8 subset dan 4 anggota menghasilkan 16 subset.",
      },
    ],
    openingAnecdote: {
      title: "Menu Topping Martabak Manis di Pinggir Jalan",
      body: `Bayangkan Anda berdiri di depan gerobak martabak manis langganan. Di etalase cuma tersisa 3 macam topping: Cokelat (a), Keju (b), dan Kacang (c).

Penjualnya bertanya: “Mau topping apa, Mas? Polosan tanpa topping boleh, satu macam boleh, campur dua boleh, atau komplit tiga-tiganya juga boleh!”

Kalau Anda menuliskan SEMUA kemungkinan pesanan martabak yang mungkin Anda pilih—dari polosan (∅) sampai komplit ({a, b, c})—Anda akan menemukan tepat 8 pilihan. Kumpulan 8 pilihan pesanan itulah yang dalam matematika disebut Himpunan Kuasa (Power Set)!`,
    },
    sections: [
      {
        id: "sec-subset",
        badge: "Definisi 1",
        title: "Himpunan Bagian (⊆) dan Himpunan Bagian Sejati (⊊)",
        analogy:
          "Kolam teratai kecil yang seluruh air dan ikannya berada di dalam batas taman botani besar adalah ‘himpunan bagian’ dari taman botani tersebut.",
        explanation:
          "Jika setiap anggota himpunan A juga merupakan anggota himpunan B, kita katakan A adalah himpunan bagian dari B (A ⊆ B). Jika ada minimal satu anggota A yang gagal masuk B, kita tulis A ⊈ B. Khusus ketika A ⊆ B tetapi A tidak sama dengan B (masih ada sisa anggota di B), kita menyebutnya himpunan bagian sejati (A ⊊ B).",
        formula: "A \\subseteq B \\qquad A \\not\\subseteq B \\qquad A \\subsetneq B",
        formulaCaption:
          "A termuat di B; A tidak termuat di B; dan A termuat ketat (sejati) di B.",
        image: "/images/himpunan-bagian/section-subset.webp",
        imageCaption: "Ruang kecil yang seluruh isinya berada di dalam batas ruang yang lebih luas.",
      },
      {
        id: "sec-elem-vs-sub",
        badge: "Contoh Jebakan Klasik",
        title: "Anggota (∈) vs. Himpunan Bagian (⊆): Kapan Keduanya Terjadi Sekaligus?",
        analogy:
          "Sebuah batu kerikil (0) berbeda dari kantong beludru berisi batu kerikil ({0}). Namun bayangkan sebuah peti harta karun yang berisi DUA hal sekaligus: satu batu kerikil lepas, DAN satu kantong beludru berisi batu kerikil!",
        explanation:
          "Angka 2 adalah anggota bilangan bulat (2 ∈ ℤ), sedangkan himpunan bilangan genap adalah himpunan bagian bilangan bulat. Namun dalam contoh cerdas di Open Logic, perhatikan X = {0, {0}}. Himpunan {0} adalah ANGGOTA dari X karena tertulis langsung di dalamnya, DAN sekaligus HIMPUNAN BAGIAN dari X karena satu-satunya anggota {0} (yaitu 0) juga ada di dalam X!",
        formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\text{dan sekaligus} \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
        formulaCaption:
          "Kasus langka yang membuktikan ∈ dan ⊆ adalah dua relasi berbeda yang bisa terpenuhi bersamaan.",
        image: "/images/himpunan-bagian/section-element-vs-subset.webp",
        imageCaption: "Batu kerikil lepas (0) berdampingan dengan kantong kecil berisi kerikil ({0}).",
      },
      {
        id: "sec-prop-eq",
        badge: "Proposisi & Kuantor Terbatas",
        title: "Dua Himpunan Sama Tepat Ketika Mereka Saling Memuat",
        analogy:
          "Seperti dua neraca kuningan yang seimbang sempurna: semua isi piringan kiri ada di kanan, dan semua isi piringan kanan ada di kiri.",
        explanation:
          "Prinsip Ekstensionalitas memiliki dua arah. Arah pertama tepat merupakan definisi A ⊆ B, dan arah kedua tepat merupakan B ⊆ A. Oleh karena itu lahirlah Proposisi: A = B jika dan hanya jika A ⊆ B dan B ⊆ A. Untuk menulisnya lebih ringkas, kita juga mengenalkan singkatan kuantor terbatas (∀x ∈ A) dan (∃x ∈ A).",
        formula: "A = B \\iff (A \\subseteq B \\land B \\subseteq A) \\qquad A \\subseteq B \\iff (\\forall x \\in A)\\,x \\in B",
        formulaCaption:
          "Untuk setiap x di dalam A, berlaku x juga di dalam B.",
        image: "/images/himpunan-bagian/section-antisymmetry.webp",
        imageCaption: "Keseimbangan dua arah: saling memuat melahirkan kesamaan mutlak.",
      },
      {
        id: "sec-powerset",
        badge: "Definisi 2 & Rumus 2ⁿ",
        title: "Himpunan Kuasa ℘(A): Lemari Seluruh Kemungkinan",
        analogy:
          "Lemari dengan 8 laci untuk 3 benda pusaka (a, b, c): mulai dari laci kosong ∅ sampai laci penuh {a, b, c}.",
        explanation:
          "Himpunan yang berisi SEMUA himpunan bagian dari A disebut Himpunan Kuasa dari A, ditulis ℘(A). Untuk A = {a, b, c}, ada tepat 2³ = 8 himpunan bagian. Mengapa selalu 2ⁿ untuk n elemen? Karena setiap elemen memiliki tepat 2 keputusan independen saat membentuk subset: ikut masuk, atau tidak ikut masuk! Maka untuk {a, b, c, d} (n = 4), ada 2⁴ = 16 himpunan bagian.",
        formula: "\\Pow{A} = \\Setabs{B}{B \\subseteq A} \\qquad |\\Pow{\\{a,b,c\\}}| = 2^3 = 8",
        formulaCaption:
          "Himpunan Kuasa A adalah himpunan semua B sedemikian sehingga B adalah himpunan bagian dari A.",
        image: "/images/himpunan-bagian/section-powerset.webp",
        imageCaption: "Delapan laci kombinatorial yang memetakan seluruh isi ℘({a, b, c}).",
      },
    ],
  },

  /* 2. INTERACTIVE LAB */
  interactive: {
    intro:
      "Putar kisi 3D untuk melihat 8 himpunan bagian dari {a, b, c} yang saling terhubung, bangkitkan sendiri 16 himpunan bagian dari {a, b, c, d}, lalu pecahkan satu teka-teki singkat tentang anggota dan himpunan bagian.",
    guideSummary:
      "Tiga percobaan di bawah membantumu merasakan langsung: (1) hubungan ketercakupan di dalam Himpunan Kuasa, (2) bagaimana setiap satu elemen baru melipatgandakan jumlah kemungkinan menjadi 2ⁿ, dan (3) perbedaan halus antara anggota (∈) dan himpunan bagian (⊆).",
  },

  /* 3. SHORT STORY */
  shortStory: HIMPUNAN_BAGIAN_SHORT_STORY,

  /* 4. FABEL (< 7 TAHUN) */
  fabel: {
    title: "Tikar Kecil di Atas Tikar Besar & Rumah Pohon Delapan Jendela",
    subtitle: "Petualangan Tarsius dan Orangutan mengenal himpunan bagian dan 8 jendela ajaib",
    ageLabel: "Untuk Anak Usia 4–7 Tahun",
    pages: [
      {
        pageNumber: 1,
        title: "Piknik Dua Tikar di Bawah Pohon",
        text: "Si Tarsius kecil menggelar tikar kuning mungil tepat di tengah-tengah tikar merah raksasa milik Kak Orangutan. Semua mainan di atas tikar kuning otomatis ikut berada di atas tikar merah! Itulah namanya ‘Bagian di Dalam’.",
        image: "/images/himpunan-bagian/fabel-1.webp",
        parentTip:
          "Visualisasi paling mudah untuk A ⊆ B: semua yang berada di tikar kecil juga berada di tikar besar.",
      },
      {
        pageNumber: 2,
        title: "Kotak Bambu Bersarang",
        text: "Di atas tunggul berlumut, Tupai membuka kotak bambu bergambar pelangi. Di dalamnya ada kotak lebih kecil, dan di dalamnya lagi ada kotak paling kecil! Kotak besar memuat seluruh isi kotak kecil di dalamnya.",
        image: "/images/himpunan-bagian/fabel-2.webp",
        parentTip:
          "Kenalkan juga bahwa setiap kotak memuat dirinya sendiri (A ⊆ A).",
      },
      {
        pageNumber: 3,
        title: "Kerang Kosong yang Muat di Semua Saku",
        text: "Tarsius membawa sebutir kerang kosong yang mungil. “Karena tidak punya isi apa-apa, si Kosong bisa muat masuk ke dalam saku siapa saja di hutan ini!” kata Tupai sambil tertawa.",
        image: "/images/himpunan-bagian/fabel-3.webp",
        parentTip:
          "Analogi ceria untuk fakta penting bahwa himpunan kosong (∅) adalah himpunan bagian dari himpunan mana pun.",
      },
      {
        pageNumber: 4,
        title: "Teka-Teki Mangga dan Keranjang Mangga",
        text: "Tarsius memiringkan kepalanya yang lucu. “Lihat! Ini SATU buah mangga. Kalau yang di sebelahnya ini adalah KERANJANG MINI berisi satu buah mangga. Beda, kan? Buah itu isi, sedangkan keranjang mini itu kumpulan kecil!”",
        image: "/images/himpunan-bagian/fabel-4.webp",
        parentTip:
          "Membantu anak membedakan antara sebuah objek tunggal (anggota ∈) dan kumpulan kecil yang membungkusnya (himpunan bagian ⊆).",
      },
      {
        pageNumber: 5,
        title: "Rumah Pohon Delapan Jendela",
        text: "Di puncak bukit berdiri rumah pohon dengan 8 jendela bundar bercahaya! Dari 3 harta kecil—daun, bintang, dan beri—setiap jendela memajang kombinasi yang berbeda, termasuk satu jendela tenang yang kosong!",
        image: "/images/himpunan-bagian/fabel-5.webp",
        parentTip:
          "Ini adalah Himpunan Kuasa ℘({daun, bintang, beri}) yang memiliki tepat 8 kemungkinan!",
      },
      {
        pageNumber: 6,
        title: "Lentera yang Selalu Berlipat Dua",
        text: "Malam tiba, dan lentera hutan terbang ke langit sambil berhitung: tanpa harta ada 1, satu harta jadi 2, dua harta jadi 4, tiga harta jadi 8! Setiap satu harta baru selalu melipatgandakan kemungkinan menjadi dua kali lipat!",
        image: "/images/himpunan-bagian/fabel-6.webp",
        parentTip:
          "Mengenalkan pola ajaib 1 → 2 → 4 → 8 (2ⁿ) secara visual dan menyenangkan.",
      },
    ],
    moral:
      "Ketika semua isi kumpulan kecil ada di dalam kumpulan besar, ia adalah Himpunan Bagian—dan setiap satu benda baru selalu menggandakan jumlah kemungkinan kombinasi menjadi dua kali lipat!",
  },

  /* 5. PUISI SASTRA */
  poem: {
    title: "Riak di Dalam Riak",
    subtitle: "Sajak tentang yang termuat, cermin dua arah, dan delapan jendela malam",
    image: "/images/himpunan-bagian/puisi-art.webp",
    stanzas: [
      {
        lines: [
          "Sebutir hujan jatuh di kolam tua,",
          "lingkaran kecil lahir di pelukan lingkaran luas—",
          "tak satu pun riak di dalam yang ingkar,",
          "semuanya pulang ke tepian yang sama.",
        ],
      },
      {
        lines: [
          "Bila tamanmu memuat seluruh bungaku,",
          "dan tamanku memuat seluruh bungamu,",
          "untuk apa kita membangun pagar di tengahnya?",
          "Kita sedang memandang satu kebun yang tunggal.",
        ],
      },
      {
        lines: [
          "Namun bedakanlah sebutir embun di telapak",
          "dengan kelopak sunyi yang menampungnya;",
          "sebab kadang sebentuk kantong kecil",
          "duduk sebagai tamu sekaligus sebagai rumah.",
        ],
      },
      {
        lines: [
          "Dari tiga bintang—alif, ba, dan cahaya—",
          "malam membuka delapan jendela kemungkinan:",
          "satu dibiarkan gelap tanpa satu pun sinar,",
          "tujuh lainnya menyala dalam lipat dua yang sabar.",
        ],
      },
    ],
    literaryNote:
      "Imaji riak konsentris di kolam tua melambangkan relasi subset (A ⊆ B); taman tanpa pagar melambangkan proposisi antisimetri (A ⊆ B ∧ B ⊆ A ↔ A = B); kelopak penampung embun menyentuh halus distingsi ∈ vs ⊆; dan delapan jendela malam menutup dengan ℘({a,b,c}).",
  },

  /* 6. AYAT / KITAB ALEGORIS */
  verse: {
    surahTitle: "Surat Naungan dan Lipat Dua",
    subtitle: "Delapan ayat alegoris tentang Himpunan Bagian dan Himpunan Kuasa",
    invocation: "Dengan nama Keluasan yang menaungi setiap bagian tanpa menguranginya.",
    verses: [
      {
        number: 1,
        text: "Apabila seluruh penghuni suatu rumah bernaung pula di dalam balai yang lebih lapang, maka rumah itu adalah bagian yang termuat di dalamnya.",
        gloss: "Definisi himpunan bagian A ⊆ B.",
      },
      {
        number: 2,
        text: "Jika balai itu masih menyimpan penghuni lain yang tak tinggal di rumah kecil, maka rumah kecil itu adalah bagian sejati yang lebih sempit batasnya.",
        gloss: "Definisi himpunan bagian sejati A ⊊ B.",
      },
      {
        number: 3,
        text: "Setiap himpunan senantiasa menaungi dirinya sendiri, dan ruang hampa yang tiada berpenghuni diterima di dalam naungan segala himpunan.",
        gloss: "A ⊆ A dan ∅ ⊆ A untuk setiap himpunan A.",
      },
      {
        number: 4,
        text: "Janganlah engkau mencampuradukkan sebutir mutiara dengan peti mungil yang menyimpannya; namun ketahuilah, adakalanya peti mungil itu duduk sebagai anggota sekaligus sebagai bagian dari khazanah yang sama.",
        gloss: "Distingsi ∈ vs. ⊆ dan contoh {0} ∈ {0,{0}} sekaligus {0} ⊆ {0,{0}}.",
      },
      {
        number: 5,
        text: "Dua naungan dinyatakan satu dan serupa tepat ketika yang pertama termuat seluruhnya pada yang kedua, dan yang kedua termuat seluruhnya pada yang pertama.",
        gloss: "Proposisi: A = B ↔ (A ⊆ B ∧ B ⊆ A).",
      },
      {
        number: 6,
        text: "Untuk setiap yang tinggal di dalam batas, telah ditetapkan aturan yang ringkas agar akal tidak terbebani oleh panjangnya kalimat.",
        gloss: "Notasi kuantor terbatas (∀x ∈ A)φ dan (∃x ∈ A)φ.",
      },
      {
        number: 7,
        text: "Dan apabila engkau menghimpun seluruh kemungkinan bagian dari satu himpunan menjadi satu khazanah agung, itulah Himpunan Kuasa.",
        gloss: "Definisi ℘(A) = {B | B ⊆ A}.",
      },
      {
        number: 8,
        text: "Setiap satu penghuni baru menghadirkan dua pilihan—hadir atau tiada—sehingga dari tiga tumbuh delapan, dari empat tumbuh enam belas, dan dari n tumbuh dua pangkat n.",
        gloss: "Kardinalitas himpunan kuasa |℘(A)| = 2ⁿ.",
      },
    ],
    closingReflection:
      "Segala yang kecil bernaung di dalam yang luas, dan dari himpunan sederhana terbitlah semesta kemungkinan yang berlipat dua.",
  },

  /* 7. DIALOG SOKRATES */
  socratic: {
    title: "Mengapa Kosong Ada di Mana-Mana, dan Tiga Melahirkan Delapan?",
    setting: "Taman batu di halaman perpustakaan sore, ditemani papan catur kayu",
    turns: [
      {
        id: "s1",
        speaker: "Sokrates",
        text: "Sahabatku, mari kita uji ketajaman matamu. Diketahui himpunan A = {a, b} dan B = {a, b, c}. Apakah A ⊆ B? Dan bagaimana dengan C = {a, b, e} terhadap B?",
        choices: [
          {
            label: "A ⊆ B benar (bahkan sejati: A ⊊ B), sedangkan C ⊈ B karena ada ‘e’ yang tidak tinggal di B.",
            nextId: "s2",
            insight: "Tepat! Cukup satu anggota yang keluar jalur untuk menggagalkan relasi subset.",
          },
          {
            label: "Keduanya himpunan bagian dari B karena sama-sama punya a dan b.",
            nextId: "s1-fix",
            insight: "Hati-hati: syarat subset adalah SETIAP anggota, bukan sekadar ‘sebagian’ anggota.",
          },
        ],
      },
      {
        id: "s1-fix",
        speaker: "Sokrates",
        text: "Perhatikan kata ‘setiap’! Untuk C = {a, b, e}, anggota ‘e’ tidak ada di B = {a, b, c}. Karena ada satu yang gagal masuk, maka C ⊈ B.",
        nextId: "s2",
      },
      {
        id: "s2",
        speaker: "Sokrates",
        text: "Sekarang ujian yang sering mengecoh para pelajar: lihat X = {0, {0}}. Apakah {0} adalah ANGGOTA dari X, atau HIMPUNAN BAGIAN dari X?",
        choices: [
          {
            label: "Keduanya benar sekaligus! {0} ∈ X dan juga {0} ⊆ X.",
            nextId: "s3",
            insight: "Luar biasa! {0} duduk langsung di dalam X (sehingga ∈), dan satu-satunya isinya yaitu 0 juga ada di X (sehingga ⊆).",
          },
          {
            label: "Pasti salah satu saja—tidak mungkin sebuah himpunan merangkap jadi anggota sekaligus subset.",
            nextId: "s2-fix",
            insight: "Justru contoh {0, {0}} membuktikan bahwa ∈ dan ⊆ tidak saling meniadakan!",
          },
        ],
      },
      {
        id: "s2-fix",
        speaker: "Sokrates",
        text: "Coba periksa satu per satu: pertama, apakah objek ‘{0}’ tertulis di dalam daftar {0, {0}}? Ya! Maka {0} ∈ X. Kedua, apakah setiap anggota dari {0} (yaitu 0) ada di dalam {0, {0}}? Ya! Maka {0} ⊆ X. Keduanya terpenuhi bersamaan!",
        nextId: "s3",
      },
      {
        id: "s3",
        speaker: "Sokrates",
        text: "Terakhir: jika himpunan A punya 3 anggota {a, b, c}, kita tahu ℘(A) punya 8 anggota. Jika aku menambah satu anggota baru ‘d’ sehingga menjadi {a, b, c, d}, mengapa jumlah anggota ℘(A) menjadi 16—bukan 9 atau 12?",
        choices: [
          {
            label: "Karena setiap dari 8 subset lama kini bisa dibuat dalam dua versi: tanpa ‘d’ dan dengan ‘d’—jadi 8 × 2 = 16!",
            nextId: "s4-end",
            insight: "Itulah inti pembuktian induktif bahwa |℘(A)| = 2ⁿ!",
          },
          {
            label: "Karena tinggal ditambah 8 saja secara kebetulan.",
            nextId: "s4-explain",
            insight: "Bukan kebetulan—setiap elemen baru selalu menggandakan pilihan menjadi dua kali lipat.",
          },
        ],
      },
      {
        id: "s4-explain",
        speaker: "Sokrates",
        text: "Bukan kebetulan, sahabatku! Setiap kali membentuk sebuah subset, setiap elemen menghadapi tepat dua pilihan: masuk atau tidak masuk. Dengan n elemen, kita mengalikan 2 × 2 × ... × 2 sebanyak n kali, menghasilkan tepat 2ⁿ subset!",
      },
      {
        id: "s4-end",
        speaker: "Sokrates",
        text: "Sempurna! Kini engkau menguasai jembatan dari Ekstensionalitas menuju Himpunan Bagian, Kuantor Terbatas, dan Himpunan Kuasa 2ⁿ.",
      },
    ],
  },

  /* 8. UTAS X / THREADS */
  thread: {
    authorName: "Nalar Santai",
    authorHandle: "@nalarsantai_id",
    authorBio: "Ngobrolin logika & matematika formal pakai bahasa tongkrongan. Lanjutan seri Teori Himpunan Naif.",
    timestamp: "45 menit lalu",
    posts: [
      {
        index: 1,
        text: "Kemarin kita bahas kapan dua himpunan SAMA. Hari ini naik level dikit: HIMPUNAN BAGIAN (Subset) dan HIMPUNAN KUASA (Power Set).\n\nSpoiler: ada jebakan matematika klasik yang sering bikin mahasiswa S1 garuk kepala. Simak utas ini 🧵👇",
        likes: "1,7 rb",
        reposts: "520",
        reply: {
          displayName: "Nadia Math",
          handle: "@nadiamath_",
          time: "35 mnt lalu",
          text: "Pasti mau bahas {0} ∈ {0, {0}} sama {0} ⊆ {0, {0}} ya bang?? Itu dulu keluar di kuis aljabar bikin satu kelas bengong 😭",
          nestedReply: {
            displayName: "Nalar Santai",
            handle: "@nalarsantai_id",
            time: "30 mnt lalu",
            text: "Wkwk ketebak! Emang itu bos mini-nya bab ini 😂",
          },
        },
      },
      {
        index: 2,
        text: "Gampangnya: A ⊆ B artinya SEMUA isi A juga nongkrong di B.\n\n• {a, b} ⊆ {a, b, c} → BENAR.\n• {a, b, e} ⊆ {a, b, c} → SALAH (si ‘e’ penyusup!).\n• Kalau A ⊆ B tapi A ≠ B, kita tulis A ⊊ B (subset sejati).\n• Bonus fakta: ∅ selalu subset dari himpunan apa pun!",
        formula: "A \\subseteq B \\iff (\\forall x \\in A)\\,x \\in B",
        likes: "950",
        reposts: "210",
      },
      {
        index: 3,
        text: "Nah, ini dia jebakan klasiknya:\nBedain ANGGOTA (∈) sama SUBSET (⊆)!\n\nAngka 2 itu anggota bilangan bulat (2 ∈ ℤ), sedangkan himpunan bilangan genap itu subset bilangan bulat.\nTapi lihat X = {0, {0}}: si {0} itu ANGGOTA dari X sekaligus SUBSET dari X! Dua-duanya sah!",
        formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\land \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
        likes: "1,3 rb",
        reposts: "380",
      },
      {
        index: 4,
        text: "Terakhir, jurus pamungkas: HIMPUNAN KUASA alias Power Set ℘(A).\nIsinya adalah SEMUA subset yang bisa dibentuk dari A.\n\nKalau A = {a, b, c} (3 barang), coba bikin semua kombinasi toppingnya: ∅, {a}, {b}, {c}, {a,b}, {a,c}, {b,c}, {a,b,c}. Totalnya 2³ = 8!",
        formula: "|A| = n \\implies |\\Pow{A}| = 2^n",
        likes: "1,9 rb",
        reposts: "610",
        reply: {
          displayName: "Rizky CS",
          handle: "@rizky_algo",
          time: "12 mnt lalu",
          text: "Di pemrograman ini persis kayak bitmask n-bit! Tiap elemen cuma punya pilihan 0 (gak ikut) atau 1 (ikut), makanya total kombinasinya 2ⁿ.",
          nestedReply: {
            displayName: "Nalar Santai",
            handle: "@nalarsantai_id",
            time: "8 mnt lalu",
            text: "Akurat 100%! Dari 000 (∅) sampai 111 ({a,b,c}) 🔥",
          },
        },
      },
    ],
  },

  /* 9. AFORISME */
  aphorisms: {
    intro:
      "Delapan aforisme tajam untuk meresapi relasi ketercakupan dan ledakan kombinatorial Himpunan Kuasa.",
    items: [
      {
        number: "01",
        text: "Menjadi bagian berarti tiada satu pun milikmu yang tercecer di luar rumah yang menaungimu.",
        resonance: "Definisi A ⊆ B: (∀x ∈ A) x ∈ B.",
      },
      {
        number: "02",
        text: "Saling memuat adalah wajah lain dari kesamaan yang utuh.",
        resonance: "Proposisi A = B ↔ (A ⊆ B ∧ B ⊆ A).",
      },
      {
        number: "03",
        text: "Ketiadaan tidak pernah ditolak di pintu mana pun; himpunan kosong termuat di dalam segala sesuatu.",
        resonance: "∅ ⊆ A untuk sembarang himpunan A.",
      },
      {
        number: "04",
        text: "Satu tamu penyusup saja sudah cukup untuk meruntuhkan klaim ketercakupan.",
        resonance: "{a, b, e} ⊈ {a, b, c}.",
      },
      {
        number: "05",
        text: "Menjadi isi dan menjadi bingkai kecil adalah dua derajat yang berbeda—meski sesekali semesta mengizinkan keduanya berpadu.",
        resonance: "Distingsi ∈ vs. ⊆ dan kasus {0} pada {0, {0}}.",
      },
      {
        number: "06",
        text: "Himpunan Kuasa adalah cermin semua kemungkinan yang terpendam di dalam segenggam unsur.",
        resonance: "Definisi ℘(A) = {B | B ⊆ A}.",
      },
      {
        number: "07",
        text: "Setiap satu unsur baru yang kau undang selalu menggandakan semesta pilihanmu menjadi dua kali lipat.",
        resonance: "Pertumbuhan eksponensial |℘(A)| = 2ⁿ.",
      },
      {
        number: "08",
        text: "Bahasa yang tajam melahirkan singkatan yang jernih: kuantor terbatas memadatkan syarat tanpa mengurangi presisi.",
        resonance: "(∀x ∈ A)φ dan (∃x ∈ A)φ.",
      },
    ],
  },

  /* 10. STREAM OF CONSCIOUSNESS */
  streamOfConsciousness: {
    title: "Lingkaran di Dalam Lingkaran, dan Lipat Dua yang Sunyi",
    subtitle: "Tiga paragraf panjang arus kesadaran tentang Himpunan Bagian dan Himpunan Kuasa",
    paragraphs: [
      "Begitu kita selesai memastikan kapan dua kumpulan adalah satu wujud yang sama, mata pikiran secara alami mulai membandingkan ukuran dan naungan, bertanya apakah seluruh penghuni di lingkaran kecil ini juga tinggal dengan tenteram di dalam lingkaran yang lebih besar, dan di sanalah relasi himpunan bagian menyapa kita dengan kesederhanaan yang menenangkan—bahwa A termuat di dalam B tepat ketika tiada satu pun anggota A yang terdampar di luar batas B—sehingga seketika kita pun mengerti mengapa setiap himpunan senantiasa menaungi dirinya sendiri, mengapa himpunan kosong yang tak punya satu pun penghuni tak mungkin pernah gagal masuk ke dalam himpunan mana pun di semesta ini, serta mengapa ketika dua himpunan saling memuat satu sama lain dari dua arah yang berlawanan, keduanya tak punya pilihan lain selain luluh menjadi satu identitas yang persis sama.",
      "Namun tepat ketika aku merasa jalan ini begitu mulus, sebuah belokan halus menghentikan langkahku: ternyata duduk sebagai benda telanjang di dalam sebuah himpunan sama sekali berbeda dengan menjadi himpunan bagian darinya, sebab angka dua hanyalah sebutir penghuni di rumah bilangan bulat sedangkan himpunan bilangan genap adalah sekelompok penghuni yang seluruhnya bernaung di rumah yang sama, lalu tiba-tiba muncul teka-teki kecil yang membuatku tersenyum kagum—{0, {0}}—di mana si kantong mungil {0} secara ajaib melanggar prasangka awam kita dengan menjadi anggota langsung sekaligus himpunan bagian dari rumah yang sama, mengingatkan pikiranku agar selalu memeriksa definisi dengan dingin dan jernih alih-alih mengandalkan tebakan sekilas.",
      "Dan ketika aku mulai mengumpulkan seluruh himpunan bagian yang mungkin lahir dari tiga objek sederhana a, b, dan c ke dalam satu lemari agung bernama Himpunan Kuasa, aku seperti mendengar bunyi saklar-saklar kecil yang berdetak serempak di dalam kepala—hadir atau tidak hadir, menyala atau padam, ikut atau tinggal—masing-masing elemen memegang dua nasib yang merdeka sehingga dari kehampaan lahir satu, dari satu elemen lahir dua, dari dua lahir empat, dari tiga lahir delapan, dari empat lahir enam belas, dan terus berlipat dua mengikuti hukum dua pangkat n yang tenang namun tak terbendung, seolah dari segenggam objek biasa yang tergeletak di atas meja, pikiran manusia baru saja membuka pintu menuju semesta kemungkinan yang jauh lebih luas daripada objek-objek itu sendiri.",
    ],
  },

  /* 11. LIRIK LAGU */
  song: {
    title: "Delapan Kemungkinan (Dua Pangkat N)",
    artist: "Orkes Almanak Senja",
    album: "EP Teori Himpunan Naif",
    tempo: "96 BPM · Indie Pop Nusantara",
    keySignature: "G Mayor",
    coverImage: "/images/himpunan-bagian/lagu-cover.webp",
    gradientFrom: "#1f5a46",
    gradientTo: "#232f3e",
    sections: [
      {
        label: "Intro",
        rhymePattern: "Instrumental piano elektrik & petikan gitar ritmis",
        lines: ["(Ketukan lembut seperti detak saklar biner: satu, dua, empat, delapan...)"],
      },
      {
        label: "Bait 1",
        rhymePattern: "abab (silang)",
        lines: [
          "Semua langkah kecil di halamanmu,",
          "ikut bernaung di taman yang luas,",
          "kosong pun tenang masuk ke rumahmu,",
          "tiada yang tertinggal di luar batas.",
        ],
      },
      {
        label: "Sarilagu (Chorus)",
        rhymePattern: "aabb (pasangan · suku kata seimbang)",
        lines: [
          "Bila aku di dalammu, dan kau di dalamku,",
          "tak ada lagi jarak antara kita satu,",
          "dari tiga bintang tumbuh delapan cahaya—",
          "tiap satu hadir melipatgandakan dunia.",
        ],
      },
      {
        label: "Bait 2",
        rhymePattern: "abab",
        lines: [
          "Bedakan sebutir embun dan cawannya,",
          "anggota berbeda dari himpunan bagian,",
          "namun di {0, {0}} keduanya menyapa,",
          "kejutan kecil bagi mata yang telitian.",
        ],
      },
      {
        label: "Titilagu (Bridge)",
        rhymePattern: "aabb",
        lines: [
          "Satu jadi dua, dua menjadi empat,",
          "empat jadi delapan, enam belas melompat,",
          "hanya dua pilihan: ikut atau tinggal,",
          "dua pangkat n adalah hukum yang kekal.",
        ],
      },
      {
        label: "Sarilagu (Chorus) & Outro",
        rhymePattern: "aabb",
        lines: [
          "Bila aku di dalammu, dan kau di dalamku,",
          "tak ada lagi jarak antara kita satu,",
          "buka lemari kuasa, lihat semua kemungkinan—",
          "dari yang paling hampa hingga keutuhan.",
        ],
      },
    ],
    musicalNote:
      "Lirik menjaga kesinambungan musikal dengan lagu pertama (EP Teori Himpunan Naif), memadukan rima silang pada bait dan rima pasangan yang ritmis pada Sarilagu serta Titilagu yang mengikuti deret 1-2-4-8-16.",
  },

  /* 12. PANDUAN RAKIT & BEDAH OBJEK */
  assembly: {
    productName: "KELOPAK TERATAI BERLAPIS",
    productSubtitle: "Bedah & Rakit Daun Teratai Bersarang serta Delapan Mekar Kemungkinan",
    serialCode: "ALAM-02",
    difficulty: "Menengah · 4 Langkah",
    estimatedMinutes: 6,
    partsList: [
      { code: "DAUN-BESAR", name: "Daun Teratai Induk di Permukaan Air", qty: "1 helai", conceptMatch: "Wadah penampung utama" },
      { code: "DAUN-KECIL", name: "Daun Teratai Muda di Atasnya", qty: "1 helai", conceptMatch: "Kumpulan bagian yang seluruhnya termuat di dalam induk" },
      { code: "KELOPAK-8", name: "Delapan Susunan Kelopak Mekar", qty: "8 rangkai", conceptMatch: "Seluruh kemungkinan kombinasi dari tiga unsur" },
      { code: "KUNCUP", name: "Kuncup Kosong Tanpa Kelopak", qty: "1 buah", conceptMatch: "Pilihan tanpa mengambil satu pun unsur" },
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Tumpangkan Daun Muda di Atas Daun Induk",
        partsUsed: ["DAUN-KECIL", "DAUN-BESAR"],
        instruction:
          "Letakkan daun teratai kecil tepat di atas daun besar. Selama tidak ada satu pun ujung daun kecil yang menjuntai keluar dari tepi daun besar, daun kecil itu sepenuhnya bernaung di dalam daun besar.",
        tip: "Bahkan permukaan air kosong tanpa daun pun tidak pernah menjuntai keluar dari daun mana pun.",
      },
      {
        stepNumber: 2,
        title: "Uji Dua Daun yang Saling Menutup Persis",
        partsUsed: ["DAUN-KECIL", "DAUN-BESAR"],
        instruction:
          "Jika daun pertama muat sepenuhnya di atas daun kedua, lalu saat dibalik daun kedua juga muat sepenuhnya di atas daun pertama, maka ukuran dan cakupan keduanya pasti persis sama.",
        tip: "Inilah cara alami memastikan dua kumpulan benar-benar identik dari dua arah.",
      },
      {
        stepNumber: 3,
        title: "Bedakan Biji Teratai Lepas vs. Kelopak Berisi Biji",
        partsUsed: ["DAUN-KECIL"],
        instruction:
          "Pegang sebutir biji teratai utuh, lalu bandingkan dengan satu kelopak kecil yang menyimpan sebutir biji. Biji lepas adalah isi langsung, sedangkan kelopak adalah wadah kecil di dalam wadah besar.",
        tip: "Jangan tertukar antara benda yang duduk langsung di dalam wadah dan bungkusan kecil yang diambil dari sebagian isinya.",
      },
      {
        stepNumber: 4,
        title: "Mekarkan Seluruh Delapan Rangkaian Kelopak",
        partsUsed: ["KELOPAK-8", "KUNCUP"],
        instruction:
          "Dari tiga kelopak berwarna berbeda (merah, kuning, putih), setiap kelopak boleh ikut mekar atau tetap terlipat. Coba susun semua kemungkinan: mulai dari kuncup kosong hingga ketiga kelopak mekar bersamaan—tepat 8 wujud!",
        tip: "Menambah satu kelopak keempat akan langsung menggandakan semua kemungkinan yang ada menjadi 16 wujud.",
      },
    ],
  },

  /* 13. GUIDED IMAGERY */
  guidedImagery: {
    title: "Lingkaran Batu di Halaman Pagi & Delapan Bola Kaca",
    intro:
      "Ikuti empat tahap visualisasi terpandu ini untuk merasakan makna ketercakupan dan pertumbuhan lipat dua Himpunan Kuasa.",
    steps: [
      {
        stepNumber: 1,
        title: "Lingkaran Batu yang Bersarang",
        durationSec: 25,
        prompt:
          "Bayangkan Anda berdiri di sebuah halaman taman berkabut di pagi hari. Di tanah berpasir halus terdapat dua lingkaran batu konsentris: satu lingkaran kecil di tengah, dan satu lingkaran besar yang melingkupinya dari luar. Setiap langkah yang Anda ambil di dalam lingkaran kecil otomatis berada di dalam lingkaran besar.",
        sensoryCue: "Rasakan udara pagi yang sejuk dan garis lingkaran batu yang rapi di bawah kaki.",
        image: "/images/himpunan-bagian/guided-1.webp",
        conceptAnchor: "Definisi Himpunan Bagian: setiap x ∈ A pasti juga x ∈ B (A ⊆ B).",
      },
      {
        stepNumber: 2,
        title: "Dua Lingkaran yang Menyatu",
        durationSec: 25,
        prompt:
          "Sekarang bayangkan lingkaran kecil itu perlahan melebar sampai batas batunya menyentuh dan menumpuk tepat di atas lingkaran besar. Kini keduanya saling memuat tanpa sisa. Rasakan kepastian yang tenang: saling memuat dari dua arah berarti keduanya adalah satu lingkaran yang sama.",
        sensoryCue: "Perhatikan bagaimana dua garis batas luluh menjadi satu cincin cahaya.",
        conceptAnchor: "Proposisi: A = B jika dan hanya jika A ⊆ B dan B ⊆ A.",
      },
      {
        stepNumber: 3,
        title: "Konservatori Delapan Bola Kaca",
        durationSec: 30,
        prompt:
          "Melangkahlah masuk ke sebuah ruang kaca malam yang tenang. Di udara melayang delapan bola kristal bercahaya lembut. Di dalam bola pertama tidak ada bintang (∅). Di tiga bola berikutnya masing-masing melayang satu bintang. Di tiga bola berikutnya melayang sepasang bintang. Dan di bola terakhir melayang ketiga bintang sekaligus.",
        sensoryCue: "Biarkan cahaya keemasan dari delapan bola kaca itu memenuhi pandangan batin Anda.",
        image: "/images/himpunan-bagian/guided-2.webp",
        conceptAnchor: "Himpunan Kuasa ℘({a, b, c}) adalah kumpulan seluruh 8 himpunan bagian.",
      },
      {
        stepNumber: 4,
        title: "Satu Bintang Baru, Seluruh Ruang Berlipat Dua",
        durationSec: 30,
        prompt:
          "Sekarang bayangkan satu bintang keempat muncul di telapak tangan Anda. Seketika setiap dari delapan bola kaca tadi membelah dengan lembut menjadi dua kembaran: satu tetap seperti semula, satu lagi menerima bintang keempat. Delapan berubah menjadi enam belas dalam sekejap yang hening.",
        sensoryCue: "Hembuskan napas perlahan saat menyaksikan pola 2ⁿ bekerja dengan alami.",
        conceptAnchor: "Bukti intuitif bahwa himpunan beranggotakan n objek memiliki tepat 2ⁿ himpunan bagian.",
      },
    ],
  },

  /* 14. REMOTION ANIMATION */
  animation: {
    title: "Animasi Pembuktian: Himpunan Bagian & Himpunan Kuasa",
    subtitle:
      "Saksikan pergerakan visual relasi A ⊆ B, penyatuan antisimetri A = B, dan kelahiran 8 anggota ℘({a, b, c}) langsung di browser.",
    sceneLabels: [
      "Ketercakupan Himpunan Bagian: A = {a,b} ⊆ B = {a,b,c}",
      "Proposisi Antisimetri: A ⊆ B ∧ B ⊆ A ↔ A = B",
      "Kelahiran Himpunan Kuasa: 2³ = 8 anggota ℘({a,b,c})",
    ],
  },

  /* 15. FAQ (16 PERTANYAAN) */
  faq: {
    intro:
      "Enam belas pertanyaan paling penting seputar Himpunan Bagian, Kuantor Terbatas, dan Himpunan Kuasa.",
    items: [
      {
        id: "sfaq-1",
        category: "Dasar",
        question: "Apa bedanya simbol ⊆ dan ⊊?",
        answer:
          "Simbol A ⊆ B artinya A adalah himpunan bagian dari B (boleh sama persis dengan B, boleh lebih kecil). Sedangkan A ⊊ B artinya A adalah himpunan bagian SEJATI dari B: semua anggota A ada di B, DAN A tidak sama dengan B (jadi B pasti punya minimal satu anggota ekstra).",
        formula: "A \\subsetneq B \\iff (A \\subseteq B \\land A \\neq B)",
      },
      {
        id: "sfaq-2",
        category: "Dasar",
        question: "Apakah suatu himpunan selalu menjadi himpunan bagian dari dirinya sendiri?",
        answer:
          "Ya! Untuk sembarang himpunan A, setiap anggota A tentu saja adalah anggota A. Maka A ⊆ A selalu benar (sifat refleksif).",
      },
      {
        id: "sfaq-3",
        category: "Jebakan Umum",
        question: "Mengapa ∅ ⊆ A selalu benar meskipun A berisi banyak angka?",
        answer:
          "Syarat ∅ ⊆ A berbunyi: ‘setiap anggota ∅ adalah anggota A’. Karena ∅ tidak punya satu pun anggota, tidak mungkin ada anggota ∅ yang gagal berada di A. Pernyataan ini benar secara kosong (vacuously true) untuk SEMUA himpunan A—bahkan untuk ∅ ⊆ ∅!",
      },
      {
        id: "sfaq-4",
        category: "Jebakan Umum",
        question: "Apa perbedaan paling mendasar antara ∈ dan ⊆?",
        answer:
          "Simbol ∈ menghubungkan sebuah OBJEK dengan HIMPUNAN yang langsung memuatnya (contoh: 2 ∈ {1, 2, 3}). Sedangkan simbol ⊆ menghubungkan HIMPUNAN dengan HIMPUNAN (contoh: {2} ⊆ {1, 2, 3}). Menulis 2 ⊆ {1, 2, 3} itu keliru karena 2 bukan himpunan bagian!",
      },
      {
        id: "sfaq-5",
        category: "Jebakan Umum",
        question: "Bagaimana mungkin {0} ∈ {0, {0}} sekaligus {0} ⊆ {0, {0}}?",
        answer:
          "Mari kita cek satu per satu pada X = {0, {0}} yang punya 2 anggota (yaitu ‘0’ dan ‘{0}’):\n1. Apakah objek ‘{0}’ adalah salah satu dari 2 anggota X? YA → maka {0} ∈ X.\n2. Apakah setiap anggota dari {0} (yaitu angka 0) merupakan anggota X? YA → maka {0} ⊆ X.\nKeduanya 100% benar secara bersamaan!",
        formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\text{dan} \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
      },
      {
        id: "sfaq-6",
        category: "Notasi & Rumus",
        question: "Bagaimana cara membaca (∀x ∈ A)φ dan (∃x ∈ A)φ?",
        answer:
          "(∀x ∈ A)φ dibaca ‘untuk setiap x di dalam A, berlaku φ’, yang merupakan singkatan dari ∀x(x ∈ A → φ). Sedangkan (∃x ∈ A)φ dibaca ‘terdapat x di dalam A sedemikian sehingga φ’, singkatan dari ∃x(x ∈ A ∧ φ).",
      },
      {
        id: "sfaq-7",
        category: "Jebakan Umum",
        question: "Kenapa (∀x ∈ A)φ memakai panah implikasi (→), sedangkan (∃x ∈ A)φ memakai ‘dan’ (∧)?",
        answer:
          "Jika kita salah memakai ‘dan’ pada ∀x(x ∈ A ∧ φ), artinya SELURUH benda di alam semesta harus masuk A—jelas keliru! Kita hanya peduli pada x JIKA x masuk A (→). Sebaliknya, pada ∃, kita ingin membuktikan ada benda yang MEMANG berada di A DAN memenuhi φ (∧).",
      },
      {
        id: "sfaq-8",
        category: "Dasar",
        question: "Mengapa A = B jika dan hanya jika A ⊆ B dan B ⊆ A?",
        answer:
          "Karena definisi A ⊆ B adalah separuh pertama dari Ekstensionalitas (semua anggota A ada di B), dan B ⊆ A adalah separuh keduanya (semua anggota B ada di A). Menggabungkan keduanya tepat menghasilkan Ekstensionalitas penuh.",
      },
      {
        id: "sfaq-9",
        category: "Dasar",
        question: "Apa itu Himpunan Kuasa ℘(A)?",
        answer:
          "Himpunan Kuasa dari A adalah himpunan baru yang seluruh anggotanya adalah himpunan-himpunan bagian dari A. Jadi jika B ⊆ A, maka B ∈ ℘(A).",
        formula: "B \\in \\Pow{A} \\iff B \\subseteq A",
      },
      {
        id: "sfaq-10",
        category: "Jebakan Umum",
        question: "Apa isi ℘(∅)? Apakah kosong juga?",
        answer:
          "TIDAK KOSONG! Himpunan kosong ∅ memiliki tepat SATU himpunan bagian, yaitu dirinya sendiri (∅ ⊆ ∅). Maka ℘(∅) = {∅}, yang memiliki 2⁰ = 1 anggota!",
        formula: "\\Pow{\\emptyset} = \\{\\emptyset\\}",
      },
      {
        id: "sfaq-11",
        category: "Notasi & Rumus",
        question: "Apa saja semua 16 himpunan bagian dari {a, b, c, d}?",
        answer:
          "Ukuran 0 (1 buah): ∅.\nUkuran 1 (4 buah): {a}, {b}, {c}, {d}.\nUkuran 2 (6 buah): {a,b}, {a,c}, {a,d}, {b,c}, {b,d}, {c,d}.\nUkuran 3 (4 buah): {a,b,c}, {a,b,d}, {a,c,d}, {b,c,d}.\nUkuran 4 (1 buah): {a,b,c,d}.\nTotal: 1 + 4 + 6 + 4 + 1 = 16 = 2⁴.",
      },
      {
        id: "sfaq-12",
        category: "Lanjutan",
        question: "Bagaimana cara membuktikan |℘(A)| = 2ⁿ secara formal?",
        answer:
          "Cara 1 (Kombinatorika): Setiap dari n elemen punya 2 pilihan independen (masuk atau tidak masuk subset), sehingga ada 2 × 2 × ... × 2 = 2ⁿ kemungkinan.\nCara 2 (Induksi): Basis n = 0 memberi |℘(∅)| = 1 = 2⁰. Langkah induksi: menambah elemen ke-(k+1) menggandakan 2ᵏ subset lama menjadi versi tanpa elemen baru + versi dengan elemen baru, total 2 × 2ᵏ = 2ᵏ⁺¹.",
      },
      {
        id: "sfaq-13",
        category: "Analogi",
        question: "Apakah Himpunan Kuasa dipakai di dunia komputer atau teknologi?",
        answer:
          "Sangat sering! Sistem izin akses (Read, Write, Execute → 2³ = 8 kombinasi izin `chmod` di Linux), fitur bitmask di algoritma pemrograman, hingga konfigurasi fitur produk semuanya adalah Himpunan Kuasa!",
      },
      {
        id: "sfaq-14",
        category: "Analogi",
        question: "Mengapa namanya ‘Power Set’ (Himpunan Kuasa/Pangkat)?",
        answer:
          "Karena jumlah anggotanya adalah pangkat dari 2 (2 to the power of n = 2ⁿ)! Bahkan banyak buku matematika menulis ℘(A) sebagai 2ᴬ.",
      },
      {
        id: "sfaq-15",
        category: "Lanjutan",
        question: "Apakah ℘(A) selalu lebih besar daripada A, bahkan untuk himpunan tak hingga?",
        answer:
          "YA! Itu adalah Teorema Cantor yang sangat terkenal (akan dibahas di Bab Ukuran Himpunan nanti): bahkan untuk himpunan tak hingga, himpunan kuasanya selalu memiliki tingkat ketakhinggaan yang secara ketat lebih besar!",
      },
    ],
  },

  /* 16. LEARN MORE */
  learnMore: {
    introNote:
      "Terjemahan setia ke Bahasa Indonesia dari naskah asli Open Logic Project (subsets.tex) dengan render LaTeX penuh dan tautan sumber.",
    blocks: [
      {
        kind: "explain",
        title: "Penjelasan",
        body: "Kita sering kali ingin membandingkan himpunan. Salah satu perbandingan paling alami adalah: segala sesuatu yang ada di satu himpunan juga ada di himpunan lainnya. Situasi ini cukup penting sehingga kita memperkenalkan notasi baru.",
      },
      {
        kind: "defn",
        title: "Himpunan Bagian (Subset)",
        body: "Jika setiap anggota himpunan A juga merupakan anggota himpunan B, maka kita katakan A adalah himpunan bagian dari B, dan menulis A ⊆ B. Jika A bukan himpunan bagian dari B, kita menulis A ⊈ B. Jika A ⊆ B tetapi A ≠ B, kita menulis A ⊊ B dan menyebut A sebagai himpunan bagian sejati (proper subset) dari B.",
        formula: "A \\subseteq B, \\quad A \\not\\subseteq B, \\quad A \\subsetneq B",
      },
      {
        kind: "ex",
        title: "Contoh 1",
        body: "Setiap himpunan adalah himpunan bagian dari dirinya sendiri, dan ∅ adalah himpunan bagian dari setiap himpunan. Himpunan bilangan asli genap adalah himpunan bagian dari himpunan bilangan asli. Selain itu, {a, b} ⊆ {a, b, c}. Tetapi {a, b, e} bukan himpunan bagian dari {a, b, c}.",
        formula: "A \\subseteq A, \\quad \\emptyset \\subseteq A, \\quad \\{a,b\\} \\subseteq \\{a,b,c\\}, \\quad \\{a,b,e\\} \\not\\subseteq \\{a,b,c\\}",
      },
      {
        kind: "ex",
        title: "Contoh 2",
        body: "Bilangan 2 adalah anggota himpunan bilangan bulat, sedangkan himpunan bilangan genap adalah himpunan bagian dari himpunan bilangan bulat. Namun, sebuah himpunan dapat sekaligus menjadi anggota DAN himpunan bagian dari himpunan lain, misalnya {0} ∈ {0, {0}} dan juga {0} ⊆ {0, {0}}.",
        formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\text{dan} \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
      },
      {
        kind: "paragraph",
        body: "Ekstensionalitas memberikan kriteria identitas bagi himpunan: A = B jika dan hanya jika setiap anggota A juga anggota B dan sebaliknya. Definisi himpunan bagian A ⊆ B tepat merupakan separuh pertama kriteria ini, sedangkan B ⊆ A adalah separuh keduanya. Dengan kata lain, Ekstensionalitas mengakibatkan bahwa dua himpunan sama jika dan hanya jika keduanya saling menjadi himpunan bagian.",
      },
      {
        kind: "prop",
        title: "Proposisi",
        body: "A = B jika dan hanya jika A ⊆ B dan B ⊆ A.",
        formula: "A = B \\iff (A \\subseteq B \\land B \\subseteq A)",
      },
      {
        kind: "defn",
        title: "Kuantor Terbatas",
        body: "(∀x ∈ A)φ menyingkat ∀x(x ∈ A → φ). Serupa dengan itu, (∃x ∈ A)φ menyingkat ∃x(x ∈ A ∧ φ). Dengan notasi ini, kita dapat menyatakan A ⊆ B jika dan hanya jika (∀x ∈ A) x ∈ B.",
        formula: "(\\forall x \\in A)\\phi \\equiv \\forall x(x \\in A \\lif \\phi), \\qquad (\\exists x \\in A)\\phi \\equiv \\exists x(x \\in A \\land \\phi)",
      },
      {
        kind: "defn",
        title: "Himpunan Kuasa (Power Set)",
        body: "Himpunan yang terdiri dari semua himpunan bagian dari suatu himpunan A disebut himpunan kuasa dari A, ditulis ℘(A):",
        formula: "\\Pow{A} = \\Setabs{B}{B \\subseteq A}",
      },
      {
        kind: "ex",
        title: "Contoh 3",
        body: "Apa saja semua himpunan bagian yang mungkin dari {a, b, c}? Mereka adalah ∅, {a}, {b}, {c}, {a, b}, {a, c}, {b, c}, dan {a, b, c}. Himpunan dari semua himpunan bagian ini adalah ℘({a, b, c}):",
        formula: "\\Pow{\\{a,b,c\\}} = \\{\\emptyset, \\{a\\}, \\{b\\}, \\{c\\}, \\{a,b\\}, \\{b,c\\}, \\{a,c\\}, \\{a,b,c\\}\\}",
      },
      {
        kind: "prob",
        title: "Latihan 1",
        body: "Daftarkan semua himpunan bagian dari {a, b, c, d}.",
      },
      {
        kind: "prob",
        title: "Latihan 2",
        body: "Tunjukkan bahwa jika A memiliki n anggota, maka ℘(A) memiliki 2ⁿ anggota.",
        formula: "|A| = n \\implies |\\Pow{A}| = 2^n",
      },
    ],
    rawLatexSnippet: `% Part: sets-functions-relations / Chapter: sets / Section: subsets
\\olfileid{sfr}{set}{sub}
\\olsection{Subsets and Power Sets}

\\begin{defn}[Subset]
If every !!{element} of a set $A$ is also !!a{element} of~$B$, then we
say that $A$ is a \\emph{subset} of~$B$, and write $A \\subseteq B$.
\\end{defn}

\\begin{prop}
$A = B$ iff both $A \\subseteq B$ and $B \\subseteq A$.
\\end{prop}

\\begin{defn}[Power Set]
The set consisting of all subsets of a set~$A$ is called the
\\emph{power set of}~$A$, written $\\Pow{A}$.
\\[
  \\Pow{A} = \\Setabs{B}{B \\subseteq A}
\\]
\\end{defn}`,
  },
};
