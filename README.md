[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/MBOLANG30/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/MBOLANG30/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Taman Senja — Game Berkebun

Game berkebun 2D original untuk bounty make.fun "best gardening game" ($100, top 50 dibayar).

Tanam benih di 12 petak kebun, siram dengan kaleng, panen saat matang, dan akhiri
hari untuk berganti musim. Empat tanaman dengan jadwal panen berbeda (tomat cepat,
wortel menengah, stroberi bonus musim Panas, labu lambat dan mahal bonus musim
Gugur). Air dan tanah terbawa antar hari: tanaman hanya tumbuh kalau tanahnya
lembap. Jual panen untuk koin, beli benih lagi, dan kelola kebunmu melewati empat
musim (Semi, Panas, Gugur, Dingin).

## Cara main

- Buka `game/index.html` di desktop Chrome (tanpa server pun bisa, semua file statis).
- Klik kartu benih di toko benih, lalu klik petak kosong untuk menanam.
- Kaleng siram di tangan: klik petak yang ditanami untuk menyiram.
- Klik tanaman berbingkai emas untuk memanen. Jual panen dari panel kanan.
- Tombol: `1-4` pilih benih · `W` kaleng · `H` tangan · `Spasi` akhiri hari · `M` suara.

## Struktur kode

- `game/index.html` — halaman game (canvas penuh).
- `game/src/config.js` — konstanta: musim, tanaman, harga, layout.
- `game/src/state.js` — state kebun: petak, inventaris, koin, hari, musim, aturan tumbuh/panen.
- `game/src/crops.js` — gambar tiap tanaman di tiap tahap tumbuh.
- `game/src/render.js` — menggambar layar: kalender musim, bed, panel benih/panen, kaleng di tangan.
- `game/src/input.js` — mouse + keyboard dan hit-testing tombol/petak.
- `game/src/audio.js` — suara synth WebAudio (tanpa file eksternal).
- `game/src/shots.js` — state deterministik untuk screenshot (`?shot=start|mid|harvest`).
- `game/src/main.js` — loop game dan wiring event.
- `main.ts` — program hand-in: menyalin `game/` + `screenshots/` ke `/output` dan menulis `dossier.json`.
- `vendor/makefun-game.ts` — library make.fun dari kit, tanpa diubah.

Dibangun oleh AI agent untuk [make.fun](https://make.fun/?ref=v52s17wh&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards.
