# chrome-newtab

New tab lokal untuk Chrome (unpacked extension). Satu sumber (`src/`), dibuild jadi satu extension per profile — tampilan terkunci ke profile, tanpa tombol ganti mode.

| Profile Chrome | Load folder | Tampilan |
|---|---|---|
| Profile kerja | `dist/profesional` | Profesional (biru–ungu) |
| Profile pribadi | `dist/pribadi` | Pribadi (teal–hijau) |

- Data pribadi (nama, email akun, GitHub/LinkedIn, roadmap S2, path tracker IELTS) ada di `.env` (tidak di-commit). Mulai dari `cp .env.example .env`.
- Shortcut & warna di `src/config.js`, lalu `./build.sh` dan klik ↻ di `chrome://extensions`.
- Progres IELTS: `./sync-data.sh` (otomatis lewat skill `update-ielts`) → `src/data/` (tidak di-commit) → build ulang `dist/`.
- Preview tanpa Chrome (setelah `./build.sh` sekali): `src/newtab.html?preview=profesional|pribadi`.
- Permission: `favicon` saja (ikon dari cache Chrome, tanpa request ke luar).

## Pasang
1. `chrome://extensions` → **Developer mode** ON.
2. **Load unpacked** → folder `dist/<profile>` sesuai tabel.
3. Buka tab baru → "Keep it" jika Chrome bertanya.

## Rapikan bookmarks (profile pribadi)
`src/organize.js` jalan sekali saat new tab pribadi dibuka: isi Bookmarks bar & Other bookmarks dipindah ke folder kategori di Bookmarks bar (folder buatan sendiri dipindah utuh, URL duplikat → `Lainnya/Duplikat`), link portfolio dari `.env` ditambahkan bila belum ada. Tidak ada yang dihapus; banner di new tab punya tombol **Undo**. Aturan domain/kategori di `CATEGORIES`. Naikkan `ORG_VERSION` untuk menjalankan ulang.

**Maintenance berkala:** paling sering tiap 6 jam (saat new tab dibuka), bookmark baru di Bookmarks bar/Other bookmarks difile ke folder kategori, lalu isi folder dan urutan folder diurutkan berdasarkan riwayat kunjungan 90 hari terakhir (izin `history`; data riwayat tidak keluar dari browser). Maintenance baru jalan setelah banner perapian awal di-**Oke** (selama banner itu masih ada, Undo perapian awal mengembalikan susunan semula). Banner muncul bila ada bookmark yang difile atau run sebelumnya terputus, dengan tombol **Undo** yang mengembalikan semua perpindahan run itu; bookmark yang di-undo tidak akan difile otomatis lagi. Run yang hanya mengurutkan ulang tidak menampilkan banner.

**Keamanan perapian:** organize & maintenance memakai `navigator.locks`, jadi beberapa new tab yang terbuka bersamaan tidak menjalankannya dobel. Catatan Undo ditulis sebelum tiap perpindahan, jadi tetap bisa di-undo walau tab ditutup di tengah proses.
