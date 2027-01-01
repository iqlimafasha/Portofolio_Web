# Qia’s Little World

Portofolio Iqlima Fasha Rizqia. Situs statis berbahasa Indonesia berisi proyek, publikasi, pengalaman kerja, organisasi, dan dua usaha Qia.

## Menjalankan situs

Jalankan `npx wrangler dev` untuk menguji Worker dan aset di http://localhost:8787/. Server statis biasa hanya menyajikan HTML.

## Pencarian dan agen

- Perbarui isi portofolio di `index.html`. Worker mengambil judul, paragraf, daftar, dan tautan dari bagian utama halaman saat ada permintaan Markdown. Saat struktur HTML berubah, periksa pemilih elemen di `worker.mjs`.
- Jika kebijakan penggunaan berubah, sesuaikan baris Content-Signal di `robots.txt` dan `_headers` bersama-sama.
- Periksa kedua respons berikut. Keduanya harus memuat `Vary: Accept`. Permintaan kedua harus menghasilkan Markdown tanpa skrip atau menu navigasi.

```sh
curl -i http://localhost:8787/
curl -i -H 'Accept: text/markdown' http://localhost:8787/
curl -i http://localhost:8787/robots.txt
```


## Mengedit

- `index.html` memuat isi halaman dan tautan kontak.
- `style.css` dan `album.css` mengatur tampilan serta tata letak responsif.
- `motion.css` dan `motion.js` mengatur animasi dan respons terhadap preferensi pengurangan gerak.
- `CV-Iqlima-Fasha-Rizqia.pdf` adalah salinan untuk publik. Periksa kembali tautan dokumen pribadi sebelum menggantinya.

Untuk hosting statis, gunakan direktori ini sebagai root. Lisensi font ada di berkas OFL. Foto dan dokumen pribadi milik Iqlima Fasha Rizqia.

## Deployment di Cloudflare Workers

Wrangler menjalankan `node build.mjs` sebelum mengemas Worker. Jalankan perintah itu juga untuk memeriksa hasil secara lokal. Node.js 22 atau lebih baru dapat digunakan tanpa paket tambahan.

- Saat menambahkan halaman, beri URL kanonis sesuai rute publik. Contohnya, `riset/index.html` memakai `https://iqlimafasha.my.id/riset/`. Halaman tanpa kanonis atau dengan `noindex` tidak masuk sitemap. Waktu perubahan diambil dari riwayat Git jika tersedia dan dapat dipastikan.
- Edit graf JSON-LD di `index.html` untuk memperbarui `profile.json`. Jaga agar fakta di HTML, FAQ, JSON-LD dan `llms.txt` tetap selaras.
- Katalog API mengarah ke `/openapi.json`. Katalog AI mengarah ke kartu MCP layanan publik Cloudflare AI Search. Jika alamat MCP berubah, uji koneksi serta hasil pencariannya sebelum mengubah alamat di `build.mjs`.
- Perbarui `qia-profile.md` untuk mengubah panduan agen. Proses build akan membuat indeks dan menghitung ulang digest berkas.
- Setelah deploy, periksa `/sitemap.xml`, `/.well-known/api-catalog`, `/.well-known/ai-catalog.json`, dan `/.well-known/agent-skills/index.json`. Status pengindeksan dilihat terpisah di Google Search Console dan Bing Webmaster Tools.

## WebMCP dan pemeriksaan otomatis

- Browser dengan WebMCP dapat memanggil delapan fungsi baca profil dan satu pencarian lokal di `webmcp.js`. Pencarian tidak mengirim kueri ke server. Tautan PDF dikembalikan tanpa membuka dokumen. Browser lain tetap menggunakan halaman yang sama.
- Kueri contoh katalog AI ada di `build.mjs`. Jika profil disunting, perbarui `dateModified` di JSON-LD dengan waktu suntingan sebenarnya dalam format ISO 8601 lengkap dan zona waktu. Jangan membuat tanggal baru untuk perubahan gaya atau setiap kali build berjalan. Kosongkan dengan menghapus properti opsional yang waktunya tidak diketahui.
- GitHub Actions menjalankan Portfolio Lighthouse pada push ke main dan bisa dijalankan manual. Pengujian memakai Worker lokal dan Chromium dengan WebMCP eksperimental aktif. Hasilnya tidak mengukur status indeks Google atau aktivasi uji coba domain. Periksa ringkasan run untuk hasil tiap audit.
