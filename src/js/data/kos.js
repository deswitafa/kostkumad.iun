/**
 * Data statis 6 listing kos (MVP tanpa backend).
 * Bentuk data mengikuti 04-schema.md.
 *
 * Sumber data:
 *  - nama, tipe (bila disebut), link Google Maps, dan nomor WhatsApp: dari pengelola situs.
 *  - harga, fasilitas, jumlah kamar, dan area: DATA CONTOH untuk demo (ditandai `contoh: true`).
 *    Ganti dengan data asli sebelum rilis.
 *  - foto: berkas lokal di /assets/images/ (nomor 1 = cover tampak depan).
 *    Foto Abimanyu 2, Kost Cendana, dan Kost Pria Sirsat 01 nomor 1 adalah foto contoh.
 */
const FOTO = {
  ichi: ['assets/images/ichi-1.jpg', 'assets/images/ichi-2.jpg', 'assets/images/ichi-3.jpg'],
  buNing: ['assets/images/bu-ning-1.jpg', 'assets/images/bu-ning-2.jpg', 'assets/images/bu-ning-3.jpg'],
  griya: ['assets/images/griya-kurnia-1.jpg', 'assets/images/griya-kurnia-2.jpg', 'assets/images/griya-kurnia-3.jpg'],
  abimanyu: [
    'assets/images/abimanyu-2-1.webp', 'assets/images/abimanyu-2-2.webp',
    'assets/images/abimanyu-2-3.webp', 'assets/images/abimanyu-2-4.webp',
  ],
  cendana: [
    'assets/images/cendana-1.webp', 'assets/images/cendana-2.webp',
    'assets/images/cendana-3.webp', 'assets/images/cendana-4.webp',
  ],
  sirsat: [
    'assets/images/sirsat-01-1.jpg', 'assets/images/sirsat-01-2.webp',
    'assets/images/sirsat-01-3.webp', 'assets/images/sirsat-01-4.webp',
  ],
};

/** Katalog fasilitas: label tampilan, ikon Material Symbols, dan keterangan singkat. */
export const FASILITAS = {
  ac: { label: 'AC', icon: 'ac_unit', ket: 'Pendingin ruangan' },
  'kamar-mandi-dalam': { label: 'Kamar Mandi Dalam', icon: 'shower', ket: 'Kloset duduk & shower' },
  wifi: { label: 'Wi-Fi', icon: 'wifi', ket: 'Internet untuk kuliah & kerja' },
  kasur: { label: 'Kasur Springbed', icon: 'bed', ket: 'Lengkap dengan bantal' },
  lemari: { label: 'Lemari Pakaian', icon: 'checkroom', ket: 'Penyimpanan pribadi' },
  'meja-belajar': { label: 'Meja Belajar', icon: 'desk', ket: 'Meja & kursi belajar' },
  dapur: { label: 'Dapur Bersama', icon: 'countertops', ket: 'Dapur & peralatan dasar' },
  parkir: { label: 'Parkir', icon: 'two_wheeler', ket: 'Area parkir penghuni' },
  'water-heater': { label: 'Water Heater', icon: 'hot_tub', ket: 'Air hangat' },
  tv: { label: 'TV', icon: 'tv', ket: 'TV di kamar / ruang bersama' },
  'listrik-termasuk': { label: 'Listrik Termasuk', icon: 'bolt', ket: 'Biaya listrik sudah termasuk' },
  penjaga: { label: 'Penjaga Kos 24 Jam', icon: 'security', ket: 'Ada penjaga setiap saat' },
};

/** Detail tambahan bila sebuah kos belum punya `detail` sendiri. */
export const DETAIL_BAWAAN = {
  ukuran: '3 x 3 Meter',
  listrik: 'Hubungi pemilik',
  gerbang: 'Sesuai aturan kos',
  keamanan: 'Lingkungan aman',
  termasuk: 'Tanyakan rincian tagihan ke pemilik',
  deskripsi: [
    'Hunian nyaman dan terawat di Kota Madiun. Informasi lengkap seperti aturan tamu, jam malam, dan rincian tagihan dapat Anda tanyakan langsung ke pemilik lewat WhatsApp.',
  ],
  fasilitasLain: [],
  tataTertib: [{ judul: 'Aturan Kos', isi: 'Tanyakan aturan tamu, jam malam, dan hewan peliharaan langsung ke pemilik.' }],
  jarak: [],
  ulasan: [],
};

export const KOS_LIST = [
  {
    id: 'ichi-kost-putri',
    nama: 'ICHI Kost Putri Madiun',
    tipe: 'Putri',
    area: 'Manguharjo',
    alamat: 'Winongo, Kec. Manguharjo, Kota Madiun',
    lokasiSingkat: 'Winongo, Kec. Manguharjo, Kota Madiun',
    tagLokasi: ['manguharjo'],
    harga: { harian: 90000, bulanan: 850000, tahunan: 9500000 },
    sisaKamar: 3,
    fasilitas: ['ac', 'kamar-mandi-dalam', 'kasur', 'wifi', 'lemari', 'meja-belajar', 'dapur', 'parkir'],
    labelKhusus: { wifi: 'Wi-Fi 50 Mbps', parkir: 'Parkir Motor' },
    foto: FOTO.ichi,
    pemilik: 'Ibu Dewi Sulistyani',
    whatsapp: '6281331270921',
    gmaps: 'https://maps.app.goo.gl/xbMj4nYMponcu5BD8',
    contoh: true,
    detail: {
      ukuran: '3 x 4 Meter',
      listrik: 'Token Pribadi',
      gerbang: 'Kunci Mandiri',
      keamanan: 'CCTV 24 Jam',
      termasuk: 'Sudah termasuk tagihan air & Wi-Fi 50 Mbps',
      deskripsi: [
        'ICHI Kost Putri Madiun adalah hunian nyaman, aman, dan tenteram bagi mahasiswi maupun karyawati di Kota Madiun, berlokasi di kawasan Winongo, Kecamatan Manguharjo.',
        'Setiap kamar memiliki ventilasi alami dan pencahayaan cerah, dengan perabot kayu kokoh untuk mendukung istirahat dan belajar Anda.',
      ],
      fasilitasLain: [
        'Tempat parkir di dalam pagar berkanopi',
        'Ruang tamu bersama yang luas & bersih',
        'Area jemuran beratap transparan',
        'Mesin cuci bersama 2 unit',
      ],
      tataTertib: [
        { judul: 'Tamu', isi: 'Tamu pria (keluarga/kerabat) dipersilakan berkunjung di ruang tamu depan hingga pukul 21.00 WIB.' },
        { judul: 'Akses gerbang', isi: 'Gerbang utama ditutup pukul 22.00 WIB. Setiap penghuni mendapat kunci gerbang sendiri untuk aktivitas malam.' },
        { judul: 'Bebas rokok & hewan peliharaan', isi: 'Seluruh area kamar dan lorong adalah kawasan bebas rokok.' },
      ],
      jarak: [],
      ulasan: [],
    },
  },
  {
    id: 'kost-cendana-madiun',
    nama: 'Kost Cendana Madiun',
    tipe: 'Campuran',
    area: 'Madiun',
    alamat: 'Kota Madiun (lihat titik lokasi di Google Maps)',
    lokasiSingkat: 'Kota Madiun',
    tagLokasi: [],
    harga: { bulanan: 600000 },
    sisaKamar: 3,
    fasilitas: ['kasur', 'lemari', 'wifi', 'parkir'],
    labelKhusus: { parkir: 'Parkir Motor', kasur: 'Kasur' },
    foto: FOTO.cendana,
    pemilik: 'Pengelola Kost Cendana',
    whatsapp: '6285735800440',
    gmaps: 'https://maps.app.goo.gl/BbWV6T1xnh2R7fao9',
    contoh: true,
  },
  {
    id: 'kos-kosan-abimanyu-2',
    nama: 'Kos Kosan Abimanyu 2',
    tipe: 'Campuran',
    area: 'Madiun',
    alamat: 'Kota Madiun (lihat titik lokasi di Google Maps)',
    lokasiSingkat: 'Kota Madiun',
    tagLokasi: [],
    harga: { bulanan: 550000 },
    sisaKamar: 5,
    fasilitas: ['kamar-mandi-dalam', 'kasur', 'lemari', 'meja-belajar', 'parkir'],
    labelKhusus: { parkir: 'Halaman Luas', kasur: 'Kasur' },
    foto: FOTO.abimanyu,
    pemilik: 'Pengelola Abimanyu 2',
    whatsapp: '628155614653',
    gmaps: 'https://maps.app.goo.gl/9Wykw7fuunxKFNPd9',
    contoh: true,
  },
  {
    id: 'bu-ning-kos-cowok',
    nama: 'Bu Ning Kos Cowok Madiun',
    tipe: 'Putra',
    area: 'Taman',
    alamat: 'Kec. Taman, Kota Madiun',
    lokasiSingkat: 'Kec. Taman, Kota Madiun',
    tagLokasi: ['taman', 'poltek'],
    harga: { bulanan: 700000 },
    sisaKamar: 2,
    fasilitas: ['ac', 'wifi', 'kasur', 'lemari', 'meja-belajar', 'parkir'],
    labelKhusus: { parkir: 'Parkir Motor Dalam', kasur: 'Kasur' },
    foto: FOTO.buNing,
    pemilik: 'Ibu Ning',
    whatsapp: '6281555675555',
    gmaps: 'https://maps.app.goo.gl/AukRbjtyoUuXCX4B9',
    contoh: true,
  },
  {
    id: 'kost-pria-sirsat-01',
    nama: 'Kost Pria Sirsat 01 Madiun',
    tipe: 'Putra',
    area: 'Madiun',
    alamat: 'Kota Madiun (lihat titik lokasi di Google Maps)',
    lokasiSingkat: 'Kota Madiun',
    tagLokasi: [],
    harga: { bulanan: 750000 },
    sisaKamar: 1,
    fasilitas: ['kasur', 'meja-belajar', 'wifi'],
    labelKhusus: { kasur: 'Kasur' },
    foto: FOTO.sirsat,
    pemilik: 'Pengelola Sirsat 01',
    whatsapp: '6282266085555',
    gmaps: 'https://maps.app.goo.gl/aEpQtmpSCTpHQQ469',
    contoh: true,
  },
  {
    id: 'griya-kos-putri-kurnia',
    nama: 'Griya Kos Putri Kurnia',
    tipe: 'Putri',
    area: 'Manguharjo',
    alamat: 'Kec. Manguharjo, Kota Madiun',
    lokasiSingkat: 'Kec. Manguharjo, Kota Madiun',
    tagLokasi: ['manguharjo'],
    harga: { bulanan: 950000 },
    sisaKamar: 4,
    fasilitas: ['ac', 'kamar-mandi-dalam', 'water-heater', 'tv', 'wifi', 'kasur', 'lemari', 'meja-belajar'],
    foto: FOTO.griya,
    pemilik: 'Ibu Kurnia',
    whatsapp: '6281234488388',
    gmaps: 'https://maps.app.goo.gl/FqETgSFNSa84EkAs7',
    contoh: true,
  },
];

/* ---------- Fungsi bantu data ---------- */
export const cariKosById = (id) => KOS_LIST.find((k) => k.id === id) ?? null;

export const detailKos = (kos) => ({ ...DETAIL_BAWAAN, ...(kos.detail ?? {}) });

/** Status ketersediaan: tersedia / menipis (<= 2 kamar) / penuh. */
export function statusKamar(kos) {
  if (kos.sisaKamar === 0) return { kode: 'penuh', label: 'Penuh' };
  const label = `Sisa ${kos.sisaKamar} kamar`;
  return { kode: kos.sisaKamar <= 2 ? 'menipis' : 'tersedia', label };
}

export const labelFasilitas = (kos, id) => kos.labelKhusus?.[id] ?? FASILITAS[id]?.label ?? id;

export const hargaTermurah = (daftar = KOS_LIST) =>
  Math.min(...daftar.filter((k) => k.sisaKamar > 0).map((k) => k.harga.bulanan));
