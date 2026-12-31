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
