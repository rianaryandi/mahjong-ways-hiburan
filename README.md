# Mahjong Hiburan — Simulator Kredit Virtual

Web simulator Mahjong portrait untuk hiburan/konten. Semua saldo, taruhan, kemenangan, dan free spin hanya angka simulasi lokal di browser, tanpa nilai uang. Tidak ada deposit, pembayaran, penarikan, login, atau koneksi ke situs judi.

## Isi

- `index.html` — seluruh aplikasi dalam satu file (layout, simbol SVG gambar ulang, mesin permainan). Tanpa aset eksternal.
- `vercel.json` — konfigurasi hosting statis Vercel.

## Fitur

- Papan 4-5-5-5-4, ribbon multiplier ×1 ×2 ×3 ×5, banner hijau, area kontrol emas, bar KREDIT/TARUHAN.
- Simbol gameplay: 發, 中, bingkai putih, 八萬, tong 2/3/5, bambu tunggal/cluster, ubin emas, WILD ingot, SCATTER 勝 medali emas.
- Stage desain 412x860 diskala utuh mengikuti viewport nyata HP (visualViewport, termasuk address bar browser) sehingga ribbon, papan, banner, kontrol, dan bar KREDIT/TARUHAN selalu muat satu layar tanpa zoom/crop.
- Reel vertikal kontinu cepat dan mulus tetap tajam tanpa blur selama bergerak dan berhenti per kolom, scatter anticipation, kartu pasangan menang membalik 3D sebelum hilang/cascade runtuh tetap tajam, ubin emas membalik jadi WILD, multiplier naik per cascade.
- Hitungan ways dari kiri, 3+ scatter = 15 free spin otomatis, retrigger +5, BIG WIN overlay, turbo/auto/quick-stop, edit saldo dengan mengetuk KREDIT.

## Jalankan

Buka `index.html` langsung, atau:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.
