# Aroma Kopi, Rasa Kenangan

> *"Kadang, yang datang paling pelan justru tinggal paling lama di hati."*

Website membaca novel bergenre **Romance · Slice of Life · Slow Burn** karya **Muhamad Farel Rizky Akbar**. Dirancang untuk menghadirkan pengalaman membaca yang tenang, elegan, responsif di perangkat ponsel, dan nyaman bagi pembaca karya sastra.

---

## 1. Sinopsis Singkat

Sebuah kafe tua di Cikini (*Bakoel Koffie*). Seorang barista pendiam (**Rei**, 19 tahun) yang menyimpan kenangan tentang hujan di stasiun enam tahun lalu. Seorang wanita karier (**Arletta**, 24 tahun) yang memesan latte panas tanpa gula setiap pagi tanpa menyadari siapa pemuda di hadapannya.

Dan secangkir kopi hangat yang mempertemukan keduanya kembali, perlahan, tanpa tergesa.

---

## 2. Fitur Utama Platform

### A. Responsive E-Reader (`baca.html`)
- **Teks Mengalir Responsif**: Menampilkan novel layaknya pembaca digital profesional dengan perataan teks dan tipografi yang nyaman di mata.
- **Navigasi Keyboard**:
  - `<-` (Panah Kiri) / `k`: Pindah ke Bab Sebelumnya.
  - `->` (Panah Kanan) / `j`: Pindah ke Bab Selanjutnya.
  - `h`: Kembali ke Beranda.
  - `t`: Mengganti tema warna kertas.
  - `b`: Bookmark bab yang sedang dibaca.
- **Gesture Swipe Ponsel**: Geser layar ke kiri untuk bab berikutnya, geser ke kanan untuk bab sebelumnya.
- **Kustomisasi Tampilan Baca**:
  - 4 Pilihan Warna Kertas: Krem Kopi (Sepia), Putih Bersih, Kopi Espresso, dan Malam Pekat (AMOLED Dark).
  - Ukuran Teks Dinamis: Perkecil atau perbesar huruf (`A-` / `A+`).
  - Pilihan Tipografi: Font Serif Klasik (*Merriweather* / *Cormorant*) atau Sans-Serif Modern (*Plus Jakarta Sans*).
- **Laci Daftar Bab (TOC Drawer)**: Akses cepat ke seluruh bab langsung dari tampilan membaca.
- **Penyimpanan Status Baca Otomatis**: Riwayat baca dan penanda halaman tersimpan otomatis di browser (`localStorage`).
- **Opsi Dokumen PDF**: Pembaca tetap dapat membuka atau mengunduh draft PDF asli kapan saja.

### B. Beranda Cerita (`index.html`)
- **Alur & Linimasa Cerita**: Garis waktu dari Menteng 2004, insiden Stasiun Cikini 6 tahun lalu, hingga pertemuan kembali di Bakoel Koffie.
- **Pengenalan Karakter & Dukungan Foto**:
  - Karakter: Rei, Arletta, Pak Jatmiko, Winda, Kak Sari, dan Moka.
  - Mendukung penambahan foto tokoh di `assets/images/characters/{id}.jpg` dengan fallback otomatis ke inisial nama jika foto belum ditambahkan.
- **Preview & Sinopsis 18 Bab**: Menampilkan estimasi jumlah kata, estimasi waktu baca, serta sudut pandang tokoh (POV).
- **Pencarian & Filter Sudut Pandang**: Mencari bab berdasarkan judul, kata kunci, atau menyaring berdasarkan POV (Rei, Arletta, Winda).
- **Smart Resume Reading**: Otomatis mendeteksi bab terakhir yang dibaca pengguna.
- **Buku Tamu / Catatan Pembaca**: Ruang interaktif bagi pembaca untuk meninggalkan pesan dan kesan.

---

## 3. Struktur Proyek

```text
aromakopirasakenangan/
│
├── index.html              # Halaman Utama (Beranda, Sinopsis, Karakter, Daftar Bab)
├── baca.html               # Halaman E-Reader Novel Responsif (Keyboard & Touch)
├── pdf-viewer.html         # Halaman Viewer PDF Alternatif
├── process_chapters.py     # Skrip Ekstraksi Naskah PDF Otomatis
├── README.md               # Dokumentasi Teknis Proyek
│
├── assets/
│   ├── css/
│   │   ├── style.css       # Design System & Styling Halaman Utama
│   │   └── reader.css      # Styling Khusus Pengalaman Membaca E-Reader
│   │
│   ├── js/
│   │   ├── chapters-data.js# Data & Naskah Lengkap Seluruh Bab
│   │   ├── main.js         # Logika Interaktif Beranda
│   │   └── reader.js       # Mesin Pembaca Novel (Navigasi, Tema, Tipografi)
│   │
│   └── images/
│       ├── coffee-icon.png # Ikon Web
│       ├── profile.jpg     # Foto Profil Penulis
│       ├── parchment-bg.jpg# Tekstur Kertas
│       └── characters/     # Folder Foto Profil Karakter (rei.jpg, arletta.jpg, dsb.)
│
└── drafts/                 # File Dokumen PDF Asli Bab 1 s.d. Bab 18
    ├── aroma_kopi_rasa_kenangan_bab1.pdf
    ├── ...
    └── aroma_kopi_rasa_kenangan_bab18.pdf
```

---

## 4. Cara Menambahkan Foto Karakter

Untuk memasukkan foto profil tokoh:
1. Siapkan foto karakter berorientasi persegi atau potret (format `.jpg` atau `.png`).
2. Beri nama file sesuai ID karakter:
   - `rei.jpg` untuk Rei
   - `arletta.jpg` untuk Arletta
   - `pak-jatmiko.jpg` untuk Pak Jatmiko
   - `winda.jpg` untuk Winda
   - `kak-sari.jpg` untuk Kak Sari
   - `moka.jpg` untuk Moka
3. Letakkan foto tersebut di dalam folder `assets/images/characters/`.
4. Jika file foto belum ada atau gagal dimuat, website secara otomatis menampilkan avatar inisial nama dengan warna khas masing-masing karakter.

---

## 5. Tentang Penulis

- **Penulis**: Muhamad Farel Rizky Akbar
- **Kontak**: `mycoffeehaven@gmail.com`
- **Lokasi**: Jakarta, Indonesia
- **Genre**: Romance · Slice of Life · Slow Burn

---

*Hak Cipta (c) 2026 Aroma Kopi, Rasa Kenangan. Seluruh hak cipta dilindungi undang-undang.*
