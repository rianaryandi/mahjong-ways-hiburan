# Mahjong Hiburan — Simulator Kredit Virtual

Web simulator Mahjong portrait untuk hiburan/konten. Semua saldo, taruhan, kemenangan, dan free spin hanya angka simulasi lokal di browser, tanpa nilai uang. Tidak ada deposit, pembayaran, penarikan, login, atau koneksi ke situs judi.

## Isi

- `index.html` — aplikasi (layout, mesin permainan).
- `assets/tiles/*.webp` — semua simbol base dari ZIP complete animated kiriman Rian, crop dirapikan seragam: 發, 中, bingkai putih, 一萬–四萬, tong 1–3, bambu 1–4, bunga krisan/plum, WILD naga merah 中, SCATTER ingot. Ubin emas adalah varian tint emas dari simbol yang sama di reel 2–4.
- `vercel.json` — konfigurasi hosting statis Vercel.

## Fitur

- Papan 4-5-5-5-4, ribbon multiplier ×1 ×2 ×3 ×5, banner hijau, area kontrol emas, bar KREDIT/TARUHAN.
- Stage desain 412x860 diskala utuh mengikuti viewport nyata HP (visualViewport, termasuk address bar browser) sehingga semua muat satu layar tanpa zoom/crop.
- Reel vertikal kontinu cepat dan mulus tetap tajam tanpa blur, berhenti per kolom, scatter anticipation, kartu pasangan menang membalik 3D sebelum hilang/cascade runtuh, ubin emas membalik jadi WILD, multiplier naik per cascade.
- Hitungan ways dari kiri, 3+ scatter = 15 free spin otomatis, retrigger +5, BIG WIN overlay, turbo/auto/quick-stop, edit saldo dengan mengetuk KREDIT.

## Jalankan

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.
