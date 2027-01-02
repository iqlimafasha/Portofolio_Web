<p align="center">
  <a href="https://iqlimafasha.my.id/"><img src=".github/qia-cover.gif" width="100%" alt="Qia’s Little World, portofolio Iqlima Fasha Rizqia. Mimi si kucing berpita menyambutmu."></a>
</p>

<p align="center">
  <a href="https://iqlimafasha.my.id/"><strong>Buka portofolio</strong></a>
  &nbsp; ♡ &nbsp;
  <a href="https://iqlimafasha.my.id/#proyek"><strong>Album proyek</strong></a>
  &nbsp; ♡ &nbsp;
  <a href="https://iqlimafasha.my.id/CV-Iqlima-Fasha-Rizqia.pdf"><strong>CV Qia (PDF)</strong></a>
</p>

<h1 align="center">Hai, panggil aku Qia! <img src="heart.svg" width="28" alt=""></h1>

Aku **Iqlima Fasha Rizqia**, lulusan Sistem Informasi dari STT Terpadu Nurul Fikri. Aku pernah ngajar robotik di lima sekolah, ikut mendata usaha saat Sensus Ekonomi, dan memetakan lebih dari 400 kedai kopi di Depok buat skripsi. Kalau kamu punya kedai favorit, siapa tahu ada di petaku! ☕

Di sini aku menyimpan cerita-cerita itu dalam satu album. Kucing kecil yang memeluk hati itu namanya **Mimi**. Dia ikut menemanimu dari halaman pertama sampai kartu pos terakhir.

<a href="https://iqlimafasha.my.id/"><img src=".github/qia-view.png" width="100%" alt="Beranda Qia di laptop dengan tema krem dan di HP dengan langit malam berbintang. Ikon matahari atau bulan di atas mengganti tema."></a>

<details>
<summary><strong>🐾 Psst, Mimi punya tiga kejutan. Mau bocoran?</strong></summary>

1. Di [beranda](https://iqlimafasha.my.id/), ketuk Mimi dua kali dengan cepat. Coba lihat apa jawabannya.
2. Tekan ikon matahari untuk pindah ke mode malam. Tunggu sebentar di dekat foto Qia. Kadang Mimi mulai mengantuk.
3. Gulir sampai melewati [bagian kontak](https://iqlimafasha.my.id/#kontak). Ketuk **Cap kaki Mimi** tiga kali buat melengkapi kartu posmu.

Kalau kamu lebih nyaman dengan tampilan yang tenang, nyalakan pengaturan kurangi gerakan di perangkatmu. Kamu tetap bisa membuka album dan mengumpulkan cap.

</details>

## <img src="bow.svg" width="35" alt=""> Tiga halaman dari albumku

[Buka album proyek](https://iqlimafasha.my.id/#proyek), geser kartunya, lalu ketuk ilustrasi di tengah dan pilih **Coba simulasi**. Di laptop, kamu juga bisa membalik halaman dengan tombol ← dan →.

<a href="https://iqlimafasha.my.id/#proyek"><img src=".github/qia-samples.png" width="100%" alt="Tiga tangkapan layar simulasi proyek Qia. Peta kedai kopi, tiket film Piknik di Bulan, dan dua belas kursi di Ruang A."></a>

- **☕ Peta kedai kopi Depok.** Pilih Barat, Tengah, atau Timur untuk melihat kelompok kedai di peta. Kalau penasaran bagaimana aku mengelompokkan lokasi aslinya, baca [cerita di balik risetku](https://iqlimafasha.my.id/#publikasi).
- **🎬 Netflix Predictor.** Pilih genre dan lihat contoh sinopsis beserta kategori usia penontonnya. Di proyek aslinya, aku belajar membuat prediksi dengan KNIME.
- **🪑 E-Room.** Coba pilih pukul 11.00, lalu pindah ke 14.00. Lihat apa yang berubah di Ruang A. Aku membuat aplikasi peminjaman ruang ini bersama tim di NF Academy.

Ketiganya memakai **data contoh**. Peta hanya menampilkan 12 titik ilustrasi, kategori film sudah ditentukan, dan pilihan jam tidak membuat reservasi.

<p align="center">📖 <a href="https://orcid.org/0009-0007-0491-2970"><strong>Profil peneliti Qia di ORCID</strong></a></p>

## <img src="spark.svg" width="25" alt=""> Di luar album

Waktu kuliah, aku pernah memimpin [Forum Perempuan STT-NF](https://iqlimafasha.my.id/#organisasi). Sekarang aku ikut mengelola [CV Mars Electronics dan DearQia Store](https://iqlimafasha.my.id/#bisnis). Kalau mau kenal aku dari sisi lain, kamu bisa buka catatan berikut.

<p align="center">
  <a href="https://iqlimafasha.my.id/#pengalaman">Cerita kerja</a> ·
  <a href="https://iqlimafasha.my.id/#keahlian">Keahlian</a> ·
  <a href="https://iqlimafasha.my.id/#sertifikasi">Sertifikat &amp; pelatihan</a> ·
  <a href="https://iqlimafasha.my.id/#faq">Tanya jawab</a>
</p>

## <img src="bow.svg" width="35" alt=""> Di balik layar

Web ini memakai HTML, CSS, JavaScript, dan Cloudflare Workers. Buka catatan di bawah kalau kamu ingin menjalankan atau merawat situsnya.

<details>
<summary><strong>01　Menjalankan web di komputer sendiri</strong></summary>

Siapkan Node.js 22 atau lebih baru dan Git. Jalankan perintah ini dari terminal.

```sh
git clone https://github.com/iqlimafasha/Portofolio_Web.git
cd Portofolio_Web
node build.mjs
npx wrangler dev
```

Buka [localhost:8787](http://localhost:8787/). Wrangler menjalankan proses build sebelum mengemas Worker. Kamu juga bisa menjalankan `node build.mjs` sendiri untuk memeriksa berkas yang dihasilkan tanpa memasang paket tambahan.

Untuk pratinjau HTML saja, gunakan direktori utama repositori sebagai root server statis. Gunakan Wrangler untuk menguji respons Markdown, header HTTP, dan perilaku Worker.

</details>

<details>
<summary><strong>02　Mengganti isi, tampilan, dan animasi</strong></summary>

| Mau mengubah apa? | Mulai dari sini |
| --- | --- |
| Profil, FAQ, tautan kontak, dan data terstruktur | [index.html](index.html) |
| Warna, tipografi, dan tata letak | [style.css](style.css) dan [album.css](album.css) |
| Gerak Mimi, efek kedalaman, dan preferensi gerakan | [motion.js](motion.js) dan [motion.css](motion.css) |
| Tema malam, suara, dan gulir halus | [world.js](world.js) dan [world.css](world.css) |
| Kartu proyek, cerita kerja, dan bintang jatuh | [scrapbook.js](scrapbook.js) dan [scrapbook.css](scrapbook.css) |
| Simulasi proyek, kursor, dan cap Mimi | [keepsake.js](keepsake.js) dan [keepsake.css](keepsake.css) |
| Profil untuk mesin pencari dan agen | [llms.txt](llms.txt), [qia-profile.md](qia-profile.md) dan [webmcp.js](webmcp.js) |

Pastikan isi halaman, FAQ, JSON-LD, dan `llms.txt` konsisten. Jika informasi profil berubah, isi `dateModified` dengan waktu perubahan sebenarnya dalam ISO 8601 lengkap beserta zona waktunya. Pertahankan tanggal saat hanya memperbarui gaya. Hapus properti tanggal opsional jika waktunya tidak diketahui.

[CV publik](CV-Iqlima-Fasha-Rizqia.pdf) berisi dua halaman. Periksa data dan tautan pribadi sebelum menggantinya. Foto dan dokumen pribadi milik Iqlima Fasha Rizqia. Lisensi tersedia untuk [Lilita One](Lilita-OFL.txt), [Nunito](Nunito-OFL.txt) dan [Lenis](MIT-Lenis.txt).

</details>

<details>
<summary><strong>03　Memeriksa pencarian, Markdown, dan agen AI</strong></summary>

Saat agen meminta Markdown, [worker.mjs](worker.mjs) membaca judul, paragraf, daftar, dan tautan dari konten utama. Jika struktur HTML berubah, periksa kembali pemilih elemen di Worker.

```sh
curl -i http://localhost:8787/
curl -i -H 'Accept: text/markdown' http://localhost:8787/
curl -i http://localhost:8787/robots.txt
```

Dua respons pertama harus memuat `Vary: Accept`. Permintaan kedua menghasilkan Markdown tanpa skrip dan menu navigasi. Preferensi konten mengizinkan pencarian dan penggunaan dalam jawaban AI serta menolak pelatihan model. Jika berubah, perbarui `Content-Signal` di [robots.txt](robots.txt) dan [_headers](_headers) bersamaan.

Browser yang mendukung WebMCP bisa menggunakan delapan fungsi baca dan satu pencarian lokal. Coba cari `BPS Depok` lewat `search_portfolio`. Kueri tetap di tab browser. Fungsi `get_cv` hanya mengembalikan tautan PDF. Pengunjung tetap bisa menjelajahi halaman tanpa WebMCP.

</details>

<details>
<summary><strong>04　Merilis pembaruan dan mengecek hasilnya</strong></summary>

Cabang `main` terhubung ke Worker `iqlimafasha-web`. Cek [wrangler.jsonc](wrangler.jsonc) dan [build.mjs](build.mjs) sebelum mengubah konfigurasi. Folder `.github/` dan README dikecualikan dari aset situs melalui [.assetsignore](.assetsignore).

1. Saat menambah halaman, cocokkan URL kanonis dengan rute publiknya. Untuk `riset/index.html`, gunakan `https://iqlimafasha.my.id/riset/`. Halaman tanpa URL kanonis yang cocok atau dengan `noindex` dilewati. Waktu perubahan diambil dari riwayat Git jika bisa dipastikan.
2. Perbarui JSON-LD di `index.html` untuk menghasilkan [profile.json](https://iqlimafasha.my.id/profile.json). Ubah `qia-profile.md` untuk memperbarui panduan agen, indeks, dan digest melalui proses build.
3. Periksa [sitemap](https://iqlimafasha.my.id/sitemap.xml), [katalog API](https://iqlimafasha.my.id/.well-known/api-catalog), [OpenAPI](https://iqlimafasha.my.id/openapi.json), [katalog AI](https://iqlimafasha.my.id/.well-known/ai-catalog.json), dan [indeks panduan agen](https://iqlimafasha.my.id/.well-known/agent-skills/index.json). Jika alamat MCP Cloudflare AI Search berubah, uji koneksi dan hasil pencarian sebelum menggantinya di `build.mjs`.
4. Buka [hasil Portfolio Lighthouse](https://github.com/iqlimafasha/Portofolio_Web/actions/workflows/agentic.yml). Audit berjalan saat ada push ke `main` atau saat dijalankan manual. Alur ini menguji Worker lokal memakai Chromium dengan WebMCP eksperimental aktif. Cek pengindeksan secara terpisah di Google Search Console dan Bing Webmaster Tools.

</details>

<br>

<p align="center">
  <strong>Punya rekomendasi kedai kopi di Depok?</strong><br>
  <a href="https://iqlimafasha.my.id/#kontak">Kabari aku, ya!</a> &nbsp; ♡ &nbsp;
  <a href="https://www.linkedin.com/in/iqlima-fasha-rizqia/">LinkedIn</a> &nbsp; ♡ &nbsp;
  <a href="https://www.instagram.com/iqlimafsha/">Instagram</a>
</p>

<p align="center">
  <a href="https://fusionify.id/"><img src=".github/qia-bye.gif" width="100%" alt="Makasih udah mampir! Dibuat dengan cinta oleh FUSIONIFY.ID"></a>
</p>
