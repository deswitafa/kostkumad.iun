/**
 * KostKu Madiun - Backend Google Apps Script (Google Sheet + Drive + email).
 *
 * Alur:
 *   1. Pemilik mengisi form di situs  -> baris baru di sheet "Pengajuan" (status: menunggu).
 *   2. Admin memeriksa di spreadsheet -> ubah kolom `status` (atau pakai menu "KostKu" di atas sheet).
 *   3. Baris berstatus `aktif` otomatis tampil di halaman Cari Kos (situs memanggil ?aksi=daftar).
 *
 * Status: menunggu -> disetujui -> dibayar -> aktif   (cabang: perlu_perbaikan, ditolak)
 *
 * Cara pasang: lihat PANDUAN-APPS-SCRIPT.md.
 */

// ====== PENGATURAN (boleh diubah) ======
const NAMA_SHEET = 'Pengajuan';
const EMAIL_ADMIN = 'kostkumadiun@gmail.com';
const NAMA_FOLDER_FOTO = 'KostKu Madiun - Foto';
const ID_SPREADSHEET = ''; // isi hanya jika script TIDAK dibuat dari menu Ekstensi > Apps Script di dalam Sheet
const MAKS_FOTO = 10;
const MAKS_BYTE_FOTO = 2 * 1024 * 1024;

const KOLOM = ['id', 'tanggal', 'status', 'nama_kos', 'tipe', 'alamat', 'area', 'link_maps', 'whatsapp', 'telepon',
  'nama_pemilik', 'email', 'deskripsi', 'harga_harian', 'harga_bulanan', 'harga_tahunan', 'total_kamar', 'sisa_kamar',
  'fasilitas', 'foto_urls', 'paket_dipilih', 'bukti_url', 'catatan'];
const STATUS = ['menunggu', 'disetujui', 'dibayar', 'aktif', 'perlu_perbaikan', 'ditolak'];
const TIPE = { putra: 'Putra', putri: 'Putri', campuran: 'Campuran' };

// ====== TITIK MASUK WEB ======
function doGet(e) {
  try {
    const aksi = (e && e.parameter && e.parameter.aksi) || '';
    if (aksi === 'daftar') return json_({ ok: true, data: daftarAktif_() });
    if (aksi === 'status') return statusPengajuan_(e.parameter);
    return json_({ ok: true, pesan: 'KostKu API aktif' });
  } catch (err) {
    return json_({ ok: false, pesan: 'Terjadi kesalahan di server.' });
  }
}

function doPost(e) {
  try {
    const badan = JSON.parse(e.postData.contents);
    if (badan.aksi === 'ajukan') return ajukan_(badan);
    if (badan.aksi === 'bayar') return bayar_(badan);
    return json_({ ok: false, pesan: 'Aksi tidak dikenal.' });
  } catch (err) {
    return json_({ ok: false, pesan: 'Data yang dikirim tidak terbaca.' });
  }
}

function json_(objek) {
  return ContentService.createTextOutput(JSON.stringify(objek)).setMimeType(ContentService.MimeType.JSON);
}

// ====== SHEET ======
const norm_ = (s) => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

function spreadsheet_() {
  return ID_SPREADSHEET ? SpreadsheetApp.openById(ID_SPREADSHEET) : SpreadsheetApp.getActiveSpreadsheet();
}

/** Mengambil sheet pengajuan, membuatnya bila belum ada, dan menambahkan kolom yang kurang. */
function sheet_() {
  const ss = spreadsheet_();
  let sh = ss.getSheetByName(NAMA_SHEET);
  if (!sh) sh = ss.insertSheet(NAMA_SHEET);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, KOLOM.length).setValues([KOLOM]);
    sh.setFrozenRows(1);
  } else {
    const ada = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm_);
    KOLOM.filter((k) => ada.indexOf(k) < 0).forEach((k) => sh.getRange(1, sh.getLastColumn() + 1).setValue(k));
  }
  return sh;
}

/** Semua baris sebagai objek (kunci = nama kolom ternormalisasi) beserta nomor barisnya. */
function baris_() {
  const sh = sheet_();
  const nilai = sh.getDataRange().getValues();
  const kepala = nilai[0].map(norm_);
  const hasil = [];
  for (let i = 1; i < nilai.length; i++) {
    const o = { _baris: i + 1 };
    kepala.forEach((k, c) => { if (k) o[k] = nilai[i][c]; });
    hasil.push(o);
  }
  return { sh: sh, kepala: kepala, baris: hasil };
}

function setSel_(sh, kepala, nomorBaris, kolom, nilai) {
  const c = kepala.indexOf(kolom);
  if (c >= 0) sh.getRange(nomorBaris, c + 1).setValue(nilai);
}

// ====== DAFTAR KOS AKTIF (publik) ======
function idDrive_(url) {
  const m = String(url).match(/(?:\/d\/|[?&]id=)([A-Za-z0-9_-]{20,})/);
  return m ? m[1] : null;
}

function fotoUrls_(sel) {
  return String(sel || '').split(/[\s,|]+/).filter(Boolean).map(function (u) {
    if (u.indexOf('googleusercontent.com') >= 0) return u;
    const id = idDrive_(u);
    return id ? 'https://lh3.googleusercontent.com/d/' + id : u;
  }).slice(0, MAKS_FOTO);
}

function nomorWA_(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.indexOf('0') === 0 ? '62' + d.slice(1) : d;
}

/** Hanya baris berstatus `aktif`, dan hanya kolom yang aman ditampilkan publik (tanpa email, telepon pribadi, nama pemilik). */
function daftarAktif_() {
  const cache = CacheService.getScriptCache();
  const tersimpan = cache.get('daftar');
  if (tersimpan) return JSON.parse(tersimpan);

  const data = baris_().baris
    .filter(function (r) { return norm_(r.status) === 'aktif' && String(r.nama_kos || '').trim(); })
    .map(function (r) {
      return {
        id: String(r.id || 'KM-R' + r._baris),
        nama_kos: String(r.nama_kos).trim(),
        tipe: TIPE[String(r.tipe || '').toLowerCase()] || 'Campuran',
        alamat: String(r.alamat || ''),
        area: String(r.area || ''),
        link_maps: String(r.link_maps || ''),
        whatsapp: nomorWA_(r.whatsapp),
        deskripsi: String(r.deskripsi || ''),
        harga_harian: Number(r.harga_harian) || 0,
        harga_bulanan: Number(r.harga_bulanan) || 0,
        harga_tahunan: Number(r.harga_tahunan) || 0,
        total_kamar: Number(r.total_kamar) || 0,
        sisa_kamar: Number(r.sisa_kamar) || 0,
        fasilitas: String(r.fasilitas || '').split(/[,;\n]+/).map(function (f) { return f.trim(); }).filter(Boolean),
        foto: fotoUrls_(r.foto_urls),
      };
    });
  try { cache.put('daftar', JSON.stringify(data), 30); } catch (err) { /* terlalu besar untuk cache: abaikan */ }
  return data;
}

function hapusCache_() {
  CacheService.getScriptCache().remove('daftar');
}

// ====== PENGAJUAN ======
function bersih_(v, maks) {
  // mencegah formula injection di Sheet (=, +, -, @ di awal sel)
  const s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, maks);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function simpanFoto_(idPengajuan, daftarFoto) {
  const iter = DriveApp.getFoldersByName(NAMA_FOLDER_FOTO);
  const induk = iter.hasNext() ? iter.next() : DriveApp.createFolder(NAMA_FOLDER_FOTO);
  const folder = induk.createFolder(idPengajuan);
  const urls = [];
  (daftarFoto || []).slice(0, MAKS_FOTO).forEach(function (f, i) {
    const m = String((f && f.data) || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/);
    if (!m) return;
    const bytes = Utilities.base64Decode(m[1]);
    if (bytes.length > MAKS_BYTE_FOTO) return;
    const file = folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', idPengajuan + '-' + (i + 1) + '.jpg'));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    urls.push('https://lh3.googleusercontent.com/d/' + file.getId());
  });
  return urls;
}

function idBaru_(d) {
  let maks = 0;
  d.baris.forEach(function (r) {
    const m = String(r.id || '').match(/^KM-(\d+)$/);
    if (m) maks = Math.max(maks, Number(m[1]));
  });
  return 'KM-' + ('0000' + (maks + 1)).slice(-4);
}

function ajukan_(b) {
  if (b.website) return json_({ ok: true, id: 'KM-0000' }); // jebakan bot: kolom tersembunyi terisi

  const tipe = TIPE[String(b.tipe || '').toLowerCase()];
  const wa = nomorWA_(b.whatsapp);
  const email = String(b.email || '').trim();
  const bulanan = Number(b.harga_bulanan);
  if (!String(b.nama_kos || '').trim()) return json_({ ok: false, pesan: 'Nama kos wajib diisi.' });
  if (!tipe) return json_({ ok: false, pesan: 'Jenis penghuni tidak valid.' });
  if (!String(b.alamat || '').trim()) return json_({ ok: false, pesan: 'Alamat wajib diisi.' });
  if (!/^628\d{8,12}$/.test(wa)) return json_({ ok: false, pesan: 'Nomor WhatsApp tidak valid.' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return json_({ ok: false, pesan: 'Email tidak valid.' });
  if (!(bulanan > 0)) return json_({ ok: false, pesan: 'Harga bulanan wajib diisi.' });

  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const d = baris_();
    const id = idBaru_(d);
    const urls = simpanFoto_(id, b.foto);
    const nilai = {
      id: id, tanggal: new Date(), status: 'menunggu',
      nama_kos: bersih_(b.nama_kos, 80), tipe: tipe, alamat: bersih_(b.alamat, 200), area: '',
      link_maps: bersih_(b.link_maps, 300), whatsapp: "'" + wa, telepon: bersih_(b.telepon, 30),
      nama_pemilik: bersih_(b.nama_pemilik, 80), email: bersih_(email, 100), deskripsi: bersih_(b.deskripsi, 2000),
      harga_harian: Number(b.harga_harian) || 0, harga_bulanan: bulanan, harga_tahunan: Number(b.harga_tahunan) || 0,
      total_kamar: Number(b.total_kamar) || 0, sisa_kamar: Number(b.sisa_kamar) || 0,
      fasilitas: (Array.isArray(b.fasilitas) ? b.fasilitas : []).map(function (f) { return String(f).replace(/[^a-z0-9-]/g, ''); }).join(','),
      foto_urls: urls.join('\n'), paket_dipilih: '', bukti_url: '', catatan: '',
    };
    d.sh.appendRow(d.kepala.map(function (k) { return nilai[k] === undefined ? '' : nilai[k]; }));
    hapusCache_();
    kirimEmail_(EMAIL_ADMIN, 'Pengajuan kos baru ' + id + ': ' + nilai.nama_kos,
      'Ada pengajuan baru.\n\nNomor: ' + id + '\nKos: ' + nilai.nama_kos + '\nPemilik: ' + nilai.nama_pemilik +
      '\nWhatsApp: ' + wa + '\n\nBuka spreadsheet, periksa datanya, lalu ubah kolom status.');
    kirimEmail_(email, 'Pengajuan kos Anda diterima (' + id + ')',
      'Terima kasih. Pengajuan ' + nilai.nama_kos + ' sudah kami terima dengan nomor ' + id +
      '.\nCek status di situs KostKu Madiun (menu Untuk Pemilik Kos > Cek Status).');
    return json_({ ok: true, id: id });
  } finally {
    kunci.releaseLock();
  }
}

function cariBaris_(id, email) {
  const d = baris_();
  const cocok = d.baris.filter(function (r) {
    return String(r.id).trim().toLowerCase() === String(id || '').trim().toLowerCase() &&
      String(r.email).trim().toLowerCase() === String(email || '').trim().toLowerCase();
  })[0];
  return { d: d, r: cocok };
}

function statusPengajuan_(p) {
  const h = cariBaris_(p.id, p.email);
  if (!h.r) return json_({ ok: false, pesan: 'Pengajuan tidak ditemukan. Periksa nomor dan email Anda.' });
  return json_({ ok: true, data: {
    id: h.r.id, nama_kos: h.r.nama_kos, status: norm_(h.r.status),
    catatan: h.r.catatan || '', paket_dipilih: h.r.paket_dipilih || '',
  } });
}

function bayar_(b) {
  const h = cariBaris_(b.id, b.email);
  if (!h.r) return json_({ ok: false, pesan: 'Pengajuan tidak ditemukan.' });
  if (norm_(h.r.status) !== 'disetujui') return json_({ ok: false, pesan: 'Pembayaran hanya bisa dikirim setelah pengajuan disetujui.' });
  if (!/^(3|6|12)bulan$/.test(String(b.paket || ''))) return json_({ ok: false, pesan: 'Paket tidak valid.' });
  const m = String(b.bukti || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/);
  if (!m) return json_({ ok: false, pesan: 'Bukti transfer tidak terbaca.' });
  const bytes = Utilities.base64Decode(m[1]);
  if (bytes.length > MAKS_BYTE_FOTO) return json_({ ok: false, pesan: 'Foto bukti terlalu besar.' });

  const iter = DriveApp.getFoldersByName(NAMA_FOLDER_FOTO);
  const induk = iter.hasNext() ? iter.next() : DriveApp.createFolder(NAMA_FOLDER_FOTO);
  const file = induk.createFile(Utilities.newBlob(bytes, 'image/jpeg', 'bukti-' + h.r.id + '.jpg')); // privat
  setSel_(h.d.sh, h.d.kepala, h.r._baris, 'bukti_url', file.getUrl());
  setSel_(h.d.sh, h.d.kepala, h.r._baris, 'paket_dipilih', b.paket);
  setSel_(h.d.sh, h.d.kepala, h.r._baris, 'status', 'dibayar');
  kirimEmail_(EMAIL_ADMIN, 'Bukti pembayaran masuk: ' + h.r.id, 'Kos: ' + h.r.nama_kos + '\nPaket: ' + b.paket + '\nBukti: ' + file.getUrl());
  return json_({ ok: true });
}

function kirimEmail_(ke, judul, isi) {
  try { MailApp.sendEmail(ke, judul, isi); } catch (err) { /* kuota email habis: abaikan, data tetap tersimpan */ }
}

// ====== MENU ADMIN DI SPREADSHEET ======
function onOpen() {
  SpreadsheetApp.getUi().createMenu('KostKu')
    .addItem('Setujui baris terpilih', 'menuSetujui')
    .addItem('Tayangkan baris terpilih (aktif)', 'menuAktif')
    .addItem('Minta perbaikan', 'menuPerbaikan')
    .addItem('Tolak', 'menuTolak')
    .addSeparator()
    .addItem('Segarkan daftar di situs', 'hapusCache_')
    .addToUi();
}
function menuSetujui() { ubahStatusTerpilih_('disetujui'); }
function menuAktif() { ubahStatusTerpilih_('aktif'); }
function menuPerbaikan() { ubahStatusTerpilih_('perlu_perbaikan'); }
function menuTolak() { ubahStatusTerpilih_('ditolak'); }

function ubahStatusTerpilih_(statusBaru) {
  const sh = spreadsheet_().getActiveSheet();
  if (sh.getName() !== NAMA_SHEET) { SpreadsheetApp.getUi().alert('Pilih baris di sheet "' + NAMA_SHEET + '" dulu.'); return; }
  const kepala = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm_);
  const range = sh.getActiveRange();
  const awal = Math.max(2, range.getRow());
  const akhir = range.getRow() + range.getNumRows() - 1;
  for (let r = awal; r <= akhir; r++) {
    setSel_(sh, kepala, r, 'status', statusBaru);
    const email = String(sh.getRange(r, kepala.indexOf('email') + 1).getValue() || '');
    const nama = String(sh.getRange(r, kepala.indexOf('nama_kos') + 1).getValue() || '');
    const pesan = {
      disetujui: 'Selamat, pengajuan ' + nama + ' disetujui. Silakan pilih paket dan kirim bukti pembayaran lewat menu Cek Status di situs.',
      aktif: 'Kos ' + nama + ' sudah tayang di halaman Cari Kos KostKu Madiun.',
      perlu_perbaikan: 'Pengajuan ' + nama + ' perlu diperbaiki. Lihat catatan admin lewat menu Cek Status di situs.',
      ditolak: 'Mohon maaf, pengajuan ' + nama + ' belum dapat kami setujui. Lihat catatan di menu Cek Status.',
    }[statusBaru];
    if (email && pesan) kirimEmail_(email, 'Status pengajuan ' + nama, pesan);
  }
  hapusCache_();
}

/** Jalankan SEKALI dari editor Apps Script (tombol Run) untuk membuat sheet, dropdown status, dan memberi izin. */
function setupAwal() {
  const sh = sheet_();
  const kepala = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(norm_);
  const c = kepala.indexOf('status') + 1;
  const aturan = SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build();
  sh.getRange(2, c, 1000, 1).setDataValidation(aturan);
  DriveApp.getFoldersByName(NAMA_FOLDER_FOTO).hasNext() || DriveApp.createFolder(NAMA_FOLDER_FOTO);
  hapusCache_();
  Logger.log('Siap. Sheet "' + NAMA_SHEET + '" dan folder foto sudah tersedia.');
}
