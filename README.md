# Mahjong Ways Hiburan

Web test v1.20 untuk permainan Mahjong Ways versi hiburan/prank.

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
- v1.20: simbol digambar ulang sebagai goresan kaligrafi/path sendiri (發, 中, 八萬, 胡), bingkai 白, titik, bambu beruas, ubin ivory/emas, ingot, dan scatter halo api; palet disampling dari frame demo (felt hijau terang, ivory, emas lemon, kayu oranye-cokelat, banner merah gelap, spin hijau). Area game dikunci pada stage desain 360×770 px (rasio 1:2,139) lalu diskala utuh berdasarkan lebar/tinggi layar, maksimal skala 1. Layar yang lebih tinggi tidak lagi menarik papan; sisa ruang menjadi background kayu dan game tetap di tengah. Ubin desain sekitar 69×95 px, spin 84 px, tombol kecil 54 px. Ikon v1.19 dan animasi v1.18 dipertahankan.
- v1.19: ikon digambar ulang lebih dekat ke video demo Rian — glyph 發/中/八萬 lebih ramping dan tidak memenuhi ubin, 白 bingkai ungu ramping dengan oktagon dalam, titik 2/5 lebih kecil, bambu berupa batang pendek bertumpuk dan cluster empat hijau + satu merah di tengah, ubin ivory/emas lemon lebih pucat dengan ingot kecil, scatter 胡 merah berhalo api. Banner teks berjalan, spin giok berdenyut, dan scatter anticipation v1.18 dipertahankan.
- Visual papan hijau felt, frame/panel kayu, tombol spin hijau-emas, banner WIN/TOTAL WIN, dan BIG WIN counter desimal mengikuti rasa referensi demo yang digambar ulang.
- Sprite ubin dirender mendekati ukuran piksel layar dan DPR canvas dibatasi 1,5 agar repaint lebih ringan.
- Tidak memakai `backdrop-filter`, `filter`, animasi `box-shadow`, atau `setInterval` saat gameplay.
- Partikel koin memakai pool maksimal 24.
- Tombol merespons pada `pointerdown`; hasil spin dihitung sebelum animasi.
- Tap saat animasi menang mempercepat/melewati hitung nominal.
- Turbo memangkas durasi reel, cascade, dan hitung kemenangan.

Repo terhubung ke Vercel dan auto-deploy setiap push ke branch `main`.
