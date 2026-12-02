/** Halaman Kontak (dipindah dari skrip inline agar lolos CSP script-src 'self'). */
import { mountLayout } from '../components/layout.js';
import { SITE } from '../config.js';
import { linkAdmin } from '../lib/whatsapp.js';
mountLayout('kontak');
const isi = { jam: SITE.jamOperasional, wa: SITE.whatsappTampil, email: SITE.email };
document.querySelectorAll('[data-isi]').forEach((el) => (el.textContent = isi[el.dataset.isi]));
document.getElementById('wa-utama').href = linkAdmin('Halo Admin KostKu Madiun, saya ingin bertanya seputar rekomendasi dan ketersediaan kamar kos.');
document.getElementById('link-ig').href = SITE.instagram;
document.getElementById('link-tt').href = SITE.tiktok;
