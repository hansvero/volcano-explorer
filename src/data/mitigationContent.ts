export type MitigationStatusId = 'normal' | 'waspada' | 'siaga' | 'awas'
export type MitigationPhaseId = 'before' | 'during' | 'after'

export interface MitigationStatus {
  id: MitigationStatusId
  level: string
  name: string
  tone: 'normal' | 'waspada' | 'siaga' | 'awas'
  meaning: string
  signs: string
  actions: string
  arLink: string
}

export interface MitigationPhase {
  id: MitigationPhaseId
  label: string
  title: string
  intro: string
  actions: readonly string[]
}

export interface VolcanicHazard {
  id: string
  name: string
  englishName: string
  description: string
  icon: 'pyroclastic' | 'ash' | 'lava' | 'lahar' | 'gas'
}

export interface EarlyWarningSign {
  id: string
  title: string
  description: string
  geologyTag: string
  icon:
    | 'temperature'
    | 'vegetation'
    | 'wildlife'
    | 'sulfur'
    | 'tremor'
    | 'rumble'
}

export const MITIGATION_STATUSES: readonly MitigationStatus[] = [
  {
    id: 'normal',
    level: 'Level I',
    name: 'Normal',
    tone: 'normal',
    meaning:
      'Tidak menunjukkan peningkatan aktivitas vulkanik yang signifikan. Pemantauan rutin tetap diperlukan.',
    signs:
      'Aktivitas kegempaan, deformasi, dan emisi gas berada pada tingkat dasar atau normal.',
    actions:
      'Tetap mengikuti informasi resmi, kenali jalur evakuasi, dan siapkan tas siaga tanpa menimbulkan kepanikan.',
    arLink:
      'Tahap 1–2 pada simulasi WebAR menggambarkan kondisi awal dan pembentukan magma.',
  },
  {
    id: 'waspada',
    level: 'Level II',
    name: 'Waspada',
    tone: 'waspada',
    meaning:
      'Terjadi peningkatan aktivitas yang perlu diwaspadai; masyarakat diminta mengikuti arahan otoritas.',
    signs:
      'Kenaikan kegempaan, deformasi, suhu, atau emisi gas dapat terdeteksi oleh pengamat.',
    actions:
      'Pantau MAGMA Indonesia/PVMBG, hindari area terlarang, dan cek kesiapan evakuasi keluarga.',
    arLink:
      'Tahap 3–4 pada WebAR menunjukkan pergerakan dan akumulasi magma secara edukatif.',
  },
  {
    id: 'siaga',
    level: 'Level III',
    name: 'Siaga',
    tone: 'siaga',
    meaning:
      'Aktivitas meningkat dan erupsi dapat terjadi dalam waktu dekat; masyarakat harus siap dievakuasi.',
    signs:
      'Kegempaan vulkanik, deformasi, gas, atau perubahan kawah semakin kuat dan konsisten.',
    actions:
      'Ikuti instruksi evakuasi, siapkan tas siaga, dan bergerak ke titik aman sesuai arahan resmi.',
    arLink:
      'Tahap 5–6 pada WebAR memperlihatkan tekanan gas dan aktivitas menjelang erupsi.',
  },
  {
    id: 'awas',
    level: 'Level IV',
    name: 'Awas',
    tone: 'awas',
    meaning:
      'Erupsi terjadi atau diperkirakan segera terjadi; bahaya dapat menjangkau kawasan sekitar.',
    signs:
      'Letusan, abu, awan panas, lontaran material, atau perubahan cepat yang memerlukan tindakan darurat.',
    actions:
      'Segera evakuasi sesuai jalur resmi, jauhi sungai/lembah, dan ikuti perintah BNPB/PVMBG setempat.',
    arLink:
      'Tahap 7 pada WebAR menampilkan ilustrasi erupsi; bukan prediksi status gunung nyata.',
  },
] as const

export const MITIGATION_PHASES: readonly MitigationPhase[] = [
  {
    id: 'before',
    label: 'Sebelum',
    title: 'Pra-Erupsi · Persiapan',
    intro:
      'Siapkan keluarga dan informasi sebelum aktivitas meningkat agar keputusan evakuasi dapat diambil dengan cepat.',
    actions: [
      'Kenali jalur evakuasi dan titik kumpul terdekat.',
      'Siapkan Tas Siaga Bencana untuk setiap keluarga.',
      'Pantau informasi resmi PVMBG/MAGMA Indonesia.',
      'Lindungi sumber air bersih dari abu dan kontaminasi.',
    ],
  },
  {
    id: 'during',
    label: 'Saat',
    title: 'Saat Erupsi · Tindakan Darurat',
    intro:
      'Utamakan menjauh dari bahaya, mengikuti arahan resmi, dan melindungi saluran pernapasan serta mata.',
    actions: [
      'Jauhi lembah dan sungai karena jalur awan panas serta lahar.',
      'Gunakan masker N95/medis atau kain basah dan kacamata pelindung.',
      'Berlindung di dalam ruangan tertutup dari hujan abu.',
      'Hindari berkendara ketika jarak pandang sangat buruk.',
    ],
  },
  {
    id: 'after',
    label: 'Sesudah',
    title: 'Pasca-Erupsi · Pemulihan',
    intro:
      'Kembali hanya setelah pihak berwenang menyatakan aman dan tetap waspada terhadap bahaya sekunder.',
    actions: [
      'Tunggu status aman resmi sebelum kembali ke rumah.',
      'Bersihkan abu di atap dengan aman dan gunakan masker.',
      'Waspadai lahar hujan (lahar dingin) saat hujan deras di puncak.',
      'Periksa sumber air, listrik, dan struktur rumah sebelum digunakan.',
    ],
  },
] as const

export const EARLY_WARNING_SIGNS: readonly EarlyWarningSign[] = [
  {
    id: 'temperature',
    title: 'Suhu Sekitar & Mata Air Meningkat',
    description:
      'Mata air di lereng tiba-tiba menjadi hangat, keruh, atau mengering akibat naiknya panas dari dapur magma.',
    geologyTag: 'Terkait Tahap 4–5',
    icon: 'temperature',
  },
  {
    id: 'vegetation',
    title: 'Tumbuhan di Sekitar Kawah Layu',
    description:
      'Vegetasi di dekat puncak mulai mengering atau layu mendadak karena suhu tanah meningkat dan paparan gas vulkanik.',
    geologyTag: 'Terkait Tahap 5–6',
    icon: 'vegetation',
  },
  {
    id: 'wildlife',
    title: 'Satwa Liar Turun Gunung',
    description:
      'Hewan liar seperti kera, burung, atau ular bermigrasi turun menjauhi puncak karena kepekaan terhadap getaran mikro dan bau gas.',
    geologyTag: 'Terkait Tahap 5–6',
    icon: 'wildlife',
  },
  {
    id: 'sulfur',
    title: 'Bau Belerang Menyengat',
    description:
      'Aroma gas belerang (SO₂ / H₂S) yang tajam muncul dari rekahan tanah atau kawah, menandakan tekanan gas bawah tanah makin tinggi.',
    geologyTag: 'Terkait Tahap 5–6',
    icon: 'sulfur',
  },
  {
    id: 'tremor',
    title: 'Gempa Vulkanik Terasa',
    description:
      'Getaran tanah berulang atau tremor terjadi akibat magma mendesak naik dan memecah batuan di dalam pipa kepundan.',
    geologyTag: 'Terkait Tahap 5–6',
    icon: 'tremor',
  },
  {
    id: 'rumble',
    title: 'Suara Gemuruh dari Dalam Tanah',
    description:
      'Dentuman atau gemuruh rendah terdengar dari arah kawah seiring meningkatnya tekanan gas dan pergerakan magma.',
    geologyTag: 'Terkait Tahap 6–7',
    icon: 'rumble',
  },
] as const

export const VOLCANIC_HAZARDS: readonly VolcanicHazard[] = [
  {
    id: 'pyroclastic',
    name: 'Awan Panas',
    englishName: 'Pyroclastic Flow',
    description:
      'Campuran material panas, gas, dan fragmen vulkanik yang bergerak cepat menuruni lereng.',
    icon: 'pyroclastic',
  },
  {
    id: 'ash',
    name: 'Hujan Abu Vulkanik',
    englishName: 'Volcanic Ash Fall',
    description:
      'Abu halus dapat mengganggu pernapasan, mata, kendaraan, listrik, dan struktur bangunan.',
    icon: 'ash',
  },
  {
    id: 'lava',
    name: 'Aliran Lava',
    englishName: 'Lava Flow',
    description:
      'Magma yang mengalir di permukaan; bergerak lambat tetapi dapat membakar dan menutup jalur.',
    icon: 'lava',
  },
  {
    id: 'lahar',
    name: 'Lahar Dingin',
    englishName: 'Rain-Induced Lahar',
    description:
      'Campuran abu, batuan, dan air hujan yang turun melalui lembah sungai dengan aliran deras.',
    icon: 'lahar',
  },
  {
    id: 'gas',
    name: 'Gas Beracun',
    englishName: 'Volcanic Toxic Gas',
    description:
      'Gas vulkanik dapat menumpuk di titik rendah atau ruang tertutup dan membahayakan pernapasan.',
    icon: 'gas',
  },
] as const
