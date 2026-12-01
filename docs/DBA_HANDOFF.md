# DBA Handoff — SISTEM KASIR WISATA

## 1. Tujuan

Dokumen ini menjadi panduan bagi anggota kelompok untuk menyiapkan database lokal, menjalankan migrasi, memeriksa struktur, dan memahami batas integrasi database dengan backend serta sistem kelompok lain.

## 2. Persyaratan

- Windows dengan XAMPP.
- Apache dan MySQL/MariaDB aktif melalui XAMPP.
- MariaDB 10.11 atau versi kompatibel.
- PHP backend menggunakan koneksi PDO atau MySQLi.
- Repository proyek sudah di-clone.

## 3. Membuat database baru

Buka PowerShell pada folder root proyek:

```powershell
& "C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE db_kasir_wisata CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

Jika database sudah ada, jangan menjalankan perintah CREATE DATABASE lagi. Pastikan database yang digunakan memang database proyek ini.

## 4. Menjalankan migrasi

Jalankan migrasi berdasarkan urutan nomor:

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"
$file000 = (Resolve-Path ".\database\000_create_core_tables.sql").Path
$file001 = (Resolve-Path ".\database\001_add_transaction_details.sql").Path

cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$file000`""
if ($LASTEXITCODE -ne 0) { throw "Migration 000 gagal." }

cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$file001`""
if ($LASTEXITCODE -ne 0) { throw "Migration 001 gagal." }
```

Migrasi menggunakan `CREATE TABLE IF NOT EXISTS`, tetapi bukan mekanisme upgrade otomatis untuk perubahan struktur tabel yang sudah ada. Perubahan skema berikutnya harus dibuat sebagai file migrasi baru dengan nomor berikutnya. Jangan mengedit migrasi yang sudah dibagikan dan digunakan anggota lain tanpa koordinasi.

## 5. Mengisi data referensi

Setelah migrasi berhasil:

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"
$seed = (Resolve-Path ".\database\seed.sql").Path

cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$seed`""
if ($LASTEXITCODE -ne 0) { throw "Seed data gagal." }
```

Seed hanya membuat kategori Makanan, Minuman, dan Souvenir jika belum tersedia. Akun pengguna, produk, dan harga tiket harus disiapkan melalui proses administrasi aplikasi atau seed khusus yang disetujui kelompok.

## 6. Verifikasi struktur

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"
$test = (Resolve-Path ".\database\tests\verify_schema.sql").Path

cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$test`""
if ($LASTEXITCODE -ne 0) { throw "Verifikasi skema gagal." }
```

Hasil yang diharapkan untuk skema versi ini:
- 8 tabel.
- 10 foreign key.
- 15 CHECK constraint.

## 7. Backup dan restore

### Backup

```powershell
$backupDir = ".\database\_backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $backupDir "db_kasir_wisata_backup_$stamp.sql"

& "C:\xampp\mysql\bin\mysqldump.exe" -u root --single-transaction --routines --triggers db_kasir_wisata "--result-file=$backupFile"

if ($LASTEXITCODE -ne 0) { throw "Backup gagal." }

Write-Host "Backup dibuat: $backupFile"
```

Simpan backup di folder lokal `database/_backups/`. Folder tersebut dikecualikan dari Git.

### Restore

Restore dapat menimpa data pada database tujuan. Pastikan target benar dan sudah dibuatkan backup sebelum menjalankannya.

```powershell
$mysql = "C:\xampp\mysql\bin\mysql.exe"
$backup = "PATH_BACKUP_YANG_AKAN_DIRESTORE.sql"

cmd.exe /d /c "`"$mysql`" -u root db_kasir_wisata < `"$backup`""
if ($LASTEXITCODE -ne 0) { throw "Restore gagal." }
```

Ganti nilai `PATH_BACKUP_YANG_AKAN_DIRESTORE.sql` dengan path file backup yang benar.

## 8. Ketentuan integrasi LAN

1. Database tetap berada pada laptop/server kelompok pemilik aplikasi.
2. Sistem kelompok lain mengakses layanan melalui REST API HTTP/JSON, bukan koneksi langsung ke MySQL.
3. Gunakan alamat IP LAN laptop server dan port Apache yang disepakati.
4. Jangan menggunakan `localhost` pada konfigurasi klien kelompok lain; `localhost` menunjuk perangkat klien itu sendiri.
5. Jangan membuka port MySQL ke jaringan kelompok lain.
6. Endpoint API harus memvalidasi input, autentikasi, otorisasi, dan format respons.
7. Dokumentasikan endpoint, metode HTTP, parameter, dan contoh JSON pada dokumentasi integrasi backend.

## 9. Tanggung jawab perubahan skema

- DBA mengelola definisi skema, constraint, migrasi, backup, dan dokumentasi database.
- Backend developer mengimplementasikan query, transaksi database, validasi bisnis, dan API.
- Perubahan kolom atau relasi harus dibahas bersama sebelum migrasi dibuat.
- Jangan mengubah nama kolom atau tabel secara sepihak setelah backend mulai menggunakannya.
- Setiap migrasi baru harus diuji pada database terpisah sebelum diterapkan ke database kerja bersama.

## 10. Batasan dan perhatian

- File backup tidak boleh dimasukkan ke repository.
- Jangan menyimpan password dalam bentuk teks biasa.
- Jangan mengisi akun admin dengan password default yang dibagikan di repository.
- Jangan menghapus data transaksi untuk memperbaiki masalah tanpa persetujuan penanggung jawab.
- Operasi penjualan, pengurangan stok, dan penerbitan tiket harus konsisten dalam transaksi database.
- Database pengujian harus dipisahkan dari database operasional.

## 11. Status serah terima

Struktur database versi awal telah berhasil diuji melalui pembangunan database pengujian dari migrasi 000 dan 001. Hasil uji yang tercatat adalah 8 tabel, 10 foreign key, dan 15 CHECK constraint.

Dokumentasi ERD: `docs/ERD.md`.

Dokumentasi struktur: `docs/DATABASE_DOCUMENTATION.md`.
## 12. Migration pengunjung

### 12.1 File migration

Migration pengunjung tersedia pada:

`database/002_add_visitors.sql`

Migration ini melakukan:
1. Membuat tabel `visitors`.
2. Menambahkan kolom nullable `visitor_id` pada tabel `sales`.
3. Menambahkan kolom nullable `visitor_name` sebagai snapshot nama pengunjung.
4. Menambahkan indeks `idx_sales_visitor_id`.
5. Menambahkan foreign key `fk_sales_visitor` dengan aturan `ON DELETE SET NULL` dan `ON UPDATE CASCADE`.

### 12.2 Urutan penerapan

Pastikan migration sebelumnya sudah diterapkan sebelum menjalankan migration 002.

Urutan migration:

| Urutan | File | Keterangan |
|---|---|---|
| 1 | `000_create_core_tables.sql` | Membuat tabel inti |
| 2 | `001_add_transaction_details.sql` | Menambahkan detail transaksi, tiket, dan pergerakan stok |
| 3 | `002_add_visitors.sql` | Menambahkan pengelolaan pengunjung |

Migration 002 menggunakan perintah ALTER TABLE yang tidak boleh dijalankan ulang pada database yang sudah berhasil menerapkannya.

Sebelum penerapan pada database aktif:
- Pastikan backup database terbaru tersedia.
- Periksa status migration yang sudah diterapkan.
- Pastikan tidak ada perubahan struktur yang bertentangan.
- Jadwalkan penerapan bersama backend developer.

### 12.3 Hasil pengujian database validasi

Migration 002 telah berhasil diuji pada database:

`db_kasir_wisata_validation_20261130`

Hasil verifikasi:
- Total tabel: 9.
- Total foreign key: 11.
- Total CHECK constraint: 15.
- Tabel `visitors` tersedia.
- Kolom `sales.visitor_id` tersedia dan nullable.
- Kolom `sales.visitor_name` tersedia dan nullable.
- Foreign key `fk_sales_visitor` tersedia.

### 12.4 Status database aktif

Database aktif `db_kasir_wisata` belum menerapkan migration 002 pada tahap dokumentasi ini.

Penerapan migration ke database aktif harus dilakukan setelah ada persetujuan dan koordinasi dengan tim backend.

Jangan menjalankan migration 002 berulang kali karena operasi ALTER TABLE dapat gagal jika kolom, indeks, atau constraint sudah tersedia.
