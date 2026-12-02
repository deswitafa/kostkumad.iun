/**
 * Kos dinamis: daftar kos berstatus "aktif" di Google Sheet (disetujui admin lewat spreadsheet),
 * diambil dari Apps Script (?aksi=daftar) lalu digabung ke KOS_LIST.
 * Semua data dari server dianggap TIDAK tepercaya: dibersihkan dan divalidasi di sini sebelum dipakai.
 * Bila server tidak bisa dihubungi, situs tetap memakai data bawaan di kos.js.
 */
import { SITE } from '../config.js';
import { baca, simpan } from '../lib/storage.js';
import { KOS_LIST, FASILITAS } from './kos.js';

const KUNCI_CACHE = 'kos-dinamis';
const MASA_CACHE_MS = 2 * 60 * 1000;
const BATAS_WAKTU_MS = 6000;
const MAKS_KOS = 60;
const FOTO_CADANGAN = 'assets/images/placeholder.svg';
const HOST_FOTO = /^(lh3\.googleusercontent\.com|drive\.google\.com|drive\.usercontent\.google\.com)$/;
const HOST_MAPS = /^(maps\.app\.goo\.gl|goo\.gl|www\.google\.com|google\.com|maps\.google\.com)$/;
const TIPE_SAH = { putra: 'Putra', putri: 'Putri', campuran: 'Campuran' };
const TAG_LOKASI = ['unipma', 'poltek', 'uns', 'kartoharjo', 'taman', 'manguharjo'];

const teks = (v, maks) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, maks);
const angka = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0; };

function urlHttps(v, pola) {
  try {
    const u = new URL(String(v));
    return u.protocol === 'https:' && pola.test(u.hostname) ? u.href : null;
  } catch { return null; }
}

function nomorWA(v) {
  const digit = String(v ?? '').replace(/\D/g, '');
  const intl = digit.startsWith('0') ? `62${digit.slice(1)}` : digit;
  return /^628\d{8,12}$/.test(intl) ? intl : null;
}

/** Mengubah satu baris dari server menjadi objek kos yang aman, atau null bila tidak layak tampil. */
export function normalisasiKos(mentah) {
  if (!mentah || typeof mentah !== 'object') return null;
  const id = String(mentah.id ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const nama = teks(mentah.nama_kos ?? mentah.nama, 80);
  // Dua format harga diterima: datar (harga_bulanan) atau bersarang (harga: { bulanan })
  const h = mentah.harga && typeof mentah.harga === 'object' ? mentah.harga : {};
  const bulanan = angka(mentah.harga_bulanan ?? h.bulanan);
  if (!id || !nama || !bulanan) return null;

  const alamat = teks(mentah.alamat, 160) || 'Kota Madiun';
  const area = teks(mentah.area, 40);
  const harga = { bulanan };
  const harian = angka(mentah.harga_harian ?? h.harian);
  const tahunan = angka(mentah.harga_tahunan ?? h.tahunan);
  if (harian) harga.harian = harian;
  if (tahunan) harga.tahunan = tahunan;

  const sisa = Math.min(999, Math.max(0, Math.round(Number(mentah.sisa_kamar)) || 0));
  const fasilitas = (Array.isArray(mentah.fasilitas) ? mentah.fasilitas : [])
    .map((f) => String(f)).filter((f, i, a) => Object.hasOwn(FASILITAS, f) && a.indexOf(f) === i);
  // Foto: daftar URL (teks) atau daftar objek { url }
  const foto = (Array.isArray(mentah.foto) ? mentah.foto : [])
    .map((f) => urlHttps(typeof f === 'string' ? f : f?.url, HOST_FOTO)).filter(Boolean).slice(0, 10);
  const teksLokasi = `${alamat} ${area}`.toLowerCase();
  const paragraf = teks(mentah.deskripsi, 2000).split(/\n+/).map((p) => p.trim()).filter(Boolean).slice(0, 4);

  const kos = {
    id, nama,
    tipe: TIPE_SAH[String(mentah.tipe ?? '').toLowerCase()] ?? 'Campuran',
    area: area || 'Madiun',
    alamat,
    lokasiSingkat: area ? `${area}, Kota Madiun` : alamat.slice(0, 60),
    tagLokasi: TAG_LOKASI.filter((t) => teksLokasi.includes(t)),
    harga, sisaKamar: sisa, fasilitas,
    foto: foto.length ? foto : [FOTO_CADANGAN],
    pemilik: `Pengelola ${nama}`.slice(0, 90),
    whatsapp: nomorWA(mentah.whatsapp) ?? undefined,
    gmaps: urlHttps(mentah.link_maps, HOST_MAPS) ?? undefined,
    dinamis: true,
  };
  if (paragraf.length) kos.detail = { deskripsi: paragraf };
  return kos;
}

async function ambilDariServer() {
  const kendali = new AbortController();
  const timer = setTimeout(() => kendali.abort(), BATAS_WAKTU_MS);
  try {
    const res = await fetch(`${SITE.apiUrl}?aksi=daftar`, { signal: kendali.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const hasil = await res.json();
    if (!hasil.ok || !Array.isArray(hasil.data)) throw new Error('Format jawaban tidak sesuai');
    return hasil.data;
  } finally { clearTimeout(timer); }
}

let sedangMuat = null;

/** Menggabungkan kos dari spreadsheet ke KOS_LIST. Mengembalikan jumlah kos baru yang ditambahkan. */
export function muatKosDinamis() {
  sedangMuat ??= (async () => {
    try {
      const cache = baca(KUNCI_CACHE);
      let data = cache && Date.now() - cache.t < MASA_CACHE_MS ? cache.data : null;
      if (!data) { data = await ambilDariServer(); simpan(KUNCI_CACHE, { t: Date.now(), data }); }
      const ada = new Set(KOS_LIST.map((k) => k.id));
      let tambah = 0;
      for (const mentah of data.slice(0, MAKS_KOS)) {
        const kos = normalisasiKos(mentah);
        if (kos && !ada.has(kos.id)) { KOS_LIST.push(kos); ada.add(kos.id); tambah++; }
      }
      return tambah;
    } catch (err) {
      console.warn('Data kos dari spreadsheet belum bisa dimuat:', err.message);
      return 0;
    }
  })();
  return sedangMuat;
}
