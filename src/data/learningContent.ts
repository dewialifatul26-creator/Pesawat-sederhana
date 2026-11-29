import {
  BadgeSpec,
  CollectibleSpec,
  LearningConcept,
  LevelSpec,
  LeverBlockSpec,
  NPCSpec,
  QuizQuestion,
} from '../types/game';

export const LEARNING_IDENTITY = {
  mataPelajaran: 'Ilmu Pengetahuan Alam (IPA)',
  materi: 'Pesawat Sederhana',
  jenjang: 'SMP (Sekolah Menengah Pertama)',
  kelas: 'Semua Jenjang (Kelas VII, VIII, IX)',
  kurikulum: 'Pembelajaran Mendalam (Deep Learning)',
  targetPengguna: 'Semua Umur (Pelajar & Umum)',
};

export const LEVER_BLOCKS: LeverBlockSpec[] = [
  {
    id: 'tumpu',
    keyNumber: 1,
    label: 'TITIK TUMPU',
    shortLabel: 'Tumpu (T)',
    hintJenis: 'Tengah = Tuas Jenis 1',
    colorHex: '#d97706', // amber-600
  },
  {
    id: 'kuasa',
    keyNumber: 2,
    label: 'KUASA',
    shortLabel: 'Kuasa (K)',
    hintJenis: 'Tengah = Tuas Jenis 3',
    colorHex: '#0284c7', // sky-600
  },
  {
    id: 'beban',
    keyNumber: 3,
    label: 'BEBAN',
    shortLabel: 'Beban (B)',
    hintJenis: 'Tengah = Tuas Jenis 2',
    colorHex: '#059669', // emerald-600
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    toolId: 'gunting',
    toolName: 'Gunting',
    leverClass: 1,
    correctOrder: ['kuasa', 'tumpu', 'beban'],
    positionDescriptions: [
      'Lubang pegangan jari (gaya tekan tangan)',
      'Sekrup poros tengah tempat bilah berputar',
      'Ujung bilah pemotong kertas atau kain',
    ],
    middleRoleNote: 'Titik tumpu berada di tengah antara kuasa dan beban.',
    explanation:
      'Gunting merupakan Tuas Jenis 1 karena sekrup poros (Titik Tumpu) berada di tengah. Tangan menekan pegangan di sisi kiri (Kuasa) untuk memotong kertas di ujung kanan (Beban).',
    mechanicalAdvantageNote: 'Semakin dekat kertas ke sekrup poros, semakin besar gaya potongnya (lengan beban lebih pendek).',
    villageUseCase: 'Memotong tali rami dan kertas pola atap rumah warga desa.',
  },
  {
    id: 2,
    toolId: 'jungkat_jungkit',
    toolName: 'Jungkat-Jungkit Pengungkit Balok',
    leverClass: 1,
    correctOrder: ['kuasa', 'tumpu', 'beban'],
    positionDescriptions: [
      'Pekerja menekan ujung papan sebelah kiri ke bawah',
      'Penyangga kayu segitiga di bagian tengah papan',
      'Balok kayu berat di ujung kanan yang terangkat',
    ],
    middleRoleNote: 'Titik tumpu berada di tengah papan pengungkit.',
    explanation:
      'Jungkat-jungkit adalah contoh klasik Tuas Jenis 1. Penyangga tengah menjadi Titik Tumpu di antara gaya dorong pekerja (Kuasa) di kiri dan balok kayu (Beban) di kanan.',
    mechanicalAdvantageNote: 'Jika jarak kuasa ke tumpuan 2 kali lebih panjang dari jarak beban ke tumpuan, Keuntungan Mekanis = 2.',
    villageUseCase: 'Mengangkat ujung balok kayu jembatan sungai agar mudah diganjal.',
  },
  {
    id: 3,
    toolId: 'linggis',
    toolName: 'Linggis Pencongkel Batu',
    leverClass: 1,
    correctOrder: ['beban', 'tumpu', 'kuasa'],
    positionDescriptions: [
      'Ujung runcing linggis mencongkel batu sungai di kiri',
      'Batu ganjalan penumpu tepat di bagian tengah bawah',
      'Tangan pekerja menekan gagang panjang di kanan',
    ],
    middleRoleNote: 'Titik tumpu (batu ganjalan) berada di antara beban dan kuasa.',
    explanation:
      'Linggis bekerja sebagai Tuas Jenis 1. Batu besar di ujung kiri adalah Beban, batu ganjalan di tengah berfungsi sebagai Titik Tumpu, dan ujung gagang kanan yang ditekan tangan adalah Kuasa.',
    mechanicalAdvantageNote: 'Gagang panjang memperbesar lengan kuasa sehingga batu berat terangkat dengan gaya ringan.',
    villageUseCase: 'Menggeser batu fondasi pilar jembatan di tepi sungai desa.',
  },
  {
    id: 4,
    toolId: 'tang',
    toolName: 'Tang / Catut Pencabut Paku',
    leverClass: 1,
    correctOrder: ['beban', 'tumpu', 'kuasa'],
    positionDescriptions: [
      'Rahang penjepit yang menarik paku di kayu sebelah kiri',
      'Engsel sendi tang di bagian tengah',
      'Gagang tang yang diremas tangan di sebelah kanan',
    ],
    middleRoleNote: 'Engsel tang bertindak sebagai Titik Tumpu di tengah.',
    explanation:
      'Tang termasuk Tuas Jenis 1 karena engsel (Titik Tumpu) terletak di tengah antara rahang penjepit paku (Beban) di kiri dan gagang yang diremas tangan (Kuasa) di kanan.',
    mechanicalAdvantageNote: 'Gagang tang jauh lebih panjang daripada rahangnya sehingga menghasilkan gaya jepit sangat kuat.',
    villageUseCase: 'Mencabut paku bengkok saat merakit pagar kayu jembatan.',
  },
  {
    id: 5,
    toolId: 'gerobak_sorong',
    toolName: 'Gerobak Sorong Beroda Satu',
    leverClass: 2,
    correctOrder: ['tumpu', 'beban', 'kuasa'],
    positionDescriptions: [
      'Roda depan yang menumpu di tanah di sebelah kiri',
      'Bak berisi adukan semen dan batu bata di tengah',
      'Pegangan tangan pekerja yang diangkat di sebelah kanan',
    ],
    middleRoleNote: 'Beban berada di tengah antara titik tumpu dan kuasa.',
    explanation:
      'Gerobak sorong beroda satu adalah Tuas Jenis 2. Roda depan di kiri menjadi Titik Tumpu, muatan semen/bata di bak tengah menjadi Beban, dan gagang yang diangkat pekerja di kanan adalah Kuasa.',
    mechanicalAdvantageNote: 'Lengan kuasa selalu lebih panjang daripada lengan beban sehingga Keuntungan Mekanis selalu > 1.',
    villageUseCase: 'Mengangkut adukan semen dan batu bata ke lokasi pembangunan rumah.',
  },
  {
    id: 6,
    toolId: 'pemecah_kemiri',
    toolName: 'Pemecah Kemiri / Kenari',
    leverClass: 2,
    correctOrder: ['tumpu', 'beban', 'kuasa'],
    positionDescriptions: [
      'Engsel ujung penyambung kedua lengan di sebelah kiri',
      'Biji kemiri keras yang diletakkan di ruang jepit tengah',
      'Ujung gagang yang ditekan kedua tangan di sebelah kanan',
    ],
    middleRoleNote: 'Beban (biji kemiri) diapit di tengah antara engsel dan gagang.',
    explanation:
      'Pemecah kemiri adalah Tuas Jenis 2. Engsel di ujung kiri adalah Titik Tumpu, biji kemiri di tengah adalah Beban, dan gagang di ujung kanan tempat gaya tekan tangan bekerja adalah Kuasa.',
    mechanicalAdvantageNote: 'Posisi beban yang dekat dengan engsel melipatgandakan gaya remas tangan.',
    villageUseCase: 'Mengolah bahan minyak pengawet kayu alami di dapur warga desa.',
  },
  {
    id: 7,
    toolId: 'pembuka_botol',
    toolName: 'Pembuka Tutup Botol',
    leverClass: 2,
    correctOrder: ['tumpu', 'beban', 'kuasa'],
    positionDescriptions: [
      'Ujung kait penahan yang bertumpu di puncak tutup botol (kiri)',
      'Bibir tutup botol yang dicungkil ke atas di bagian tengah',
      'Gagang pembuka yang ditarik ke atas oleh tangan di kanan',
    ],
    middleRoleNote: 'Beban (bibir tutup botol) berada di tengah antara tumpu dan kuasa.',
    explanation:
      'Pembuka tutup botol bekerja dengan prinsip Tuas Jenis 2. Ujung paling kiri menumpu pada atas tutup (Titik Tumpu), bagian tengah mengungkit tepi tutup (Beban), dan ujung kanan ditarik tangan (Kuasa).',
    mechanicalAdvantageNote: 'Membutuhkan gaya angkat kecil di gagang untuk membuka tutup logam yang rapat.',
    villageUseCase: 'Membuka botol minuman penyegar pekerja saat istirahat membangun rumah.',
  },
  {
    id: 8,
    toolId: 'pemotong_kertas',
    toolName: 'Pemotong Kertas (Tuas Meja)',
    leverClass: 2,
    correctOrder: ['tumpu', 'beban', 'kuasa'],
    positionDescriptions: [
      'Baut engsel pangkal pisau di ujung kiri papan',
      'Lembar denah/kertas cetak biru yang dipotong di tengah',
      'Pegangan pisau yang ditekan ke bawah di ujung kanan',
    ],
    middleRoleNote: 'Beban (kertas) berada di antara engsel tumpuan dan gagang kuasa.',
    explanation:
      'Pemotong kertas meja termasuk Tuas Jenis 2 karena kertas (Beban) berada di tengah, engsel pisau berada di ujung kiri (Titik Tumpu), dan gagang penekan berada di ujung kanan (Kuasa).',
    mechanicalAdvantageNote: 'Mengiris banyak lembar denah sekaligus dengan tenaga ringan.',
    villageUseCase: 'Memotong kertas denah arsitektur pembangunan rumah dan jembatan.',
  },
  {
    id: 9,
    toolId: 'pinset',
    toolName: 'Pinset / Penjepit Presisi',
    leverClass: 3,
    correctOrder: ['tumpu', 'kuasa', 'beban'],
    positionDescriptions: [
      'Pangkal sambungan pinset di ujung sebelah kiri',
      'Jari tangan yang menekan bagian tengah badan pinset',
      'Paku kecil atau baut yang dijepit di ujung kanan',
    ],
    middleRoleNote: 'Kuasa (tekanan jari) berada di tengah antara tumpu dan beban.',
    explanation:
      'Pinset merupakan Tuas Jenis 3 karena gaya tekan jari (Kuasa) berada di tengah. Pangkal sambungan kiri adalah Titik Tumpu, dan benda kecil di ujung kanan adalah Beban.',
    mechanicalAdvantageNote: 'Keuntungan mekanis < 1, namun memberikan ketelitian dan kecepatan gerak ujung yang tinggi.',
    villageUseCase: 'Mengambil baut mikro dan komponen kecil saat merakit katrol bengkel.',
  },
  {
    id: 10,
    toolId: 'sekop',
    toolName: 'Sekop Pengaduk Pasir',
    leverClass: 3,
    correctOrder: ['tumpu', 'kuasa', 'beban'],
    positionDescriptions: [
      'Tangan kiri menahan ujung paling atas gagang sebagai poros',
      'Tangan kanan menggenggam & mengayun bagian tengah gagang',
      'Daun sekop bermuatan pasir di ujung kanan',
    ],
    middleRoleNote: 'Kuasa (tangan pengayun tengah) terletak di antara tumpu dan beban.',
    explanation:
      'Sekop saat mengayun pasir bekerja sebagai Tuas Jenis 3. Tangan di ujung pangkal kiri bertindak sebagai Titik Tumpu, tangan di tengah gagang memberi gaya angkat (Kuasa), dan pasir di daun sekop kanan adalah Beban.',
    mechanicalAdvantageNote: 'Memperbesar jangkauan dan kecepatan lemparan pasir ke dalam bak adukan.',
    villageUseCase: 'Menyekop pasir sungai untuk adukan beton pilar jembatan.',
  },
];

export const LEARNING_CONCEPTS: LearningConcept[] = [
  {
    id: 'konsep_tuas',
    category: 'tuas',
    title: 'Tuas (Pengungkit)',
    subtitle: 'Mengubah arah atau memperbesar gaya dengan batang kaku berporos',
    definition:
      'Tuas adalah pesawat sederhana berupa batang kaku yang dapat berputar pada satu titik tetap bernama Titik Tumpu (T). Terdapat tiga komponen utama: Titik Tumpu (T), Titik Beban (B) tempat benda berada, dan Titik Kuasa (K) tempat gaya diberikan.',
    keyTerms: [
      {
        term: 'Titik Tumpu (T)',
        detail: 'Titik poros tempat batang pengungkit bertumpu atau berputar.',
      },
      {
        term: 'Kuasa (F / K)',
        detail: 'Gaya dorong atau tarik yang diberikan manusia untuk menggerakkan beban.',
      },
      {
        term: 'Beban (W / B)',
        detail: 'Berat benda atau gaya hambat yang ingin diangkat, dipotong, atau digeser.',
      },
      {
        term: 'Lengan Kuasa (lk) & Lengan Beban (lb)',
        detail: 'lk adalah jarak dari kuasa ke titik tumpu; lb adalah jarak dari beban ke titik tumpu.',
      },
    ],
    formulaLabel: 'Rumus Keseimbangan & Keuntungan Mekanis Tuas',
    formulaText: 'W × lb = F × lk   |   KM = W / F = lk / lb',
    benefits: [
      'Mengangkat batu pondasi jembatan dengan gaya jauh lebih kecil daripada berat batunya.',
      'Memotong kayu/kertas lebih kuat (Tuas Jenis 1 & 2) atau menjangkau benda cepat dan presisi (Tuas Jenis 3).',
      'Jenis Tuas: Jenis 1 (T di tengah), Jenis 2 (B di tengah), Jenis 3 (K di tengah).',
    ],
    examples: [
      { name: 'Gunting & Linggis', roleNote: 'Tuas Jenis 1 — Titik tumpu di tengah', toolId: 'gunting' },
      { name: 'Gerobak Sorong', roleNote: 'Tuas Jenis 2 — Beban di tengah', toolId: 'gerobak_sorong' },
      { name: 'Pinset & Sekop', roleNote: 'Tuas Jenis 3 — Kuasa di tengah', toolId: 'pinset' },
    ],
  },
  {
    id: 'konsep_katrol',
    category: 'katrol',
    title: 'Katrol (Takal)',
    subtitle: 'Roda beralur dan tali untuk mengangkat material berat ke tempat tinggi',
    definition:
      'Katrol adalah roda yang sekelilingnya diberi alur untuk dilalui tali atau rantai. Katrol mempermudah pekerjaan mengangkat balok jembatan dan genteng rumah dengan mengubah arah gaya dan/atau melipatgandakan gaya angkat.',
    keyTerms: [
      {
        term: 'Katrol Tetap (KM = 1)',
        detail: 'Porosnya terpasang tetap. Tidak memperbesar gaya (F = W), tetapi mengubah arah tarikan menjadi ke bawah sehingga terbantu berat badan.',
      },
      {
        term: 'Katrol Bebas / Bergerak (KM = 2)',
        detail: 'Katrol ikut bergerak naik bersama beban dan ditopang 2 segmen tali, sehingga gaya kuasa hanya setengah berat beban (F = 1/2 W).',
      },
      {
        term: 'Katrol Majemuk / Takal (KM = n)',
        detail: 'Gabungan katrol tetap dan bebas. Keuntungan mekanis sama dengan jumlah tali (n) yang menopang katrol bergerak.',
      },
    ],
    formulaLabel: 'Keuntungan Mekanis Katrol',
    formulaText: 'KM = n (jumlah tali penopang)   |   F = W / KM',
    benefits: [
      'Menarik ember adukan semen dan genteng ke lantai atas rumah dengan aman dari bawah.',
      'Mengangkat balok kayu jembatan sungai menggunakan derek katrol majemuk.',
      'Menimba air dari sumur desa tanpa harus membungkuk langsung di bibir sumur.',
    ],
    examples: [
      { name: 'Katrol Sumur Desa', roleNote: 'Katrol Tetap — Mengubah arah tarikan ke bawah (KM = 1)', toolId: 'katrol_tetap' },
      { name: 'Katrol Derek Balok', roleNote: 'Katrol Bebas — Melipatgandakan gaya 2× lipat (KM = 2)', toolId: 'katrol_bebas' },
      { name: 'Takal Konstruksi Jembatan', roleNote: 'Katrol Majemuk — Banyak tali penopang (KM = 4)', toolId: 'katrol_majemuk' },
    ],
  },
  {
    id: 'konsep_bidang_miring',
    category: 'bidang_miring',
    title: 'Bidang Miring',
    subtitle: 'Lintasan miring untuk memindahkan beban berat ke tempat lebih tinggi',
    definition:
      'Bidang miring adalah permukaan datar yang dipasang miring membentuk sudut tertentu terhadap lantai datar. Prinsip bidang miring juga diterapkan pada alat berbentuk baji (kapak, paku, pisau) dan sekrup.',
    keyTerms: [
      {
        term: 'Panjang Bidang Miring (s)',
        detail: 'Jarak lintasan miring yang ditempuh benda dari bawah ke atas.',
      },
      {
        term: 'Tinggi Bidang (h)',
        detail: 'Ketinggian vertikal tujuan akhir beban.',
      },
      {
        term: 'Turunan Prinsip: Baji & Sekrup',
        detail: 'Baji (kapak/paku) membelah kayu; sekrup (ulir miring) mengikat papan kayu rumah dengan kuat.',
      },
    ],
    formulaLabel: 'Keuntungan Mekanis Bidang Miring',
    formulaText: 'KM = s / h = W / F   |   F = (W × h) / s',
    benefits: [
      'Semakin landai (panjang s diperbesar), gaya dorong gerobak batu bata naik ke teras rumah semakin kecil.',
      'Tangga rumah dan jalan berkelok di perbukitan desa memanfaatkan prinsip bidang miring.',
      'Sekrup dan paku menyatukan kerangka atap rumah dengan daya cengkeram tinggi.',
    ],
    examples: [
      { name: 'Papan Miring Gerobak', roleNote: 'Menaikkan muatan bata ke lantai teras rumah', toolId: 'bidang_miring' },
      { name: 'Sekrup & Baut Kayu', roleNote: 'Bidang miring melingkar pengunci rangka jembatan', toolId: 'sekrup' },
      { name: 'Kapak / Pahat Kayu', roleNote: 'Dua bidang miring (baji) untuk membelah balok', toolId: 'baji' },
    ],
  },
  {
    id: 'konsep_roda_berporos',
    category: 'roda_berporos',
    title: 'Roda Berporos',
    subtitle: 'Roda besar terhubung poros kecil untuk memperkecil gesekan & menggandakan torsi',
    definition:
      'Roda berporos terdiri atas roda berjari-jari besar (R) yang terhubung satu sumbu dengan poros berjari-jari lebih kecil (r). Ketika roda diputar satu kali, gaya pada poros berlipat ganda, atau saat berputar di tanah, gesekan dorong berkurang drastis.',
    keyTerms: [
      {
        term: 'Jari-Jari Roda (R)',
        detail: 'Jarak dari pusat sumbu ke tepi luar roda atau engkol pemutar.',
      },
      {
        term: 'Jari-Jari Poros (r)',
        detail: 'Jarak dari pusat sumbu ke permukaan as tempat tali atau beban melilit.',
      },
      {
        term: 'Keuntungan Mekanis Putar',
        detail: 'Perbandingan jari-jari roda luar (R) dibagi jari-jari poros (r).',
      },
    ],
    formulaLabel: 'Keuntungan Mekanis Roda Berporos',
    formulaText: 'KM = R / r = W / F',
    benefits: [
      'Gerobak pengangkut kayu dan batu berjalan mulus tanpa diseret di atas tanah.',
      'Kerekan engkol sumur desa memudahkan menarik ember air penuh dengan putaran ringan.',
      'Roda gigi (gir) sepeda dan obeng tukang kayu mempermudah tenaga putar.',
    ],
    examples: [
      { name: 'Roda Gerobak Desa', roleNote: 'Mengurangi gaya gesek saat mengangkut balok', toolId: 'roda_gerobak' },
      { name: 'Engkol Kerekan Sumur', roleNote: 'Engkol R besar memutar poros r penggulung tali', toolId: 'kerekan_sumur' },
      { name: 'Roda Gigi (Gir) Bengkel', roleNote: 'Meneruskan dan mengubah kecepatan putaran mesin', toolId: 'roda_gigi' },
    ],
  },
];

export const COLLECTIBLES: CollectibleSpec[] = [
  // Level 1 (Tuas - Bridge Area)
  {
    id: 'col_linggis',
    name: 'Linggis Baja',
    category: 'tuas',
    points: 100,
    position: [-14, 10],
    fact: 'Linggis adalah Tuas Jenis 1: batu ganjalan di tengah menjadi Titik Tumpu.',
  },
  {
    id: 'col_gunting',
    name: 'Gunting Tukang',
    category: 'tuas',
    points: 100,
    position: [-6, 15],
    fact: 'Gunting adalah Tuas Jenis 1 dengan sekrup poros sebagai Titik Tumpu di tengah.',
  },
  {
    id: 'col_gerobak',
    name: 'Miniatur Gerobak Sorong',
    category: 'tuas',
    points: 100,
    position: [4, 13],
    fact: 'Gerobak sorong beroda satu adalah Tuas Jenis 2 karena beban ada di antara roda (tumpu) dan gagang (kuasa).',
  },
  // Level 2 (Katrol - House Construction Area)
  {
    id: 'col_katrol_tetap',
    name: 'Katrol Besi',
    category: 'katrol',
    points: 120,
    position: [14, -7],
    fact: 'Katrol tetap memiliki Keuntungan Mekanis 1 dan mengubah arah tarikan ke bawah.',
  },
  {
    id: 'col_katrol_bebas',
    name: 'Katrol Ganda',
    category: 'katrol',
    points: 120,
    position: [20, -14],
    fact: 'Katrol bebas menggandakan gaya angkat hingga 2 kali lipat (KM = 2).',
  },
  {
    id: 'col_tali_takal',
    name: 'Cetak Biru Takal',
    category: 'katrol',
    points: 120,
    position: [11, -18],
    fact: 'Pada katrol majemuk, KM sama dengan banyaknya tali yang menopang beban.',
  },
  // Level 3 (Bidang Miring & Roda Berporos - Workshop & Village)
  {
    id: 'col_papan_miring',
    name: 'Papan Bidang Miring',
    category: 'bidang_miring',
    points: 140,
    position: [-16, -12],
    fact: 'Semakin landai bidang miring (s lebih panjang), gaya dorong yang dibutuhkan semakin kecil.',
  },
  {
    id: 'col_sekrup',
    name: 'Sekrup Ulir Emas',
    category: 'bidang_miring',
    points: 140,
    position: [-21, -5],
    fact: 'Sekrup adalah bidang miring yang dililitkan mengitari sebuah batang silinder.',
  },
  {
    id: 'col_roda_poros',
    name: 'Roda Kayu Berporos',
    category: 'roda_berporos',
    points: 140,
    position: [-9, -18],
    fact: 'Keuntungan Mekanis roda berporos adalah perbandingan jari-jari roda (R) dibagi jari-jari poros (r).',
  },
  // Bonus collectibles
  {
    id: 'col_pinset',
    name: 'Pinset Presisi',
    category: 'tuas',
    points: 150,
    position: [17, 11],
    fact: 'Pinset adalah Tuas Jenis 3: kuasa jari berada di tengah antara tumpu dan beban.',
  },
  {
    id: 'col_roda_gigi',
    name: 'Roda Gigi Mekanik',
    category: 'roda_berporos',
    points: 150,
    position: [-2, -21],
    fact: 'Roda gigi meneruskan gaya putar dan mengatur kecepatan serta torsi.',
  },
  {
    id: 'col_baji',
    name: 'Pahat Baji Kayu',
    category: 'bidang_miring',
    points: 150,
    position: [7, -3],
    fact: 'Baji seperti kapak dan pahat adalah gabungan dua bidang miring untuk membelah kayu.',
  },
];

export const NPCS: NPCSpec[] = [
  {
    id: 'npc_budi',
    name: 'Pak Mandor Budi',
    role: 'Kepala Proyek Jembatan',
    locationLabel: 'Tepi Jembatan Sungai',
    position: [-7.5, 9.5],
    rotationY: 0.6,
    questLevel: 1,
    accentColor: '#d97706',
    greeting: 'Selamat datang di proyek Jembatan Desa Nusantara, Insinyur Muda!',
    story:
      'Kami harus memindahkan batu fondasi dan balok kayu jembatan yang berat. Untuk mengangkatnya, para tukang memakai linggis dan gerobak sorong—keduanya menerapkan prinsip Tuas!',
    learningPrompt:
      'Kumpulkan 3 peralatan Tuas di sekitar area jembatan dan pelajari prinsip Titik Tumpu, Kuasa, serta Beban di Modul MPI!',
    actionType: 'open_mpi',
    targetTopic: 'tuas',
  },
  {
    id: 'npc_sari',
    name: 'Bu Arsitek Sari',
    role: 'Pengawas Bangunan Rumah',
    locationLabel: 'Lokasi Pembangunan Rumah',
    position: [14.5, -10.5],
    rotationY: -0.7,
    questLevel: 2,
    accentColor: '#0284c7',
    greeting: 'Halo! Pembangunan rumah warga sedang memasuki tahap pemasangan atap dan dinding atas.',
    story:
      'Mengangkat ember semen dan genteng langsung dengan tangan ke lantai atas sangat melelahkan. Karena itu kami memasang sistem Katrol agar pekerjaan jadi jauh lebih ringan dan aman.',
    learningPrompt:
      'Kumpulkan 3 perangkat Katrol di sekitar rumah yang sedang dibangun, lalu uji simulasi Katrol Tetap, Bebas, dan Majemuk!',
    actionType: 'open_mpi',
    targetTopic: 'katrol',
  },
  {
    id: 'npc_raka',
    name: 'Kang Raka',
    role: 'Ahli Bengkel Mekanik Desa',
    locationLabel: 'Bengkel & Sumur Desa',
    position: [-14.5, -10.5],
    rotationY: 0.9,
    questLevel: 3,
    accentColor: '#059669',
    greeting: 'Wah, tepat waktu sekali! Gerobak batu dan papan landai bengkel baru saja siap diuji.',
    story:
      'Selain tuas dan katrol, warga desa mengandalkan Bidang Miring (papan naik, sekrup, baji) serta Roda Berporos (roda gerobak dan kerekan sumur) agar energi tidak terbuang sia-sia.',
    learningPrompt:
      'Temukan 3 artefak Bidang Miring & Roda Berporos di bengkel dan jalur selatan desa, lalu pelajari hitungannya!',
    actionType: 'open_mpi',
    targetTopic: 'bidang_miring',
  },
  {
    id: 'npc_nita',
    name: 'Bu Guru Nita',
    role: 'Pembimbing IPA & Kuis 3D',
    locationLabel: 'Pendopo Kuis Desa',
    position: [0.5, -6.5],
    rotationY: 0.1,
    questLevel: 4,
    accentColor: '#7c3aed',
    greeting: 'Luar biasa! Kamu sudah membantu warga memahami prinsip pesawat sederhana di seluruh desa.',
    story:
      'Sekarang saatnya menguji pemahamanmu pada tantangan utama: 10 Soal Kuis Balok Kata 3D! Susun balok TITIK TUMPU, KUASA, dan BEBAN sesuai urutan tiap alat pada rak jawaban 3D.',
    learningPrompt:
      'Klik balok kata 3D atau tekan angka 1–3 untuk menyusunnya di rak jawaban, lalu tekan Periksa Jawaban (Enter)!',
    actionType: 'open_quiz',
  },
];

export const LEVELS: LevelSpec[] = [
  {
    level: 1,
    title: 'Misi 1: Fondasi Jembatan & Tuas',
    subtitle: 'Kumpulkan 3 alat Tuas di area jembatan & pelajari materi Tuas.',
    npcId: 'npc_budi',
    requiredCollectibles: ['col_linggis', 'col_gunting', 'col_gerobak'],
    targetTopic: 'tuas',
    rewardPoints: 250,
    badgeId: 'badge_tuas',
    constructionReward: 'Papan lantai & pagar kayu Jembatan Sungai terpasang penuh!',
  },
  {
    level: 2,
    title: 'Misi 2: Derek Katrol Pembangunan Rumah',
    subtitle: 'Kumpulkan 3 perangkat Katrol di proyek rumah & pelajari materi Katrol.',
    npcId: 'npc_sari',
    requiredCollectibles: ['col_katrol_tetap', 'col_katrol_bebas', 'col_tali_takal'],
    targetTopic: 'katrol',
    rewardPoints: 300,
    badgeId: 'badge_katrol',
    constructionReward: 'Rangka kuda-kuda & atap genteng Rumah Desa terpasang rapi!',
  },
  {
    level: 3,
    title: 'Misi 3: Bidang Miring & Roda Berporos',
    subtitle: 'Kumpulkan 3 artefak di bengkel desa & pelajari Bidang Miring & Roda Berporos.',
    npcId: 'npc_raka',
    requiredCollectibles: ['col_papan_miring', 'col_sekrup', 'col_roda_poros'],
    targetTopic: 'bidang_miring',
    rewardPoints: 350,
    badgeId: 'badge_mekanik',
    constructionReward: 'Jalur landai batu & kerekan sumur desa beroperasi sempurna!',
  },
  {
    level: 4,
    title: 'Misi 4: Ujian 10 Soal Balok Kata Tuas 3D',
    subtitle: 'Selesaikan Kuis 10 Soal urutan Titik Tumpu, Kuasa, dan Beban.',
    npcId: 'npc_nita',
    requiredCollectibles: [],
    targetTopic: 'quiz',
    rewardPoints: 500,
    badgeId: 'badge_master',
    constructionReward: 'Desa Mekanika diresmikan sebagai Desa Inovasi IPA!',
  },
];

export const BADGES: BadgeSpec[] = [
  {
    id: 'badge_penjelajah',
    title: 'Penjelajah Desa',
    description: 'Menyapa NPC pertama di Desa Mekanika.',
    category: 'Eksplorasi',
  },
  {
    id: 'badge_tuas',
    title: 'Ahli Tuas Jembatan',
    description: 'Menuntaskan Misi 1 dan membantu pemasangan Jembatan Sungai.',
    category: 'Tuas',
  },
  {
    id: 'badge_katrol',
    title: 'Master Katrol Rumah',
    description: 'Menuntaskan Misi 2 dan menyelesaikan struktur atap Rumah Desa.',
    category: 'Katrol',
  },
  {
    id: 'badge_mekanik',
    title: 'Insinyur Bidang & Roda',
    description: 'Menuntaskan Misi 3 Bidang Miring & Roda Berporos.',
    category: 'Mekanik',
  },
  {
    id: 'badge_kolektor',
    title: 'Kolektor Andal',
    description: 'Mengumpulkan seluruh 12 artefak pesawat sederhana di dunia 3D.',
    category: 'Koleksi',
  },
  {
    id: 'badge_pembelajar',
    title: 'Peneliti MPI Sejati',
    description: 'Membuka dan mempelajari keempat modul Materi Pesawat Sederhana.',
    category: 'Pembelajaran',
  },
  {
    id: 'badge_master',
    title: 'Juara Kuis Balok 3D',
    description: 'Menyelesaikan Kuis 10 Soal Balok Kata Tuas 3D dengan minimal 7 jawaban benar.',
    category: 'Kuis',
  },
  {
    id: 'badge_sempurna',
    title: 'Skor Sempurna 10/10',
    description: 'Menjawab benar seluruh 10 soal urutan Titik Tumpu, Kuasa, dan Beban.',
    category: 'Prestasi',
  },
];
