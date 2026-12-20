# Catatan perubahan

Repo ini berawal dari paket **Why It Works Shorts v1.0 (free edition)** apa adanya (commit pertama pada branch
`skill-indonesia`). Semua perubahan di bawah ini adalah selisih dari paket asli itu.

## Belum dirilis

### Durasi
- Batas 25–60 detik hanya ada di dokumen (`SKILL.md`, `AGENTS.md`, `studio.json`) dan tidak ditegakkan oleh kode.
  Sekarang panjang mengikuti cerita, 25–120 detik. Mekanisme satu langkah 35–45 detik, cerita dengan dua putaran
  coba–gagal–perbaiki 60–100 detik.
- Agen wajib menyebut estimasi waktu render (`node run.mjs speed`) sebelum membangun video panjang.
- `TYPICAL_SECONDS` di `run.mjs` dinaikkan dari 50 ke 60 untuk laporan kecepatan.

### Efek suara
- Batas efek bising (whoosh, sweep, rumble, zip, splash) di `engine/player.js` tidak lagi tetap 4:
  4 sampai 40 detik, lalu satu tambahan untuk setiap 10 detik berikutnya. Jarak minimal antar efek tetap 3 detik.

### Bahasa Indonesia
- Bahasa narasi diatur di `shorts/<nama>/short.json` (`"language"`). `node run.mjs new` menulis `"id"`; contoh tetap `"en"`.
- Model pengenal suara: `small` multibahasa untuk bahasa selain Inggris, `small.en` untuk Inggris
  (`aiquest/models.py`, `stt.py`, `scripts/words.py`). `WHISPER_MODEL` / `AIQUEST_WHISPER_MODEL` tetap bisa menimpa.
- Pembersih rekaman dengan retake (`aiquest/retakes.py`): bahasa dan kata pengisi Indonesia, serta pembaca angka
  Indonesia ("sembilan puluh" = 90, "dua ribu dua puluh enam" = 2026).
- Kata kecil Indonesia untuk pasangan caption (`scripts/story.mjs`).
- Suara stand-in hanya Inggris; untuk bahasa lain perintah `standin` menolak dengan pesan yang jelas.
- Panduan penulisan baru "Bahasa Indonesia" di `references/writing.md`.

### Aturan cerita (teks)
- Akhir cerita tidak wajib kembali ke objek awal: kembali (mekanisme) atau punchline di tempat baru, tanpa loop paksa.
- Setelah draf, berhenti dan minta persetujuan bila render akhir diperkirakan lebih dari sekitar 15 menit.
- Batas "satu atau dua tokoh per adegan" dihapus; ada panduan "Crowds" di `references/look.md`.
- Topik kimia dan listrik boleh bila bisa ditunjukkan sebagai bagian, partikel, aliran, atau analogi yang bergerak.
- Peringatan `STILL:` boleh dibiarkan bila diam itu jeda yang disengaja.

## Yang belum diuji
- Pengenalan suara Indonesia dengan rekaman nyata (model multibahasa belum bisa diunduh di lingkungan pengembangan).
- Angka 130 kata per menit untuk narasi Indonesia hanya perkiraan awal; koreksi dari rekaman pertama.

## Rencana
- Render paralel (beberapa Chrome merender rentang frame berbeda lalu disambung).
- Uji otomatis (CI) yang memastikan contoh tetap menghasilkan story identik dan nol masalah.
