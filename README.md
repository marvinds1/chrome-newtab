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
