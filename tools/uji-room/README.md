# Uji room foto bersama

Mensimulasikan satu pengundang dan beberapa teman (jendela jsdom terpisah) dengan PeerJS tiruan di memori.
Yang diuji: pilih jumlah teman, buat room, lobby, giliran ganjil/genap, chat, hias bersama (stiker/filter/teks),
hasil hanya untuk pengundang, penolakan (penuh / sudah mulai), putus-sambung, gerbang desktop, mode solo.

```
cd tools/uji-room
npm install
node server.js        # terminal 1 (port 8840)
node room_e2e.js      # terminal 2 -> harus berakhir "SEMUA LULUS"
```
**Batas uji:** kamera, WebRTC, jaringan seluler dan tampilan visual di HP asli tidak bisa disimulasikan di sini.
Selalu coba juga di dua perangkat sungguhan (lihat CATATAN-REV19.md, bagian "Cara mencoba").
