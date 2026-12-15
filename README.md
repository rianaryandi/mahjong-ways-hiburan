# Mahjong Hiburan — Simulator Kredit Virtual

Web simulator Mahjong portrait untuk hiburan/konten. Semua saldo, taruhan, kemenangan, dan free spin hanya angka simulasi lokal di browser, tanpa nilai uang. Tidak ada deposit, pembayaran, penarikan, login, atau koneksi ke situs judi.

## Isi

- `index.html` — aplikasi (layout, mesin permainan).
- `assets/tiles/*.webp` — set simbol mengikuti PDF aturan: 9 simbol bayar 發, 中, bingkai 白, 八萬, tong 2, tong 3 diagonal, tong 5, bambu tunggal, bambu cluster 4 hijau + 1 merah; WILD ingot emas di atas + tulisan WILD di bawah; SCATTER 勝 merah medali emas. Aset ZIP yang cocok dipakai sebagai base kualitas gambar, aset kurang digambar ulang gaya tile ivory-emas seragam 256×256. Ubin emas adalah varian tint emas simbol bayar di reel tengah.
- `vercel.json` — konfigurasi hosting statis Vercel.

## Fitur

- Papan 4-5-5-5-4, ribbon multiplier ×1 ×2 ×3 ×5, banner hijau, area kontrol emas, bar KREDIT/TARUHAN.
- Stage desain 412x860 diskala utuh mengikuti viewport nyata HP (visualViewport, termasuk address bar browser) sehingga semua muat satu layar tanpa zoom/crop.
- Reel vertikal kontinu cepat dan mulus tetap tajam tanpa blur, berhenti per kolom, scatter anticipation, kartu pasangan menang membalik 3D sebelum hilang/cascade runtuh, ubin emas membalik jadi WILD, multiplier naik per cascade.
- Hitungan 2.000 ways dari kiri. Aturan disesuaikan dari PDF informasi permainan yang dikirim Rian: 3 scatter = 10 free spin, tiap scatter tambahan +2, retrigger dengan rumus sama; selama free spin reel tengah full ubin emas dan multiplier ×2/×4/×6/×10 (spin biasa ×1/×2/×3/×5); WILD mengganti semua kecuali scatter; ambang BIG/MEGA/SUPER MEGA WIN 20×/35×/50× taruhan; auto spin pilihan 10/30/50/100/∞. Set simbol dan hierarki pembayaran mengikuti PDF; nilai per way diskala untuk simulator. Tanpa logo/aset/teks provider.

## Jalankan

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.
