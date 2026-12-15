# Mahjong Arcade — Complete Animated Simulator

Simulator web mobile portrait dengan kredit virtual. Ini adalah implementasi original yang terinspirasi dari referensi visual yang diberikan, bukan game resmi atau salinan pixel-perfect.

## Isi paket
- `index.html`, `style.css`, `app.js` — seluruh source website.
- `assets/mahjong-arcade-mockup-bg.png` — latar ilustrasi portrait.
- `assets/tiles/*.webp` — tile Mahjong individual beresolusi 512×512.
- `assets/tiles/wild.webp` dan `assets/tiles/scatter.webp` — artwork WILD naga merah dan SCATTER ingot hijau-emas.
- `vercel.json` — konfigurasi hosting statis Vercel.

## Fitur simulator
- Grid 5×5, simbol Mahjong individual, WILD dan SCATTER bergambar.
- Kredit virtual, kontrol taruhan, MAX BET, SPIN dan AUTO (maksimal 10 putaran).
- Hitungan kemenangan demo, free spins virtual, total kemenangan, dan riwayat putaran.
- Animasi reel rolling/blur, reveal tile berurutan, highlight kemenangan, glow WILD/SCATTER, banner kemenangan, partikel emas dan screen shake.
- Layout portrait responsif dan dukungan `prefers-reduced-motion`.

## Jalankan
Buka `index.html` langsung, atau jalankan server lokal:

```bash
python -m http.server 8080
```

Buka `http://localhost:8080`.

## Deploy ke Vercel
Upload seluruh folder project ke repository GitHub, lalu import repository tersebut ke Vercel. Tidak perlu build command; gunakan root project sebagai output statis.

## Catatan penting
Semua saldo, taruhan, hasil, dan free spins hanya angka simulasi lokal di browser dan tidak memiliki nilai uang. Tidak ada deposit, pembayaran, penarikan, atau koneksi ke situs judi.
