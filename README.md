<div align="center">

# SISTEM KASIR WISATA

### Aplikasi Pengelolaan Operasional dan Layanan Kasir Wisata

Sistem berbasis web dengan arsitektur **Client–Server**, komunikasi **REST API**, dan database **MySQL/MariaDB** melalui jaringan lokal (LAN).

<br/>

![PHP](https://img.shields.io/badge/PHP-Backend-777BB4?logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL%2FMariaDB-Database-4479A1?logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?logo=javascript&logoColor=black)
![REST API](https://img.shields.io/badge/Architecture-REST%20API-orange)
![LAN](https://img.shields.io/badge/Network-Local%20Area%20Network-168B70)

</div>

---

## Tentang Proyek

**SISTEM KASIR WISATA** merupakan aplikasi yang dikembangkan untuk mendukung pengelolaan aktivitas kasir pada lingkungan wisata. Sistem dirancang dengan pemisahan frontend, backend, dan database agar pengembangan serta integrasi antarkomponen dapat dilakukan secara terstruktur.

Aplikasi menggunakan frontend berbasis web, backend PHP yang menyediakan layanan REST API, serta database relasional MariaDB/MySQL. Dalam skenario jaringan lokal, perangkat klien mengakses aplikasi melalui server menggunakan HTTP dan pertukaran data JSON. Klien tidak perlu terhubung langsung ke database.

> **Ruang lingkup implementasi:** fondasi autentikasi, pengelolaan jenis tiket, dan pengelolaan pengunjung telah terintegrasi dengan backend API. Halaman transaksi, dashboard, dan laporan tersedia pada frontend, tetapi integrasi backend untuk seluruh alur tersebut masih dalam tahap pengembangan.

## Tujuan

- Menyediakan fondasi aplikasi kasir wisata berbasis web.
- Mengelola data master yang diperlukan dalam operasional kasir.
- Memisahkan antarmuka pengguna, logika backend, dan penyimpanan data.
- Menyediakan komunikasi antarkomponen melalui REST API berbasis JSON.
- Mendukung penggunaan melalui jaringan lokal tanpa mengharuskan setiap klien mengakses database secara langsung.
- Menjaga konsistensi data melalui relasi, constraint, dan rancangan transaksi database.

## Fitur dan Status Implementasi

| Modul | Keterangan | Status |
|---|---|---|
| Login dan autentikasi | Login, pemeriksaan sesi pengguna, dan logout melalui API | Terintegrasi |
| Dashboard | Halaman ringkasan aplikasi; sebagian data masih menggunakan mekanisme frontend | Dalam pengembangan |
| Jenis tiket | Daftar, tambah, ubah, aktif/nonaktif melalui REST API | Terintegrasi |
| Pengunjung | Daftar, tambah, ubah, aktif/nonaktif melalui REST API | Terintegrasi |
| Transaksi | Halaman antarmuka transaksi tersedia; proses transaksi backend belum terintegrasi penuh | Dalam pengembangan |
| Laporan | Halaman antarmuka laporan tersedia; integrasi laporan backend belum selesai | Dalam pengembangan |
| Produk dan stok | Struktur database telah disiapkan; endpoint operasional belum tersedia pada backend saat ini | Fondasi database |

Status di atas menggambarkan implementasi yang telah tersedia, bukan klaim bahwa seluruh sistem sudah selesai.

## Teknologi

| Komponen | Teknologi |
|---|---|
| Frontend | HTML, CSS, JavaScript, JeasyUI Mobile |
| Backend | PHP |
| Akses database | PHP Data Objects (PDO) |
| Database | MariaDB 10.11 / MySQL kompatibel |
| Web server | Apache melalui XAMPP |
| Komunikasi | REST API dan JSON |
| Jaringan | Wi-Fi / LAN |
| Version control | Git dan GitHub |

## Arsitektur Sistem

Sistem menerapkan pola **Client–Server**. Browser pada perangkat pengguna mengakses frontend dan mengirim permintaan ke backend. Backend memvalidasi permintaan, menjalankan proses aplikasi, kemudian berkomunikasi dengan database.

```mermaid
flowchart TB
    U["Pengguna / Kasir"]
    C["Browser pada perangkat klien"]
    F["Frontend<br/>HTML · CSS · JavaScript · JeasyUI Mobile"]
    A["Backend API<br/>PHP · REST API · JSON"]
    D[("MariaDB / MySQL<br/>db_kasir_wisata")]

    U --> C
    C --> F
    F <-->|"HTTP / JSON melalui LAN"| A
    A <-->|"PDO / SQL"| D
```

### Prinsip komunikasi

1. Perangkat klien mengakses aplikasi melalui browser.
2. Frontend mengirim permintaan HTTP ke endpoint backend.
3. Backend memvalidasi autentikasi, otorisasi, dan input.
4. Backend mengakses database menggunakan PDO.
5. Backend mengirim respons dalam format JSON.
6. Database tidak dibuka untuk koneksi langsung dari perangkat klien.

## Struktur Direktori

```text
SISTEM-KASIR-TEMPAT-WISATA/
├── backend/
│   ├── config/                 # Konfigurasi database, bootstrap, respons, autentikasi
│   ├── controllers/            # Controller endpoint API
│   └── public/                 # Entry point dan konfigurasi routing API
│
├── database/
│   ├── 000_create_core_tables.sql
│   ├── 001_add_transaction_details.sql
│   ├── 002_add_visitors.sql
│   ├── seed.sql
│   └── tests/                  # Skrip verifikasi skema
│
├── docs/
│   ├── DATABASE_BACKEND_CONTRACT.md
│   ├── DATABASE_DOCUMENTATION.md
│   ├── DBA_HANDOFF.md
│   └── ERD.md
│
├── frontend/
│   ├── assets/                 # CSS, JavaScript, dan aset antarmuka
│   └── pages/                  # Halaman aplikasi
│
├── backups/                    # Arsip backup lokal
├── .gitignore
└── README.md
```

> File konfigurasi lokal dan backup database tidak boleh berisi kredensial atau data sensitif yang dipublikasikan ke repository. Folder backup lokal dikelola terpisah dari file sumber proyek.

## Persyaratan Sistem

Lingkungan pengembangan yang digunakan:

- Windows.
- XAMPP dengan Apache dan MySQL/MariaDB.
- PHP dengan ekstensi PDO MySQL aktif.
- MariaDB 10.11 atau MySQL yang kompatibel dengan skema proyek.
- Browser modern.
- Git untuk mengambil source code.

Pastikan Apache dan MySQL/MariaDB berjalan melalui XAMPP sebelum menjalankan aplikasi.

## Instalasi dan Konfigurasi

### 1. Clone repository

```powershell
git clone https://github.com/Harsyaatha/SISTEM-KASIR-TEMPAT-WISATA.git
cd SISTEM-KASIR-TEMPAT-WISATA
```

### 2. Siapkan database

Buat database pada MySQL/MariaDB:

```sql
CREATE DATABASE db_kasir_wisata
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Jalankan migration secara berurutan pada **database baru**:

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"

$migrations = @(
    ".\database\000_create_core_tables.sql",
    ".\database\001_add_transaction_details.sql",
    ".\database\002_add_visitors.sql"
)

foreach ($migration in $migrations) {
    $file = (Resolve-Path $migration).Path
    cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$file`""

    if ($LASTEXITCODE -ne 0) {
        throw "Migration gagal: $migration"
    }
}
```

Isi data referensi kategori:

```powershell
$seed = (Resolve-Path ".\database\seed.sql").Path
cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$seed`""

if ($LASTEXITCODE -ne 0) {
    throw "Seed database gagal."
}
```

**Penting:**
- Urutan migration harus dipertahankan: `000`, `001`, lalu `002`.
- Migration `002_add_visitors.sql` menggunakan perubahan struktur `ALTER TABLE` dan tidak boleh dijalankan ulang pada database yang sudah menerapkannya.
- Jangan menjalankan ulang migration pada database kerja yang sudah berisi data. Periksa kondisi skema dan siapkan backup sebelum melakukan perubahan.
- `seed.sql` hanya menyiapkan kategori awal. Akun pengguna, produk, dan harga tiket perlu disiapkan melalui proses administrasi yang berlaku.

### 3. Konfigurasi koneksi backend

Backend menggunakan PDO dan database `db_kasir_wisata`.

Konfigurasi lokal disimpan pada:

```text
backend/config/database.local.php
```

File tersebut bersifat lokal dan dikecualikan dari Git. Sesuaikan host, nama database, username, dan password dengan konfigurasi XAMPP pada komputer masing-masing. Jangan memasukkan password database atau kredensial pribadi ke repository.

Gunakan file konfigurasi koneksi yang sudah disediakan proyek sebagai acuan struktur konfigurasi. Jangan membuat konfigurasi kedua yang bertentangan dengan mekanisme koneksi backend.

### 4. Konfigurasi web server

Aplikasi dikembangkan menggunakan Apache pada XAMPP. Konfigurasi VirtualHost/Alias lokal yang digunakan pada lingkungan pengembangan mengarahkan:

- Frontend ke direktori halaman aplikasi.
- Prefix `/api` ke direktori publik backend (`backend/public`).

Alamat pengembangan yang digunakan:

```text
http://kasir-wisata.test
```

Base URL API:

```text
http://kasir-wisata.test/api
```

Alamat tersebut merupakan konfigurasi lingkungan lokal pengembangan, bukan alamat hosting publik. Pada komputer lain, sesuaikan VirtualHost/Alias dan konfigurasi host lokal dengan lokasi repository.

### 5. Jalankan dan periksa aplikasi

Setelah Apache, database, konfigurasi koneksi, dan VirtualHost siap, buka:

```text
http://kasir-wisata.test
```

Periksa endpoint kesehatan backend:

```text
http://kasir-wisata.test/api/health
```

Periksa koneksi database melalui:

```text
http://kasir-wisata.test/api/health/db
```

Endpoint health digunakan untuk memeriksa status layanan dan koneksi database. Jangan mempublikasikan informasi konfigurasi atau kredensial melalui endpoint diagnostik.

## Dokumentasi REST API

Base URL lokal:

```text
http://kasir-wisata.test/api
```

### Health Check

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa status backend |
| GET | `/health/db` | Memeriksa koneksi database |

### Autentikasi

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/auth/login` | Login pengguna |
| GET | `/auth/me` | Mengambil informasi sesi pengguna |
| POST | `/auth/logout` | Mengakhiri sesi pengguna |

### Jenis Tiket

| Method | Endpoint | Fungsi | Hak akses |
|---|---|---|---|
| GET | `/ticket-types` | Mengambil daftar jenis tiket aktif | Pengguna terautentikasi |
| GET | `/ticket-types?include_inactive=1` | Mengambil data termasuk yang nonaktif | ADMIN |
| POST | `/ticket-types` | Menambahkan jenis tiket | ADMIN |
| PUT | `/ticket-types/{id}` | Memperbarui jenis tiket | ADMIN |
| PATCH | `/ticket-types/{id}/status` | Mengubah status aktif | ADMIN |

### Pengunjung

| Method | Endpoint | Fungsi | Hak akses |
|---|---|---|---|
| GET | `/visitors` | Mengambil daftar pengunjung aktif | Pengguna terautentikasi |
| GET | `/visitors?include_inactive=1` | Mengambil data termasuk yang nonaktif | ADMIN |
| POST | `/visitors` | Menambahkan pengunjung | ADMIN |
| PUT | `/visitors/{id}` | Memperbarui data pengunjung | ADMIN |
| PATCH | `/visitors/{id}/status` | Mengubah status aktif | ADMIN |

Endpoint transaksi, produk, stok, penerbitan tiket, dan laporan belum dicantumkan sebagai endpoint aktif karena implementasi backend untuk modul tersebut belum tersedia pada tahap ini.

## Database

Nama database:

```text
db_kasir_wisata
```

Skema database mencakup sembilan tabel:

| Tabel | Fungsi |
|---|---|
| `users` | Akun pengguna dan peran |
| `ticket_types` | Master jenis tiket wisata |
| `product_categories` | Kategori produk |
| `products` | Data produk dan stok |
| `sales` | Header transaksi penjualan |
| `sale_items` | Rincian item transaksi |
| `issued_tickets` | Tiket individual yang diterbitkan |
| `stock_movements` | Riwayat perubahan stok |
| `visitors` | Profil pengunjung |

Migration database:

| File | Keterangan |
|---|---|
| `000_create_core_tables.sql` | Membuat tabel inti |
| `001_add_transaction_details.sql` | Menambahkan detail transaksi, tiket terbit, dan pergerakan stok |
| `002_add_visitors.sql` | Menambahkan data pengunjung dan relasinya dengan transaksi |
| `seed.sql` | Data referensi kategori awal |

### Relasi dan integritas data

- Satu pengguna dapat memproses banyak transaksi.
- Satu transaksi dapat memiliki banyak detail item.
- Detail transaksi dapat merujuk pada produk atau jenis tiket.
- Penjualan tiket dirancang menghasilkan tiket individual.
- Perubahan stok produk dirancang tercatat pada `stock_movements`.
- Profil pengunjung dapat dihubungkan ke transaksi melalui `sales.visitor_id`.
- `sales.visitor_name` menyimpan snapshot nama pengunjung pada saat transaksi.

Struktur lengkap, foreign key, CHECK constraint, dan diagram relasi tersedia pada dokumen database.

## Keamanan dan Ketentuan Integrasi LAN

- Gunakan prepared statements untuk query yang menerima input.
- Kredensial database disimpan pada konfigurasi lokal, bukan di frontend atau repository.
- Backend bertanggung jawab atas validasi input, autentikasi, dan otorisasi.
- Password pengguna disimpan sebagai hash, bukan teks biasa.
- Akses database dilakukan oleh backend pada komputer server.
- Perangkat klien mengakses sistem melalui REST API HTTP/JSON.
- Jangan membuka port MySQL/MariaDB ke jaringan klien.
- Untuk penggunaan di luar lingkungan pengembangan, batasi akses jaringan dan gunakan HTTPS jika infrastruktur mendukung.

## Dokumentasi Teknis

Dokumen teknis yang tersedia:

| Dokumen | Isi |
|---|---|
| [`DATABASE_DOCUMENTATION.md`](docs/DATABASE_DOCUMENTATION.md) | Struktur tabel, kolom, relasi, dan constraint |
| [`ERD.md`](docs/ERD.md) | Entity Relationship Diagram dan penjelasan relasi |
| [`DBA_HANDOFF.md`](docs/DBA_HANDOFF.md) | Panduan database, migration, backup, dan restore |
| [`DATABASE_BACKEND_CONTRACT.md`](docs/DATABASE_BACKEND_CONTRACT.md) | Kontrak integrasi database dan backend |

## Anggota Kelompok

| No. | Nama | Tanggung Jawab |
|---:|---|---|
| 1 | Harsa | Project Leader, arsitektur, koordinasi, dan integrasi proyek |
| 2 | Wafa | Backend Developer, PHP, REST API, transaksi, autentikasi, dan laporan |
| 3 | Mufid | Database Administrator, ERD, MySQL, relasi, data, dan backup |
| 4 | Nanda | Frontend / UI Developer, JeasyUI, halaman aplikasi, dan integrasi frontend |
| 5 | Fatir | Network & Integration, Wi-Fi, IP Address, firewall, dan koneksi LAN |
| 6 | Denny | Quality Assurance, pengujian, dokumentasi, laporan, dan presentasi |
## Rencana Pengembangan

- [x] Fondasi struktur frontend dan backend.
- [x] Koneksi backend PHP dengan database melalui PDO.
- [x] Fondasi autentikasi dan manajemen sesi.
- [x] REST API pengelolaan jenis tiket.
- [x] REST API pengelolaan pengunjung.
- [x] Integrasi frontend untuk modul jenis tiket dan pengunjung.
- [ ] Integrasi backend untuk proses transaksi penjualan.
- [ ] Penerbitan dan validasi tiket.
- [ ] Integrasi pengelolaan produk dan stok.
- [ ] Integrasi dashboard dengan data backend.
- [ ] Integrasi laporan dengan data transaksi.
- [ ] Pengujian alur sistem secara menyeluruh melalui jaringan LAN.

## Kontribusi

Pengembangan dilakukan secara bertahap dengan menjaga konsistensi antara frontend, backend, dan database. Perubahan struktur database perlu dicatat melalui migration baru dan dikoordinasikan dengan pengembang backend.

## Lisensi

Repository ini merupakan proyek pengembangan akademik/kelompok. Ketentuan penggunaan dan distribusi mengikuti kesepakatan pemilik proyek dan anggota kelompok.
