import type { TopicContent } from "@/data/topic-schema";

export const GABUNGAN_DAN_IRISAN_TOPIC: TopicContent = {
  sectionId: "sfr-set-uni",
  slug: "gabungan-dan-irisan",
  partSlug: "teori-himpunan-naif",
  chapterSlug: "himpunan",
  title: "Gabungan dan Irisan",
  originalTitle: "Unions and Intersections",
  texPath: "content/sets-functions-relations/sets/unions-and-intersections.tex",
  githubUrl:
    "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/unions-and-intersections.tex",

  concepts: [
    {
      id: "uni-defn-union",
      kind: "Definisi",
      label: "Gabungan (Union)",
      formula: "A \\cup B = \\{x \\mid x \\in A \\lor x \\in B\\}",
      summary:
        "Gabungan A ∪ B berisi setiap unsur yang menjadi anggota A, atau anggota B, atau keduanya sekaligus. Anggota bersama cukup dihitung satu kali.",
    },
    {
      id: "uni-ex-union",
      kind: "Contoh",
      label: "Contoh Gabungan & Penyerapan",
      formula: "\\{a,b,c\\} \\cup \\{a,0,1\\} = \\{a,b,c,0,1\\}, \\quad \\{a,b,c\\} \\cup \\emptyset = \\{a,b,c\\}",
      summary:
        "Pengulangan diabaikan saat menggabungkan dua himpunan; menggabungkan himpunan dengan himpunan bagiannya atau dengan ∅ tidak mengubah isinya.",
    },
    {
      id: "uni-defn-inter",
      kind: "Definisi",
      label: "Irisan (Intersection) & Saling Lepas",
      formula: "A \\cap B = \\{x \\mid x \\in A \\land x \\in B\\}, \\quad A \\cap B = \\emptyset",
      summary:
        "Irisan A ∩ B hanya memuat unsur yang hadir di A sekaligus di B. Jika A ∩ B = ∅, kedua himpunan disebut saling lepas (disjoint).",
    },
    {
      id: "uni-defn-gen",
      kind: "Definisi",
      label: "Gabungan & Irisan Tergeneralisasi",
      formula: "\\bigcup A = \\{x \\mid \\exists B \\in A,\\, x \\in B\\}, \\quad \\bigcap A = \\{x \\mid \\forall B \\in A,\\, x \\in B\\}",
      summary:
        "Untuk keluarga himpunan A, ⋃A mengumpulkan semua unsur dari minimal satu anggota A, sedangkan ⋂A hanya memuat unsur yang hadir di setiap anggota A.",
    },
    {
      id: "uni-defn-idx",
      kind: "Definisi",
      label: "Gabungan & Irisan Berindeks",
      formula: "\\bigcup_{i \\in I} A_i = \\{x \\mid \\exists i \\in I,\\, x \\in A_i\\}, \\quad \\bigcap_{i \\in I} A_i = \\{x \\mid \\forall i \\in I,\\, x \\in A_i\\}",
      summary:
        "Bentuk berindeks memudahkan penulisan gabungan atau irisan atas banyak sekali (bahkan tak hingga) himpunan yang dilabeli i ∈ I.",
    },
    {
      id: "uni-defn-diff",
      kind: "Definisi",
      label: "Selisih Himpunan (Set Difference)",
      formula: "A \\setminus B = \\{x \\mid x \\in A \\land x \\notin B\\}",
      summary:
        "Selisih A \\ B berisi semua anggota A yang tidak menjadi anggota B. Operasi ini tidak simetris: A \\ B umumnya berbeda dari B \\ A.",
    },
    {
      id: "uni-probs",
      kind: "Latihan",
      label: "Empat Pembuktian Sifat Dasar",
      formula: "A \\subseteq B \\Rightarrow (A \\cup B = B \\land A \\cap B = A);\\; A \\in B \\Rightarrow A \\subseteq \\bigcup B;\\; A \\subsetneq B \\Rightarrow B \\setminus A \\neq \\emptyset",
      summary:
        "Empat teorema dasar yang mengaitkan ketercakupan (⊆, ⊊) dan keanggotaan (∈) dengan operasi gabungan, irisan, gabungan besar, dan selisih.",
    },
  ],

  landing: {
    eyebrow: "Teori Himpunan Naif · Bab 1 · Topik 04",
    headline: "Tiga Gerakan Meracik Himpunan Baru",
    subheadline:
      "Setelah mengenal satu himpunan secara utuh, kini saatnya mempertemukan dua atau banyak himpunan: menumpahkan semuanya ke satu wadah, menyaring titik temunya saja, atau mengurangkan bagian yang tak diperlukan.",
    heroImage: "/images/gabungan-dan-irisan/hero.webp",
    takeaways: [
      {
        title: "Gabungan (∪): Semua Boleh Masuk",
        detail:
          "Seperti menyatukan daftar belanja dua orang menjadi satu nota. Barang yang sama-sama ditulis cukup dibeli sekali.",
      },
      {
        title: "Irisan (∩): Hanya Titik Temu",
        detail:
          "Seperti mencari tanggal kosong bersama di kalender dua sahabat. Bila tak ada satu pun tanggal cocok, keduanya saling lepas (A ∩ B = ∅).",
      },
      {
        title: "Operasi Besar (⋃ & ⋂) dan Selisih (\\)",
        detail:
          "Kita bisa menggabung atau mengiris satu rak penuh himpunan sekaligus, atau memotong sisa satu arah lewat selisih A \\ B.",
      },
    ],
    openingAnecdote: {
      title: "Dua Tas Belanja di Pasar Pagi",
      body: "Bayangkan Ibu membawa catatan belanja {bawang, cabai, tempe}, sementara Kakak membawa catatan {bawang, tahu, minyak}. Bila keduanya sepakat belanja bersama dalam satu keranjang besar, isi keranjang itu adalah gabungan: {bawang, cabai, tempe, tahu, minyak}—bawang tidak perlu dibeli ganda.\n\nBila mereka bertanya barang apa yang sama-sama terpikir oleh keduanya, jawabannya adalah irisan: {bawang}. Dan bila Kakak ingin tahu barang di catatannya yang belum ditulis Ibu, itulah selisih: {tahu, minyak}.",
    },
    sections: [
      {
        id: "sec-union",
        badge: "Definisi · Gabungan",
        title: "Gabungan (A ∪ B): Menyatukan Tanpa Duplikat",
        analogy:
          "Bayangkan tanda ∪ seperti mangkuk terbuka yang menampung curahan dari dua teko sekaligus.",
        explanation:
          "Gabungan dari himpunan A dan B ditulis A ∪ B. Syarat masuknya longgar: cukup menjadi anggota A, atau anggota B, atau keduanya. Karena himpunan mengabaikan pengulangan, unsur yang hadir di kedua pihak cukup dicatat sekali.",
        formula: "A \\cup B = \\{x \\mid x \\in A \\lor x \\in B\\}",
        formulaCaption:
          "Contoh: {a,b,c} ∪ {a,0,1} = {a,b,c,0,1}, dan {a,b,c} ∪ ∅ = {a,b,c}.",
        image: "/images/gabungan-dan-irisan/section-union.webp",
        imageCaption: "Dua wadah yang disatukan ke dalam satu mangkuk gabungan A ∪ B.",
      },
      {
        id: "sec-intersection",
        badge: "Definisi · Irisan",
        title: "Irisan (A ∩ B) dan Himpunan Saling Lepas",
        analogy:
          "Bayangkan tanda ∩ seperti gerbang sempit: hanya benda yang mengantongi dua cap sekaligus—cap A dan cap B—yang boleh lewat.",
        explanation:
          "Irisan A ∩ B berisi semua anggota yang dimiliki bersama oleh A dan B. Jika ternyata tidak ada satu pun anggota yang sama, maka A ∩ B = ∅, dan kita menyebut A dan B saling lepas (disjoint)—misalnya {a, b, c} dan {0, 1}.",
        formula: "A \\cap B = \\{x \\mid x \\in A \\land x \\in B\\}",
        formulaCaption:
          "Jika A ⊆ B, maka A ∪ B = B dan A ∩ B = A.",
        image: "/images/gabungan-dan-irisan/section-intersection.webp",
        imageCaption: "Hanya anggota yang hadir di kedua lingkaran yang lolos ke irisan A ∩ B.",
      },
      {
        id: "sec-generalized",
        badge: "Generalisasi · Banyak Himpunan",
        title: "Menggabung dan Mengiris Satu Keluarga Himpunan",
        analogy:
          "Bayangkan lemari A berisi beberapa kotak B. Gabungan besar ⋃A menumpahkan semua isi kotak ke lantai; irisan besar ⋂A hanya mencari barang wajib yang ada di setiap kotak tanpa terkecuali.",
        explanation:
          "Jika A adalah himpunan dari himpunan-himpunan—misalnya A = {{a, b}, {a, d, e}, {a, d}}—maka ⋃A = {a, b, d, e} dan ⋂A = {a}. Jika kotak-kotak itu diberi label indeks i ∈ I, kita menuliskannya ⋃_{i ∈ I} A_i dan ⋂_{i ∈ I} A_i.",
        formula:
          "\\bigcup A = \\{x \\mid \\exists B \\in A,\\, x \\in B\\}, \\qquad \\bigcap A = \\{x \\mid \\forall B \\in A,\\, x \\in B\\}",
        formulaCaption:
          "Jika A ∈ B, maka setiap isi A otomatis hadir di ⋃B, sehingga A ⊆ ⋃B.",
        image: "/images/gabungan-dan-irisan/hero.webp",
        imageCaption: "Operasi besar ⋃ dan ⋂ bekerja serentak atas seluruh keluarga himpunan.",
      },
      {
        id: "sec-difference",
        badge: "Definisi · Selisih",
        title: "Selisih (A \\ B): Mengurangi Satu Arah",
        analogy:
          "Seperti menyaring daftar undangan A dengan mencoret nama-nama yang sudah hadir di daftar B.",
        explanation:
          "Selisih A \\ B berisi semua anggota A yang bukan anggota B. Contohnya, {a, b, c} \\ {b, c, d} = {a}. Perhatikan bahwa d yang hanya ada di B tidak mengganggu; dan membalik arahnya (B \\ A = {d}) memberi hasil berbeda.",
        formula: "A \\setminus B = \\{x \\mid x \\in A \\land x \\notin B\\}",
        formulaCaption:
          "Jika A ⊊ B (bagian sejati), maka pasti ada sisa tak kosong di B \\ A.",
        image: "/images/gabungan-dan-irisan/section-difference.webp",
        imageCaption: "Selisih A \\ B menyisakan bulan sabit A setelah irisan dengan B dipotong.",
      },
    ],
  },

  interactive: {
    intro:
      "Nyalakan atau matikan anggota di lingkaran A dan B untuk melihat gabungan (∪), irisan (∩), selisih (\\), dan status saling lepas berubah seketika. Di bawahnya, uji sendiri operasi besar ⋃A dan ⋂A pada keluarga beberapa himpunan.",
    guideSummary:
      "Gabungan A ∪ B memakai syarat 'atau', irisan A ∩ B memakai syarat 'dan', operasi besar ⋃A dan ⋂A meluas ke banyak kotak sekaligus, dan selisih A \\ B memotong anggota B dari A secara satu arah.",
  },

  shortStory: {
    title: "Dua Perahu di Muara Kapuas",
    subtitle: "Sebuah cerpen tentang muatan yang bertemu, terpisah, dan tertinggal di dermaga berkabut",
    setting: "Dermaga kayu ulin di Muara Kapuas, Kalimantan Barat, saat kabut pagi perlahan pecah",
    bgImage: "/images/gabungan-dan-irisan/cerpen-intermezzo-1.webp",
    paragraphs: [
      "Kabut pagi di Muara Kapuas selalu turun seperti kelambu tipis yang enggan ditarik sebelum matahari benar-benar tinggi. Di tepi dermaga ulin yang mulai licin oleh embun, dua perahu kelotok bersandar bersisian, lambungnya beradu pelan setiap kali riak kapal tongkang lewat di tengah sungai. Yang bercat biru pudar milik Bang Jali, datang dari hulu membawa rempah dan hasil kebun. Yang bercat oker milik Cik Lani, baru merapat dari pekan hilir dengan peti-peti perbekalan.",
      "Di ujung dermaga, Damar—keponakan Bang Jali yang baru seminggu membantu mencatat keluar-masuk barang di los gudang—berdiri sambil memegang papan jalan kayu. Angin sungai menerbangkan ujung kertasnya, memaksanya menjepit sudut halaman dengan ibu jari.",
      "\"Jangan melamun, Mar,\" seru Bang Jali sambil melempar tali tambat ke tonggak ulin. \"Hari ini kita harus kirim satu kiriman gabungan ke kampung seberang sebelum pasang surut. Coba lihat dulu apa saja yang dibawa perahuku dan perahu Cik Lani.\"",
      "Damar menuruni tiga anak tangga kayu yang berderit. Di atas dek perahu biru, ia menemukan empat jenis barang yang tertata rapi: lada putih, gula aren, kayu manis, dan garam kasar. Lalu ia melangkah ke perahu oker milik Cik Lani. Di sana terhampar lada putih, garam kasar, minyak kelapa, dan kain tenun.",
      "\"Nah, los gudang di seberang meminta kiriman jenis barang yang ada di perahu kita berdua,\" kata Cik Lani sambil menyeka keringat dengan saputangan kotak-kotak. \"Tulis satu daftar induk untuk perahu besar pengangkut. Ingat, jangan sampai kepala gudang di seberang bingung karena ada nama barang yang dicatat rangkap.\"",
      "Damar mulai menulis pelan di kertas buram. Lada putih ada di perahu Bang Jali, ada pula di perahu Cik Lani; ia menulisnya sekali saja. Gula aren dan kayu manis ia ambil dari perahu biru. Minyak kelapa dan kain tenun ia salin dari perahu oker. Garam kasar yang muncul di kedua dek ia catat satu kali. Begitu selesai, daftar induk itu memuat enam jenis barang utuh—semua yang dibawa salah satu perahu, atau keduanya sekaligus.",
      "\"Enak dilihat kalau sudah disatukan begini,\" gumam Damar. \"Tidak ada yang tercecer, tidak ada pula yang ganda.\"",
      "Namun baru saja ia hendak menutup papan jalannya, suara langkah berat terdengar dari arah kantor syahbandar. Pak Harun, juru timbang yang terkenal teliti dan irit senyum, berjalan menghampiri sambil membawa cap kuningannya.",
      "\"Tunggu dulu,\" ujar Pak Harun. \"Sebelum barang naik ke perahu pengangkut, aku butuh daftar khusus untuk inspeksi mutu bersama. Aku hanya mau memeriksa barang yang sama-sama dibawa oleh kedua perahu. Kalau cuma ada di satu perahu, tidak usah masuk catatan inspeksi bersama.\"",
      "Damar mengernyit sebentar, lalu menyusuri ulang dua kolom catatannya dengan ujung pensil. Gula aren? Hanya di perahu biru. Kayu manis? Hanya di biru. Minyak kelapa dan kain tenun? Hanya di perahu oker. Yang benar-benar hadir di kedua dek sekaligus hanyalah dua nama: lada putih dan garam kasar.",
      "\"Cuma dua ini, Pak,\" kata Damar sambil menyodorkan secarik catatan kecil.",
      "Pak Harun mengangguk singkat. \"Bagus. Minggu lalu lebih ringkas lagi: perahu dari hulu cuma bawa rotan dan damar, sementara perahu dari hilir cuma bawa paku dan seng. Daftar inspeksi bersamanya kosong melompong. Kami di dermaga menyebutnya dua muatan yang saling lepas—sama sekali tidak bersinggungan.\"",
      "Matahari mulai memecah kabut di atas pucuk-pucuk nipah. Dari kejauhan, tiga perahu kecil lain dari kampung anak sungai merapat satu per satu. Mereka adalah armada pengantar pagi: Perahu Kesatu membawa lada putih dan kopi; Perahu Kedua membawa lada putih, madu hutan, dan kopi; Perahu Ketiga membawa lada putih dan madu hutan.",
      "Cik Lani tersenyum melihat Damar yang tampak mulai kewalahan memegang pensil. \"Sekarang bukan cuma dua perahu, Mar. Ada satu rombongan kecil berisi tiga perahu. Coba pikirkan dua hal: pertama, kalau seluruh muatan rombongan itu ditumpahkan ke satu bangsal pasar, jenis apa saja yang tersedia? Kedua, jenis barang apa yang tanpa kecuali pasti ada di setiap perahu dalam rombongan itu?\"",
      "Damar memandangi tiga perahu yang berayun tenang di permukaan air cokelat keemasan. Untuk pertanyaan pertama, ia cukup menyapu mata ke semua dek: lada putih, kopi, dan madu hutan. Cukup ada di salah satu perahu saja, barang itu sudah pasti tersedia di bangsal pasar. Untuk pertanyaan kedua, ia harus jauh lebih ketat. Kopi absen di Perahu Ketiga. Madu hutan absen di Perahu Kesatu. Satu-satunya muatan yang hadir setia di ketiga perahu tanpa satu pun bolong hanyalah lada putih.",
      "\"Lada putih itu seperti jangkar rombongan,\" bisik Damar, baru menyadari betapa rapinya pola itu. \"Kalau satu perahu saja tidak membawanya, daftar bersama seluruh rombongan langsung runtuh menjadi kosong.\"",
      "Menjelang siang, perahu pengangkut besar akhirnya siap bertolak. Akan tetapi, sebuah telegram singkat datang dari kampung seberang: gudang mereka ternyata masih penuh oleh seluruh jenis barang yang dibawa Cik Lani. Mereka tidak butuh kiriman apa pun yang sudah ada di daftar perahu oker.",
      "\"Kalau begitu,\" kata Bang Jali sambil tertawa renyah, \"kita kirim saja muatan perahuku yang tidak ada di perahu Cik Lani.\"",
      "Damar memandangi daftar perahu Bang Jali: lada putih, gula aren, kayu manis, garam kasar. Lalu ia mencoret setiap barang yang juga tertulis di perahu Cik Lani. Lada putih dicoret. Garam kasar dicoret. Bagaimana dengan minyak kelapa dan kain tenun milik Cik Lani? Keduanya memang tidak pernah ada di perahu Bang Jali, jadi tidak ada yang perlu dicoret darinya. Yang tersisa di kertas Damar hanyalah dua nama yang bersih: gula aren dan kayu manis.",
      "\"Perhatikan baik-baik, Mar,\" ucap Cik Lani pelan sambil memandang riak sungai yang mulai memantulkan cahaya tengah hari. \"Membuang muatanku dari perahu Bang Jali menyisakan gula aren dan kayu manis. Tapi kalau dibalik—membuang muatan Bang Jali dari perahuku—sisanya adalah minyak kelapa dan kain tenun. Arah pemotongan tidak pernah bisa ditukar begitu saja.\"",
      "Damar melipat catatan dermaganya dengan hati-hati. Di tengah hiruk pikuk suara mesin kelotok dan bau kayu basah, ia merasa baru saja mempelajari bahasa rahasia sungai: bahwa segala pertemuan, penyaringan, dan pemisahan di dunia nyata tunduk pada ketertiban yang bening dan tak terbantahkan.",
    ],
    intermezzos: [
      {
        afterParagraphIndex: 6,
        image: "/images/gabungan-dan-irisan/cerpen-intermezzo-1.webp",
        caption: "Dua perahu kayu di Muara Kapuas: tempat seluruh muatan disatukan atau disaring titik temunya.",
        quote: "Tidak ada yang tercecer, tidak ada pula yang dicatat ganda.",
      },
      {
        afterParagraphIndex: 14,
        image: "/images/gabungan-dan-irisan/cerpen-intermezzo-2.webp",
        caption: "Tiga perahu dalam satu rombongan: satu barang yang hadir di semua dek menjadi inti bersama.",
        quote: "Kalau satu perahu saja tidak membawanya, daftar bersama seluruh rombongan langsung runtuh menjadi kosong.",
      },
    ],
    mappings: [
      {
        storyElement: "Daftar induk perahu pengangkut dari perahu Bang Jali dan Cik Lani",
        texConcept: "Gabungan Himpunan (A ∪ B)",
        formula: "A \\cup B = \\{x \\mid x \\in A \\lor x \\in B\\}",
        explanation:
          "Memuat semua jenis barang dari salah satu atau kedua perahu, tanpa menulis ulang lada putih dan garam kasar secara ganda.",
      },
      {
        storyElement: "Daftar inspeksi mutu bersama Pak Harun (lada putih, garam kasar)",
        texConcept: "Irisan Himpunan (A ∩ B)",
        formula: "A \\cap B = \\{x \\mid x \\in A \\land x \\in B\\}",
        explanation: "Hanya meloloskan barang yang hadir serentak di kedua perahu.",
      },
      {
        storyElement: "Perahu rotan-damar dan perahu paku-seng minggu lalu",
        texConcept: "Himpunan Saling Lepas (Disjoint)",
        formula: "A \\cap B = \\emptyset",
        explanation:
          "Karena tidak ada satu pun barang bersama, irisan keduanya adalah himpunan kosong.",
      },
      {
        storyElement: "Tumpahan seluruh muatan tiga perahu vs. barang wajib di ketiga perahu",
        texConcept: "Gabungan & Irisan Tergeneralisasi (⋃A dan ⋂A)",
        formula: "\\bigcup A,\\quad \\bigcap A",
        explanation:
          "⋃A mengumpulkan semua barang dari minimal satu perahu dalam rombongan; ⋂A hanya menyisakan lada putih yang hadir di setiap perahu.",
      },
      {
        storyElement: "Muatan Bang Jali setelah mencoret yang ada di daftar Cik Lani",
        texConcept: "Selisih Himpunan (A \\ B)",
        formula: "A \\setminus B = \\{x \\mid x \\in A \\land x \\notin B\\}",
        explanation:
          "Mengambil sisa milik Bang Jali saja (gula aren, kayu manis); membalik arahnya (B \\ A) memberi hasil berbeda (minyak kelapa, kain tenun).",
      },
    ],
  },

  fabel: {
    title: "Oti, Dodo, dan Piknik Kerikil Sungai",
    subtitle: "Dongeng ceria tentang menyatukan kerikil, mencari mainan kembar, dan menjaga sisa unik",
    ageLabel: "Usia 4–7 tahun",
    moral:
      "Kita bisa menyatukan semua milik bersama, mencari kesamaan yang kita suka berdua, atau menyisakan yang unik milik sendiri.",
    pages: [
      {
        pageNumber: 1,
        title: "Tikar Gabungan di Tepi Sungai",
        text: "Di pagi yang cerah, Oti si Berang-berang dan Dodo si Bebek menuangkan dua ember kerikil sungai warna-warni ke satu tikar piknik besar. Semua warna dari ember Oti dan ember Dodo kini menyatu di atas tikar—warna yang sama cukup dihitung satu jenis saja!",
        image: "/images/gabungan-dan-irisan/fabel-1.webp",
        parentTip: "Ajak anak mengenali gabungan (A ∪ B): semua benda dari salah satu atau kedua wadah berkumpul menjadi satu tanpa duplikat.",
      },
      {
        pageNumber: 2,
        title: "Simpai Kembar yang Beririsan",
        text: "Sorenya, dua sahabat rimba meletakkan dua simpai besar di rumput hijau hingga tepinya bertumpuk. Di bagian tengah yang bersinar hangat, mereka menaruh mainan yang sama-sama mereka sukai. Hanya yang disukai berdua yang boleh duduk di tengah!",
        image: "/images/gabungan-dan-irisan/fabel-2.webp",
        parentTip: "Inilah irisan (A ∩ B): hanya anggota yang hadir di kedua lingkaran sekaligus yang berada di area tengah.",
      },
      {
        pageNumber: 3,
        title: "Dua Lingkaran yang Saling Lepas",
        text: "Lalu mereka mencoba permainan baru: menggambar dua lingkaran berjauhan di padang rumput dan melambai riang melintasi ruang kosong di antara keduanya. Karena tak ada satu pun tempat yang bersentuhan, lingkaran mereka disebut saling lepas!",
        image: "/images/gabungan-dan-irisan/fabel-3.webp",
        parentTip: "Kenalkan istilah 'saling lepas' (A ∩ B = ∅): ketika tidak ada satu pun anggota yang sama.",
      },
      {
        pageNumber: 4,
        title: "Mangkuk Panen Tiga Sahabat",
        text: "Tak lama kemudian, tiga sahabat rimba datang membawa keranjang kecil masing-masing dan menumpahkan seluruh isinya ke satu mangkuk panen raksasa di bawah pohon rindang. Bukan cuma dua keranjang—banyak keranjang pun bisa digabung sekaligus!",
        image: "/images/gabungan-dan-irisan/fabel-4.webp",
        parentTip: "Memperkenalkan gabungan besar (⋃A): menyatukan seluruh isi dari banyak wadah sekaligus.",
      },
      {
        pageNumber: 5,
        title: "Kerang Unik Milik Kiki",
        text: "Saat matahari mulai condong ke barat, Kiki si Kelinci menyisihkan kerang-kerang yang juga dimiliki sahabatnya. Di dalam keranjangnya kini tersisa kerang-kerang unik miliknya sendiri. Ia tersenyum bangga melihat hasil pilihannya yang rapi!",
        image: "/images/gabungan-dan-irisan/fabel-5.webp",
        parentTip: "Inilah selisih himpunan (A \\ B): mengambil semua isi A lalu membuang yang juga ada di B.",
      },
    ],
  },

  poem: {
    title: "Tiga Cara Air Bertemu",
    subtitle: "Sajak bebas kontemplatif tentang menyatu, beririsan, dan memisah",
    image: "/images/gabungan-dan-irisan/puisi-art.webp",
    stanzas: [
      {
        lines: [
          "Dua sungai yang turun dari lereng berbeda",
          "menuangkan seluruh kerikilnya ke muara yang sama;",
          "yang datang dari kiri atau kanan berhak tinggal,",
          "tanpa perlu menyebut nama yang sama dua kali.",
        ],
      },
      {
        lines: [
          "Namun di jembatan sempit tempat dua arus bersilang,",
          "hanya cahaya yang memantul di kedua permukaan",
          "yang sanggup bertahan di tengah pusaran—",
          "dan bila dua tebing tak pernah saling sentuh,",
          "pertemuan mereka tinggal hening yang kosong.",
        ],
      },
      {
        lines: [
          "Ada pula saat angin memotong bayangan,",
          "menyisakan daun milik satu pohon semata,",
          "melepaskan segala yang juga tumbuh di halaman seberang;",
          "sebab memberi batas bukan berarti memusuhi,",
          "melainkan mengenali rupa sendiri dengan jujur.",
        ],
      },
      {
        lines: [
          "Demikianlah pikiran merajut dunia dari himpunan:",
          "kadang merangkul semua dalam satu mangkuk luas,",
          "kadang menyaring inti yang setia di setiap wadah,",
          "kadang melucuti yang serupa agar yang tunggal tampak terang.",
        ],
      },
    ],
    literaryNote:
      "Bait pertama melukiskan gabungan (∪), bait kedua irisan (∩) dan saling lepas, bait ketiga selisih (\\), dan bait penutup merangkum operasi besar ⋃ dan ⋂.",
  },

  verse: {
    surahTitle: "Lembaran Pertemuan dan Pemisahan",
    subtitle: "Enam ayat alegoris tentang merangkul, menyaring, dan memisahkan",
    invocation: "Dengan ketenangan yang menyatukan dan kebijaksanaan yang memilah.",
    verses: [
      {
        number: 1,
        text: "Pandanglah dua bejana yang dituangkan ke dalam satu telaga; segala yang berada di bejana pertama atau di bejana kedua menjadi milik telaga itu, tanpa ada satu pun yang digandakan sia-sia.",
        gloss: "Definisi gabungan A ∪ B = {x | x ∈ A ∨ x ∈ B}.",
      },
      {
        number: 2,
        text: "Dan apabila engkau menuangkan bejana yang hampa ke dalam bejana yang penuh, tiadalah berubah isi yang penuh itu barang sedikit pun.",
        gloss: "Sifat identitas gabungan: A ∪ ∅ = A.",
      },
      {
        number: 3,
        text: "Adapun tempat bersilangnya dua jalan, tiadalah berdiam di sana melainkan apa yang menginjakkan kaki pada kedua jalan itu secara serentak.",
        gloss: "Definisi irisan A ∩ B = {x | x ∈ A ∧ x ∈ B}.",
      },
      {
        number: 4,
        text: "Apabila tiada satu pun jejak yang sama di antara keduanya, ketahuilah bahwa keduanya saling lepas, dan titik temunya adalah kehampaan yang murni.",
        gloss: "Himpunan saling lepas (disjoint): A ∩ B = ∅.",
      },
      {
        number: 5,
        text: "Ketika banyak bejana berhimpun dalam satu keluarga besar, gabungan agungnya menghimpun segala yang tersimpan walau hanya di satu bejana; sedang irisan agungnya menuntut kesetiaan pada setiap bejana tanpa terkecuali.",
        gloss: "Gabungan besar ⋃A (kuantor ∃) dan irisan besar ⋂A (kuantor ∀).",
      },
      {
        number: 6,
        text: "Dan apabila engkau mengambil isi bejana pertama seraya menanggalkan segala yang juga dimiliki bejana kedua, itulah selisih yang memisahkan; janganlah engkau menyangka arah pemisahan itu dapat dibalik dengan hasil yang serupa.",
        gloss: "Selisih himpunan A \\ B = {x | x ∈ A ∧ x ∉ B}, tidak komutatif.",
      },
    ],
    closingReflection:
      "Ketertiban operasi himpunan mengajarkan kita kapan merangkul dengan 'atau', kapan menyaring dengan 'dan', dan kapan memberi batas yang jujur.",
  },

  socratic: {
    title: "Bincang Sokrates: Tiga Gerak di Atas Meja",
    setting: "Di teras perpustakaan kota sore hari, sambil menyusun dua kartu daftar buku",
    turns: [
      {
        id: "t1",
        speaker: "Sokrates",
        text: "Kita punya A = {a, b, c} dan B = {b, c, d}. Jika aku membentuk gabungan A ∪ B, apakah huruf b dan c muncul dua kali sehingga isinya ada enam?",
        choices: [
          {
            label: "Tidak, cukup sekali saja: {a, b, c, d}. Himpunan tidak menghitung pengulangan.",
            nextId: "t2-good",
            insight: "Tepat sekali! Gabungan hanya peduli apakah suatu unsur hadir di minimal satu himpunan.",
          },
          {
            label: "Ya, karena b dan c ada di A dan juga di B, jadi ditulis {a, b, b, c, c, d}.",
            nextId: "t2-fix",
            insight: "Hati-hati—ingat prinsip ekstensionalitas: menulis anggota yang sama berkali-kali tidak menambah anggota baru.",
          },
        ],
      },
      {
        id: "t2-good",
        speaker: "Sokrates",
        text: "Bagus. Sekarang, bagaimana jika A ternyata himpunan bagian dari B (A ⊆ B)? Apa hasil dari A ∪ B dan A ∩ B?",
        choices: [
          {
            label: "A ∪ B menjadi B, dan A ∩ B menjadi A.",
            nextId: "t3",
            insight: "Sempurna! Semua isi A sudah ada di B, sehingga gabungan diserap oleh B, sedangkan irisan menyisakan A.",
          },
          {
            label: "Keduanya menjadi kosong karena saling meniadakan.",
            nextId: "t3",
            insight: "Coba bayangkan A = {1} dan B = {1, 2}: gabungannya {1, 2} = B, dan irisannya {1} = A.",
          },
        ],
      },
      {
        id: "t2-fix",
        speaker: "Sokrates",
        text: "Karena {a, b, b, c, c, d} sama persis dengan {a, b, c, d}, setiap anggota cukup dicatat sekali. Sekarang uji: jika A = {a, b, c} dan C = {0, 1}, apakah A ∩ C?",
        choices: [
          {
            label: "Himpunan kosong ∅, dan A serta C disebut saling lepas.",
            nextId: "t3",
            insight: "Benar! Tidak ada satu pun anggota bersama, sehingga A ∩ C = ∅.",
          },
          {
            label: "Tidak bisa dihitung karena huruf dan angka berbeda jenis.",
            nextId: "t3",
            insight: "Tetap bisa dihitung! Justru karena tidak ada yang sama, hasil irisannya terdefinisi jelas sebagai ∅.",
          },
        ],
      },
      {
        id: "t3",
        speaker: "Sokrates",
        text: "Terakhir, lihat selisih A \\ B untuk A = {a, b, c} dan B = {b, c, d}. Apakah hasilnya sama dengan B \\ A?",
        choices: [
          {
            label: "Berbeda! A \\ B = {a}, sedangkan B \\ A = {d}.",
            nextId: "t4",
            insight: "Cemerlang! Selisih himpunan tidak komutatif—arah pengurangan menentukan apa yang tersisa.",
          },
          {
            label: "Sama saja, keduanya menyisakan {a, d}.",
            nextId: "t4",
            insight: "{a, d} adalah selisih simetris. Selisih biasa A \\ B hanya mengambil anggota A yang tidak ada di B, yaitu {a}.",
          },
        ],
      },
      {
        id: "t4",
        speaker: "Sokrates",
        text: "Engkau sudah menangkap inti gabungan, irisan, saling lepas, dan selisih—serta bagaimana sifatnya meluas ke keluarga banyak himpunan lewat ⋃A dan ⋂A. Mari teruskan perjalanan!",
      },
    ],
  },

  thread: {
    authorName: "Nadia · Catatan Himpunan",
    authorHandle: "@nadia_logika",
    authorBio: "Menerjemahkan rumus kaku menjadi akal sehat sehari-hari.",
    timestamp: "3 jam lalu",
    posts: [
      {
        index: 1,
        text: "Pernah bingung bedain simbol ∪, ∩, sama \\ waktu lihat rumus himpunan? Sebenarnya cuma 3 gerakan dapur yang kita lakukan tiap hari. Utas singkat biar langsung nempel:",
        likes: "214",
        reposts: "58",
      },
      {
        index: 2,
        text: "1/ GABUNGAN (A ∪ B). Bentuk simbolnya kayak mangkuk terbuka ke atas—menampung semua! Syarat masuknya longgar: ada di A ATAU ada di B (atau keduanya). Ingat, anggota yang sama gak ditulis dobel!",
        formula: "\\{a,b,c\\} \\cup \\{a,0,1\\} = \\{a,b,c,0,1\\}",
        likes: "162",
        reposts: "31",
        reply: {
          handle: "@bagas_kopi",
          displayName: "Bagas",
          time: "2 jam lalu",
          text: "Ohhh pantesan! Berarti kalau digabung sama himpunan kosong ∅, hasilnya ya balik lagi ke himpunan awal ya?",
          nestedReply: {
            handle: "@nadia_logika",
            displayName: "Nadia · Catatan Himpunan",
            time: "2 jam lalu",
            text: "Betul banget! A ∪ ∅ = A. Kayak menuang gelas kosong ke teko penuh—isinya gak berubah.",
          },
        },
      },
      {
        index: 3,
        text: "2/ IRISAN (A ∩ B). Simbolnya kayak jembatan sempit. Syaratnya ketat: HARUS ada di A DAN ada di B sekaligus. Kalau gak ada satu pun yang sama (A ∩ B = ∅), keduanya disebut SALING LEPAS (disjoint).",
        formula: "\\{a,b,c\\} \\cap \\{0,1\\} = \\emptyset",
        likes: "149",
        reposts: "27",
      },
      {
        index: 4,
        text: "3/ Gimana kalau himpunannya banyak banget, bukan cuma dua? Pakai versi raksasanya: ⋃A (gabungan semua kotak di dalam A) dan ⋂A (irisan semua kotak di dalam A). Kalau kotak-kotaknya diberi nomor i ∈ I, ditulis ⋃_{i∈I} A_i dan ⋂_{i∈I} A_i.",
        formula: "\\bigcup A = \\{a,b,d,e\\}, \\quad \\bigcap A = \\{a\\}",
        likes: "138",
        reposts: "24",
      },
      {
        index: 5,
        text: "4/ SELISIH (A \\ B). Baca aja: 'isi A, tapi buang semua yang muncul di B'. Hati-hati, kebalikannya beda jauh: {b,c,d} \\ {a,b,c} = {d}!",
        formula: "\\{a,b,c\\} \\setminus \\{b,c,d\\} = \\{a\\}",
        likes: "184",
        reposts: "39",
        reply: {
          handle: "@rani_sains",
          displayName: "Rani",
          time: "1 jam lalu",
          text: "Bonus keren: kalau A ⊊ B (bagian sejati), berarti B \\ A dijamin TIDAK kosong ya, soalnya pasti ada minimal satu anggota B yang gak di A!",
        },
      },
    ],
  },

  aphorisms: {
    intro: "Delapan kalimat ringkas tentang merangkul, menyaring, dan memisahkan.",
    items: [
      {
        number: "01",
        text: "Gabungan merangkul semua tanpa menggandakan yang sudah hadir.",
        resonance: "A ∪ B memakai logika 'atau' (∨) dan tetap menghormati aturan bahwa duplikat tidak dihitung.",
      },
      {
        number: "02",
        text: "Irisan adalah kesepakatan paling jujur: hanya yang berdiri di kedua pihak yang boleh tinggal.",
        resonance: "A ∩ B menuntut syarat 'dan' (∧) terpenuhi secara serentak.",
      },
      {
        number: "03",
        text: "Dua himpunan yang saling lepas bertemu hanya di ruang hampa.",
        resonance: "Definisi disjoint: A ∩ B = ∅.",
      },
      {
        number: "04",
        text: "Menambahkan yang kosong tak menambah beban; mengiris dengan yang kosong melenyapkan segalanya.",
        resonance: "A ∪ ∅ = A, sedangkan A ∩ ∅ = ∅.",
      },
      {
        number: "05",
        text: "Ketika yang kecil sudah tinggal di dalam yang besar, gabungan memihak yang besar dan irisan memihak yang kecil.",
        resonance: "Jika A ⊆ B, maka A ∪ B = B dan A ∩ B = A.",
      },
      {
        number: "06",
        text: "Gabungan keluarga himpunan cukup butuh satu saksi; irisan keluarga himpunan menuntut kesaksian semua.",
        resonance: "⋃A memakai kuantor 'ada' (∃), sementara ⋂A memakai kuantor 'untuk semua' (∀).",
      },
      {
        number: "07",
        text: "Selisih adalah seni menyisakan diri sendiri setelah segala milik pihak lain ditanggalkan.",
        resonance: "A \\ B = {x | x ∈ A ∧ x ∉ B}.",
      },
      {
        number: "08",
        text: "Jika satu wadah sungguh lebih sempit daripada wadah lain, maka pemotongan pasti meninggalkan jejak yang tak kosong.",
        resonance: "Jika A ⊊ B, maka B \\ A ≠ ∅.",
      },
    ],
  },

  streamOfConsciousness: {
    title: "Di Atas Meja Kaca yang Bertumpuk",
    subtitle: "Catatan batin saat memandang dua lingkaran transparan saling bergeser",
    paragraphs: [
      "Coba letakkan dua lembar plastik mika berwarna di atas meja terang—satu kuning kunyit, satu biru langit—lalu geser perlahan sampai tepinya bersentuhan; tiba-tiba mata menangkap tiga wilayah yang berbicara dengan bahasa berbeda, seluruh hamparan warna yang disentuh salah satu mika itulah gabungan A ∪ B yang lapang dan menerima siapa saja tanpa menanyakan apakah ia datang dari kuning, dari biru, atau dari keduanya, sementara di tengah-tengah tempat kuning dan biru melebur menjadi hijau zamrud yang tenang berdiri irisan A ∩ B yang hanya mengizinkan tamu berpaspor ganda, dan bila tanganmu menarik kedua mika itu menjauh hingga cahaya putih meja memisahkan keduanya tanpa sisa hijau sedikit pun, itulah keheningan yang disebut saling lepas.",
      "Lalu bayangkan bukan lagi dua lembar mika, melainkan setumpuk puluhan lembar transparan yang tersimpan dalam satu map besar bernama A, masing-masing diberi nomor urut i ∈ I pada sudut kanan atasnya; ketika lampu dinyalakan dari bawah, bayangan terluas yang dibentuk oleh setidaknya satu lembar saja adalah gabungan besar ⋃A—tempat setiap anggota dari setiap kotak ikut menampakkan diri—sedangkan titik paling pekat di pusat yang tertutup oleh seluruh lembar tanpa satu pun bolong adalah irisan besar ⋂A, tempat syarat 'untuk setiap' bekerja dengan ketegasan yang tak bisa ditawar.",
      "Akhirnya, tataplah bulan sabit kuning yang tersisa di sisi kiri setelah bagian hijau di tengahnya seolah digunting keluar: itulah selisih A \\ B, segala milik A yang menolak bernaung di bawah B, dan begitu pandangan berpindah ke bulan sabit biru di sisi kanan engkau segera sadar bahwa B \\ A menceritakan kisah yang sama sekali berlainan, sebab membuang B dari A tidak pernah sama dengan membuang A dari B, dan bila suatu hari mika kuning ternyata seluruhnya muat di dalam mika biru tanpa menutupinya secara penuh, maka di sekeliling tepinya pasti selalu ada pinggiran biru yang tersisa—tanda pasti bahwa B \\ A tidak mungkin kosong.",
    ],
  },

  song: {
    title: "Satu Mangkuk, Satu Temu",
    artist: "Ansambel Muara",
    album: "Almanak Himpunan · Sisi A",
    tempo: "98 BPM · Santai",
    keySignature: "G Mayor",
    coverImage: "/images/gabungan-dan-irisan/lagu-cover.webp",
    gradientFrom: "#0f766e",
    gradientTo: "#d97706",
    sections: [
      {
        label: "Bait 1",
        rhymePattern: "A-A-B-B",
        lines: [
          "Dua keranjang tiba di beranda pagi,",
          "Satu dari hulu, satu dari tepi,",
          "Tumpahkan semua dalam satu mangkuk luas,",
          "Yang datang kembar cukup ditulis sekali pas.",
        ],
      },
      {
        label: "Sarilagu (Chorus)",
        rhymePattern: "A-A-B-B",
        lines: [
          "Gabungan merangkul, irisan menyaring,",
          "Mana yang hadir di dua sisi yang bening,",
          "Bila tak bersua, keduanya saling lepas,",
          "Selisih memotong hingga sisa pun jelas.",
        ],
      },
      {
        label: "Bait 2",
        rhymePattern: "A-A-B-B",
        lines: [
          "Puluhan kotak berjajar rapi bernomor,",
          "Gabungan besar buka semua pintu longgar,",
          "Irisan besar tanya siapa yang setia,",
          "Hadir di tiap kotak tanpa pernah alpa.",
        ],
      },
      {
        label: "Titilagu (Bridge)",
        rhymePattern: "A-A-A-A",
        lines: [
          "Buang B dari A, bukan buang A dari B,",
          "Arah langkahmu menentukan sisa di tepi,",
          "Jika A di dalam B, tak perlu ragu lagi,",
          "Gabungannya B utuh, irisannya A sendiri.",
        ],
      },
      {
        label: "Outro",
        rhymePattern: "A-A",
        lines: [
          "Satu mangkuk lebar, satu titik temu,",
          "Tiga gerak sederhana merajut himpunan baru.",
        ],
      },
    ],
    musicalNote:
      "Lagu folk akustik dengan petikan gitar 4/4 yang ringan—setiap bait memetakan satu operasi himpunan dari gabungan hingga selisih.",
  },

  assembly: {
    productName: "TAMAN DUA KOLAM TERATAI",
    productSubtitle: "Bedah & Rakit Pertemuan Air, Bunga Bersama, dan Sekat Bambu Satu Arah",
    serialCode: "ALAM-04",
    difficulty: "Mudah · 5 Langkah",
    estimatedMinutes: 6,
    partsList: [
      { code: "KOLAM-A", name: "Kolam Teratai Senja (Kiri)", qty: "1 kolam", conceptMatch: "Kumpulan pertama" },
      { code: "KOLAM-B", name: "Kolam Teratai Nila (Kanan)", qty: "1 kolam", conceptMatch: "Kumpulan kedua" },
      { code: "TELAGA", name: "Bukaan Air Penyatuan", qty: "1 jalur", conceptMatch: "Gabungan seluruh bunga tanpa dihitung ganda" },
      { code: "BUNGA-INTI", name: "Kuntum Emas di Wilayah Tengah", qty: "1 kuntum", conceptMatch: "Irisan bunga yang tumbuh di kedua kolam sekaligus" },
      { code: "SEKAT", name: "Palang Bambu Pemisah Satu Arah", qty: "1 bilah", conceptMatch: "Selisih yang menyisakan bunga milik satu kolam saja" },
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Siapkan Dua Kolam Berdampingan",
        partsUsed: ["KOLAM-A", "KOLAM-B"],
        instruction:
          "Bentangkan Kolam Senja di sisi kiri dan Kolam Nila di sisi kanan. Biarkan keduanya terpisah dulu di awal untuk melihat wujud dua taman yang belum bersentuhan.",
        tip: "Saat dua kolam terpisah tanpa satu pun bunga yang sama, keduanya berada dalam keadaan saling lepas.",
      },
      {
        stepNumber: 2,
        title: "Satukan Aliran Menjadi Satu Telaga Luas",
        partsUsed: ["KOLAM-A", "KOLAM-B", "TELAGA"],
        instruction:
          "Buka tanggul penghubung agar seluruh jenis bunga dari Kolam Senja maupun Kolam Nila tampak dalam satu hamparan luas. Bunga yang kebetulan tumbuh di kedua kolam tetap cukup disebut satu jenis.",
        tip: "Menyatukan kolam yang penuh dengan kolam kering tak akan menambah atau mengurangi satu pun bunga.",
      },
      {
        stepNumber: 3,
        title: "Amati Kuntum Emas di Perpotongan Air",
        partsUsed: ["KOLAM-A", "KOLAM-B", "BUNGA-INTI"],
        instruction:
          "Dekatkan kedua kolam hingga tepinya saling tumpang tindih. Pusatkan pandangan hanya pada kolam kecil di tengah tempat kedua aliran bertemu—di sanalah bunga yang dimiliki berdua mengapung.",
        tip: "Jika kolam digeser menjauh hingga tidak lagi bersentuhan, wilayah tengah langsung menghilang kosong.",
      },
      {
        stepNumber: 4,
        title: "Bayangkan Deretan Banyak Kolam Sekaligus",
        partsUsed: ["TELAGA", "BUNGA-INTI"],
        instruction:
          "Perluas taman menjadi tiga atau puluhan kolam berderet: mengumpulkan seluruh jenis bunga dari semua kolam memberi hamparan gabungan besar, sedangkan mencari bunga yang wajib hadir di setiap kolam memberi inti bersama yang jauh lebih ketat.",
        tip: "Cukup satu kolam saja tidak menumbuhkan bunga tertentu, maka bunga itu gugur dari daftar bersama seluruh taman.",
      },
      {
        stepNumber: 5,
        title: "Pasang Palang Bambu Pemisah Satu Arah",
        partsUsed: ["KOLAM-A", "KOLAM-B", "SEKAT"],
        instruction:
          "Turunkan palang bambu tepat di batas Kolam Nila untuk menyisakan bulan sabit Kolam Senja yang murni tanpa bunga milik Kolam Nila. Perhatikan bahwa membalik arah sekat menyisakan sisi kanan yang sama sekali berbeda!",
        tip: "Jika kolam kecil seluruhnya berada di dalam kolam besar, menyingkirkan kolam kecil selalu menyisakan pinggiran air di kolam besar.",
      },
    ],
  },

  guidedImagery: {
    title: "Tiga Cahaya di Atas Telaga",
    intro:
      "Tarik napas pelan. Kita akan membayangkan dua berkas sorot cahaya di atas permukaan air yang tenang, untuk merasakan sendiri perbedaan antara gabungan, irisan, dan selisih.",
    steps: [
      {
        stepNumber: 1,
        durationSec: 30,
        title: "Dua Lingkaran Cahaya",
        prompt:
          "Bayangkan dua lampu sorot—satu hangat berwarna emas (A), satu sejuk berwarna biru (B)—jatuh ke permukaan kolam yang gelap dan tenang. Beberapa daun teratai mengapung di cahaya emas, beberapa di cahaya biru, dan beberapa tepat di perpotongan keduanya.",
        sensoryCue: "Lihat seluruh hamparan terang sebagai gabungan A ∪ B.",
        image: "/images/gabungan-dan-irisan/guided-1.webp",
        conceptAnchor: "Gabungan A ∪ B",
      },
      {
        stepNumber: 2,
        durationSec: 30,
        title: "Menyempit ke Titik Temu",
        prompt:
          "Kini redupkan semua bagian yang hanya tersentuh satu lampu. Yang tersisa hanyalah permata hijau zamrud di tengah, tempat cahaya emas dan biru menyatu. Itulah A ∩ B. Jika kedua lampu digeser menjauh hingga tak bersentuhan, titik tengah itu padam menjadi ∅.",
        sensoryCue: "Rasakan ketegasan syarat 'dan' pada irisan.",
        image: "/images/gabungan-dan-irisan/section-intersection.webp",
        conceptAnchor: "Irisan A ∩ B & Saling Lepas",
      },
      {
        stepNumber: 3,
        durationSec: 30,
        title: "Bulan Sabit yang Tersisa",
        prompt:
          "Sekarang nyalakan kembali lampu emas A, lalu letakkan penghalang gelap tepat menutupi seluruh lingkaran biru B. Yang tampak bersinar hanyalah bentuk bulan sabit emas di sisi kiri: itulah A \\ B, milik A murni tanpa bayangan B.",
        sensoryCue: "Amati bahwa membalik penghalang menghasilkan bulan sabit biru B \\ A yang berbeda.",
        image: "/images/gabungan-dan-irisan/section-difference.webp",
        conceptAnchor: "Selisih A \\ B",
      },
    ],
  },

  animation: {
    title: "Animasi Visual: Gabungan, Irisan & Selisih",
    subtitle:
      "Simulasi gerak 3 babak yang memperlihatkan transformasi A ∪ B, A ∩ B (termasuk saling lepas & ⋃A/⋂A), serta selisih satu arah A \\ B.",
    sceneLabels: [
      "Babak 1 · Gabungan A ∪ B (Menyatu Tanpa Duplikat)",
      "Babak 2 · Irisan A ∩ B & Keluarga ⋃A / ⋂A",
      "Babak 3 · Selisih Satu Arah A \\ B vs B \\ A",
    ],
  },

  faq: {
    intro:
      "Lima belas pertanyaan yang paling sering muncul tentang gabungan, irisan, himpunan saling lepas, operasi keluarga himpunan, dan selisih.",
    items: [
      {
        id: "faq-1",
        category: "Dasar",
        question: "Apa perbedaan paling mudah diingat antara ∪ dan ∩?",
        answer:
          "Ingat bentuknya: ∪ (union/gabungan) terbuka ke atas seperti mangkuk yang menampung semuanya ('atau'), sedangkan ∩ (intersection/irisan) melengkung ke bawah seperti gerbang sempit yang hanya meloloskan anggota bersama ('dan').",
      },
      {
        id: "faq-2",
        category: "Dasar",
        question: "Dalam A ∪ B, jika suatu unsur ada di A dan juga di B, apakah ia masuk?",
        answer:
          "Ya! Kata 'atau' dalam matematika bersifat inklusif—artinya boleh di A saja, boleh di B saja, atau di keduanya sekaligus. Dan karena ini himpunan, unsur tersebut tetap cukup dicatat satu kali.",
        formula: "A \\cup B = \\{x \\mid x \\in A \\lor x \\in B\\}",
      },
      {
        id: "faq-3",
        category: "Dasar",
        question: "Apa hasil dari A ∪ ∅ dan A ∩ ∅?",
        answer:
          "A ∪ ∅ = A (menambah wadah kosong tidak mengubah isi), sedangkan A ∩ ∅ = ∅ (tidak ada satu pun anggota yang bisa berada di himpunan kosong).",
        formula: "A \\cup \\emptyset = A, \\quad A \\cap \\emptyset = \\emptyset",
      },
      {
        id: "faq-4",
        category: "Dasar",
        question: "Apa artinya dua himpunan disebut saling lepas (disjoint)?",
        answer:
          "Dua himpunan A dan B disebut saling lepas jika irisan keduanya kosong (A ∩ B = ∅), artinya tidak ada satu pun unsur yang menjadi anggota A sekaligus anggota B.",
        formula: "A \\cap B = \\emptyset",
      },
      {
        id: "faq-5",
        category: "Jebakan Umum",
        question: "Apakah himpunan kosong ∅ saling lepas dengan himpunan apa pun?",
        answer:
          "Ya! Untuk himpunan A apa pun, A ∩ ∅ = ∅, jadi ∅ selalu saling lepas dengan setiap himpunan (bahkan dengan dirinya sendiri).",
      },
      {
        id: "faq-6",
        category: "Lanjutan",
        question: "Mengapa jika A ⊆ B maka A ∪ B = B?",
        answer:
          "Karena setiap anggota A sudah otomatis menjadi anggota B. Jadi ketika kita mengambil semua anggota A atau B, tidak ada satu pun unsur baru yang ditambahkan di luar B.",
        formula: "A \\subseteq B \\implies A \\cup B = B",
      },
      {
        id: "faq-7",
        category: "Lanjutan",
        question: "Mengapa jika A ⊆ B maka A ∩ B = A?",
        answer:
          "Setiap anggota A juga ada di B (sehingga semua anggota A lolos irisan), sedangkan anggota B yang di luar A tidak ada di A (sehingga gugur). Sisanya persis A.",
        formula: "A \\subseteq B \\implies A \\cap B = A",
      },
      {
        id: "faq-8",
        category: "Dasar",
        question: "Apakah A ∪ B selalu sama dengan B ∪ A, dan A ∩ B selalu sama dengan B ∩ A?",
        answer:
          "Ya, baik gabungan maupun irisan bersifat simetris (komutatif). Urutan penulisan A dan B tidak mengubah hasil.",
      },
      {
        id: "faq-9",
        category: "Notasi & Rumus",
        question: "Apa bedanya A ∪ B dengan ⋃A?",
        answer:
          "A ∪ B menggabungkan dua himpunan yang disebut langsung. ⋃A bekerja pada satu himpunan A yang anggotanya sendiri adalah himpunan-himpunan, lalu menggabungkan seluruh isinya sekaligus.",
        formula: "\\bigcup A = \\{x \\mid \\exists B \\in A,\\, x \\in B\\}",
      },
      {
        id: "faq-10",
        category: "Analogi",
        question: "Bisa beri contoh konkret ⋃A dan ⋂A?",
        answer:
          "Misalkan A = {{a, b}, {a, d, e}, {a, d}}. Maka ⋃A = {a, b, d, e} (semua huruf yang muncul di minimal satu kotak), dan ⋂A = {a} (satu-satunya huruf yang hadir di ketiga kotak).",
      },
      {
        id: "faq-11",
        category: "Notasi & Rumus",
        question: "Kapan kita memakai notasi berindeks ⋃_{i ∈ I} A_i dan ⋂_{i ∈ I} A_i?",
        answer:
          "Saat himpunan-himpunan yang ingin kita gabung atau iris diberi label indeks i dari suatu himpunan indeks I—sangat berguna ketika jumlah himpunannya banyak sekali atau bahkan tak hingga (misalnya I = ℕ).",
        formula: "\\bigcup_{i \\in I} A_i, \\quad \\bigcap_{i \\in I} A_i",
      },
      {
        id: "faq-12",
        category: "Lanjutan",
        question: "Mengapa jika A ∈ B maka A ⊆ ⋃B?",
        answer:
          "Jika x adalah anggota A, dan A sendiri adalah salah satu kotak di dalam B, maka otomatis ada kotak di B (yakni A) yang memuat x. Menurut definisi ⋃B, berarti x ∈ ⋃B. Karena berlaku untuk setiap x ∈ A, maka A ⊆ ⋃B.",
        formula: "A \\in B \\implies A \\subseteq \\bigcup B",
      },
      {
        id: "faq-13",
        category: "Jebakan Umum",
        question: "Dalam A \\ B, bagaimana jika B punya anggota yang tidak ada di A?",
        answer:
          "Anggota B yang tidak ada di A diabaikan begitu saja. Misalnya {a, b, c} \\ {b, c, d} = {a}; huruf d tidak menimbulkan masalah atau nilai 'negatif'.",
      },
      {
        id: "faq-14",
        category: "Jebakan Umum",
        question: "Apakah A \\ B sama dengan B \\ A?",
        answer:
          "Secara umum tidak! Untuk A = {a, b, c} dan B = {b, c, d}, A \\ B = {a} sedangkan B \\ A = {d}. Keduanya hanya sama jika A = B (hasilnya sama-sama ∅).",
      },
      {
        id: "faq-15",
        category: "Lanjutan",
        question: "Mengapa jika A ⊊ B (bagian sejati), maka B \\ A pasti tidak kosong?",
        answer:
          "Karena A ⊊ B berarti A ⊆ B sekaligus A ≠ B. Dengan ekstensionalitas, pasti ada minimal satu unsur x yang berada di B tetapi tidak di A. Unsur x itulah yang menjadi anggota B \\ A, sehingga B \\ A ≠ ∅.",
        formula: "A \\subsetneq B \\implies B \\setminus A \\neq \\emptyset",
      },
    ],
  },

  learnMore: {
    introNote:
      "Terjemahan setia naskah asli mengenai gabungan, irisan, saling lepas, operasi tergeneralisasi & berindeks, serta selisih himpunan.",
    blocks: [
      {
        kind: "paragraph",
        body: "Pada bagian sebelumnya kita melihat cara membentuk himpunan dengan mendaftar anggotanya atau lewat syarat keanggotaan. Kita juga dapat membangun himpunan baru dari himpunan yang sudah ada dengan beberapa operasi baku.",
      },
      {
        kind: "defn",
        title: "Gabungan (Union)",
        body: "Gabungan dari dua himpunan A dan B, ditulis A ∪ B, adalah himpunan yang anggotanya merupakan anggota A atau anggota B (atau keduanya):",
        formula: "A \\cup B = \\{x \\mid x \\in A \\text{ atau } x \\in B\\}",
      },
      {
        kind: "ex",
        title: "Contoh Gabungan",
        body: "Perhatikan bagaimana pengulangan diabaikan dan bagaimana himpunan bagian serta himpunan kosong berperilaku dalam gabungan:",
        formula:
          "\\{a,b,c\\} \\cup \\{a,0,1\\} = \\{a,b,c,0,1\\}, \\quad \\{a,b,c\\} \\cup \\{a\\} = \\{a,b,c\\}, \\quad \\{a,b,c\\} \\cup \\emptyset = \\{a,b,c\\}",
      },
      {
        kind: "prob",
        title: "Latihan 1",
        body: "Buktikan bahwa jika A ⊆ B, maka A ∪ B = B.",
        formula: "A \\subseteq B \\implies A \\cup B = B",
      },
      {
        kind: "defn",
        title: "Irisan (Intersection) & Saling Lepas",
        body: "Irisan dari dua himpunan A dan B, ditulis A ∩ B, adalah himpunan yang berisi semua unsur yang menjadi anggota A sekaligus anggota B. Jika A ∩ B = ∅, maka A dan B disebut saling lepas (disjoint).",
        formula: "A \\cap B = \\{x \\mid x \\in A \\text{ dan } x \\in B\\}",
      },
      {
        kind: "ex",
        title: "Contoh Irisan",
        body: "Beberapa contoh irisan dua himpunan, termasuk pasangan yang saling lepas:",
        formula:
          "\\{a,b,c\\} \\cap \\{0,1\\} = \\emptyset, \\quad \\{a,b,c\\} \\cap \\{a,b,d\\} = \\{a,b\\}, \\quad \\{a,b,c\\} \\cap \\emptyset = \\emptyset",
      },
      {
        kind: "prob",
        title: "Latihan 2",
        body: "Buktikan secara ketat bahwa jika A ⊆ B, maka A ∩ B = A.",
        formula: "A \\subseteq B \\implies A \\cap B = A",
      },
      {
        kind: "defn",
        title: "Gabungan dan Irisan Tergeneralisasi",
        body: "Jika A adalah himpunan yang anggota-anggotanya sendiri berupa himpunan, kita mendefinisikan gabungan besar ⋃A dan irisan besar ⋂A sebagai berikut:",
        formula:
          "\\bigcup A = \\{x \\mid \\exists B \\in A,\\, x \\in B\\}, \\qquad \\bigcap A = \\{x \\mid \\forall B \\in A,\\, x \\in B\\}",
      },
      {
        kind: "ex",
        title: "Contoh Keluarga Himpunan & Indeks",
        body: "Jika A = {{a, b}, {a, d, e}, {a, d}}, maka ⋃A = {a, b, d, e} dan ⋂A = {a}. Untuk keluarga berindeks {A_i : i ∈ I}:",
        formula:
          "\\bigcup_{i \\in I} A_i = \\{x \\mid \\exists i \\in I,\\, x \\in A_i\\}, \\qquad \\bigcap_{i \\in I} A_i = \\{x \\mid \\forall i \\in I,\\, x \\in A_i\\}",
      },
      {
        kind: "prob",
        title: "Latihan 3",
        body: "Buktikan bahwa jika A ∈ B, maka A ⊆ ⋃B.",
        formula: "A \\in B \\implies A \\subseteq \\bigcup B",
      },
      {
        kind: "defn",
        title: "Selisih Himpunan (Difference)",
        body: "Selisih himpunan A \\ B adalah himpunan semua anggota A yang bukan anggota B:",
        formula: "A \\setminus B = \\{x \\mid x \\in A \\text{ dan } x \\notin B\\}",
      },
      {
        kind: "prob",
        title: "Latihan 4",
        body: "Buktikan bahwa jika A ⊊ B (A himpunan bagian sejati dari B), maka B \\ A ≠ ∅.",
        formula: "A \\subsetneq B \\implies B \\setminus A \\neq \\emptyset",
      },
    ],
    rawLatexSnippet: `\\begin{defn}[Union]
The union of two sets $A$ and $B$, written $A \\cup B$, is the set of all things which are elements of $A$, $B$, or both:
$A \\cup B = \\{x \\mid x \\in A \\text{ or } x \\in B\\}$.
\\end{defn}

\\begin{defn}[Intersection]
The intersection of two sets $A$ and $B$, written $A \\cap B$, is the set of all things which are elements of both $A$ and $B$:
$A \\cap B = \\{x \\mid x \\in A \\text{ and } x \\in B\\}$.
Two sets are disjoint if $A \\cap B = \\emptyset$.
\\end{defn}

\\begin{defn}[Difference]
The difference $A \\setminus B$ is the set of all elements of $A$ which are not also elements of $B$:
$A \\setminus B = \\{x \\mid x \\in A \\text{ and } x \\notin B\\}$.
\\end{defn}`,
  },
};
