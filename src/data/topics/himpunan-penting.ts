import type { TopicContent } from "@/data/topic-schema";

export const HIMPUNAN_PENTING_TOPIC: TopicContent = {
  sectionId: "sfr-set-imp",
  slug: "himpunan-penting",
  partSlug: "teori-himpunan-naif",
  chapterSlug: "himpunan",
  title: "Beberapa Himpunan Penting",
  originalTitle: "Some Important Sets",
  texPath: "content/sets-functions-relations/sets/important-sets.tex",
  githubUrl:
    "https://github.com/OpenLogicProject/OpenLogic/blob/main/content/sets-functions-relations/sets/important-sets.tex",

  concepts: [
    {
      id: "imp-n-z-q-r",
      kind: "Contoh",
      label: "Empat Himpunan Bilangan Tak Hingga",
      formula: "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}",
      summary:
        "Bilangan asli ℕ = {0, 1, 2, ...}, bilangan bulat ℤ = {..., -1, 0, 1, ...}, bilangan rasional ℚ = {m/n | m,n ∈ ℤ, n ≠ 0}, dan bilangan real ℝ = (-∞, ∞). Semuanya himpunan tak hingga yang bersarang ketat.",
    },
    {
      id: "imp-witness",
      kind: "Penjelasan",
      label: "Saksi Ketercakupan Ketat",
      formula: "-1 \\in \\mathbb{Z} \\setminus \\mathbb{N}, \\quad \\tfrac{1}{2} \\in \\mathbb{Q} \\setminus \\mathbb{Z}",
      summary:
        "Setiap langkah memperluas persediaan bilangan: -1 membedakan ℤ dari ℕ, 1/2 membedakan ℚ dari ℤ, dan bilangan irasional membedakan ℝ dari ℚ.",
    },
    {
      id: "imp-pos-bin",
      kind: "Definisi",
      label: "Bilangan Bulat Positif & Himpunan Biner",
      formula: "\\mathbb{Z}^+ = \\{1, 2, 3, \\dots\\}, \\quad \\mathbb{B} = \\{0, 1\\}",
      summary:
        "Dua himpunan khusus yang sering dipakai: ℤ⁺ (tanpa angka 0) dan 𝔹 (dua simbol dasar 0 dan 1).",
    },
    {
      id: "imp-strings",
      kind: "Contoh",
      label: "Untai Berhingga (A*) & Untai Kosong (Λ)",
      formula: "\\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\dots\\}, \\quad \\operatorname{len}(x) = n",
      summary:
        "A* adalah himpunan semua barisan berhingga dari huruf-huruf di alfabet A, termasuk untai kosong Λ dengan panjang 0.",
    },
    {
      id: "imp-omega",
      kind: "Contoh",
      label: "Barisan Tak Hingga (A^ω)",
      formula: "a_1 a_2 a_3 a_4 \\dots \\in A^\\omega",
      summary:
        "A^ω adalah himpunan semua daftar satu arah yang tak pernah berhenti, di mana setiap posisinya diisi oleh anggota A.",
    },
  ],

  landing: {
    eyebrow: "Teori Himpunan Naif · Bab 1 · Topik 03",
    headline: "Dari Batu Loncatan hingga Garis Tak Berujung",
    subheadline:
      "Dalam penalaran sehari-hari maupun matematika, ada beberapa kumpulan benda yang begitu sering dipakai sampai-sampai dunia memberinya nama panggilan khusus: dari bilangan cacah, untai kata, hingga barisan yang mengalir selamanya.",
    heroImage: "/images/himpunan-penting/hero.webp",
    takeaways: [
      {
        title: "Empat dunia bilangan yang saling membungkus",
        detail: "ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ: setiap langkah menambah jenis bilangan baru ke dalam persediaan kita.",
      },
      {
        title: "Semuanya tak hingga",
        detail: "Keempat himpunan bilangan itu tidak pernah habis dihitung, betapa pun jauh kamu melangkah.",
      },
      {
        title: "Himpunan biner 𝔹 = {0, 1} adalah alfabet komputer",
        detail: "Hanya dari dua simbol kecil 0 dan 1, seluruh pesan digital di dunia bisa disusun.",
      },
      {
        title: "Untai A* adalah rangkaian berhingga + untai kosong Λ",
        detail: "Seperti merangkai manik-manik dengan panjang tertentu, termasuk benang kosong tanpa manik (Λ).",
      },
      {
        title: "Panjang untai ditulis len(x) = n",
        detail: "Untai '0110' punya panjang 4, sedangkan untai kosong Λ punya panjang 0.",
      },
      {
        title: "Barisan A^ω mengalir tanpa pernah berhenti",
        detail: "Berbeda dari untai berhingga A*, setiap anggota A^ω adalah daftar satu arah yang tak berujung.",
      },
    ],
    openingAnecdote: {
      title: "Tangga Dermaga, Penggaris Kayu, dan Sandi Lampu",
      body: `Saat masih kecil, kita hanya butuh angka untuk menghitung kelereng: 0, 1, 2, 3 (ℕ). Begitu mengenal suhu dingin atau lantai bawah tanah, kita butuh angka negatif (ℤ). Saat membagi kue terang bulan menjadi potongan sama besar, lahirlah pecahan (ℚ). Dan saat menarik garis pensil tanpa putus di atas kertas, muncullah garis utuh bilangan real (ℝ).

Di sisi lain, penjaga mercusuar yang berkirim sinyal dengan dua kedipan lampu—padam (0) dan menyala (1)—sedang merangkai untai biner (𝔹*). Jika ia berkirim pesan pendek lalu berhenti, itu untai berhingga; jika mercusuarnya terus berkedip selamanya tanpa henti, itulah barisan tak hingga (𝔹^ω).`,
    },
    sections: [
      {
        id: "imp-sec-1",
        badge: "Empat Dunia Bilangan",
        title: "Tangga yang Terus Melebar: ℕ, ℤ, ℚ, dan ℝ",
        analogy:
          "Bayangkan empat teras melingkar yang makin luas: teras dalam berisi batu loncatan (0, 1, 2, ...), teras kedua menambah ruang bawah tanah (-1, -2, ...), teras ketiga mengisi celah dengan pecahan (1/2, -3/4), dan teras terluar menyatukan seluruh garis tanpa satu pun lubang.",
        explanation:
          "Setiap bilangan asli adalah bilangan bulat, setiap bilangan bulat adalah rasional, dan setiap rasional adalah bilangan real. Kita tahu persis bahwa tiap tingkat benar-benar lebih luas: -1 ada di ℤ tetapi bukan di ℕ; 1/2 ada di ℚ tetapi bukan di ℤ; dan ada pula bilangan real seperti √2 atau π yang tidak bisa ditulis sebagai pecahan m/n.",
        formula: "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}",
        formulaCaption: "Keempat himpunan ini bersarang ketat dan masing-masing memiliki tak hingga banyaknya anggota.",
        image: "/images/himpunan-penting/section-numbers.webp",
        imageCaption: "Empat lengkungan kaca bersarang menuju cakrawala bilangan real.",
      },
      {
        id: "imp-sec-2",
        badge: "Alfabet & Untai",
        title: "Merangkai Untai Berhingga A* dan Untai Kosong Λ",
        analogy:
          "Jika alfabet A adalah sekotak manik-manik merah dan biru, maka A* adalah seluruh kalung berpanjang berhingga yang bisa kamu rangkai—termasuk seutas benang kosong tanpa satu pun manik (Λ).",
        explanation:
          "Dengan alfabet biner 𝔹 = {0, 1}, kita bisa menyusun semua untai biner berhingga 𝔹* = {Λ, 0, 1, 00, 01, 10, 11, 000, ...}. Jika sebuah untai x terdiri dari n huruf, panjangnya ditulis len(x) = n. Untai kosong Λ memiliki panjang 0.",
        formula: "\\mathbb{B} = \\{0, 1\\}, \\qquad \\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\dots\\}",
        formulaCaption: "Tanda bintang (*) menandakan semua rangkaian berhingga termasuk untai kosong Λ.",
        image: "/images/himpunan-penting/section-strings.webp",
        imageCaption: "Alat tenun yang merangkai manik-manik berhingga beserta seutas benang kosong Λ.",
      },
      {
        id: "imp-sec-3",
        badge: "Daftar Tanpa Ujung",
        title: "Barisan Tak Hingga A^ω: Aliran yang Tak Pernah Berhenti",
        analogy:
          "Bedakan satu kalimat yang diakhiri tanda titik dengan detak ombak pantai yang terus datang bergantian tanpa pernah berhenti.",
        explanation:
          "Untuk sembarang himpunan A, kita juga dapat membentuk A^ω—himpunan semua barisan tak hingga satu arah a₁a₂a₃a₄... yang setiap langkahnya mengambil satu anggota dari A. Tidak ada huruf terakhir, karena barisan ini berjalan selamanya.",
        formula: "A^\\omega = \\{ a_1 a_2 a_3 a_4 \\dots \\mid a_i \\in A \\}",
        formulaCaption: "Simbol ω (omega) menandakan barisan tak hingga satu arah.",
        image: "/images/himpunan-penting/section-infinite.webp",
        imageCaption: "Pita lentera yang mengalir melintasi perbukitan tanpa ujung.",
      },
    ],
  },

  interactive: {
    intro:
      "Lemparkan berbagai bilangan ke dalam Menara 4 Lapis (ℕ, ℤ, ℚ, ℝ) untuk melihat di lapisan mana mereka tinggal, lalu rakit sendiri untai biner di mesin tenun 𝔹* dan ukur panjangnya!",
    guideSummary:
      "Dua eksperimen ini memetakan langsung tangga ketercakupan ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ serta pembangunan untai berhingga A* dengan untai kosong Λ.",
  },

  shortStory: {
    title: "Penjahit Garis dan Tenun Tanpa Ujung",
    subtitle: "Sebuah alegori tentang empat jembatan, benang kosong di alat tenun, dan nyanyian ombak yang tak mengenal titik",
    setting: "Desa Tenun Pesisir Selatan & Menara Ukur Pasang Surut, saat bulan baru",
    bgImage: "/images/ekstensionalitas/cerpen-bg.webp",
    paragraphs: [
      "Di ujung desa tempat jalan tanah bertemu karang, hidup seorang penenun tua bernama Mbah Lintang yang tidak pernah mengukur kain dengan jengkal biasa. Ia punya empat buah tongkat ukur yang digantung sejajar di dinding bambu, masing-masing berasal dari masa berbeda dalam hidupnya. Tongkat pertama penuh takik sederhana—hanya batu loncatan yang ia pakai saat masih kecil untuk menghitung jumlah perahu yang pulang dari melaut, dimulai dari dermaga yang masih kosong sampai sebanyak apa pun layar yang tampak di cakrawala.",
      "“Waktu ayahmu mulai menggali sumur di bawah bukit,” cerita Mbah Lintang suatu malam kepada cucunya, Bima, sambil menyalakan lentera minyak, “tongkat pertama tidak lagi cukup. Ada ruang di bawah permukaan tanah yang harus diukur ke arah sebaliknya. Maka lahirlah tongkat kedua—yang bisa melangkah ke langit, sekaligus turun menembus dinginnya tanah.”",
      "Bima memandang tongkat ketiga yang terbuat dari kuningan tipis dengan goresan-goresan amat rapat di antara setiap jaraknya. “Dan yang ini untuk membelah benang sutra?” tanyanya pelan.",
      "“Ya,” jawab Mbah Lintang. “Setiap kali kita membagi sepotong kain menjadi dua, tiga, atau seratus bagian yang adil, ruang di antara dua langkah yang tadinya tampak hampa tiba-tiba penuh sesak oleh pecahan-pecahan halus. Orang sering mengira setelah celah itu terisi begitu rapat, tidak ada lagi ruang tersisa.”",
      "Ia lalu mengangkat tongkat keempat—yang ternyata sama sekali bukan tongkat bertakik, melainkan sehelai kaca bening mulus tanpa satu pun guratan putus. “Namun coba kau lihat bayangan cahaya yang melintas di permukaan kaca ini, Bima. Ada titik-titik yang tak pernah bisa kau sentuh dengan potongan pecahan mana pun, betapa pun kecilnya guntingmu. Garis yang sungguh utuh tidak pernah terbuat dari lompatan; ia mengalir penuh, tanpa satu pun celah yang bocor.”",
      "Malam semakin larut ketika Bima duduk di depan alat tenun kayu di sudut ruangan. Di hadapannya hanya ada dua gulungan benang: satu merah soga, satu biru nila. Dengan dua warna sederhana itu, tangannya mulai menenun pita-pita pendek—kadang hanya satu simpul biru, kadang merah-biru-merah, kadang seutas benang polos yang belum disentuh satu simpul pun. Meski hanya ada dua warna, lemari kain di belakangnya terus bertambah penuh oleh pola-pola berhingga yang tak pernah kehabisan variasi.",
      "“Setiap pita yang kau potong dengan gunting selalu punya awal dan akhir,” bisik Mbah Lintang dari ambang pintu yang menghadap laut gelap. “Panjangnya bisa kau hitung dengan jari. Bahkan benang kosong sebelum simpul pertama pun sudah merupakan sebuah karya yang sah.”",
      "Bima menoleh ke arah jendela yang terbuka. Di luar sana, ombak pesisir selatan memecah karang dalam irama yang tenang: datang, surut, datang lagi, surut lagi. Tidak ada gunting yang pernah memotongnya. Tidak ada simpul terakhir yang menutupnya.",
      "“Lalu apa bedanya kain yang kutenun dengan suara laut di luar sana, Mbah?” tanya Bima.",
      "Mbah Lintang tersenyum memandang gelapnya samudra. “Kain di tanganmu selalu berhenti di tepi—ia berhingga, bisa dilipat, bisa disimpan di peti. Sedangkan nyanyian ombak itu adalah tenunan satu arah yang tidak pernah selesai dirajut. Setiap detiknya lahir dari dua nada yang sama, tetapi alirannya melampaui ujung usia kita sendiri.”",
    ],
    intermezzos: [
      {
        afterParagraphIndex: 4,
        image: "/images/himpunan-penting/cerpen-intermezzo-1.webp",
        caption: "Empat lapis cara memandang jarak: dari takik loncatan hingga kaca bening yang utuh tanpa celah.",
        quote: "Garis yang sungguh utuh tidak pernah terbuat dari lompatan; ia mengalir penuh tanpa satu pun celah.",
      },
      {
        afterParagraphIndex: 7,
        image: "/images/himpunan-penting/cerpen-intermezzo-2.webp",
        caption: "Pita tenun berhingga di meja kayu berhadapan dengan irama laut yang mengalir tanpa henti.",
        quote: "Kain di tanganmu selalu berhenti di tepi, sedangkan nyanyian ombak adalah tenunan satu arah yang tak pernah selesai.",
      },
    ],
    mappings: [
      {
        storyElement: "Empat tongkat ukur Mbah Lintang (takik perahu → sumur bawah tanah → pecahan sutra → kaca mulus)",
        texConcept: "Tangga Himpunan Bilangan ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ",
        formula: "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}",
        explanation:
          "Keempat alat ukur memetakan perluasan berurutan dari bilangan asli, bilangan bulat negatif-positif, pecahan rasional, hingga kontinum bilangan real.",
      },
      {
        storyElement: "Dua gulungan benang (merah soga & biru nila) dan pita-pita pendek yang digunting",
        texConcept: "Alfabet Biner 𝔹 & Untai Berhingga 𝔹*",
        formula: "\\mathbb{B} = \\{0, 1\\}, \\quad \\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, \\dots\\}",
        explanation:
          "Dua warna benang melambangkan alfabet dua simbol {0, 1}, sedangkan pita berhingga melambangkan himpunan untai berhingga A* dengan panjang terukur len(x) = n.",
      },
      {
        storyElement: "Benang polos sebelum simpul pertama ditenun",
        texConcept: "Untai Kosong (Λ)",
        formula: "\\Lambda \\in A^*, \\quad \\operatorname{len}(\\Lambda) = 0",
        explanation:
          "Untai tanpa satu pun huruf tetap merupakan anggota sah dari A* dengan panjang nol.",
      },
      {
        storyElement: "Irama ombak pesisir selatan yang datang dan surut tanpa pernah dipotong gunting",
        texConcept: "Barisan Tak Hingga (A^ω)",
        formula: "a_1 a_2 a_3 a_4 \\dots \\in A^\\omega",
        explanation:
          "Melambangkan barisan satu arah yang terus berlangsung selamanya tanpa panjang akhir.",
      },
    ],
  },

  fabel: {
    title: "Batu Loncatan, Tangga Bawah Tanah, dan Gelang Manik",
    subtitle: "Kisah ceria mengenal dunia angka yang makin luas dan pita bintang tanpa ujung",
    ageLabel: "Untuk Anak Usia 4–7 Tahun",
    pages: [
      {
        pageNumber: 1,
        title: "Batu Loncatan di Sungai",
        text: "Rusa kecil melompat dari batu ke batu sambil berhitung bersama Katak: nol, satu, dua, tiga! Batu-batu loncatan ini terus berderet jauh sekali dan tak pernah habis.",
        image: "/images/himpunan-penting/fabel-1.webp",
        parentTip: "Kenalkan himpunan bilangan asli ℕ = {0, 1, 2, 3, ...} sebagai angka hitung paling dasar.",
      },
      {
        pageNumber: 2,
        title: "Tangga Rahasia ke Bawah Bukit",
        text: "Si Musang menemukan tangga kayu yang turun ke bawah tanah! “Kalau ke atas satu, dua, tiga, berarti ke bawah minus satu, minus dua!” serunya girang.",
        image: "/images/himpunan-penting/fabel-2.webp",
        parentTip: "Bilangan bulat ℤ menambahkan angka negatif di bawah nol, sehingga ℕ ⊊ ℤ.",
      },
      {
        pageNumber: 3,
        title: "Berbagi Pai yang Dipotong Rapi",
        text: "Saat piknik, mereka memotong pai emas menjadi setengah dan seperempat. Ternyata di antara angka 0 dan 1 masih ada banyak sekali potongan pecahan!",
        image: "/images/himpunan-penting/fabel-3.webp",
        parentTip: "Bilangan rasional ℚ mengisi celah di antara bilangan bulat dengan pecahan m/n.",
      },
      {
        pageNumber: 4,
        title: "Gelang Manik Merah dan Biru",
        text: "Tupai merangkai manik merah dan biru jadi gelang pendek: ada yang isi 1 manik, ada yang 3 manik, ada juga tali kosong yang belum diberi manik sama sekali!",
        image: "/images/himpunan-penting/fabel-4.webp",
        parentTip: "Analogi ceria untuk untai berhingga 𝔹* dan untai kosong Λ.",
      },
      {
        pageNumber: 5,
        title: "Pita Kunang-Kunang Tanpa Ujung",
        text: "Malam harinya, semua sahabat hutan menatap pita cahaya kunang-kunang yang mengalir terus melintasi lembah berbintang tanpa pernah berhenti.",
        image: "/images/himpunan-penting/fabel-5.webp",
        parentTip: "Perbedaan antara gelang pendek berhingga (A*) dan barisan tak hingga (A^ω).",
      },
    ],
    moral:
      "Dunia angka terus melebar dari batu loncatan sampai garis utuh, dan dari dua warna saja kita bisa merangkai pita pendek hingga aliran cahaya yang tak pernah berakhir!",
  },

  poem: {
    title: "Jembatan yang Melarut Menjadi Garis",
    subtitle: "Sajak tentang empat keluasan bilangan dan untai yang mengalir",
    image: "/images/himpunan-penting/puisi-art.webp",
    stanzas: [
      {
        lines: [
          "Mula-mula kita hanya tahu melompat",
          "dari nol ke satu, dari batu ke batu,",
          "sampai bayangan di bawah jembatan",
          "mengajari kita melangkah mundur ke dinginnya minus.",
        ],
      },
      {
        lines: [
          "Lalu kita belah roti dan jarak",
          "menjadi pecahan-pecahan yang rapat bersandar,",
          "namun air sungai yang mengalir utuh",
          "tetap menyimpan titik-titik yang tak tertangkap pecahan.",
        ],
      },
      {
        lines: [
          "Cukup dua kedip—gelap dan terang—",
          "tangan manusia merangkai ribuan kata berhingga,",
          "bermula dari hening seutas benang kosong,",
          "hingga barisan bintang yang tak mengenal tanda titik.",
        ],
      },
    ],
    literaryNote:
      "Imaji batu loncatan (ℕ), bayangan di bawah jembatan (ℤ), belahan jarak (ℚ), aliran air utuh (ℝ), serta dua kedip gelap-terang (𝔹* dan 𝔹^ω) menyatukan seluruh isi himpunan penting dalam tiga bait yang teduh.",
  },

  verse: {
    surahTitle: "Surat Empat Tangga dan Untai",
    subtitle: "Enam ayat alegoris tentang bilangan dan barisan",
    invocation: "Dengan nama Keluasan yang membentang dari satu langkah hingga tak terhingga.",
    verses: [
      {
        number: 1,
        text: "Dari nol yang tenang, langkah demi langkah menapaki bilangan asli yang tiada berujung.",
        gloss: "Himpunan bilangan asli ℕ = {0, 1, 2, 3, ...}.",
      },
      {
        number: 2,
        text: "Ketika cermin dibentangkan ke arah sebaliknya, lahirlah bilangan bulat yang merangkul puncak sekaligus lembah.",
        gloss: "Himpunan bilangan bulat ℤ dengan ℕ ⊊ ℤ karena -1 ∈ ℤ tetapi -1 ∉ ℕ.",
      },
      {
        number: 3,
        text: "Di antara setiap dua langkah, nisbah dan pembagian menaburkan bilangan rasional yang rapat tak terhitung.",
        gloss: "Himpunan bilangan rasional ℚ = {m/n | m, n ∈ ℤ dan n ≠ 0}.",
      },
      {
        number: 4,
        text: "Namun di balik rapatnya pecahan, garis yang utuh masih menyimpan misteri yang hanya dipeluk oleh bilangan real.",
        gloss: "Kontinum bilangan real ℝ dengan ℚ ⊊ ℝ.",
      },
      {
        number: 5,
        text: "Dari dua tanda yang sederhana, terangkai segala untai berhingga—bermula dari untai kosong yang diam tanpa panjang.",
        gloss: "Himpunan biner 𝔹 = {0, 1}, untai berhingga 𝔹*, untai kosong Λ, dan panjang len(x).",
      },
      {
        number: 6,
        text: "Dan barang siapa membiarkan barisan mengalir tanpa henti ke satu arah, ia telah melangkah ke dalam semesta tak berujung.",
        gloss: "Himpunan barisan tak hingga A^ω.",
      },
    ],
    closingReflection: "Dari dua tanda lahir bahasa, dari satu garis lahir seluruh ukuran semesta.",
  },

  socratic: {
    title: "Apakah Pecahan Sudah Memenuhi Seluruh Garis?",
    setting: "Jembatan batu kecil di atas sungai yang jernih, menjelang sore",
    turns: [
      {
        id: "t1",
        speaker: "Sokrates",
        text: "Sahabatku, lihatlah rantai ℕ ⊆ ℤ ⊆ ℚ ⊆ ℝ. Menurutmu, apakah benar bahwa ℕ ⊊ ℤ? Apa buktinya bahwa ℤ sungguh lebih luas daripada ℕ?",
        choices: [
          {
            label: "Benar! Angka -1 ada di ℤ, tetapi bukan anggota ℕ.",
            nextId: "t2",
            insight: "Tepat sekali—cukup satu saksi seperti -1 untuk membuktikan ketercakupan ketat ℕ ⊊ ℤ.",
          },
          {
            label: "Bukankah keduanya sama-sama tak hingga, jadi isinya sama saja?",
            nextId: "t1-fix",
            insight: "Hati-hati: dua himpunan yang sama-sama tak hingga tetap bisa berbeda isinya!",
          },
        ],
      },
      {
        id: "t1-fix",
        speaker: "Sokrates",
        text: "Meski keduanya tak hingga, ingat Prinsip Ekstensionalitas! Apakah -1 ada di ℕ = {0, 1, 2, ...}? Tidak! Jadi ℕ dan ℤ jelas berbeda, sehingga ℕ ⊊ ℤ.",
        nextId: "t2",
      },
      {
        id: "t2",
        speaker: "Sokrates",
        text: "Bagus! Sekarang lihat 𝔹*—himpunan semua untai biner berhingga dari {0, 1}. Apakah untai kosong Λ termasuk anggota 𝔹*, dan berapa panjangnya?",
        choices: [
          {
            label: "Ya, Λ ∈ 𝔹* dengan panjang len(Λ) = 0.",
            nextId: "t3",
            insight: "Sempurna! Untai kosong Λ selalu termasuk di A* untuk alfabet A apa pun.",
          },
          {
            label: "Bukan, karena tidak ada hurufnya.",
            nextId: "t2-fix",
            insight: "Persis seperti ∅ tetap sah sebagai himpunan, Λ tetap sah sebagai untai dengan 0 huruf.",
          },
        ],
      },
      {
        id: "t2-fix",
        speaker: "Sokrates",
        text: "Dalam teori untai, barisan berpanjang nol tetap sah dan sangat berguna—itulah untai kosong Λ dengan len(Λ) = 0.",
        nextId: "t3",
      },
      {
        id: "t3",
        speaker: "Sokrates",
        text: "Terakhir: apa bedanya himpunan untai berhingga 𝔹* dengan himpunan barisan tak hingga 𝔹^ω?",
        choices: [
          {
            label: "Setiap anggota 𝔹* berhenti di panjang tertentu n, sedangkan setiap anggota 𝔹^ω mengalir selamanya tanpa ujung.",
            nextId: "t4-end",
            insight: "Tepat! Itulah pembeda paling mendasar antara A* dan A^ω.",
          },
          {
            label: "𝔹* berhingga jumlah anggotanya, sedangkan 𝔹^ω tak hingga.",
            nextId: "t4-fix",
            insight: "Jebakan menarik! Keduanya sama-sama punya tak hingga banyaknya anggota, yang berbeda adalah panjang tiap anggotanya.",
          },
        ],
      },
      {
        id: "t4-fix",
        speaker: "Sokrates",
        text: "Awas terkecoh! 𝔹* sendiri punya tak hingga banyaknya anggota (0, 00, 000, ...), tetapi SETIAP untai di dalamnya berpanjang berhingga. Sedangkan setiap anggota 𝔹^ω berpanjang tak hingga!",
      },
      {
        id: "t4-end",
        speaker: "Sokrates",
        text: "Luar biasa! Kamu kini mengenal batu bata terpenting dalam logika dan ilmu komputer: ℕ, ℤ, ℚ, ℝ, 𝔹, A*, dan A^ω.",
      },
    ],
  },

  thread: {
    authorName: "Nalar Santai",
    authorHandle: "@nalarsantai_id",
    authorBio: "Ngobrolin cara berpikir jernih dan struktur matematika dengan bahasa sehari-hari.",
    timestamp: "1 jam lalu",
    posts: [
      {
        index: 1,
        text: "Kenapa sih di buku logika & matematika sering banget muncul huruf-huruf bergaya tebal kayak ℕ, ℤ, ℚ, ℝ?\n\nTernyata itu cuma nama panggilan buat 4 'dunia bilangan' yang saling membungkus kayak boneka bersarang!",
        formula: "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}",
        likes: "1,2 rb",
        reposts: "310",
        reply: {
          displayName: "Tania",
          handle: "@tania_reads",
          time: "40 mnt lalu",
          text: "Baru ngeh kalau ℕ di logika sering mulai dari 0 ya, bukan 1!",
          nestedReply: {
            displayName: "Nalar Santai",
            handle: "@nalarsantai_id",
            time: "36 mnt lalu",
            text: "Betul! Kalau mau yang mulai dari 1 tanpa nol, kita pakai ℤ⁺ = {1, 2, 3, ...}.",
          },
        },
      },
      {
        index: 2,
        text: "Saksi kenapa makin lama makin luas:\n• -1 ada di ℤ tapi gak ada di ℕ.\n• 1/2 ada di ℚ tapi gak ada di ℤ.\n• √2 dan π ada di ℝ tapi gak bisa ditulis sebagai pecahan m/n di ℚ!",
        likes: "920",
        reposts: "198",
      },
      {
        index: 3,
        text: "Di ilmu komputer, ada satu lagi bintang utama: 𝔹 = {0, 1} dan 𝔹* (semua untai biner berhingga).\n\nJangan lupa ada untai kosong Λ yang panjangnya 0! Jadi 𝔹* = {Λ, 0, 1, 00, 01, 10, 11, ...}. Kalau untainya ngalir selamanya tanpa berhenti, namanya 𝔹^ω.",
        formula: "\\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\dots\\}",
        likes: "1,5 rb",
        reposts: "405",
      },
    ],
  },

  aphorisms: {
    intro: "Enam untaian singkat tentang empat tangga bilangan dan dunia untai.",
    items: [
      {
        number: "01",
        text: "Setiap langkah dari ℕ ke ℝ tidak menghapus yang lama, melainkan memperluas langit di atasnya.",
        resonance: "Rantai ketercakupan ketat ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ.",
      },
      {
        number: "02",
        text: "Dua himpunan boleh sama-sama tak hingga, namun satu saksi kecil seperti -1 cukup membuktikan keduanya tidak sama.",
        resonance: "Bukti bahwa ℕ ⊊ ℤ.",
      },
      {
        number: "03",
        text: "Hanya dari 0 dan 1, seluruh bahasa digital dapat dibangun.",
        resonance: "Himpunan biner 𝔹 = {0, 1} dan 𝔹*.",
      },
      {
        number: "04",
        text: "Sebelum huruf pertama ditulis, untai kosong Λ telah lebih dulu hadir dengan panjang nol.",
        resonance: "Untai kosong Λ ∈ A* dengan len(Λ) = 0.",
      },
      {
        number: "05",
        text: "Untai di A* selalu tahu kapan harus berhenti; barisan di A^ω memilih berjalan selamanya.",
        resonance: "Perbedaan untai berhingga A* dan barisan tak hingga A^ω.",
      },
      {
        number: "06",
        text: "Di antara rapatnya pecahan ℚ, garis utuh ℝ tetap menyimpan celah yang tak terbilang.",
        resonance: "Ketercakupan ketat ℚ ⊊ ℝ.",
      },
    ],
  },

  streamOfConsciousness: {
    title: "Empat Lapis Langit dan Benang Tanpa Simpul Akhir",
    subtitle: "Arus pikiran menyusuri tangga bilangan hingga barisan tak berujung",
    paragraphs: [
      "Sering kali kita lupa betapa ajaibnya garis bilangan yang kita coret begitu saja di atas kertas, sebab di balik garis tunggal itu terlipat empat zaman pemikiran manusia yang saling membungkus dengan tenang: dari ℕ yang hanya mengenal langkah maju tanpa mundur, lalu ℤ yang berani menoleh ke belakang menembus angka minus, lalu ℚ yang membelah jarak menjadi pecahan-pecahan rapat tak terhitung, sampai akhirnya ℝ menutup seluruh celah halus menjadi kontinum yang utuh tanpa lubang.",
      "Lalu ketika pikiran berpindah dari angka ke bahasa dan simbol, aku melihat keajaiban kedua yang tak kalah memukau: cukup mengambil alfabet kecil seperti 𝔹 = {0, 1}, kita langsung memiliki 𝔹* yang menghimpun setiap rangkaian berhingga yang mungkin ditulis—dimulai dari keheningan untai kosong Λ berpanjang nol, naik ke 0 dan 1, lalu 00, 01, 10, 11, dan seterusnya—di mana setiap untai punya panjang pasti len(x) = n namun koleksinya sendiri tak pernah kehabisan ruang.",
      "Dan tepat di tepi batas untai berhingga itu, pintu terakhir terbuka menuju A^ω: bukan lagi kata-kata yang selesai di tanda titik, melainkan barisan satu arah yang terus mengalir a₁a₂a₃a₄... melampaui segala batas panjang, mengingatkan kita bahwa dalam logika, ketakhinggaan bukan hanya soal berapa banyak benda yang kita kumpulkan, melainkan juga soal benda itu sendiri yang tak pernah selesai dituliskan.",
    ],
  },

  song: {
    title: "Tangga Tanpa Ujung (N ke R)",
    artist: "Orkes Almanak Senja",
    album: "EP Teori Himpunan Naif",
    tempo: "94 BPM · Indie Folk Akustik",
    keySignature: "D Mayor",
    coverImage: "/images/himpunan-penting/lagu-cover.webp",
    gradientFrom: "#1f5c6e",
    gradientTo: "#181c26",
    sections: [
      {
        label: "Bait 1",
        rhymePattern: "abab",
        lines: [
          "Dari nol kita melangkah pelan,",
          "menyusuri batu yang tak berujung,",
          "lalu minus hadir di persimpangan,",
          "membuka ruang di bawah gunung.",
        ],
      },
      {
        label: "Sarilagu",
        rhymePattern: "aabb",
        lines: [
          "Asli di dalam bulat, bulat di dalam pecahan,",
          "pecahan bernaung di garis tanpa tepian,",
          "dari dua kedip nol dan satu yang sederhana,",
          "lahir untai kata hingga aliran selamanya.",
        ],
      },
      {
        label: "Bait 2",
        rhymePattern: "abab",
        lines: [
          "Seutas benang kosong bernama Lambda,",
          "berpanjang nol sebelum simpul pertama,",
          "dan bila ombak terus menyanyi tanpa jeda,",
          "itulah barisan yang mengalir ke angkasa.",
        ],
      },
    ],
    musicalNote: "Irama 4/4 tenang mengikuti progresi akor hangat D – Bm – G – A.",
  },

  assembly: {
    productName: "TAMAN TERASERING & KALUNG MANIK",
    productSubtitle: "Bedah & Rakit Empat Lapisan Taman Batu serta Untaian Manik Dua Warna",
    serialCode: "ALAM-03",
    difficulty: "Mudah · 4 Langkah",
    estimatedMinutes: 5,
    partsList: [
      { code: "BATU-01", name: "Batu Loncatan Taman Dalam", qty: "1 lapis", conceptMatch: "Deretan langkah cacah dari nol ke depan" },
      { code: "LEMBAH-02", name: "Teras Lembah Dua Arah", qty: "1 lapis", conceptMatch: "Langkah maju sekaligus mundur ke bawah permukaan" },
      { code: "AIR-03", name: "Saluran Pembagi Takaran", qty: "1 lapis", conceptMatch: "Bagian-bagian pecahan di antara dua batu" },
      { code: "CAKRAWALA", name: "Hamparan Tanah Tanpa Celah", qty: "1 lapis", conceptMatch: "Garis utuh yang tidak menyisakan satu lubang pun" },
      { code: "MANIK-2", name: "Untaian Manik Terakota & Gading", qty: "1 rangkai", conceptMatch: "Rangkaian simbol dua warna berhingga dan benang kosong" },
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Susun Batu Loncatan Pertama",
        partsUsed: ["BATU-01"],
        instruction: "Letakkan teras terdalam berisi batu loncatan yang mulai dari titik diam lalu melangkah maju satu demi satu tanpa ujung.",
        tip: "Jika batu titik diam dilepas, tersisa deretan langkah maju mulai dari batu pertama.",
      },
      {
        stepNumber: 2,
        title: "Perluas dengan Teras Dua Arah dan Saluran Takaran",
        partsUsed: ["LEMBAH-02", "AIR-03"],
        instruction: "Tambahkan teras kedua yang mengizinkan langkah mundur ke lembah, lalu pasang lapisan ketiga yang memungkinkan setiap jarak dibagi menjadi potongan-potongan pecahan yang halus.",
        tip: "Setiap potongan harus membagi ke jumlah bagian yang nyata—tidak mungkin membagi ke nol bagian.",
      },
      {
        stepNumber: 3,
        title: "Tutup Seluruh Celah dengan Hamparan Kontinu",
        partsUsed: ["CAKRAWALA"],
        instruction: "Rangkul ketiga lapisan tadi dengan hamparan terluar yang mulus tanpa satu pun celah mikroskopis—menampung ukuran diagonal dan lingkaran yang tak pernah habis dipecah.",
        tip: "Keempat lapisan ini saling membungkus rapat seperti tanah terasering dari puncak ke lembah.",
      },
      {
        stepNumber: 4,
        title: "Rangkai Kalung Manik Dua Warna",
        partsUsed: ["MANIK-2"],
        instruction: "Masukkan manik terakota dan gading ke seutas benang untuk membentuk rangkaian sepanjang apa pun yang berhenti. Coba juga pegang benang kosong tanpa satu pun manik—itu tetap satu untaian yang sah dengan panjang nol!",
        tip: "Jika ujung benang dilepas sehingga manik terus berdatangan tanpa pernah berhenti, kalung berhingga berubah menjadi arus barisan tak berujung.",
      },
    ],
  },

  guidedImagery: {
    title: "Jalan Setapak Menuju Garis Tanpa Celah",
    intro: "Pejamkan mata sejenak dan ikuti tiga tahap visualisasi ini untuk merasakan perbedaan lompatan angka, pecahan, dan kontinum.",
    steps: [
      {
        stepNumber: 1,
        title: "Batu Loncatan di Pagi Hari",
        durationSec: 25,
        prompt: "Bayangkan kamu melangkah di atas batu-batu bundar di jalan setapak pagi: 0, 1, 2, 3. Lalu lihat ke belakang: ternyata ada batu-batu yang mengarah turun ke lembah -1, -2, -3. Keduanya membentang jauh tanpa akhir.",
        sensoryCue: "Rasakan mantapnya pijakan satu per satu di atas batu sungai yang sejuk.",
        image: "/images/himpunan-penting/guided-1.webp",
        conceptAnchor: "Bilangan asli ℕ yang berkembang menjadi bilangan bulat ℤ.",
      },
      {
        stepNumber: 2,
        title: "Batu-Batu yang Melebur Menjadi Jalan Utuh",
        durationSec: 25,
        prompt: "Sekarang bayangkan celah di antara setiap batu terisi oleh kerikil-kerikil pecahan ℚ hingga rapat sekali, lalu perlahan seluruh permukaan itu melebur menjadi jalan kaca mulus ℝ yang tak lagi punya celah sekecil apa pun.",
        sensoryCue: "Amati permukaan mulus yang memantulkan cahaya matahari pagi tanpa putus.",
        conceptAnchor: "Peralihan dari bilangan rasional ℚ menuju kontinum bilangan real ℝ.",
      },
      {
        stepNumber: 3,
        title: "Pita Pendek dan Aliran Cahaya",
        durationSec: 25,
        prompt: "Di tangan kirimu ada seutas pita tenun berhingga dari manik 0 dan 1 (𝔹*) yang bisa kau hitung panjangnya. Di hadapanmu, pita cahaya 𝔹^ω mengalir melintasi langit tanpa pernah berhenti.",
        sensoryCue: "Bedakan bobot pita yang bisa kau genggam dengan cahaya yang mengalir terus.",
        conceptAnchor: "Perbedaan untai berhingga A* (termasuk Λ) dan barisan tak hingga A^ω.",
      },
    ],
  },

  animation: {
    title: "Animasi Visual: Tangga Bilangan & Untai Biner",
    subtitle: "Saksikan 4 lapisan bilangan ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ membentang dan pohon untai biner 𝔹* bertumbuh dari Λ.",
    sceneLabels: [
      "Tangga Ketercakupan Ketat: ℕ ⊊ ℤ ⊊ ℚ ⊊ ℝ",
      "Pohon Untai Biner 𝔹* Bermula dari Untai Kosong Λ",
      "Untai Berhingga A* vs. Barisan Tak Hingga A^ω",
    ],
  },

  faq: {
    intro: "Pertanyaan yang paling sering muncul tentang ℕ, ℤ, ℚ, ℝ, untai A*, dan barisan A^ω.",
    items: [
      { id: "ifaq-1", category: "Dasar", question: "Apakah 0 termasuk bilangan asli ℕ?", answer: "Dalam Open Logic Project (dan sebagian besar buku logika serta ilmu komputer), 0 termasuk dalam ℕ = {0, 1, 2, 3, ...}. Jika kita ingin memulai dari 1 tanpa nol, kita menggunakan ℤ⁺ = {1, 2, 3, ...}." },
      { id: "ifaq-2", category: "Notasi & Rumus", question: "Mengapa bilangan bulat dilambangkan ℤ dan rasional ℚ?", answer: "ℤ berasal dari kata Jerman 'Zahlen' (bilangan), sedangkan ℚ berasal dari 'Quotient' (hasil bagi/pecahan m/n)." },
      { id: "ifaq-3", category: "Jebakan Umum", question: "Mengapa pada definisi ℚ ada syarat n ≠ 0?", answer: "Karena pembagian dengan nol tidak terdefinisi dalam matematika! Jadi penyebut n pada pecahan m/n wajib bukan nol." },
      { id: "ifaq-4", category: "Dasar", question: "Apa bukti bahwa ℕ ⊊ ℤ dan ℤ ⊊ ℚ?", answer: "Semua anggota ℕ ada di ℤ, tetapi -1 ∈ ℤ dan -1 ∉ ℕ → jadi ℕ ⊊ ℤ. Demikian pula semua anggota ℤ ada di ℚ (karena k = k/1), tetapi 1/2 ∈ ℚ dan 1/2 ∉ ℤ → jadi ℤ ⊊ ℚ." },
      { id: "ifaq-5", category: "Lanjutan", question: "Apakah benar ℚ ⊊ ℝ? Apa contohnya?", answer: "Ya! Ada bilangan real yang tidak bisa ditulis sebagai pecahan m/n dengan m, n ∈ ℤ, misalnya √2 dan π. Bilangan-bilangan ini disebut bilangan irasional." },
      { id: "ifaq-6", category: "Dasar", question: "Apa itu himpunan 𝔹?", answer: "𝔹 = {0, 1} adalah himpunan biner yang hanya berisi dua bilangan asli pertama. Ia menjadi alfabet dasar komputasi modern." },
      { id: "ifaq-7", category: "Notasi & Rumus", question: "Apa arti simbol bintang pada A* dan 𝔹*?", answer: "Tanda bintang (Kleene star) menunjukkan himpunan semua untai berpanjang berhingga yang dibentuk dari alfabet A, termasuk untai kosong Λ." },
      { id: "ifaq-8", category: "Jebakan Umum", question: "Apa bedanya himpunan kosong ∅ dengan untai kosong Λ?", answer: "∅ adalah himpunan tanpa anggota, sedangkan Λ adalah sebuah untai (barisan huruf) dengan panjang 0. Jadi {Λ} bukan himpunan kosong—ia punya 1 anggota yaitu Λ!" },
      { id: "ifaq-9", category: "Dasar", question: "Bagaimana cara menghitung panjang untai len(x)?", answer: "Cukup hitung berapa banyak huruf/simbol yang menyusunnya. Contoh: len(01101) = 5, len(0) = 1, dan len(Λ) = 0." },
      { id: "ifaq-10", category: "Jebakan Umum", question: "Apakah 𝔹* adalah himpunan berhingga?", answer: "TIDAK! Setiap untai di dalam 𝔹* memang berpanjang berhingga, tetapi banyaknya untai yang bisa dibuat (0, 00, 000, ...) adalah tak hingga!" },
      { id: "ifaq-11", category: "Lanjutan", question: "Apa bedanya A* dan A^ω?", answer: "A* berisi untai-untai berpanjang berhingga (selalu berhenti pada huruf ke-n), sedangkan A^ω berisi barisan tak hingga satu arah a₁a₂a₃... yang tidak pernah berhenti." },
      { id: "ifaq-12", category: "Analogi", question: "Apa contoh nyata barisan tak hingga di 𝔹^ω?", answer: "Ekspansi biner tak berujung seperti 01010101... atau aliran bit tak berhenti dari sebuah pembangkit sinyal abadi." },
      { id: "ifaq-13", category: "Dasar", question: "Apakah 2 termasuk bilangan rasional ℚ?", answer: "Ya! Karena 2 dapat ditulis sebagai 2/1 (dengan m = 2, n = 1 ∈ ℤ dan n ≠ 0), maka 2 ∈ ℚ." },
      { id: "ifaq-14", category: "Notasi & Rumus", question: "Apakah urutan huruf di dalam untai A* penting?", answer: "SANGAT PENTING! Berbeda dengan himpunan biasa, untai '01' dan '10' adalah dua untai yang berbeda di 𝔹*, dan '00' berbeda dengan '0'." },
      { id: "ifaq-15", category: "Lanjutan", question: "Mengapa ℕ, ℤ, ℚ, ℝ disebut himpunan tak hingga?", answer: "Karena tidak ada bilangan asli n yang dapat membatasi banyaknya anggota mereka; selalu ada anggota baru lagi." },
    ],
  },

  learnMore: {
    introNote:
      "Terjemahan setia ke Bahasa Indonesia dari naskah asli Open Logic Project (important-sets.tex) beserta rumus LaTeX penuh.",
    blocks: [
      {
        kind: "ex",
        title: "Empat Himpunan Bilangan Utama",
        body: "Kita akan paling sering berurusan dengan himpunan yang anggotanya adalah objek matematika. Empat himpunan berikut cukup penting sehingga memiliki nama khusus: bilangan asli ℕ, bilangan bulat ℤ, bilangan rasional ℚ, dan bilangan real ℝ (kontinum). Keempatnya adalah himpunan tak hingga.",
        formula: "\\mathbb{N} = \\{0, 1, 2, 3, \\ldots\\} \\quad \\mathbb{Z} = \\{\\ldots, -1, 0, 1, \\ldots\\} \\quad \\mathbb{Q} = \\Setabs{\\tfrac{m}{n}}{m,n\\in\\mathbb{Z},\\, n\\neq 0} \\quad \\mathbb{R} = (-\\infty, \\infty)",
      },
      {
        kind: "paragraph",
        body: "Saat berpindah melewati himpunan-himpunan ini, kita terus menambah persediaan bilangan: jelas bahwa ℕ ⊆ ℤ ⊆ ℚ ⊆ ℝ. Jelas pula bahwa ℕ ⊊ ℤ ⊊ ℚ karena -1 ∈ ℤ tetapi -1 ∉ ℕ, dan 1/2 ∈ ℚ tetapi 1/2 ∉ ℤ. Fakta bahwa ℚ ⊊ ℝ (ada bilangan real yang bukan rasional) tidak langsung tampak dan akan dibuktikan kemudian. Kadang kita juga memakai bilangan bulat positif ℤ⁺ = {1, 2, 3, ...} dan himpunan biner 𝔹 = {0, 1}.",
        formula: "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}, \\qquad \\mathbb{Z}^+ = \\{1, 2, 3, \\dots\\}, \\qquad \\mathbb{B} = \\{0, 1\\}",
      },
      {
        kind: "ex",
        tag: "compsci",
        title: "Untai Berhingga (Strings)",
        body: "Contoh menarik lainnya adalah himpunan A* dari untai berhingga atas suatu alfabet A: sembarang barisan berhingga dari anggota A adalah untai atas A. Kita menyertakan untai kosong Λ di antara untai atas A untuk setiap alfabet A. Jika x = x₁...xₙ ∈ A* terdiri dari n huruf dari A, kita katakan panjang untai itu adalah n dan menulis len(x) = n.",
        formula: "\\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, 000, \\ldots\\}, \\qquad \\operatorname{len}(x) = n",
      },
      {
        kind: "ex",
        title: "Barisan Tak Hingga (Infinite Sequences)",
        body: "Untuk sembarang himpunan A, kita juga dapat meninjau himpunan A^ω dari barisan tak hingga atas anggota-anggota A. Sebuah barisan tak hingga a₁a₂a₃a₄... terdiri dari daftar satu arah tak berhingga di mana tiap posisinya adalah anggota A.",
        formula: "a_1 a_2 a_3 a_4 \\dots \\in A^\\omega",
      },
    ],
    rawLatexSnippet: `% Part: sets-functions-relations / Chapter: sets / Section: important-sets
\\olfileid{sfr}{set}{imp}
\\olsection{Some Important Sets}

\\Nat = \\{0, 1, 2, 3, \\ldots\\}, \\quad \\Int = \\{\\ldots, -2, -1, 0, 1, 2, \\ldots\\}
\\Rat = \\Setabs{\\nicefrac{m}{n}}{m, n \\in \\Int \\text{ and } n \\neq 0}, \\quad \\Real = (-\\infty, \\infty)
\\Nat \\subsetneq \\Int \\subsetneq \\Rat \\subsetneq \\Real
\\Bin^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\ldots\\}, \\quad \\len{x} = n`,
  },
};
