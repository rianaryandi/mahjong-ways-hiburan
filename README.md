# Mahjong Ways Hiburan

Web test v1.18 untuk permainan Mahjong Ways versi hiburan/prank.

> Mode hiburan — bukan uang asli. Tidak ada deposit sungguhan, withdraw, link judi, atau nama/logo provider asli. Semua tampilan dan aset digambar ulang dengan CSS/canvas.

## Menjalankan lokal

Buka `index.html` langsung di browser, atau jalankan static server:

```bash
python3 -m http.server 8765
```

Lalu buka `http://127.0.0.1:8765/`.

State screenshot/test:

- `#game` — layar permainan
- `#freespin` — free spin
- `#bigwin` — BIG WIN
- `#anticipation` — scatter anticipation

## Catatan performa

- Ubin di-pre-render sekali menjadi sprite canvas.
- Reel bergerak per kolom dengan profil akselerasi, kecepatan stabil, deselerasi berurutan, dan settle kecil saat mendarat.
- Cascade mempertahankan ubin yang tidak menang, lalu ubin baru jatuh dengan stagger dan easing gravitasi.
- Reel memakai ghost motion-blur canvas ringan berbasis kecepatan kolom tanpa filter CSS; ubin menang glow dan sparkle.
- v1.18: ikon digambar ulang mengikuti rasa video demo Rian (發/中 kaligrafi besar, 白 bingkai ungu ornate tanpa karakter, 八 biru + 萬 merah, titik 2/5, bambu 1 dan 3 dengan tengah merah, ubin emas + ingot kecil, scatter 胡 merah besar di medali emas), banner teks berjalan, tombol spin giok hijau-emas berdenyut saat berputar, ikon turbo/auto baru, dan scatter anticipation (papan meredup, scatter menyala, kolom penentu cahaya emas vertikal, reel melambat).
- Visual papan hijau felt, frame/panel kayu, tombol spin hijau-emas, banner WIN/TOTAL WIN, dan BIG WIN counter desimal mengikuti rasa referensi demo yang digambar ulang.
- Sprite ubin dirender mendekati ukuran piksel layar dan DPR canvas dibatasi 1,5 agar repaint lebih ringan.
- Tidak memakai `backdrop-filter`, `filter`, animasi `box-shadow`, atau `setInterval` saat gameplay.
- Partikel koin memakai pool maksimal 24.
- Tombol merespons pada `pointerdown`; hasil spin dihitung sebelum animasi.
- Tap saat animasi menang mempercepat/melewati hitung nominal.
- Turbo memangkas durasi reel, cascade, dan hitung kemenangan.

Repo terhubung ke Vercel dan auto-deploy setiap push ke branch `main`.
