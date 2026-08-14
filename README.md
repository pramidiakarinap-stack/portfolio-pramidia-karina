# Portofolio Pramidia Karina

Website portofolio pribadi bertema **neo-brutalism** (border tebal, shadow offset, warna kontras tinggi), dijalankan sebagai aplikasi Node.js/Express dengan penyimpanan data di `data.json`, panel admin untuk mengedit konten + upload gambar tanpa coding, dan tampilan **dwibahasa (Bahasa Indonesia / English)** dengan tombol ganti bahasa di navbar.

## Struktur File

```
Karina-Portfolio/
├── server.js            # Server Express: static file server + API
├── package.json          # Dependencies & script `npm start`
├── data.json               # Data portofolio (sumber kebenaran, ditulis oleh server)
├── index.html              # Halaman portofolio utama
├── admin.html                # Panel admin untuk edit konten (CRUD) + upload gambar
├── css/
│   ├── styles.css          # Styling utama (warna, layout, komponen, responsive)
│   └── admin.css             # Styling khusus form & daftar di panel admin
├── js/
│   ├── data.js                # Fetch/simpan data ke API (GET/POST /api/data) + fallback default
│   ├── i18n.js                  # Kamus teks UI (ID/EN) + helper t()/tList()/ganti bahasa
│   ├── main.js                    # Merender konten dinamis (dwibahasa) di index.html + barcode footer
│   └── admin.js                     # Logika form CRUD (dua kolom ID/EN), upload gambar, di admin.html
├── assets/
│   └── images/                     # Gambar hasil upload disimpan fisik di sini
└── README.md
```

## Cara Menjalankan

Butuh [Node.js](https://nodejs.org) terpasang (sudah termasuk `npm`).

```bash
# 1. Install dependencies (sekali saja, atau setiap kali package.json berubah)
npm install

# 2. Jalankan server
npm start
```

Server berjalan di **http://localhost:1717**:
- Portofolio: http://localhost:1717
- Panel admin: http://localhost:1717/admin.html

Server ini WAJIB dijalankan (bukan sekadar dibuka lewat `file://`) karena `index.html` & `admin.html` mengambil data lewat API (`fetch('/api/data')`), dan upload gambar butuh endpoint server.

## Cara Kerja (Arsitektur)

1. **`data.json`** menyimpan seluruh konten portofolio: `hero`, `about`, `contact`, `workHistory[]`, `projects[]`, `certifications[]`, `bootcamps[]`, `tools[]`. Ini satu-satunya sumber data — tidak ada lagi `localStorage` untuk konten. Setiap bidang teks yang tampil ke pengunjung (judul hero, bio, deskripsi riwayat kerja/proyek, dst.) disimpan sebagai objek `{ "id": "...", "en": "..." }` supaya mendukung dwibahasa; bidang identitas seperti nama perusahaan, tags, dan path gambar tetap satu nilai untuk kedua bahasa.
2. **`index.html`** (lewat `js/main.js` + `js/i18n.js`) memanggil `GET /api/data` saat halaman dibuka, lalu merender Hero, Tentang, Kontak, Pengalaman Kerja, & Portofolio Proyek secara dinamis dari hasilnya, sesuai bahasa yang sedang aktif. Setiap kartu proyek bisa diklik (atau tombol "Lihat Detail →") untuk membuka modal pop-up berisi overview, key results, deliverables, & galeri gambar proyek tersebut — juga mengikuti bahasa aktif.
3. **`admin.html`** (lewat `js/admin.js`) juga memanggil `GET /api/data` untuk mengisi form, dan `POST /api/data` untuk menyimpan perubahan — server menulis ulang `data.json` di disk. Karena disimpan di server, perubahan berlaku untuk **siapa pun** yang membuka portofolio dari server yang sama (bukan cuma browser yang dipakai mengedit).
4. **Upload gambar** di form proyek memanggil `POST /api/upload` (multipart/form-data via [Multer](https://www.npmjs.com/package/multer)) — file disimpan fisik ke `assets/images/<nama-acak>.<ext>`, dan server membalas path-nya (`/assets/images/...`) yang otomatis mengisi kolom URL Gambar.

## Dwibahasa (Bahasa Indonesia / English)

- Tombol **"ID | EN"** di navbar `index.html` mengganti bahasa seketika (tanpa reload halaman) — pilihan disimpan di `localStorage` (`pramidiaLang`) browser pengunjung, jadi tetap konsisten saat membuka halaman lain atau kembali lagi nanti.
- Yang ikut berganti bahasa: Hero, Tentang Saya, Pengalaman Kerja, Portofolio Proyek (termasuk modal detail — kalau modal sedang terbuka saat bahasa diganti, isinya ikut diperbarui), Sertifikasi, Bootcamp & Training, Tools/Skillset, serta seluruh label UI (menu navbar, judul section, form kontak, dll).
- Yang **tidak** diterjemahkan (sengaja sama di kedua bahasa): nama perusahaan, nama orang, email/WhatsApp/LinkedIn/lokasi, tags proyek, nama tools, dan path/URL gambar — karena semuanya identitas/istilah baku, bukan teks naratif.
- `js/i18n.js` menyimpan kamus label UI statis (`UI_STRINGS`) serta helper `t(field)` / `tList(field)` yang membaca field bilingual dari `data.json` sesuai bahasa aktif — dipakai oleh semua fungsi render di `js/main.js`.
- Panel admin (`admin.html`) sendiri **tidak** punya tombol ganti bahasa — setiap field yang bilingual selalu menampilkan dua kolom input sekaligus (ditandai badge kecil **ID** / **EN**), supaya kamu bisa mengisi/mengedit kedua bahasa dalam satu form yang sama.

### Endpoint API (`server.js`)

| Method | Path | Fungsi |
|---|---|---|
| `GET` | `/api/data` | Membaca & mengirim isi `data.json` |
| `POST` | `/api/data` | Menimpa `data.json` dengan body JSON yang dikirim |
| `POST` | `/api/upload` | Menerima 1 file gambar (field `image`), menyimpannya ke `assets/images/`, membalas `{ success, url }` |

Selain endpoint di atas, server menyajikan seluruh isi folder proyek sebagai file statis (`index.html`, `admin.html`, `css/`, `js/`, `assets/`) — kecuali `server.js`, `package.json`, dan `data.json` sendiri, yang sengaja diblokir dari akses langsung lewat URL (harus lewat `/api/data`).

## Cara Edit Konten Lewat Panel Admin

1. Pastikan server sudah jalan (`npm start`), lalu buka **http://localhost:1717/admin.html**.
2. Isi/ubah form yang tersedia. Setiap bidang teks yang tampil ke pengunjung punya **dua kolom input**, ditandai badge **ID** / **EN** — isi keduanya supaya kontennya benar-benar dwibahasa (kolom yang dibiarkan kosong akan tampil kosong juga di bahasa itu):
   - **Hero / Beranda** — badge atas, peran (bagian normal & yang ditandai kuning), paragraf pembuka, 2 tombol CTA, dan 3 badge melayang (emoji + teks).
   - **Tentang & Kontak** — 2 paragraf perkenalan (ID & EN) + email, WhatsApp, LinkedIn, lokasi (satu nilai, tidak bilingual).
   - **Pengalaman Kerja** — tambah/edit/hapus entri (Posisi, Periode, Deskripsi — masing-masing ID & EN; Perusahaan satu nilai).
   - **Portofolio Proyek** — tambah/edit/hapus proyek, dengan dua lapis informasi:
     - Ringkas (tampil di kartu): Judul, Peran, Periode, Deskripsi singkat — ID & EN. Dikembangkan saat di / Tags / Gambar utama — satu nilai.
     - Detail (tampil di modal pop-up saat kartu diklik): Overview, Key Results, Deliverables — ID & EN. Galeri gambar tambahan — satu nilai.
   - **Sertifikasi** — tambah/edit/hapus sertifikat (Nama Sertifikat — ID & EN; Penerbit/Kredensial, Tahun, URL — satu nilai).
   - **Bootcamp & Training** — tambah/edit/hapus program (Nama Program, Periode, Poin Pencapaian — ID & EN; Penyelenggara satu nilai).
   - **Tools / Skillset** — tambah/edit/hapus kategori tools (Kategori — ID & EN; daftar tools dipisah koma, satu nilai untuk kedua bahasa karena umumnya nama produk/platform).
3. Klik tombol simpan di tiap form — perubahan langsung dikirim ke server dan ditulis ke `data.json`. Refresh `index.html` untuk melihat hasilnya (cek juga di kedua bahasa lewat tombol "ID | EN" di navbar).
4. Untuk daftar riwayat/proyek yang sudah ada: klik **Edit** untuk mengubah isinya di form (form akan terisi otomatis, kedua bahasa sekaligus), atau **Hapus** untuk menghapus entri tersebut (akan diminta konfirmasi).

### Upload Foto Proyek

Di form Katalog Portofolio Proyek, kolom gambar punya dua cara diisi:

1. **Upload lewat server** — pilih file lewat input "Gambar Proyek". File otomatis dikirim ke `POST /api/upload`, tersimpan fisik di `assets/images/`, dan URL-nya (`/assets/images/xxxxx.jpg`) otomatis mengisi kolom URL Gambar. Status upload ("⏳ Mengunggah...", lalu "✅ Berhasil diunggah...") tampil di bawah input.
2. **URL/path manual** — isi langsung kolom URL Gambar dengan path lokal (`assets/images/nama-file.jpg`) atau URL gambar eksternal.

Kalau dikosongkan, kartu proyek memakai placeholder warna bergradasi secara otomatis.

### Export JSON & Reset ke Default

- **Export JSON** — mengunduh salinan cadangan `data.json` saat ini sebagai file `portfolio-data.json` (opsional, untuk backup manual).
- **Reset ke Default** — mengembalikan `data.json` di server ke data bawaan (`DEFAULT_PORTFOLIO_DATA` di `js/data.js`). Akan menimpa data yang sedang tersimpan, jadi pastikan sudah export dulu kalau masih dibutuhkan.

## Cara Edit Manual Lewat Kode (Alternatif)

- **Warna & tampilan**: semua variabel warna ada di bagian `:root` paling atas `css/styles.css` (`--pink`, `--purple`, `--yellow`, dll.) — ubah di satu tempat, berlaku ke semua komponen (termasuk `admin.html`).
- **Data langsung**: `data.json` di root proyek bisa diedit manual dengan text editor kapan pun server tidak berjalan (format JSON biasa) — perubahan akan terbaca saat server berikutnya dijalankan.
- **Data default/fallback**: ada di `DEFAULT_PORTFOLIO_DATA` dalam `js/data.js` — dipakai kalau `GET /api/data` gagal dihubungi (server mati), dan sebagai isi tombol "Reset ke Default".

## Publish / Deploy Online

Karena situs ini sekarang butuh server Node.js (bukan cuma file statis), publish-nya beda dari versi HTML statis sebelumnya:

- **Bisa dipakai**: layanan hosting Node.js seperti Render, Railway, Fly.io, atau VPS sendiri — jalankan `npm install && npm start`, pastikan folder `assets/images/` writable & persistent (beberapa platform gratis punya filesystem sementara — cek dokumentasi platform terkait penyimpanan file permanen).
- **Tidak bisa dipakai**: hosting statis murni seperti Netlify Drop / GitHub Pages, karena keduanya tidak menjalankan server Express (endpoint `/api/data` & `/api/upload` tidak akan berfungsi).
- Set environment variable `PORT` kalau platform hosting mewajibkan port tertentu (server otomatis memakai `process.env.PORT`, fallback ke `1717`).
