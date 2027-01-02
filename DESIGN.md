# Arah desain

Situs pribadi Irzi: satu rak baja merah berbentuk S di ruang tamu yang terang. Semua isi situs adalah benda di rak itu. Orang mengambil benda untuk membacanya, lalu menaruhnya kembali.

## Ciri khas

- Raknya mengkilap dan merah, dan hanya rak itu yang paling mencolok. Ruangannya tenang: dinding biru, lantai kayu, karpet, tanaman, kursi kuning.
- Ada kucing hitam putih. Kalau diklik terus, dia makin kesal sampai menjatuhkan isi rak.
- Nadanya santai, teliti, dan sedikit jahil. Jangan tambahkan tombol atau tulisan yang tidak perlu. Header hanya berisi "Irzi".

## Berkas

Tanpa framework dan tanpa build step. Modul JavaScript biasa, 1 unit = 10 cm.

- `index.html`: semua isi dan CSS. Tiap benda adalah satu `<article>`. Tanpa JavaScript, isinya tetap tampil sebagai satu kolom.
- `shelf.js`: adegan, kamera, pointer, mengambil dan menaruh benda, pemutar piringan, loop gambar.
- `things.js`: bentuk semua benda, rak, turntable, lampu.
- `room.js`: ruangan, jendela, karpet, jam, kasur kucing. `outside.js`: lembah di luar jendela.
- `cat.js`: model, bulu, mata, dan pose kucing. `mess.js`: perilaku kucing. `physics.js`: fisika barang jatuh.
- `titration.js`: game di layar konsol. `sound.js`: lagu dari iTunes. `meow.js`: suara kucing dan benturan.
- `catdata.js`: data model dan suara, hasil olahan. Jangan diedit dengan tangan.
- `vendor/`: three.js dan cannon-es (MIT).

## Menambah isi

Urutan `<article>` di `index.html` menentukan urutan di rak.

- **Album:** salin `<article data-kind="record">`. `data-itunes` adalah ID album di iTunes, `data-img` nama file di `images/` tanpa `.jpg`. Tanpa gambar, pakai `data-type="Baris|Baris"` dan `data-ink="#latar,#huruf"` untuk sampul tulisan. Tanpa `data-itunes`, tombol play tidak muncul.
- **Buku:** `data-kind="book"`. Ukurannya diatur di `sizes` di `shelf.js`.
- **Film dan serial:** `data-kind="case"`.
- Jarak antarbenda diatur di bagian "where things stand" di `shelf.js`. Kalau raknya penuh, kecilkan jaraknya.

## Keputusan dan alasannya

- **Seiko 5, EUIU UI 05, Switch:** tanpa teks, rating, atau foto. Hanya tombol "Put it back". Switch memainkan game titrasi, dan semua tombol game ada di layar konsol.
- **Lagu:** cuplikan 30 detik dari iTunes Search API, acak dari album itu, lalu lanjut ke lagu acak berikutnya. Kredit "provided courtesy of iTunes" dan link Apple Music wajib ada.
- **Siang dan malam:** malam pukul 18.00 sampai 06.00 menurut jam pengunjung. Klik lampu untuk mengganti.
- **Kucing:** klik 1 sampai 3 menggerung, 4 dan 5 mengeong kesal, 6 meraung, 7 dan 8 marah dan mencakar, 9 ke atas mengacak rak. Amarahnya turun kalau dibiarkan. Kalau rak sudah kosong, sekali klik langsung marah. Bulunya tidak berdiri.
- **Artikel:** bisa dibaca layar penuh. Esc keluar dari layar penuh dulu, baru menutup artikel.
- **HP:** kasur kucing pindah ke karpet depan rak, dan layar konsol membesar supaya tombolnya mudah ditekan.
- **Perangkat lambat:** resolusi dan lapisan bulu turun otomatis.
- **Reduced motion:** kucing tidak mengacak rak, dan gerakan lain berhenti.
- **Tanpa WebGL:** isi tampil sebagai daftar biasa.
- **localStorage:** hanya skor titrasi, di kunci `irzi-titration`.
- **Font:** Schibsted Grotesk untuk antarmuka, Newsreader untuk tulisan blog. Keduanya disimpan di repo.
