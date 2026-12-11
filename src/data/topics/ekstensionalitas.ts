import type { TopicContent } from "@/data/topic-schema";
import { EKSTENSIONALITAS_SHORT_STORY } from "./ekstensionalitas-cerpen";

export const EKSTENSIONALITAS_TOPIC: TopicContent = {
  sectionId: "sfr-set-bas",
  slug: "ekstensionalitas",
  partSlug: "teori-himpunan-naif",
  chapterSlug: "himpunan",
  title: "Ekstensionalitas",
  originalTitle: "Extensionality",
  texPath: "content/sets-functions-relations/sets/basics.tex",
  githubUrl:
    "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/basics.tex",

  concepts: [
    {
      id: "bas-set",
      kind: "Definisi",
      label: "Himpunan, Anggota & Himpunan Kosong",
      formula: "x \\in A, \\quad x \\notin A, \\quad \\emptyset",
      summary:
        "Himpunan adalah kumpulan objek yang dipandang sebagai satu objek tunggal. Objek di dalamnya disebut anggota (elemen). Himpunan tanpa anggota disebut himpunan kosong (∅).",
      connectionNote: "Menjadi dasar seluruh penjelasan di halaman-halaman topik ini.",
    },
    {
      id: "bas-explain",
      kind: "Penjelasan",
      label: "Hanya Isi yang Menentukan",
      summary:
        "Cara kita mendeskripsikan himpunan, urutan anggotanya, maupun berapa kali anggota disebut ulang tidak berpengaruh; yang penting hanyalah apa saja anggotanya.",
      connectionNote: "Diwujudkan lewat analogi keranjang belanja, peti rempah, hingga saringan.",
    },
    {
      id: "bas-defn-ext",
      kind: "Definisi",
      label: "Prinsip Ekstensionalitas",
      formula: "A = B \\iff \\forall x\\,(x \\in A \\leftrightarrow x \\in B)",
      summary:
        "Dua himpunan A dan B sama jika dan hanya jika setiap anggota A juga merupakan anggota B, dan sebaliknya.",
      connectionNote: "Menjadi pokok bahasan utama yang diuji di Ruang Main, Bincang Sokrates, dan Animasi Visual.",
    },
    {
      id: "bas-roster",
      kind: "Penjelasan",
      label: "Notasi Daftar & Ketidakpedulian Urutan/Duplikasi",
      formula: "\\{a, a, b\\} = \\{a, b\\} = \\{b, a\\}",
      summary:
        "Ekstensionalitas membenarkan penulisan daftar {a₁, ..., aₙ} sebagai SATU-SATUNYA himpunan dengan anggota tersebut, tak peduli urutan atau pengulangan.",
    },
    {
      id: "bas-ex-novice",
      kind: "Contoh",
      label: "Contoh Pemula (Saudara Richard & Bilangan < 4)",
      formula: "S = \\{\\textrm{Ruth}\\}, \\quad \\{1, 2, 3\\} = \\{3, 2, 1\\} = \\{1, 2, 1, 2, 3\\}",
      summary:
        "Himpunan saudara kandung Richard berisi satu orang {Ruth}; himpunan bilangan bulat positif kurang dari 4 tetap sama meski diacak atau diulang.",
    },
    {
      id: "bas-builder",
      kind: "Definisi",
      label: "Notasi Pembentuk Himpunan (Set-Builder)",
      formula: "\\Setabs{x}{\\phi(x)}",
      summary:
        "Menentukan himpunan melalui sifat bersama φ(x) yang harus dipenuhi x agar dihitung sebagai anggota.",
    },
    {
      id: "bas-ex-perfect",
      kind: "Contoh",
      label: "Contoh Matematika: Bilangan Sempurna 6",
      formula: "\\{6\\} = \\Setabs{x}{x \\text{ sempurna dan } 0 \\le x \\le 10}",
      summary:
        "Bilangan 6 sama dengan jumlah pembagi sejatinya (1 + 2 + 3 = 6), dan menjadi satu-satunya bilangan sempurna antara 0 dan 10.",
    },
    {
      id: "bas-prob-empty",
      kind: "Latihan",
      label: "Ketunggalan Himpunan Kosong",
      formula: "(A \\text{ kosong} \\land B \\text{ kosong}) \\implies A = B",
      summary:
        "Buktikan bahwa paling banyak hanya ada satu himpunan kosong dengan menggunakan kriteria identitas dua arah dari Ekstensionalitas.",
    },
  ],

  /* 1. LANDING PAGE */
  landing: {
    eyebrow: "Teori Himpunan Naif · Bab 1 · Topik 01",
    headline: "Yang Menentukan Sebuah Kumpulan Hanyalah Isinya",
    subheadline:
      "Lupakan dulu simbol-simbol yang tampak seram. Prinsip Ekstensionalitas sebenarnya sangat dekat dengan akal sehat sehari-hari: dua keranjang belanja dianggap sama persis kalau barang di dalamnya sama—tak peduli mana yang masuk duluan.",
    heroImage: "/images/ekstensionalitas/hero.webp",
    takeaways: [
      {
        title: "Himpunan = satu kumpulan yang dianggap satu benda",
        detail:
          "Seperti sekeranjang buah atau grup WhatsApp keluarga: isinya banyak, tapi kita membicarakannya sebagai satu kesatuan.",
      },
      {
        title: "Urutan tidak penting sama sekali",
        detail:
          "Menulis {apel, jeruk, mangga} atau {mangga, apel, jeruk} menghasilkan himpunan yang persis sama.",
      },
      {
        title: "Menyebut dua kali tidak menambah anggota",
        detail:
          "Menulis {1, 2, 1, 2, 3} tidak membuat anggotanya jadi lima—tetap sama persis dengan {1, 2, 3}.",
      },
      {
        title: "Cara bercerita berbeda, isinya sama = himpunannya sama",
        detail:
          "Mau disebut dengan mendaftar satu-satu atau lewat syarat sifat, jika isinya identik maka himpunannya tunggal.",
      },
      {
        title: "Himpunan kosong (∅) hanya ada SATU di seluruh semesta",
        detail:
          "Keranjang kosong milik siapa pun—jika sama-sama tak berisi satu benda pun—mewakili himpunan kosong yang tunggal.",
      },
      {
        title: "Uji kesamaan cukup cek dua arah",
        detail:
          "Untuk memastikan A = B, cukup pastikan semua isi A ada di B, dan semua isi B ada di A.",
      },
    ],
    openingAnecdote: {
      title: "Drama Daftar Belanja Ibu di Pasar Pagi",
      body: `Suatu Minggu pagi, Ibu menitip catatan belanja kepada Ayah di secarik kertas: “Cabai, bawang merah, tempe.” Karena takut Ayah lupa, Ibu mengirim pesan WhatsApp susulan: “Yah, jangan lupa tempe, bawang merah, cabai, oh iya cabai ya!”

Di meja makan, adik bertanya polos: “Bu, berarti daftar di kertas sama daftar di WA beda dong? Yang di WA kan urutannya kebalik dan cabainya disebut dua kali.”

Ibu tersenyum: “Sama saja, Nak! Yang Ibu maksud kan cuma tiga bahan itu.” Nah, tanpa sadar, Ibu baru saja menerapkan hukum paling mendasar dalam teori himpunan modern: Prinsip Ekstensionalitas.`,
    },
    sections: [
      {
        id: "sec-set",
        badge: "Konsep Dasar",
        title: "Apa Itu Himpunan, Anggota, dan Himpunan Kosong?",
        analogy:
          "Bayangkan sebuah kantong kain atau lingkaran kapur di lantai. Apa pun yang ada di dalam lingkaran disebut anggota; lingkaran beserta seluruh isinya dianggap satu objek utuh bernama himpunan.",
        explanation:
          "Jika suatu objek x berada di dalam himpunan A, kita menulisnya dengan simbol keanggotaan. Jika tidak berada di dalamnya, simbol itu kita coret. Bagaimana kalau kantongnya sama sekali tidak berisi apa-apa? Ia tetap sah menjadi himpunan, dan kita memberinya nama khusus: himpunan kosong.",
        formula: "x \\in A \\qquad x \\notin A \\qquad \\emptyset",
        formulaCaption:
          "x anggota A; x bukan anggota A; dan ∅ adalah himpunan kosong tanpa satu pun anggota.",
        image: "/images/ekstensionalitas/section-set.webp",
        imageCaption: "Beragam benda sehari-hari yang dihimpun ke dalam satu batas tunggal.",
      },
      {
        id: "sec-ext",
        badge: "Definisi Utama",
        title: "Prinsip Ekstensionalitas: Isi adalah Segalanya",
        analogy:
          "Bayangkan dua daftar tamu undangan pernikahan. Satu dicetak di kertas emas rapi berurut abjad, satu lagi ditulis tangan acak-acakan di buku tulis. Kalau orang-orang yang diundang persis sama, kedua daftar itu menunjuk himpunan tamu yang identik.",
        explanation:
          "Dalam logika dan matematika, kita meresmikan akal sehat ini menjadi Definisi Ekstensionalitas: Jika A dan B adalah himpunan, maka A sama dengan B (A = B) jika dan hanya jika setiap anggota A juga merupakan anggota B, dan sebaliknya setiap anggota B juga merupakan anggota A.",
        formula: "A = B \\iff \\forall x\\,(x \\in A \\leftrightarrow x \\in B)",
        formulaCaption:
          "A sama dengan B jika dan hanya jika untuk setiap x, x ada di A tepat ketika x ada di B.",
        image: "/images/ekstensionalitas/hero.webp",
        imageCaption: "Wadah boleh berbeda bentuk, tetapi kesamaan isi menyatukan keduanya.",
      },
      {
        id: "sec-order-dup",
        badge: "Konsekuensi & Contoh Pemula",
        title: "Urutan Diacak? Nama Diulang? Tetap Himpunan yang Sama!",
        analogy:
          "Kalau di absen arisan RT namamu tidak sengaja tertulis dua kali, apakah tiba-tiba tubuhmu membelah jadi dua orang? Tentu tidak!",
        explanation:
          "Karena Ekstensionalitas hanya peduli apakah suatu benda masuk atau tidak, kita bisa mendaftar anggota di dalam kurung kurawal. Dalam contoh pemula Open Logic: himpunan saudara kandung Richard berisi satu orang S = {Ruth}, dan himpunan bilangan bulat positif kurang dari 4 yaitu {1, 2, 3} sama persis dengan {3, 2, 1} maupun {1, 2, 1, 2, 3}.",
        formula: "\\{a, a, b\\} = \\{a, b\\} = \\{b, a\\} \\qquad \\{1, 2, 3\\} = \\{3, 2, 1\\} = \\{1, 2, 1, 2, 3\\}",
        formulaCaption:
          "Pengulangan dan pertukaran posisi di dalam kurung kurawal tidak mengubah himpunan.",
        image: "/images/ekstensionalitas/section-order-dup.webp",
        imageCaption: "Tiga cara menulis daftar yang semuanya mengarah pada himpunan tunggal yang sama.",
      },
      {
        id: "sec-builder",
        badge: "Notasi & Contoh Matematika",
        title: "Menyaring Anggota dengan Syarat (Notasi Pembentuk Himpunan)",
        analogy:
          "Daripada menyebut satu per satu nama semua warga Indonesia yang punya KTP, jauh lebih praktis memasang saringan: ‘kumpulan semua orang x sedemikian rupa sehingga x memiliki KTP Indonesia’.",
        explanation:
          "Sering kali kita mendefinisikan himpunan lewat sifat bersama φ(x). Misalnya S = {x | x adalah saudara kandung Richard}. Dalam contoh matematika Open Logic, sebuah bilangan disebut ‘sempurna’ jika nilainya sama dengan jumlah seluruh pembagi sejatinya. Angka 6 sempurna karena 1 + 2 + 3 = 6, dan 6 adalah satu-satunya bilangan sempurna antara 0 dan 10. Maka penulisan daftar {6} dan penulisan saringan sifat menunjuk himpunan yang persis sama!",
        formula: "\\Setabs{x}{\\phi(x)} \\qquad \\{6\\} = \\Setabs{x}{x \\text{ sempurna dan } 0 \\le x \\le 10}",
        formulaCaption:
          "Dibaca: himpunan semua x sedemikian rupa sehingga x memiliki sifat φ(x).",
        image: "/images/ekstensionalitas/section-builder.webp",
        imageCaption: "Saringan sifat hanya meloloskan objek yang memenuhi syarat φ(x).",
      },
      {
        id: "sec-empty-proof",
        badge: "Strategi Bukti & Latihan",
        title: "Misteri Himpunan Kosong: Mengapa Hanya Ada Satu?",
        analogy:
          "Misalkan ada kotak ‘himpunan kucing yang bisa terbang ke Mars’ dan kotak ‘himpunan manusia setinggi 100 meter’. Keduanya kosong. Apakah mereka dua himpunan yang berbeda?",
        explanation:
          "Untuk membuktikan A = B, kita harus menunjukkan dua hal: (1) setiap x ∈ A pasti juga x ∈ B, dan (2) setiap y ∈ B pasti juga y ∈ A. Jika A dan B keduanya kosong, mungkinkah ada satu elemen di A yang gagal berada di B? Tidak mungkin—karena A sama sekali tidak punya elemen! Arah sebaliknya juga tidak mungkin dilanggar. Maka syarat Ekstensionalitas terpenuhi secara utuh, sehingga A = B. Hanya ada paling banyak SATU himpunan kosong!",
        formula: "(A = \\emptyset \\land B = \\emptyset) \\implies A = B",
        formulaCaption:
          "Jika A dan B sama-sama tanpa anggota, tidak ada satu pun elemen pembeda di antara keduanya.",
        image: "/images/ekstensionalitas/section-empty.webp",
        imageCaption: "Kehampaan himpunan bersifat tunggal dan tenang: hanya ada satu ∅.",
      },
    ],
  },

  /* 2. INTERACTIVE LAB */
  interactive: {
    intro:
      "Jangan hanya membaca aturannya—ujilah langsung dengan tanganmu! Masukkan atau keluarkan rempah, acak urutannya, tambahkan duplikat, jalankan saringan bilangan sempurna, lalu jawab satu tantangan singkat.",
    guideSummary:
      "Tiga percobaan di bawah membantumu merasakan langsung: (1) mengapa urutan dan pengulangan tidak mengubah himpunan, (2) bagaimana saringan sifat bekerja pada bilangan sempurna 6, dan (3) mengapa himpunan kosong hanya ada satu.",
  },

  /* 3. SHORT STORY */
  shortStory: EKSTENSIONALITAS_SHORT_STORY,

  /* 4. FABEL (< 7 TAHUN) */
  fabel: {
    title: "Dua Keranjang Kancil dan Pipit",
    subtitle: "Dongeng ceria tentang buah-buah yang sama, urutan yang terbalik, dan sarang kosong yang ajaib",
    ageLabel: "Untuk Anak Usia 4–7 Tahun",
    pages: [
      {
        pageNumber: 1,
        title: "Pagi Ceria di Kebun Buah",
        text: "Di sebuah kebun yang hangat, Kancil membawa keranjang bundar warna-warni, sedangkan Burung Pipit membawa keranjang anyaman yang tinggi. Mereka berdua baru saja memetik buah untuk piknik bersama!",
        image: "/images/ekstensionalitas/fabel-1.webp",
        parentTip:
          "Kenalkan bahwa satu keranjang penuh buah bisa dilihat sebagai satu 'himpunan' (kumpulan benda).",
      },
      {
        pageNumber: 2,
        title: "Hitung Dua Kali, Buahnya Tetap Sama",
        text: "Kancil berteriak sambil melompat, “Di keranjangku ada rambutan, mangga, rambutan lagi, pisang!” Kura-kura tua tertawa lembut, “Hei Kancil, meskipun kamu menyebut rambutan dua kali, jenis buah di keranjangmu tidak jadi bertambah banyak, lho!”",
        image: "/images/ekstensionalitas/fabel-2.webp",
        parentTip:
          "Ini mengenalkan sifat {a, a, b} = {a, b}: mengulang nama anggota tidak mengubah himpunan.",
      },
      {
        pageNumber: 3,
        title: "Beda Bentuk, Beda Urutan, Tapi Sama Persis!",
        text: "Saat kedua keranjang dibuka, Kancil dan Pipit kaget! Di keranjang biru ada belimbing, mangga, dan pisang. Di keranjang jingga ada pisang, belimbing, dan mangga. “Hore! Urutannya kebalik dan keranjangnya beda, tapi kumpulan buah kita SAMA PERSIS!”",
        image: "/images/ekstensionalitas/fabel-3.webp",
        parentTip:
          "Inilah inti Ekstensionalitas: dua kumpulan sama persis jika setiap isinya ada di kedua tempat, tak peduli urutan.",
      },
      {
        pageNumber: 4,
        title: "Sarang Mungil Tanpa Isi",
        text: "Di atas dahan keriting, ada satu sarang anyaman mungil yang kosong melompong. Kupu-kupu kuning mengintip ke dalam. “Tidak ada buah, tidak ada biji. Tapi sarang kosong ini tetap boleh disebut kumpulan, namanya Kumpulan Kosong!”",
        image: "/images/ekstensionalitas/fabel-4.webp",
        parentTip:
          "Perkenalkan himpunan kosong (∅): kumpulan tanpa anggota tetap sah dan hanya ada satu macam kehampaan.",
      },
      {
        pageNumber: 5,
        title: "Jaring Sifat Kunang-Kunang",
        text: "Sore harinya, Kancil membawa jaring ajaib. “Aku tidak perlu menghafal nama semua serangga! Aku cukup bilang: jaring ini hanya mengumpulkan kunang-kunang yang bercahaya emas!” Ting! Hanya kunang-kunang emas yang masuk ke dalam cahaya jaring.",
        image: "/images/ekstensionalitas/fabel-5.webp",
        parentTip:
          "Analogi ramah anak untuk Notasi Pembentuk Himpunan {x | φ(x)}: mengumpulkan lewat sifat bersama.",
      },
      {
        pageNumber: 6,
        title: "Pesta Lentera di Bawah Pohon Beringin",
        text: "Malam itu semua sahabat hutan berpesta lentera. Kancil tersenyum bijak, “Sekarang aku tahu rahasia besar: jangan menilai kumpulan dari bungkus atau urutannya—bukalah dulu, dan lihat siapa saja yang tinggal di dalamnya!”",
        image: "/images/ekstensionalitas/fabel-6.webp",
        parentTip:
          "Ajak anak mencoba mengelompokkan mainan di rumah lalu menukar urutannya untuk mengecek apakah kumpulannya masih sama.",
      },
    ],
    moral:
      "Mau keranjangnya bundar atau kotak, mau dihitung dari depan atau belakang, dua kumpulan itu sama persis selama isinya sama!",
  },

  /* 5. PUISI SASTRA */
  poem: {
    title: "Tiga Tetes di Atas Daun Teratai",
    subtitle: "Sebuah sajak tentang batas, kesetaraan, dan kehampaan yang tunggal",
    image: "/images/ekstensionalitas/puisi-art.webp",
    stanzas: [
      {
        lines: [
          "Di atas daun teratai yang tenang",
          "tiga tetes hujan saling bersentuhan—",
          "tak ada yang sulung, tak ada yang bungsu,",
          "tak ada barisan yang meminta didahulukan.",
        ],
      },
      {
        lines: [
          "Sebutlah ia dua kali dalam doamu,",
          "atau balikkan namanya dari barat ke timur,",
          "air tetap mengingat siapa yang tinggal di dalamnya,",
          "bukan gema bibir yang menghitung ulang.",
        ],
      },
      {
        lines: [
          "Sebab batas bukanlah dinding yang sombong,",
          "melainkan kesepakatan sunyi antara ada dan tiada:",
          "siapa pun yang kau temukan di cermin kiri,",
          "wajib kau sapa pula di cermin kanan.",
        ],
      },
      {
        lines: [
          "Dan bila kau buka dua telapak tangan yang hampa—",
          "satu milik pengembara, satu milik petani garam—",
          "jangan kira kehampaan itu berdua;",
          "di hadapan sunyi, tak ada saksi yang mampu memisahkan mereka.",
        ],
      },
      {
        lines: [
          "Hanya satu ruang kosong,",
          "hanya satu enam yang genap oleh pembaginya sendiri,",
          "hanya satu kita—",
          "ketika seluruh yang tinggal di dalam telah saling mengakui.",
        ],
      },
    ],
    literaryNote:
      "Puisi ini menghindari gaya pernyataan kaku dan memilih imaji konkret khas puisi suasana Indonesia: daun teratai dengan tiga tetes hujan (himpunan tanpa urutan), gema yang menghitung ulang (ketidakpedulian duplikasi), cermin kiri-kanan (ekstensionalitas dua arah), serta dua telapak tangan hampa (ketunggalan himpunan kosong ∅).",
  },

  /* 6. AYAT / KITAB ALEGORIS */
  verse: {
    surahTitle: "Surat Hakikat Isi",
    subtitle: "Sembilan ayat alegoris tentang Ekstensionalitas",
    invocation: "Dengan nama Kebenaran yang menimbang isi melampaui rupa.",
    verses: [
      {
        number: 1,
        text: "Sesungguhnya apa pun yang kau himpun di dalam satu lingkaran, dipandang sebagai satu wujud yang utuh di hadapan nalar.",
        gloss: "Definisi himpunan sebagai kumpulan objek yang dianggap satu objek tunggal.",
      },
      {
        number: 2,
        text: "Bagi setiap penghuni yang menetap di dalamnya, ia diakui sebagai anggota; dan bagi yang tinggal di luar batas, ia bukanlah bagian darinya.",
        gloss: "Relasi keanggotaan x ∈ A dan bukan anggota x ∉ A.",
      },
      {
        number: 3,
        text: "Dan janganlah engkau terpukau oleh bejana yang berbeda ukiran, sebab dua himpunan dinyatakan satu apabila seluruh penghuni yang pertama menetap pula pada yang kedua, dan tiada penghuni yang kedua melainkan hadir di dalam yang pertama.",
        gloss: "Prinsip Ekstensionalitas: A = B ↔ ∀x (x ∈ A ↔ x ∈ B).",
      },
      {
        number: 4,
        text: "Tidaklah barisan depan mengungguli barisan belakang, dan tidaklah sebutan yang diulang-ulang menggandakan jiwa yang telah hadir.",
        gloss: "Identitas {a, a, b} = {a, b} = {b, a}.",
      },
      {
        number: 5,
        text: "Engkau boleh menyebut himpunan dengan memanggil nama penghuninya satu per satu, atau dengan membentangkan sifat yang menyaring mereka dari semesta.",
        gloss: "Notasi daftar {a₁, ..., aₙ} vs. notasi pembentuk himpunan {x | φ(x)}.",
      },
      {
        number: 6,
        text: "Lihatlah bilangan enam yang sempurna: jumlah seluruh pembagi sejatinya kembali memeluk dirinya sendiri; mau kau panggil dengan namanya atau dengan sifat kesempurnaannya, himpunannya tetaplah satu.",
        gloss: "Contoh {6} = {x | x sempurna dan 0 ≤ x ≤ 10}.",
      },
      {
        number: 7,
        text: "Barang siapa hendak menguji apakah dua himpunan itu sejatinya tunggal, tempuhlah dua jalan: periksa setiap langkah dari yang pertama menuju yang kedua, lalu pulanglah memeriksa dari yang kedua menuju yang pertama.",
        gloss: "Strategi pembuktian identitas himpunan dua arah.",
      },
      {
        number: 8,
        text: "Adapun bejana yang tiada berisi sebutir debu pun, janganlah engkau mengira kehampaan itu berbilang banyak.",
        gloss: "Himpunan kosong ∅ bersifat unik/tunggal.",
      },
      {
        number: 9,
        text: "Sebab di antara dua kehampaan, tiada satu pun saksi yang dapat berdiri untuk membedakannya; maka keduanya luluh menjadi satu kekosongan yang tunggal.",
        gloss: "Bukti ketunggalan himpunan kosong berdasarkan Prinsip Ekstensionalitas.",
      },
    ],
    closingReflection:
      "Maha Jernih nalar yang melihat hakikat di balik rupa, dan menyatukan yang serupa tanpa tersesat oleh kulitnya.",
  },

  /* 7. DIALOG SOKRATES */
  socratic: {
    title: "Apakah Dua Keranjang Kosong Itu Berbeda?",
    setting: "Beranda pendopo senja, di antara dua cangkir kopi yang mulai mendingin",
    turns: [
      {
        id: "t1",
        speaker: "Sokrates",
        text: "Sahabatku, katakanlah kepadaku: jika aku menuliskan himpunan A = {1, 2, 3} dan engkau menuliskan B = {3, 2, 1, 2}, apakah kita sedang membicarakan dua benda yang berbeda atau satu benda yang sama?",
        choices: [
          {
            label: "Berbeda, Sokrates! B punya empat tulisan dan urutannya terbalik.",
            nextId: "t2-diff",
            insight: "Ini intuisi awal yang sangat wajar—kita sering menyamakan himpunan dengan daftar berurut (list).",
          },
          {
            label: "Sama persis, Sokrates. Anggota yang benar-benar ada di dalamnya cuma 1, 2, dan 3.",
            nextId: "t2-same",
            insight: "Tepat! Engkau langsung menyentuh inti Prinsip Ekstensionalitas.",
          },
        ],
      },
      {
        id: "t2-diff",
        speaker: "Sokrates",
        text: "Menarik! Kalau begitu, misalkan aku memanggil himpunan ‘tamu di pendopo ini’. Jika aku menyebut namamu dua kali karena lupa, apakah tiba-tiba ada dua dirimu yang duduk di kursi itu? Ataukah ‘himpunan’ hanya bertanya siapa yang hadir, bukan bagaimana aku mengucapkannya?",
        nextId: "t3",
      },
      {
        id: "t2-same",
        speaker: "Sokrates",
        text: "Bagus sekali! Engkau membedakan antara ‘cara menuliskan daftar’ dan ‘hakikat kumpulan itu sendiri’. Sekarang mari kita uji ketajaman pandanganmu lebih jauh.",
        nextId: "t3",
      },
      {
        id: "t3",
        speaker: "Sokrates",
        text: "Sekarang lihat dua deskripsi ini: himpunan P = {6}, dan himpunan Q = {x | x adalah bilangan sempurna antara 0 dan 10}. Cara menyebutnya jauh berbeda—satu langsung menyebut angka, satu lagi berupa teka-teki pembagi. Apakah P = Q?",
        choices: [
          {
            label: "Ya, P = Q! Karena 6 = 1 + 2 + 3 adalah satu-satunya bilangan yang lolos syarat Q.",
            nextId: "t4",
            insight: "Cara mendeskripsikan himpunan tidak mengubah identitasnya selama hasil saringannya identik.",
          },
          {
            label: "Tidak, karena Q adalah aturan, sedangkan P cuma satu angka.",
            nextId: "t3-probe",
            insight: "Hati-hati: notasi {x | φ(x)} menunjuk pada HIMPUNAN hasil saringannya, bukan kalimat aturannya.",
          },
        ],
      },
      {
        id: "t3-probe",
        speaker: "Sokrates",
        text: "Perhatikan dengan jernih: apakah ‘himpunan saudara kandung Richard’ berbeda dari ‘{Ruth}’ bila Ruth memang satu-satunya saudara Richard? Notasi pembentuk himpunan menunjuk pada objek-objek yang lolos saringan—dan karena hanya 6 yang lolos, isi Q persis sama dengan isi P.",
        nextId: "t4",
      },
      {
        id: "t4",
        speaker: "Sokrates",
        text: "Ujian terakhir, sahabatku. Misalkan A adalah himpunan naga yang pernah hidup di Jakarta, dan B adalah himpunan bilangan bulat antara 1 dan 2. Keduanya tidak punya anggota. Menurut Prinsip Ekstensionalitas, apakah A = B?",
        choices: [
          {
            label: "Ya, A = B! Karena tidak ada satu pun elemen di A yang absen di B, dan sebaliknya.",
            nextId: "t5-end",
            insight: "Sempurna! Inilah bukti ketunggalan himpunan kosong ∅.",
          },
          {
            label: "Masa sih sama? Yang satu soal naga, yang satu soal angka!",
            nextId: "t5-clarify",
            insight: "Topik pembicaraannya memang berbeda, tetapi secara ekstensional keduanya tidak memiliki elemen pembeda.",
          },
        ],
      },
      {
        id: "t5-clarify",
        speaker: "Sokrates",
        text: "Tepat di situlah keajaiban Ekstensionalitas! Agar A ≠ B, engkau wajib menunjukkan minimal satu benda yang ada di A tetapi tidak di B (atau sebaliknya). Bisakah engkau menunjukkan satu naga yang ada di A? Tidak, karena A kosong! Maka tak ada satu pun pembeda di antara A dan B—sehingga keduanya adalah satu himpunan kosong yang tunggal: ∅.",
      },
      {
        id: "t5-end",
        speaker: "Sokrates",
        text: "Engkau telah menaklukkan inti pertama teori himpunan! Ingatlah selalu: dua himpunan identik tepat ketika tidak ada satu pun elemen yang sanggup memisahkan mereka—bahkan ketika keduanya sama-sama kosong.",
      },
    ],
  },

  /* 8. UTAS X / THREADS */
  thread: {
    authorName: "Nalar Santai",
    authorHandle: "@nalarsantai_id",
    authorBio: "Ngobrolin cara berpikir jernih pakai bahasa sehari-hari yang santai dan gampang dicerna.",
    timestamp: "2 jam lalu",
    posts: [
      {
        index: 1,
        text: "Pernah gak sih debat panjang sama temen padahal maksud kalian SEBENARNYA SAMA, cuma beda urutan ngomong aja?\n\nDi matematika formal, ada aturan keren buat nyelesain drama itu: PRINSIP EKSTENSIONALITAS. Utas santai biar paham dalam 3 menit 🧵👇",
        likes: "1,4 rb",
        reposts: "412",
        reply: {
          displayName: "Dika Kopi",
          handle: "@dikakopisusu",
          time: "1 jam lalu",
          text: "Baru denger istilahnya udah kayak nama obat batuk bang, tapi lanjut deh penasaran 😂",
          nestedReply: {
            displayName: "Nalar Santai",
            handle: "@nalarsantai_id",
            time: "58 mnt lalu",
            text: "Hahaha tenang bro, namanya doang yang ribet, isinya sebenernya receh banget kok!",
          },
        },
      },
      {
        index: 2,
        text: "Pertama, kenalan dulu sama HIMPUNAN (set). Gampangnya, himpunan itu kumpulan benda apa aja yang kita anggap jadi SATU paket.\n\nKalau x ada di dalam A, kita tulis x ∈ A. Kalau gak ada, x ∉ A. Kalau paketnya kosong melompong? Namanya himpunan kosong, simbolnya ∅.",
        formula: "x \\in A, \\quad x \\notin A, \\quad \\emptyset",
        likes: "890",
        reposts: "175",
      },
      {
        index: 3,
        text: "Nah ini hukum utamanya (Ekstensionalitas):\nDua himpunan A dan B dibilang SAMA PERSIS (A = B) kalau dan cuma kalau setiap anggota A ada di B, dan setiap anggota B ada di A.\n\nArtinya apa? Urutan BODO AMAT. Nulis ulang dua kali juga BODO AMAT.",
        formula: "\\{1, 2, 3\\} = \\{3, 2, 1\\} = \\{1, 2, 1, 2, 3\\}",
        likes: "1,1 rb",
        reposts: "298",
        reply: {
          displayName: "Rani Dev",
          handle: "@ranicodes",
          time: "45 mnt lalu",
          text: "Pantesan di JavaScript/Python tipe data `Set` otomatis buang duplikat dan gak peduli urutan indeks ya!",
          nestedReply: {
            displayName: "Nalar Santai",
            handle: "@nalarsantai_id",
            time: "41 mnt lalu",
            text: "BINGO! Struktur data Set di programming itu anak kandung langsung dari prinsip Ekstensionalitas ini 🔥",
          },
        },
      },
      {
        index: 4,
        text: "Kita juga bisa bikin himpunan pakai 'filter sifat' alias Set-Builder Notation: {x | φ(x)}.\n\nContoh klasik dari Open Logic: bilangan sempurna = bilangan yang sama dengan jumlah pembagi sejatinya. Angka 6 = 1 + 2 + 3. Di rentang 0–10, cuma 6 yang begitu!",
        formula: "\\{6\\} = \\Setabs{x}{x \\text{ sempurna dan } 0 \\le x \\le 10}",
        likes: "742",
        reposts: "160",
      },
      {
        index: 5,
        text: "Plot twist terakhir buat mikir sebelum tidur: cuma ada SATU himpunan kosong di seluruh alam semesta!\n\nHimpunan mantan yang gak pernah salah = ∅. Himpunan kucing bersayap naga = ∅. Karena gak ada satu pun anggota yang membedakan keduanya, ya mereka SAMA PERSIS. Sekian utas hari ini! ✨",
        likes: "2,3 rb",
        reposts: "689",
        reply: {
          displayName: "Bimo",
          handle: "@bimowibowo",
          time: "20 mnt lalu",
          text: "Wkwk analogi mantan gak pernah salah langsung bikin gue paham bukti ketunggalan ∅ seumur hidup.",
          nestedReply: {
            displayName: "Sari Logis",
            handle: "@sarilogis",
            time: "14 mnt lalu",
            text: "Valid secara matematis maupun emosional 😭👍",
          },
        },
      },
    ],
  },

  /* 9. AFORISME */
  aphorisms: {
    intro:
      "Delapan kalimat singkat yang memadatkan seluruh gagasan tentang kesamaan isi dalam sekali tarikan napas.",
    items: [
      {
        number: "01",
        text: "Himpunan tidak mengenal kursi depan atau kursi belakang; ia hanya mengenal siapa yang di dalam dan siapa yang di luar.",
        resonance: "Ketidakpedulian terhadap urutan anggota dalam himpunan.",
      },
      {
        number: "02",
        text: "Mengulang satu nama seribu kali tidak pernah melahirkan jiwa kedua.",
        resonance: "Identitas {a, a, b} = {a, b}.",
      },
      {
        number: "03",
        text: "Dua nama yang berbeda untuk isi yang sama bukanlah dua kebenaran, melainkan satu hakikat dengan dua jendela.",
        resonance: "Ketidakpedulian terhadap cara menspesifikasi himpunan.",
      },
      {
        number: "04",
        text: "Kesetaraan sejati selalu diuji dua arah: dari engkau kepadaku, dan dari aku kepadamu.",
        resonance: "Strategi pembuktian A = B: cek x ∈ A → x ∈ B dan y ∈ B → y ∈ A.",
      },
      {
        number: "05",
        text: "Wadah kosong bisa berjumlah sejuta, tetapi kehampaan yang mereka kandung hanyalah satu.",
        resonance: "Ketunggalan himpunan kosong ∅.",
      },
      {
        number: "06",
        text: "Tanpa satu pun saksi pembeda, dua hal tidak punya alasan untuk mengaku berbeda.",
        resonance: "Logika vacuous truth pada bukti A = B ketika keduanya kosong.",
      },
      {
        number: "07",
        text: "Daftar memanggil benda lewat wajahnya; saringan sifat memanggil benda lewat wataknya.",
        resonance: "Perbandingan notasi daftar {a₁, ..., aₙ} dan set-builder {x | φ(x)}.",
      },
      {
        number: "08",
        text: "Angka enam berdiri sendiri di antara nol dan sepuluh, sempurna karena semua pembaginya pulang membentuk dirinya.",
        resonance: "Contoh matematika {6} = {x | x sempurna dan 0 ≤ x ≤ 10}.",
      },
    ],
  },

  /* 10. STREAM OF CONSCIOUSNESS */
  streamOfConsciousness: {
    title: "Saat Bungkus Luruh Menjadi Isi",
    subtitle: "Tiga paragraf panjang arus kesadaran di hadapan prinsip Ekstensionalitas",
    paragraphs: [
      "Mula-mula aku selalu mengira bahwa segala sesuatu di dunia ini dibedakan oleh kulitnya, oleh bagaimana ia dibungkus, diurutkan, dan diberi judul di atas kertas bergaris, persis seperti kebiasaan kita di meja kerja yang gemar menumpuk map berdasarkan warna sampul tanpa pernah sungguh-sungguh memeriksa berkas apa yang tersembunyi di dalam lipatannya; namun sore ini, ketika aku menatap sebaris tanda kurung kurawal yang sederhana itu—{a, a, b} yang tanpa ragu menyamakan dirinya dengan {b, a}—ada sesuatu di kepalaku yang tiba-tiba melonggar, seolah seluruh kegaduhan tentang urutan antrean dan pengulangan kata-kata yang tidak perlu baru saja disapu bersih oleh angin tenang yang hanya mau bertanya satu hal paling jujur: siapakah yang sungguh-sungguh berada di dalam batas ini, dan siapakah yang berada di luar, sebab di ruang logika yang hening ini tidak ada kehormatan khusus bagi yang disebut pertama, tidak ada tambahan bobot bagi yang diteriakkan berulang kali, melainkan hanya kehadiran yang polos, utuh, dan apa adanya.",
      "Lalu pikiranku melayang lebih jauh menuju cara kita menamai dunia, betapa sering aku terjebak mengira bahwa dua kalimat yang panjang dan bunyinya berlainan pasti menunjuk pada dua kenyataan yang berpisah, padahal ketika aku memasang saringan sifat di benakku—mencari bilangan antara nol dan sepuluh yang nilainya genap dipeluk oleh jumlah seluruh pembagi sejatinya sendiri, satu ditambah dua ditambah tiga—yang jatuh ke telapak tanganku hanyalah angka enam yang tenang, angka enam yang sama persis dengan yang tadi kutulis ringkas di antara sepasang kurung kurawal tanpa hiasan kalimat apa pun, sehingga aku mulai merasakan getaran aneh yang membebaskan: bahwa cara kita bercerita, cara kita mendeskripsikan, bahkan bahasa apa pun yang kita pakai untuk melingkari suatu kumpulan tidak pernah mampu memecah satu himpunan menjadi dua, karena selama pintu saringan itu meloloskan penghuni yang persis sama dari dua arah, maka hakikat yang kita pegang tetaplah satu dan tunggal.",
      "Dan puncak keheningan itu justru datang bukan dari kumpulan yang ramai, melainkan dari ketiadaan yang paling sunyi: ketika aku membayangkan dua kotak tanpa satu pun isi di dalamnya, satu kuberi label benda-benda mustahil dari dongeng masa kecil dan satu lagi kuberi label bilangan yang menyalahi dirinya sendiri, lalu aku berusaha mencari sekecil apa pun bukti untuk memisahkan keduanya, mencari sebutir anggota di kotak pertama yang gagal hadir di kotak kedua atau sebaliknya, dan tanganku hanya meraba udara kosong yang tak sanggup menghadirkan satu pun saksi pemisah, sampai akhirnya aku tersenyum sendiri di depan jendela yang mulai gelap, menyadari bahwa bahkan kehampaan pun tunduk pada kejujuran yang sama—bahwa di seluruh jagat raya himpunan, ketiadaan tidak pernah berdua, ia hanya satu ∅ yang sunyi, bersih, dan tak tergantikan.",
    ],
  },

  /* 11. LIRIK LAGU (SPOTIFY STYLE) */
  song: {
    title: "Bukan Bungkusnya (Ekstensionalitas)",
    artist: "Orkes Almanak Senja",
    album: "EP Teori Himpunan Naif",
    tempo: "92 BPM · Indie Folk Akustik",
    keySignature: "D Mayor",
    coverImage: "/images/ekstensionalitas/lagu-cover.webp",
    gradientFrom: "#9e4728",
    gradientTo: "#1e2a3a",
    sections: [
      {
        label: "Intro",
        rhymePattern: "Instrumental gitar akustik & celo hangat",
        lines: [
          "(Petikan gitar lembut, ketukan 4/4 yang lapang)",
        ],
      },
      {
        label: "Bait 1",
        rhymePattern: "abab (silang)",
        lines: [
          "Kau tulis namaku di baris pertama,",
          "lalu kau balikkan di halaman lain,",
          "kau sebut dua kali di sela cerita,",
          "namun di hatimu aku tetap satu yang main.",
        ],
      },
      {
        label: "Sarilagu (Chorus)",
        rhymePattern: "aabb (pasangan · suku kata seimbang)",
        lines: [
          "Bukan bungkusnya, bukan urutannya,",
          "bukan berapa kali kau ulang namanya,",
          "buka saja pintunya, lihat siapa di sana—",
          "bila isinya sama, kita satu selamanya.",
        ],
      },
      {
        label: "Bait 2",
        rhymePattern: "abab (rima miring/dekat)",
        lines: [
          "Boleh kau panggil satu per satu di daftar,",
          "atau kau saring lewat sifat yang jujur,",
          "seperti enam yang utuh di antara angka,",
          "cara bercerita tak mengubah yang benar.",
        ],
      },
      {
        label: "Titilagu (Bridge)",
        rhymePattern: "aabb (kontras kontemplatif)",
        lines: [
          "Dan bila dua cangkir sama-sama hampa,",
          "jangan kau sangka sunyinya berbeda rupa,",
          "tiada satu saksi yang mampu memisahkan,",
          "hanya satu kosong yang tenang di pelukan.",
        ],
      },
      {
        label: "Sarilagu (Chorus) & Outro",
        rhymePattern: "aabb",
        lines: [
          "Bukan bungkusnya, bukan urutannya,",
          "bukan berapa kali kau ulang namanya,",
          "cek dari kiri, lalu pulang dari kanan—",
          "bila isinya sama, tiada lagi perbedaan.",
        ],
      },
    ],
    musicalNote:
      "Lirik dirancang mengikuti alur lagu folk-pop Indonesia (Bait → Sarilagu → Bait → Titilagu → Sarilagu) dengan vokal terbuka ('-a') di akhir nada panjang agar mengalir ringan saat disenandungkan bersama iringan akor lembut.",
  },

  /* 12. PANDUAN RAKIT & BEDAH OBJEK */
  assembly: {
    productName: "BAKI REMPAH NUSANTARA",
    productSubtitle: "Bedah & Rakit Wadah Bumbu Dapur untuk Menguji Kesamaan Isi",
    serialCode: "ALAM-01",
    difficulty: "Pemula · 5 Langkah",
    estimatedMinutes: 5,
    partsList: [
      { code: "BAKI-JATI", name: "Baki Kayu Jati & Lingkar Rotan", qty: "1 set", conceptMatch: "Wadah penyatu kumpulan benda" },
      { code: "REMPAH-3", name: "Kayu Manis, Pala & Cengkeh Utuh", qty: "3 jenis", conceptMatch: "Anggota nyata yang berada di dalam kumpulan" },
      { code: "AYAKAN", name: "Ayakan Bambu Penyaring Aroma", qty: "1 buah", conceptMatch: "Memilih isi lewat ciri atau syarat khusus" },
      { code: "TIMBANG", name: "Pemeriksaan Isi Dua Arah", qty: "1 pasang", conceptMatch: "Memastikan dua baki membawa jenis rempah yang persis sama" },
      { code: "MANGKUK-0", name: "Mangkuk Tanah Liat Kosong", qty: "1 buah", conceptMatch: "Wadah tanpa satu pun isi di dalamnya" },
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Siapkan Baki Kayu dan Letakkan Rempah",
        partsUsed: ["BAKI-JATI", "REMPAH-3"],
        instruction:
          "Bentangkan baki kayu jati dengan lingkar rotannya di atas meja. Masukkan batang kayu manis, buah pala, dan bunga cengkeh. Amati dengan jelas mana yang sudah berada di dalam baki dan mana yang masih di luar meja.",
        tip: "Baki bundar tidak memiliki sekat atau nomor urut—setiap rempah bebas duduk di sisi mana saja.",
      },
      {
        stepNumber: 2,
        title: "Aduk Posisi & Singkirkan Jenis Kembar",
        partsUsed: ["BAKI-JATI", "REMPAH-3"],
        instruction:
          "Coba tukar posisi kayu manis ke kanan dan pala ke kiri. Lalu coba tambahkan satu batang kayu manis lagi. Perhatikan bahwa daftar jenis rempah di baki tetap sama persis: kayu manis, pala, dan cengkeh.",
        tip: "Menukar letak atau menyebut bahan yang sama dua kali tidak melahirkan racikan bumbu baru.",
      },
      {
        stepNumber: 3,
        title: "Saring Rempah dengan Ayakan Ciri",
        partsUsed: ["AYAKAN", "BAKI-JATI"],
        instruction:
          "Jika rempah di dapur terlalu banyak untuk dipilih satu per satu, gunakan ayakan ciri—misalnya 'hanya rempah beraroma hangat untuk wedang'. Segala yang lolos saringan itulah isi bakinya.",
        tip: "Menyebut bahan satu per satu atau menyaringnya lewat ciri bisa menghasilkan baki yang sama persis.",
      },
      {
        stepNumber: 4,
        title: "Bandingkan Dua Baki dari Dua Arah",
        partsUsed: ["TIMBANG", "BAKI-JATI"],
        instruction:
          "Ambil baki kedua—misalnya terbuat dari anyaman bambu—lalu cek dua arah: apakah setiap jenis rempah di baki jati ada di baki bambu, DAN apakah setiap jenis rempah di baki bambu ada di baki jati?",
        tip: "Bentuk wadah (jati atau bambu) sama sekali tidak penting; yang menentukan kesamaan semata-mata isinya.",
      },
      {
        stepNumber: 5,
        title: "Amati Dua Mangkuk yang Sama-Sama Kosong",
        partsUsed: ["MANGKUK-0", "TIMBANG"],
        instruction:
          "Letakkan mangkuk tanah liat kosong di sebelah besek bambu kosong. Karena tidak ada satu pun rempah pembeda di salah satunya, keduanya mewakili kekosongan tunggal yang sama.",
        tip: "Hanya ada satu wujud kekosongan murni, seberapa pun berbeda rupa wadah yang menyimpannya.",
      },
    ],
  },

  /* 13. GUIDED IMAGERY */
  guidedImagery: {
    title: "Mangkuk Kaca di Pagi Hari",
    intro:
      "Tarik napas pelan. Ikuti empat tahap visualisasi tenang ini agar konsep Ekstensionalitas menetap di benak Anda tanpa perlu menghafal rumus.",
    steps: [
      {
        stepNumber: 1,
        title: "Mangkuk Kaca di Atas Meja Jati",
        durationSec: 25,
        prompt:
          "Bayangkan sebuah mangkuk kaca bening di atas meja kayu jati yang hangat terkena cahaya pagi. Di dalamnya tergeletak tiga batu sungai halus: satu merah bata, satu kelabu, satu kuning keemasan. Pandanglah mangkuk beserta ketiga batu itu bukan sebagai tiga hal terpisah, melainkan sebagai SATU kesatuan yang tenang.",
        sensoryCue: "Rasakan dinginnya kaca dan hangatnya cahaya matahari pagi di permukaan meja.",
        image: "/images/ekstensionalitas/guided-1.webp",
        conceptAnchor: "Himpunan adalah kumpulan objek yang dipandang sebagai satu objek tunggal.",
      },
      {
        stepNumber: 2,
        title: "Goyangkan Mangkuk dengan Lembut",
        durationSec: 25,
        prompt:
          "Sekarang, bayangkan Anda menggoyangkan mangkuk kaca itu perlahan sehingga posisi ketiga batu bergeser dan bertukar tempat. Batu kuning kini di depan, batu merah di belakang. Tanyakan dalam hati: apakah mangkuk ini berubah menjadi kumpulan batu yang berbeda? Tentu tidak—isinya masih tiga batu yang sama persis.",
        sensoryCue: "Dengarkan bunyi halus batu sungai yang bergeser pelan di dasar kaca.",
        conceptAnchor: "Urutan anggota tidak mengubah identitas himpunan: {a, b} = {b, a}.",
      },
      {
        stepNumber: 3,
        title: "Dua Lentera yang Menyatu",
        durationSec: 30,
        prompt:
          "Kini beralihlah ke senja di tepi air yang tenang. Dua lentera kertas melayang perlahan dari dua arah berbeda. Yang satu bertuliskan daftar ‘{6}’, yang satu lagi bertuliskan teka-teki ‘bilangan sempurna antara 0 dan 10’. Saat keduanya mendekat dan Anda menengok ke dalam cahayanya, keduanya memancarkan angka yang sama persis—hingga kedua lentera itu luluh menjadi satu bola cahaya tunggal.",
        sensoryCue: "Perhatikan pantulan cahaya keemasan yang tenang di permukaan air.",
        image: "/images/ekstensionalitas/guided-2.webp",
        conceptAnchor: "Cara menspesifikasi himpunan tidak mengubah ketunggalan himpunan tersebut.",
      },
      {
        stepNumber: 4,
        title: "Keheningan Dua Mangkuk Kosong",
        durationSec: 30,
        prompt:
          "Terakhir, angkat semua batu keluar hingga mangkuk kaca benar-benar kosong. Bayangkan satu mangkuk tanah liat kosong di sebelahnya. Tutup mata Anda dan cari apakah ada satu saja benda yang membedakan isi keduanya. Tidak ada. Rasakan bagaimana dua kehampaan itu menyatu menjadi satu keheningan tunggal: ∅.",
        sensoryCue: "Hembuskan napas perlahan, rasakan ruang lapang yang bersih dan tunggal.",
        conceptAnchor: "Bukti ketunggalan himpunan kosong berdasarkan Prinsip Ekstensionalitas.",
      },
    ],
  },

  /* 14. ANIMATION REMOTION */
  animation: {
    title: "Animasi Pembuktian: Ekstensionalitas",
    subtitle:
      "Putar, jeda, atau geser timeline untuk menyaksikan reduksi duplikasi, saringan bilangan sempurna, dan penyatuan himpunan kosong secara visual.",
    sceneLabels: [
      "Reduksi Duplikasi & Pertukaran Urutan: {a,a,b} = {a,b} = {b,a}",
      "Saringan Sifat Bilangan Sempurna: {x | x sempurna, 0 ≤ x ≤ 10} = {6}",
      "Bukti Visual Ketunggalan Himpunan Kosong: A = B = ∅",
    ],
  },

  /* 15. FAQ (16 PERTANYAAN) */
  faq: {
    intro:
      "Enam belas pertanyaan yang paling sering muncul dari pembaca awam hingga pelajar logika—dilengkapi filter kategori agar konteks selalu terjaga.",
    items: [
      {
        id: "faq-1",
        category: "Dasar",
        question: "Sebenarnya apa arti kata ‘Ekstensionalitas’?",
        answer:
          "Kata ‘ekstensi’ (extension) dalam logika berarti cakupan isi aktual suatu konsep—yaitu benda-benda apa saja yang masuk ke dalamnya. Jadi Ekstensionalitas berarti jati diri sebuah himpunan ditentukan 100% oleh isinya (ekstensinya), bukan oleh label atau cara kita mendefinisikannya.",
      },
      {
        id: "faq-2",
        category: "Dasar",
        question: "Apakah himpunan harus berisi angka saja?",
        answer:
          "Sama sekali tidak! Himpunan boleh berisi objek apa saja: orang (misal saudara kandung Richard), buah, kota di Indonesia, huruf, bahkan himpunan lain di dalam himpunan.",
      },
      {
        id: "faq-3",
        category: "Notasi & Rumus",
        question: "Bagaimana cara membaca simbol ∈, ∉, dan ∅?",
        answer:
          "Simbol ∈ dibaca ‘adalah anggota dari’ (atau ‘elemen dari’). Simbol ∉ dibaca ‘bukan anggota dari’. Simbol ∅ dibaca ‘himpunan kosong’, yaitu himpunan yang tidak memiliki satu pun anggota.",
        formula: "x \\in A, \\quad x \\notin A, \\quad \\emptyset = \\{\\}",
      },
      {
        id: "faq-4",
        category: "Dasar",
        question: "Kenapa {1, 2, 3} sama dengan {3, 2, 1}?",
        answer:
          "Karena setiap anggota di {1, 2, 3} (yaitu 1, 2, dan 3) ada di {3, 2, 1}, dan sebaliknya setiap anggota di {3, 2, 1} ada di {1, 2, 3}. Menurut Ekstensionalitas, keduanya adalah himpunan yang persis sama.",
      },
      {
        id: "faq-5",
        category: "Jebakan Umum",
        question: "Kenapa {1, 2, 1, 2, 3} bukan himpunan beranggotakan 5 benda?",
        answer:
          "Karena himpunan hanya mencatat apakah sebuah objek hadir atau tidak, bukan berapa kali ia ditulis. Menulis angka 1 dua kali tetap hanya merujuk pada objek angka 1 yang sama. Jika Anda butuh menghitung frekuensi pengulangan, matematika menyediakan konsep lain bernama ‘multiset’ (himpunan ganda), bukan himpunan biasa.",
      },
      {
        id: "faq-6",
        category: "Analogi",
        question: "Kalau urutan tidak penting, kapan urutan menjadi penting?",
        answer:
          "Dalam resep masakan, koordinat peta (lintang, bujur), atau antrean kasir, urutan sangat penting. Di teori himpunan, untuk itu kita menggunakan ‘pasangan terurut’ (a, b) dengan kurung biasa—yang akan dipelajari di topik Pasangan dan Produk Kartesius nanti, bukan himpunan kurung kurawal {a, b}.",
      },
      {
        id: "faq-7",
        category: "Notasi & Rumus",
        question: "Apa arti garis tegak ‘|’ pada notasi {x | φ(x)}?",
        answer:
          "Garis tegak ‘|’ (kadang ditulis titik dua ‘:’) dibaca ‘sedemikian rupa sehingga’ (such that). Jadi {x | φ(x)} dibaca ‘himpunan semua x sedemikian rupa sehingga x memenuhi sifat φ(x)’.",
        formula: "\\Setabs{x}{\\phi(x)}",
      },
      {
        id: "faq-8",
        category: "Dasar",
        question: "Apa itu bilangan sempurna pada contoh {6} di Open Logic?",
        answer:
          "Bilangan bulat positif disebut sempurna jika nilainya sama dengan jumlah semua pembagi sejatinya (pembagi positif selain dirinya sendiri). Pembagi sejati 6 adalah 1, 2, dan 3. Karena 1 + 2 + 3 = 6, maka 6 sempurna! Bilangan sempurna berikutnya adalah 28 (1 + 2 + 4 + 7 + 14 = 28).",
      },
      {
        id: "faq-9",
        category: "Analogi",
        question: "Mengapa Open Logic menekankan kata ‘the’ (himpunan ITU, bukan ‘sebuah’ himpunan)?",
        answer:
          "Karena Ekstensionalitas menjamin ketunggalan! Tidak mungkin ada dua himpunan berbeda yang sama-sama beranggotakan a₁, ..., aₙ. Oleh karena itu kita berhak menyebut {a₁, ..., aₙ} sebagai SATU-SATUNYA himpunan dengan anggota tersebut.",
      },
      {
        id: "faq-10",
        category: "Jebakan Umum",
        question: "Apakah ∅ sama dengan {0}?",
        answer:
          "TIDAK! Ini jebakan paling klasik. Himpunan ∅ tidak memiliki anggota sama sekali (jumlah anggotanya nol). Sedangkan {0} memiliki SATU anggota, yaitu angka nol (0). Kotak kosong berbeda dari kotak berisi angka 0!",
        formula: "\\emptyset \\neq \\{0\\}",
      },
      {
        id: "faq-11",
        category: "Jebakan Umum",
        question: "Apakah ∅ sama dengan {∅}?",
        answer:
          "TIDAK! ∅ adalah kantong kosong tanpa isi. Sedangkan {∅} adalah sebuah kantong yang di dalamnya berisi satu kantong kosong! Jadi ∅ punya 0 anggota, sedangkan {∅} punya 1 anggota (yaitu ∅ sendiri).",
        formula: "\\emptyset \\neq \\{\\emptyset\\}",
      },
      {
        id: "faq-12",
        category: "Lanjutan",
        question: "Bagaimana langkah resmi membuktikan A = B dalam matematika?",
        answer:
          "Selalu lakukan dua langkah: (1) Ambil sembarang x ∈ A, lalu tunjukkan x ∈ B. (2) Ambil sembarang y ∈ B, lalu tunjukkan y ∈ A. Jika kedua arah berhasil dibuktikan, Ekstensionalitas menjamin A = B.",
      },
      {
        id: "faq-13",
        category: "Lanjutan",
        question: "Kok bisa ‘setiap anggota himpunan kosong A adalah anggota B’ bernilai benar?",
        answer:
          "Dalam logika formal, pernyataan bersyarat ‘jika x ∈ A maka x ∈ B’ hanya bisa salah jika ada satu contoh penyangkal (counterexample): yaitu x yang ada di A tetapi tidak di B. Karena A kosong, contoh penyangkal itu mustahil ditemukan! Inilah yang disebut ‘benar secara kosong’ (vacuously true).",
      },
      {
        id: "faq-14",
        category: "Analogi",
        question: "Apakah ada analogi dunia nyata dari vacuous truth?",
        answer:
          "Bayangkan seorang guru berkata: ‘Setiap siswa yang datang terlambat hari ini wajib menyapu kelas.’ Ternyata hari ini semua siswa datang tepat waktu (himpunan siswa terlambat = ∅). Apakah guru itu berbohong atau melanggar janjinya? Tidak! Janjinya tetap benar secara utuh karena tidak ada satu pun pelanggaran.",
      },
      {
        id: "faq-15",
        category: "Notasi & Rumus",
        question: "Apa arti singkatan ‘iff’ dalam naskah asli bahasa Inggris basics.tex?",
        answer:
          "‘iff’ adalah singkatan standar matematika untuk ‘if and only if’ (jika dan hanya jika, simbol ↔). Artinya syarat berlaku dua arah: kiri menjamin kanan, dan kanan menjamin kiri.",
      },
      {
        id: "faq-16",
        category: "Lanjutan",
        question: "Mengapa Ekstensionalitas diletakkan paling pertama di seluruh Open Logic Project?",
        answer:
          "Karena hampir seluruh konsep selanjutnya—himpunan bagian, relasi, fungsi, tabel kebenaran, struktur model, hingga mesin Turing—dibangun di atas himpunan. Tanpa aturan pasti kapan dua himpunan dianggap sama, kita tidak akan bisa membuktikan identitas matematika apa pun.",
      },
    ],
  },

  /* 16. LEARN MORE (FAITHFUL TRANSLATION + RAW LATEX) */
  learnMore: {
    introNote:
      "Berikut adalah terjemahan setia ke dalam Bahasa Indonesia dari naskah asli Open Logic Project (basics.tex) beserta render LaTeX penuh dan tautan langsung ke repositori GitHub.",
    blocks: [
      {
        kind: "paragraph",
        body: "Sebuah himpunan (set) adalah kumpulan objek yang dipandang sebagai satu objek tunggal. Objek-objek yang menyusun himpunan disebut elemen atau anggota himpunan tersebut. Jika x adalah anggota himpunan A, kita menulis x ∈ A; jika bukan, kita menulis x ∉ A. Himpunan yang tidak memiliki anggota disebut himpunan kosong dan dilambangkan dengan “∅”.",
        formula: "x \\in A, \\quad x \\notin A, \\quad \\emptyset",
      },
      {
        kind: "explain",
        title: "Penjelasan",
        body: "Tidak menjadi soal bagaimana kita menspesifikasi himpunan tersebut, bagaimana kita mengurutkan anggotanya, atau berapa kali kita menghitung anggotanya. Yang penting hanyalah apa saja anggota-anggotanya. Kita meresmikan hal ini dalam prinsip berikut.",
      },
      {
        kind: "defn",
        title: "Ekstensionalitas (Extensionality)",
        body: "Jika A dan B adalah himpunan, maka A = B jika dan hanya jika setiap anggota dari A juga merupakan anggota dari B, dan sebaliknya.",
        formula: "A = B \\iff \\forall x\\,(x \\in A \\leftrightarrow x \\in B)",
      },
      {
        kind: "paragraph",
        body: "Ekstensionalitas membenarkan sejumlah notasi. Secara umum, ketika kita memiliki objek-objek a₁, ..., aₙ, maka {a₁, ..., aₙ} adalah himpunan (tunggal) yang anggotanya adalah a₁, ..., aₙ. Kita menekankan ketunggalannya, karena Ekstensionalitas menjamin hanya ada satu himpunan semacam itu. Bahkan, Ekstensionalitas membenarkan kesamaan berikut—yang menegaskan bahwa kita tidak memedulikan urutan maupun pengulangan penulisan anggota:",
        formula: "\\{a, a, b\\} = \\{a, b\\} = \\{b, a\\}",
      },
      {
        kind: "ex",
        tag: "novice",
        title: "Contoh 1 (Pemula)",
        body: "Kapan pun Anda memiliki sekumpulan objek, Anda dapat mengumpulkannya dalam sebuah himpunan. Himpunan saudara kandung Richard, misalnya, adalah himpunan yang berisi satu orang, dan dapat kita tulis sebagai S = {Ruth}. Himpunan bilangan bulat positif kurang dari 4 adalah {1, 2, 3}, tetapi dapat juga ditulis {3, 2, 1} atau bahkan {1, 2, 1, 2, 3}. Semuanya adalah himpunan yang sama berdasarkan Ekstensionalitas, karena setiap anggota {1, 2, 3} juga anggota {3, 2, 1} (dan {1, 2, 1, 2, 3}), dan sebaliknya.",
        formula: "S = \\{\\textrm{Ruth}\\}, \\quad \\{1, 2, 3\\} = \\{3, 2, 1\\} = \\{1, 2, 1, 2, 3\\}",
      },
      {
        kind: "paragraph",
        body: "Sering kali kita menspesifikasi sebuah himpunan melalui suatu sifat yang dimiliki bersama oleh anggota-anggotanya. Kita menggunakan notasi singkat berikut, di mana φ(x) menyatakan sifat yang harus dimiliki x agar dihitung sebagai anggota himpunan tersebut:",
        formula: "\\Setabs{x}{\\phi(x)}",
      },
      {
        kind: "ex",
        tag: "novice",
        title: "Contoh 2 (Pemula)",
        body: "Dalam contoh sebelumnya, kita juga dapat menspesifikasi himpunan S sebagai himpunan semua x sedemikian rupa sehingga x adalah saudara kandung Richard:",
        formula: "S = \\Setabs{x}{x \\text{ adalah saudara kandung Richard}}",
      },
      {
        kind: "ex",
        tag: "math",
        title: "Contoh 3 (Matematika — Bilangan Sempurna)",
        body: "Sebuah bilangan disebut sempurna jika dan hanya jika nilainya sama dengan jumlah pembagi sejatinya (bilangan yang habis membaginya selain bilangan itu sendiri). Misalnya, 6 adalah bilangan sempurna karena pembagi sejatinya adalah 1, 2, dan 3, serta 6 = 1 + 2 + 3. Faktanya, 6 adalah satu-satunya bilangan bulat positif kurang dari 10 yang sempurna. Dengan Ekstensionalitas, kita dapat menyatakan identitas berikut, yang menegaskan bahwa cara menspesifikasi tidak mengubah ketunggalan himpunan:",
        formula: "\\{6\\} = \\Setabs{x}{x \\text{ sempurna dan } 0 \\le x \\le 10}",
      },
      {
        kind: "paragraph",
        body: "Ekstensionalitas memberi kita cara untuk membuktikan bahwa dua himpunan identik: untuk menunjukkan A = B, tunjukkan bahwa setiap kali x ∈ A maka juga x ∈ B, dan setiap kali y ∈ B maka juga y ∈ A.",
      },
      {
        kind: "prob",
        title: "Latihan",
        body: "Buktikan bahwa terdapat paling banyak satu himpunan kosong, yakni tunjukkan bahwa jika A dan B adalah himpunan tanpa anggota, maka A = B.",
      },
    ],
    rawLatexSnippet: `% Part: sets-functions-relations / Chapter: sets / Section: basics
\\olfileid{sfr}{set}{bas}
\\olsection{Extensionality}

\\begin{defn}[Extensionality]
  If $A$ and $B$ are sets, then $A = B$ iff
  every !!{element} of~$A$ is also !!a{element} of~$B$, and vice versa.
\\end{defn}

\\[
  \\{a, a, b\\} = \\{a, b\\} = \\{b, a\\}.
\\]

\\[
  \\{6\\} = \\Setabs{x}{x\\text{ is perfect and }0 \\leq x \\leq 10}
\\]

\\begin{prob}
Prove that there is at most one empty set, i.e., show that if $A$ and $B$
are sets without !!{element}s, then $A = B$.
\\end{prob}`,
  },
};
