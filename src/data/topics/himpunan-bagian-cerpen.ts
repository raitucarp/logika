import type { ShortStoryIntermezzo, ShortStoryMapping } from "@/data/topic-schema";

export const HIMPUNAN_BAGIAN_SHORT_STORY: {
  title: string;
  subtitle: string;
  setting: string;
  bgImage: string;
  paragraphs: string[];
  intermezzos: ShortStoryIntermezzo[];
  mappings: ShortStoryMapping[];
} = {
  title: "Lemari Delapan Laci di Kampung Batik",
  subtitle: "Sebuah kisah tentang kain yang termuat di dalam kain, kotak di dalam kotak, dan delapan kemungkinan malam",
  setting: "Rumah Produksi Batik Tulis Kauman, Pekalongan, di akhir musim kemarau",
  bgImage: "/images/himpunan-bagian/cerpen-bg.webp",
  paragraphs: [
    "Di serambi belakang rumah produksi batik milik Bu Nyai Warti, bau malam panas dari wajan tembaga selalu membawa ketenangan yang aneh. Di sanalah Nadya duduk bersila di atas tikar pandan, memperhatikan neneknya menata lembaran kain mori yang baru saja diangkat dari bak pewarna indigo. Di dinding kayu bengkirai di sebelah kanan mereka, berdiri sebuah lemari kayu jati setinggi bahu dengan delapan laci kecil yang tersusun rapi dalam dua baris. Setiap laci memiliki gagang kuningan yang sudah licin disentuh jari-jari perajin selama empat generasi.",
    "“Nduk,” ujar Bu Nyai Warti sambil menyeka keringat tipis di pelipisnya dengan ujung selendang lurik, “sebelum kamu memegang buku pola keluarga ini, coba jawab satu pertanyaan sederhana: menurutmu, apakah motif ceplok di kain kecil ini termuat di dalam buku induk motif kita?”",
    "Nadya menunduk memeriksa sehelai selendang kecil di pangkuannya. Di atas kain itu hanya ada dua ragam motif: kawung dan parang. Lalu ia membuka buku induk besar milik Bu Nyai Warti yang berisi tiga ragam motif pokok keluarga: kawung, parang, dan truntum. “Tentu saja termuat, Eyang! Setiap motif yang ada di selendang kecil ini—kawung dan parang—semuanya ada di buku induk.”",
    "Bu Nyai Warti tersenyum hangat. “Dalam bahasa orang-orang yang gemar menata pikiran dengan rapi, selendang kecilmu itu disebut himpunan bagian dari buku induk. Artinya sederhana sekali: segala sesuatu yang tinggal di kumpulan pertama juga tinggal di kumpulan kedua. Tidak ada satu pun yang tercecer di luar.”",
    "“Kalau begitu,” potong Bagas—sepupu Nadya yang baru datang membawa nampan berisi dua gelas teh poci dan sepiring pisang goreng hangat—“bagaimana dengan kain pesanan Pak Lurah kemarin? Kain itu punya motif kawung, parang, dan naga laut. Apakah itu juga himpunan bagian dari buku induk kita?”",
    "Nadya langsung menggeleng. “Bukan! Karena ada satu tamu yang tidak dikenal di buku induk, yaitu naga laut. Cukup satu saja anggota yang gagal masuk, maka kain itu bukan himpunan bagian dari buku induk kita.”",
    "“Benar sekali,” puji Bu Nyai Warti sambil menyeruput teh pocinya yang masih mengepul. “Sekarang coba pikirkan dua hal yang agak nakal, tapi penting. Pertama: apakah buku induk kita merupakan himpunan bagian dari dirinya sendiri?”",
    "Bagas mengernyit, lalu tertawa kecil. “Ya iyalah, Eyang! Setiap motif di buku induk jelas ada di buku induk sendiri. Kedengarannya terlalu jelas, tapi memang betul!”",
    "“Nah, kalau dua kumpulan persis sama, ia tetap disebut himpunan bagian,” lanjut Bu Nyai Warti. “Namun jika selendang Nadya termuat di buku induk DAN masih ada sisa motif di buku induk yang tidak dimiliki selendang itu—seperti truntum tadi—maka selendang itu disebut himpunan bagian sejati. Ia benar-benar lebih sempit, tidak sama besar.”",
    "“Lalu hal nakal yang kedua apa, Eyang?” tanya Nadya penasaran.",
    "Bu Nyai Warti mengangkat selembar kain mori putih polos yang sama sekali belum disentuh canting. Tidak ada kawung, tidak ada parang, tidak ada truntum. Kosong melompong. “Apakah kain putih polos tanpa satu pun motif ini merupakan himpunan bagian dari buku induk kita?”",
    "Serambi menjadi hening sejenak. Hanya suara jangkrik sore dari kebun melati di samping rumah yang terdengar. Bagas menggaruk kepalanya. “Wah, agak menjebak nih, Eyang. Di kain polos itu kan tidak ada motif apa-apa. Bagaimana kita bilang ‘setiap motif di kain polos ada di buku induk’?”",
    "Nadya teringat pelajaran pertama tentang Ekstensionalitas yang pernah ia baca di catatan tua pamannya. “Tunggu, Mas Bagas! Agar kain polos ini GAGAL menjadi himpunan bagian dari buku induk, kita harus menemukan minimal satu motif di kain polos yang tidak ada di buku induk. Bisa tidak kita menemukannya?”",
    "“Tidak bisa,” jawab Bagas pelan, matanya mulai melebar. “Karena di kain polos sama sekali tidak ada motif!”",
    "“Artinya, tidak ada satu pun pelanggaran!” seru Nadya gembira. “Jadi kain polos—himpunan kosong—selalu menjadi himpunan bagian dari buku motif mana pun di seluruh dunia! Mau buku induk kita, mau buku batik Solo, mau buku tenun Sumba, himpunan kosong selalu lolos masuk ke semuanya!”",
    "Bu Nyai Warti mengangguk puas. “Sekarang kalian sudah paham mengapa para ahli logika bisa membalik cara membuktikan dua himpunan itu sama. Kemarin kalian tahu dua kumpulan sama jika isinya sama dari dua arah. Nah, arah pertama—setiap anggota A ada di B—sebenarnya persis definisi ‘A himpunan bagian dari B’. Sedangkan arah sebaliknya—setiap anggota B ada di A—adalah ‘B himpunan bagian dari A’. Maka lahirlah kebenaran yang amat rapi: dua kumpulan sama persis jika dan hanya jika keduanya saling termuat di dalam satu sama lain.”",
    "“Seperti dua buku katalog yang saling memuat seluruh isi lawannya,” gumam Bagas. “Kalau semua isi katalog A ada di katalog B, dan semua isi katalog B ada di katalog A, mustahil keduanya berbeda. Mereka pasti satu katalog yang sama.”",
    "“Persis!” sahut Bu Nyai Warti. “Namun sebelum kalian merasa terlalu percaya diri, Eyang punya satu teka-teki yang sering membuat mahasiswa matematika sekalipun terpeleset. Perhatikan meja kecil di dekat jendela itu.”",
    "Di atas meja jati kecil dekat jendela, tergeletak sebuah nampan perak bundar. Di atas nampan itu hanya ada dua benda: pertama, sebutir biji kenari mentah yang diletakkan begitu saja; kedua, sebuah kantong beludru mungil yang di dalamnya juga berisi sebutir biji kenari yang sama.",
    "Nadya dan Bagas berdiri mendekati nampan perak itu. Bu Nyai Warti menunjuk kantong beludru mungil tersebut. “Biji kenari itu kita sebut angka nol. Nampan perak besar ini adalah himpunan yang berisi dua benda: si biji kenari telanjang, dan si kantong beludru berisi biji kenari. Sekarang Eyang bertanya: apakah kantong beludru berisi biji kenari itu merupakan ANGGOTA dari nampan perak, atau HIMPUNAN BAGIAN dari nampan perak?”",
    "Bagas langsung menjawab cepat, “Anggota, Eyang! Kan kantong beludru itu tergeletak utuh di atas nampan, seperti benda yang bisa langsung kuambil pakai jari.”",
    "“Tunggu dulu, Mas,” tahan Nadya sambil menatap nampan itu dengan mata menyipit tajam. “Coba cek syarat himpunan bagian! Apa satu-satunya isi di dalam kantong beludru itu?”",
    "“Sebutir biji kenari,” jawab Bagas.",
    "“Apakah sebutir biji kenari itu juga ada di atas nampan perak besar?”",
    "Bagas menoleh ke sisi kiri nampan—di sana tergeletak sebutir biji kenari telanjang! “Lho… iya! Setiap isi kantong beludru ternyata juga merupakan anggota langsung dari nampan perak!”",
    "Nadya tersenyum lebar. “Berarti kantong beludru itu KEDUANYA sekaligus! Ia adalah ANGGOTA langsung dari nampan perak karena wujud kantongnya memang duduk di sana, DAN ia sekaligus HIMPUNAN BAGIAN dari nampan perak karena satu-satunya isinya juga tinggal di nampan perak! Biasanya anggota dan himpunan bagian itu dua tingkat yang berbeda—seperti angka 2 adalah anggota bilangan bulat, sedangkan himpunan bilangan genap adalah himpunan bagian bilangan bulat. Tetapi dalam kasus unik seperti nampan ini, satu himpunan bisa merangkap dua peran sekaligus!”",
    "Bu Nyai Warti bertepuk tangan pelan, sorot matanya memancarkan kebanggaan yang hangat. “Jeli sekali, Nduk! Itulah bedanya melihat dengan mata tergesa-gesa dan melihat dengan mata logika. Kalau orang tidak hati-hati membedakan antara ‘berada di dalam sebagai benda utuh’ dengan ‘seluruh isinya termuat di dalam’, ia akan tersesat di persimpangan ini.”",
    "Menjelang magrib, langit di atas Pekalongan berubah menjadi jingga tembaga. Bu Nyai Warti bangkit dan melangkah menuju Lemari Delapan Laci di dinding bengkirai. Ia menepuk permukaan kayu jati lemari itu dengan penuh kasih.",
    "“Sekarang tibalah kita pada rahasia terbesar lemari ini,” ucap Bu Nyai Warti. “Buku induk keluarga kita memiliki tiga motif pusaka: kawung (a), parang (b), dan truntum (c). Suatu hari, seorang pelanggan dari Semarang datang dan berkata: ‘Bu Nyai, saya ingin melihat SEMUA kemungkinan rancangan selendang yang bisa dibuat dari tiga motif pusaka itu—boleh kosong polos, boleh cuma satu motif, boleh dua motif, boleh ketiga-tiganya sekaligus.’ Menurut kalian, berapa banyak kemungkinan rancangan yang ada?”",
    "Nadya langsung menarik laci pertama di sudut kiri atas. Di dalamnya terlipat kain mori putih polos tanpa motif apa pun. “Satu: himpunan kosong!”",
    "Bagas membuka tiga laci berikutnya di baris atas. Laci kedua berisi kain bermotif kawung saja. Laci ketiga berisi parang saja. Laci keempat berisi truntum saja. “Tiga rancangan dengan satu motif!”",
    "Nadya lalu membuka baris bawah. Laci kelima berisi kawung dan parang. Laci keenam berisi kawung dan truntum. Laci ketujuh berisi parang dan truntum. “Tiga rancangan dengan dua motif!”",
    "Terakhir, Bagas membuka laci kedelapan di sudut kanan bawah. Di dalamnya tersimpan kain kebesaran yang memadukan kawung, parang, dan truntum sekaligus. “Satu rancangan lengkap dengan tiga motif! Totalnya satu tambah tiga tambah tiga tambah satu… tepat delapan laci!”",
    "“Itulah yang disebut Himpunan Kuasa,” kata Bu Nyai Warti dengan suara tenang yang berwibawa. “Ia bukan sekadar satu kain, melainkan lemari raksasa yang menghimpun SELURUH himpunan bagian yang mungkin lahir dari tiga motif pusaka kita. Setiap laci adalah sebuah himpunan bagian, dan lemari berisi delapan laci itu sendiri adalah sebuah himpunan baru—himpunan dari semua himpunan bagian!”",
    "Bagas bersandar di kusen pintu sambil berpikir keras. “Eyang, bagaimana kalau tahun depan kita menambah satu motif pusaka lagi—katakanlah mega mendung (d), sehingga ada empat motif? Berapa banyak laci yang harus dipesan ke tukang kayu?”",
    "Nadya mengambil sebatang kapur tulis dan menggambar cabang sederhana di papan kayu kecil. “Coba lihat pola keputusannya, Mas! Untuk setiap motif yang kita punya, saat merancang satu kain, kita selalu punya tepat DUA pilihan: motif itu DIPAKAI, atau TIDAK DIPAKAI.”",
    "“Untuk motif pertama (kawung), ada 2 pilihan,” sambung Bagas cepat. “Untuk setiap pilihan itu, motif kedua (parang) bercabang lagi jadi 2 pilihan—jadi 2 × 2 = 4. Masuk motif ketiga (truntum), bercabang lagi jadi 2—jadi 4 × 2 = 8 laci!”",
    "“Nah, kalau kita tambah motif keempat (mega mendung),” mata Nadya berbinar terang, “setiap dari 8 rancangan lama bisa dibuat dalam dua versi: satu tanpa mega mendung, satu lagi ditambah mega mendung! Jadi jumlah lacinya langsung berlipat dua: 8 × 2 = 16 laci! Secara umum, kalau kita punya n motif pusaka, jumlah seluruh himpunan bagian di dalam lemari Himpunan Kuasa akan selalu tepat dua pangkat n!”",
    "Azan magrib berkumandang lembut dari surau di ujung gang Kampung Batik. Lampu-lampu teras mulai dinyalakan, memantulkan cahaya keemasan pada gagang-gagang kuningan Lemari Delapan Laci. Nadya menutup laci kedelapan dengan hati-hati, menyadari bahwa di balik tradisi membatik yang telah diwariskan turun-temurun di rumah neneknya, tersembunyi arsitektur kombinatorial yang sama indahnya dengan buku-buku logika paling agung di dunia.",
  ],
  intermezzos: [
    {
      afterParagraphIndex: 14,
      image: "/images/himpunan-bagian/cerpen-intermezzo-1.webp",
      caption: "Pola batik yang bersarang di dalam bingkai lebih besar: seluruh unsur di dalam termuat utuh di luar.",
      quote: "Segala sesuatu yang tinggal di kumpulan pertama juga tinggal di kumpulan kedua—tak ada satu pun yang tercecer di luar.",
    },
    {
      afterParagraphIndex: 29,
      image: "/images/himpunan-bagian/cerpen-intermezzo-2.webp",
      caption: "Kisi delapan laci Himpunan Kuasa: dari kain polos tanpa motif hingga perpaduan utuh ketiganya.",
      quote: "Untuk setiap unsur, semesta selalu menawarkan tepat dua jalan: hadir atau tidak hadir—dan dari sanalah dua pangkat n bermula.",
    },
  ],
  mappings: [
    {
      storyElement: "Selendang bermotif {kawung, parang} di dalam buku induk {kawung, parang, truntum}",
      texConcept: "Definisi Himpunan Bagian & Himpunan Bagian Sejati",
      formula: "A \\subseteq B, \\quad A \\subsetneq B",
      explanation:
        "Setiap motif di selendang ada di buku induk (A ⊆ B), dan karena truntum tidak ada di selendang, selendang adalah himpunan bagian sejati (A ⊊ B).",
    },
    {
      storyElement: "Kain Pak Lurah bermotif naga laut yang tidak ada di buku induk",
      texConcept: "Bukan Himpunan Bagian",
      formula: "\\{a, b, e\\} \\not\\subseteq \\{a, b, c\\}",
      explanation:
        "Cukup satu anggota yang tidak hadir di himpunan tujuan untuk menggugurkan relasi himpunan bagian.",
    },
    {
      storyElement: "Kain mori putih polos tanpa motif (∅) & Buku induk terhadap dirinya sendiri",
      texConcept: "Contoh 1 (Himpunan Kosong & Refleksivitas)",
      formula: "\\emptyset \\subseteq A \\quad \\text{dan} \\quad A \\subseteq A",
      explanation:
        "Setiap himpunan adalah himpunan bagian dari dirinya sendiri, dan himpunan kosong adalah himpunan bagian dari setiap himpunan.",
    },
    {
      storyElement: "Nampan perak berisi biji kenari telanjang & kantong beludru berisi biji kenari",
      texConcept: "Contoh 2 (Anggota sekaligus Himpunan Bagian)",
      formula: "\\{0\\} \\in \\{0, \\{0\\}\\} \\quad \\text{dan} \\quad \\{0\\} \\subseteq \\{0, \\{0\\}\\}",
      explanation:
        "Biji kenari melambangkan 0 dan kantong beludru melambangkan {0}; kantong tersebut duduk langsung sebagai anggota sekaligus seluruh isinya (0) ada di nampan.",
    },
    {
      storyElement: "Dua katalog yang saling memuat seluruh isi satu sama lain",
      texConcept: "Proposisi Identitas via Saling Termuat",
      formula: "A = B \\iff (A \\subseteq B \\land B \\subseteq A)",
      explanation:
        "Memecah Prinsip Ekstensionalitas menjadi dua arah himpunan bagian yang saling melengkapi.",
    },
    {
      storyElement: "Lemari Delapan Laci untuk tiga motif {kawung, parang, truntum} & rencana 16 laci",
      texConcept: "Definisi Himpunan Kuasa & Bukti 2ⁿ",
      formula: "\\Pow{A} = \\Setabs{B}{B \\subseteq A}, \\quad |\\Pow{A}| = 2^n",
      explanation:
        "Delapan laci memetakan persis ℘({a,b,c}), sedangkan penambahan motif keempat memetakan latihan {a,b,c,d} (16 subset) dan bukti induktif/biner 2ⁿ.",
    },
  ],
};
