# Panduan Apps Script: setujui kos lewat Spreadsheet

Dengan ini, kos yang diajukan pemilik masuk ke Google Sheet. Admin cukup mengubah kolom **status** menjadi `aktif`, lalu kos otomatis tampil di halaman **Cari Kos** (maksimal sekitar 30 detik di server + 2 menit di browser pengunjung).

> **Penting:** jika Apps Script yang sedang Anda pakai SUDAH membalas `?aksi=daftar` dengan data kos (harga bersarang `harga.bulanan`, foto berupa `{url}`), Anda **tidak perlu mengganti kodenya**. Situs sudah dibuat bisa membaca format itu maupun format `Code.gs` di folder ini. Pasang `Code.gs` hanya bila ingin memakai alur lengkapnya (menu KostKu, email, dll.) atau saat membuat backend baru.

## Alur status

`menunggu` (pengajuan masuk) → `disetujui` (admin setuju) → `dibayar` (pemilik kirim bukti transfer) → **`aktif`** (tayang di situs)
Cabang: `perlu_perbaikan`, `ditolak`. Hanya baris berstatus **aktif** yang tampil di situs.

## Pasang (sekitar 10 menit)

1. Buka **Google Sheet** yang dipakai untuk pengajuan (atau buat Sheet baru).
2. Menu **Ekstensi → Apps Script**.
3. **Cadangkan kode lama dulu** (salin ke berkas teks), lalu hapus isinya dan tempel seluruh isi `Code.gs` dari folder ini.
4. Di bagian atas `Code.gs`, cek `EMAIL_ADMIN` (email yang menerima pemberitahuan pengajuan).
5. Pilih fungsi **`setupAwal`** di bilah atas lalu klik **Jalankan**. Setujui izin akses (Sheet, Drive, Gmail). Ini membuat sheet **Pengajuan**, dropdown status, dan folder foto di Drive. Kalau sheet lama Anda sudah punya data, kolom lama dipakai apa adanya dan hanya kolom yang kurang yang ditambahkan.
6. **Terapkan → Kelola penerapan → ikon pensil (Edit) → Versi: Versi baru → Terapkan.** Dengan cara ini alamat `/exec` **tidak berubah**, jadi `apiUrl` di `src/js/config.js` tidak perlu diganti. Pastikan pengaturan: *Jalankan sebagai: Saya*, *Yang memiliki akses: Siapa saja*.
   - Jika membuat penerapan baru, salin URL `/exec` yang baru ke `apiUrl` di `src/js/config.js`.
7. Tes cepat: buka `URL_EXEC?aksi=daftar` di browser. Hasil yang benar: `{"ok":true,"data":[...]}`.

## Cara admin menyetujui

- Buka sheet **Pengajuan**, pilih baris kos, lalu menu **KostKu** di atas sheet:
  **Setujui** → **Tayangkan (aktif)** / **Minta perbaikan** / **Tolak**. Pemilik otomatis dapat email.
- Atau ubah sendiri sel kolom `status` lewat dropdown.
- Tulis alasan di kolom `catatan` bila perlu; pemilik melihatnya di menu *Cek Status*.
- Isi kolom **`area`** (misal `Manguharjo`, `Taman`, `Kartoharjo`) agar kos muncul di filter lokasi.

## Menambah kos langsung dari spreadsheet (tanpa form)

Tambah satu baris baru di sheet **Pengajuan** lalu isi minimal: `status` = `aktif`, `nama_kos`, `tipe` (Putra / Putri / Campuran), `harga_bulanan`, `whatsapp`.
Opsional: `alamat`, `area`, `link_maps`, `sisa_kamar`, `deskripsi`, `harga_harian`, `harga_tahunan`.
- `fasilitas`: pisahkan dengan koma, memakai kode: `ac, kamar-mandi-dalam, wifi, kasur, lemari, meja-belajar, dapur, parkir, water-heater, tv, listrik-termasuk, penjaga`.
- `foto_urls`: tempel **link berbagi Google Drive** (Bagikan → Siapa saja yang memiliki link), satu link per baris sel (Alt+Enter) atau dipisah koma. Foto pertama jadi cover.
  Link foto dari situs lain **tidak akan tampil** (diblokir kebijakan keamanan situs).

## Yang tampil ke publik dan yang tidak

Tampil: nama kos, tipe, alamat, area, link Maps, nomor WhatsApp kos, deskripsi, harga, kamar, fasilitas, foto.
**Tidak pernah dikirim ke publik:** email pemilik, telepon alternatif, nama pemilik, bukti transfer, catatan admin.
Nama pemilik di situs ditampilkan sebagai "Pengelola &lt;nama kos&gt;".

## Bila kos aktif tidak muncul

1. Buka `URL_EXEC?aksi=daftar`: apakah kosnya ada di hasil? Jika tidak, cek `status` harus `aktif`, dan `nama_kos` serta `harga_bulanan` harus terisi.
2. Jika ada di hasil tapi tidak tampil di situs: harga bulanan harus angka > 0; tipe harus Putra/Putri/Campuran.
3. Tunggu 2 menit (cache browser) atau buka tab penyamaran.
4. Setelah mengubah kode Apps Script, ingat **Terapkan → versi baru**; menyimpan saja tidak cukup.
5. Menu **KostKu → Segarkan daftar di situs** mengosongkan cache server.

## Batas yang perlu diketahui

- Kuota Apps Script gratis: sekitar 20.000 pemanggilan web per hari dan 100 email per hari (akun Gmail biasa).
- Foto dikompres di browser pemilik (maks 1000 px). Maksimal 10 foto per pengajuan.
- Daftar kos aktif diambil saat halaman dibuka. Jika server Google tidak merespons dalam 6 detik, situs tetap menampilkan 6 kos bawaan dari `data/kos.js`.
