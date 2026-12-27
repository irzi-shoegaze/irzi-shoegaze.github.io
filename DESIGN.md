# Arah desain

Situs pribadi Irzi: tulisan, proyek, hal yang disukai, dan rekomendasi. Dibaca orang yang ingin mengenal Irzi, di HP dan desktop.

Reading this as: situs pribadi untuk pengunjung yang ingin mengenal Irzi, dengan gaya taman dan langit digital dari karakter teks dan piksel, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

- **ENERGY 2:** langit di atas halaman mencolok, sedangkan area baca di bawahnya tenang.
- **RHYTHM 2:** home memakai kartu dengan lebar berbeda. Halaman section memakai satu kolom dengan isi yang berbeda: daftar, kartu, tab, atau tulisan.
- **MOTION 2:** langit dan garland bergerak pelan, dan kontrol punya transisi pendek. Tidak ada efek scroll.

## Ciri khas

Langit piksel di atas dan garland ASCII di footer. Keduanya tersusun dari unit kecil dan berubah warna mengikuti day, sunset, dan night. Di HP, garland diganti bunga berdiri supaya kelopak, batang, dan daunnya tetap utuh.

Tanda khasnya kurung siku ASCII, misalnya `[recs]`. Tanda ini muncul di menu dock yang aktif, dan saat dock atau tombol tema disorot atau ditekan.

Karakternya botanis, teliti, dan sedikit jahil, seperti taman malam yang dicetak dengan mesin ketik.

## Keputusan dan alasannya

- **Font monospace:** garland tersusun dari karakter, jadi teks dan gambar memakai jenis huruf yang sama. Font diambil dari sistem, jadi tidak perlu diunduh.
- **Warna:** hijau untuk teks, link, dan latar karena temanya taman. Hijau pada link juga jadi satu-satunya aksen. Warna langit (biru atau pink) hanya dekorasi. Warna bunga hanya dipakai di garland.
- **Tiga tema:** day, sunset, dan night mengikuti jam pengunjung dan bisa dipilih sendiri, karena langit adalah gagasan utama situs ini.
- **Dither field:** menjadi gradasi dua warna di belakang pemandangan ASCII. Pola kotaknya senada dengan garland. Langit memudar ke warna halaman sebelum teks isi, jadi teks tetap mudah dibaca.
- **Pemandangan langit:** tiap tema punya isi sendiri supaya pergantian waktu terasa. Day berisi matahari, awan, dan burung. Sunset berisi matahari yang terbenam di balik bukit, awan senja, dan kawanan burung. Night berisi bulan, bintang, bintang jatuh, awan gelap, dan kelelawar. Semuanya digambar dari karakter di kotak yang sama, jadi satu gaya dengan garland.
- **Mengikuti waktu:** matahari dan bulan bergerak sesuai jam pengunjung. Bulan menampilkan perkiraan fase malam ini. Kalau tema dipilih di luar jamnya, posisinya tetap. Sabit paling tipis dibatasi supaya bulan selalu terlihat.
- **Fokus:** foto dan nama di home, dan judul halaman di section lain.
- **Jarak:** langit memisahkan navigasi dari isi. Jarak di dalam isi umumnya 8, 12, 16, 20, 24, atau 32 px.
- **Radius:** 4 px untuk kontrol kecil, 8 px untuk gambar dan kartu proyek, 16-18 px untuk kartu home dan dock. Tidak ada bentuk pil.
- **Bayangan dan blur:** hanya dock yang memakai bayangan besar, karena posisinya di atas langit. Blur tidak dipakai karena berat di atas langit yang bergerak, dan dock sudah hampir solid. Pilihan tema memakai bayangan tipis untuk menandai pilihan aktif.
- **Ikon:** Reicon gaya Filled, satu ikon untuk tiap tujuan di dock. Nama menu selalu terlihat.
- **Titik status:** hanya untuk kegiatan yang sedang berjalan, tanpa denyut.
- **Bento di home:** dipilih pemilik situs. Lebar kartu mengikuti isi. Recommendations selebar halaman karena berisi lima gambar, dan Elsewhere selebar halaman untuk sebaris link. Kartu teks pendek memakai sepertiga lebar supaya tidak menyisakan banyak ruang kosong. Di HP, semua kartu jadi satu kolom.
- **Skills:** teks biasa, karena isinya daftar kemampuan dan bukan status.
- **Rating:** hanya angka, karena nilainya berdekatan dan lebih jelas dibaca daripada bar.
- **Link:** garis bawah menebal saat disorot, dan warnanya berubah saat ditekan. Di dock, latar tipis dan kurung siku muncul saat disorot, dan ikon mengecil saat ditekan. Link bergambar juga memakai garis bawah pada namanya.
- **Gambar di Recs:** 1:1 untuk Music dan Stuff, 2:3 untuk Films, Books, dan Shows. Placeholder memakai bingkai yang sama. Gambar mengisi bingkai. Kalau bagian penting terpotong, pakai `class="fit"` supaya gambar tampil utuh di bingkai yang sama.
- **Collage kategori di Home:** disusun seperti *contact sheet*, dengan satu gambar persegi besar di atas dua gambar kecil. Susunan ini pas membentuk bingkai 2:3, jadi semua kartu sama besar. Garis pemisahnya memakai `--line`. Kalau ada gambar keempat, baris bawah jadi tiga kolom. Semua gambar memenuhi kotaknya. Bagian yang terlihat diatur dengan `object-position`, dan `--z` dipakai kalau perlu zoom. Kalau gambar gagal dimuat, muncul simbol dalam kurung siku, misalnya `[◎]`. Saat disorot, difokus, atau ditekan, gambar besar bergeser ke atas, gambar kecil bergeser ke samping, dan bingkai warna tema muncul.
- **Warna bunga:** tiap tema punya empat kelompok warna. Day: biru, kuning, ungu, dan merah muda. Sunset: pink, oranye, ungu, dan koral. Night: biru, emas pucat, ungu, dan merah muda.
- **Panah `->` di Works:** hanya di kartu proyek, karena kartunya membuka situs lain. Seluruh kartu bisa diklik.

## Gerakan

Semua transisi gerak memakai kurva `--ease` tanpa pantulan, kecuali respons ikon dock yang lebih cepat dan tetap tanpa pantulan.

- **Langit dan garland:** memberi suasana. Tombol jeda dihapus atas permintaan pemilik situs. Animasi tetap berhenti kalau reduced motion aktif.
- **Interaksi langit:** kejutan kecil untuk orang yang mencoba-coba. Klik atau tap awan memunculkan hujan, kelopak, atau serbuk bintang. Matahari memancarkan sinar, dan bulan berganti fase. Burung kabur saat diklik. Langit kosong melepas burung, lampion, atau bintang jatuh. Mouse juga mendorong awan, mengusir burung, dan menyambung bintang jadi rasi. Menggulir atau menyeret tidak memicu apa pun.
- **Riak bunga:** muncul saat bunga diklik atau ditap. Riak menyebar ke bunga di sekitarnya, dan tiap bunga berganti warna saat dilewati.
- **Pergantian halaman dan tab:** judul muncul dulu, lalu isinya berurutan dengan jeda 50 ms. Gerakannya hanya memudar dan naik 8 px.
- **Kartu Recs:** gambar membesar 5% di dalam bingkai, lalu bingkai warna tema dan warna judul menandai kartunya. Di layar sentuh, efek ini muncul saat ditap. Zoom ini diminta pemilik situs.
- **Music:** piringan masuk, berputar dua kali, lalu berhenti.
- **Works:** garis atas dan panah bergerak untuk menunjukkan bahwa kartu bisa dibuka. Panah ini diminta pemilik situs.
- **Dock, tema, dan tab:** ikon dock membesar sedikit di dekat mouse, dan penanda tema serta tab bergeser ke pilihan baru.
- **Reduced motion:** tidak ada yang bergerak. Warna, bingkai, garis, dan kurung siku tetap merespons, dan warna bunga langsung berganti. Klik di langit hanya mengubah gambar diam, misalnya menambah burung, lampion, atau bintang.
