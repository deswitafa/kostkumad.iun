/** Halaman Tentang (dipindah dari skrip inline agar lolos CSP script-src 'self'). */
import { mountLayout } from '../components/layout.js';
import { linkAdmin } from '../lib/whatsapp.js';
mountLayout('tentang');
document.getElementById('wa-cta').href = linkAdmin('Halo Admin KostKu Madiun, saya ingin berkonsultasi mengenai pendaftaran kos saya');
