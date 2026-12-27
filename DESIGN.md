# Arah desain

Situs pribadi Irzi: tulisan, proyek, hal yang disukai, dan rekomendasi. Dibaca orang yang ingin mengenal Irzi, di HP dan desktop.

Reading this as: situs pribadi untuk pengunjung yang ingin mengenal Irzi, berupa komputer retro tembus pandang di meja teras setelah hujan. Layarnya desktop sungguhan, dan semua isi dibuka sebagai jendela.

Dial: ENERGY 3 / RHYTHM 2 / MOTION 2

- **ENERGY 3:** adegan teras dan komputernya mencolok, sedangkan isi jendela tenang dan mudah dibaca.
- **RHYTHM 2:** semua jendela memakai bingkai yang sama. Lebar dan isinya mengikuti kebutuhan: daftar, tulisan, tab, atau aplikasi.
- **MOTION 2:** uap kopi, hujan, dan jendela yang muncul. Tidak ada efek scroll.

## Ciri khas

Komputer biru tembus pandang dengan desktop di dalamnya. Benda di mejanya juga berfungsi, jadi orang yang mencoba-coba selalu menemukan sesuatu.

Karakternya santai, teliti, dan sedikit jahil. Titrasi, burette, dan "QC report" datang dari pekerjaan Irzi di quality control kimia.

## Berkas

- `index.html`: semua isi sebagai HTML biasa. Tanpa JavaScript, isinya tampil sebagai satu kolom.
- `style.css`: tampilan. `script.js`: jendela, alamat, suara, dan permainan. Tanpa framework dan tanpa build step.
- Musik, film, buku, barang, dan serial ditulis sekali di `index.html`. Pencarian dan pemutar musik membaca daftar itu.
- `fonts/`: VT323 dan IBM Plex Sans, disimpan di repo beserta lisensinya.

## Ukuran

- Adegan digambar di koordinat 1920x1120, lalu diperkecil dengan `--k`. Layar komputer mulai di 599.7, 114.4 dengan skala 0.9007, dan ukurannya 800x560.
- Halaman tidak bisa digulir, dan semua benda di meja selalu terlihat utuh. `--k` memakai skala terbesar yang masih memuat seluruh adegan.
- Gambar teras punya tambahan 320 unit di kiri dan kanan (total 2560x1120) supaya jendela yang lebar tetap penuh. Tambahannya dibuat dari potongan gambar asli. Di luar itu, tepinya memudar ke versi buram.
- Kalau `--k` di bawah 0.8, teks di jendela membesar dari 15 px ke 17 px dan jendelanya sedikit melebar (`.small`), supaya tetap terbaca di laptop. Tombol Full screen tersedia untuk membaca lebih nyaman.
- Sampai 900 px: desktop tampil penuh tanpa komputer. Sampai 700 px: jendela selebar layar dan ikon di baris bawah.

## Keputusan dan alasannya

- **Font:** VT323 untuk judul jendela, menu, dan label, karena bentuknya seperti layar lama. IBM Plex Sans untuk teks isi supaya nyaman dibaca.
- **Warna:** kertas `#FBFBF6`, tinta `#111`, dan biru `#0095B6` dari badan komputer. Oranye `#FF8A00` hanya untuk fokus keyboard. Warna ikon hanya membedakan ikon.
- **Garis dan radius:** garis 2 px di semua kontrol. Radius 6 px untuk tombol, 8 px untuk jendela, 10 px untuk pencarian.
- **Bayangan:** keras tanpa blur, seperti antarmuka lama.
- **Jendela aktif:** judulnya bergaris. Jendela lain polos dengan judul abu-abu.
- **Menu atas:** hanya irzi, Blog, Recs, Search, Full screen, dan jam. Rain, Night, dan Clean up sengaja tidak ada di sana. Fungsinya ada di benda meja, pencarian, terminal, jendela display, dan ikon clean up di desktop.
- **Malam:** mulai pukul 18.00 sampai 06.00 menurut jam pengunjung, dan bisa diganti lewat lampu gantung.
- **Suara:** mati sampai pengunjung mengklik sesuatu.
- **Kredit gambar:** di bagian bawah jendela recommendations. Foto Switch OLED (CC BY 4.0) dan Seiko 5 (CC BY-SA 2.0) wajib dikreditkan, jadi jangan dihapus.
- **Alamat:** tiap jendela punya alamat `#`. Tombol Back mengembalikan susunan jendela sebelumnya. Link lama tetap berfungsi.
- **localStorage:** menyimpan wallpaper, garis layar, dan skor terbaik titrasi di kunci `irzi-os`. Situs tetap jalan kalau diblokir.

## Gerakan

- **Layar awal:** "welcome to irzi" selama 1,5 detik.
- **Jendela:** muncul dalam 0,16 detik.
- **Adegan:** uap kopi, kedip "press start", hujan di luar komputer, dan pergantian siang ke malam selama 1,2 detik.
- **Reduced motion:** layar awal dilewati, hujan jadi gambar diam, dan animasi lain berhenti. Semua fungsi tetap ada.
