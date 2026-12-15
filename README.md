# Mahjong Ways Hiburan

Web test v1.17 untuk permainan Mahjong Ways versi hiburan/prank.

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

## Catatan performa

- Ubin di-pre-render sekali menjadi sprite canvas.
- Reel bergerak per kolom dengan profil akselerasi, kecepatan stabil, deselerasi berurutan, dan settle kecil saat mendarat.
- Cascade mempertahankan ubin yang tidak menang, lalu ubin baru jatuh dengan stagger dan easing gravitasi.
- Reel memakai ghost motion-blur canvas ringan berbasis kecepatan kolom tanpa filter CSS; ubin menang glow dan sparkle.
- v1.17: chrome dipadatkan (header/multiplier/banner/kontrol lebih ramping) supaya papan lebih tinggi, ubin lebih rapat dan kotak seperti referensi demo, tepi ubin lebih tipis, simbol titik/bambu lebih detail, cascade lebih sigap, partikel BIG WIN dikurangi.
- Visual papan hijau felt, frame/panel kayu, tombol spin hijau-emas, banner WIN/TOTAL WIN, dan BIG WIN counter desimal mengikuti rasa referensi demo yang digambar ulang.
- Sprite ubin dirender mendekati ukuran piksel layar dan DPR canvas dibatasi 1,75 agar repaint lebih ringan.
- Tidak memakai `backdrop-filter`, `filter`, animasi `box-shadow`, atau `setInterval` saat gameplay.
- Partikel koin memakai pool maksimal 24.
- Tombol merespons pada `pointerdown`; hasil spin dihitung sebelum animasi.
- Tap saat animasi menang mempercepat/melewati hitung nominal.
- Turbo memangkas durasi reel, cascade, dan hitung kemenangan.

Repo terhubung ke Vercel dan auto-deploy setiap push ke branch `main`.
