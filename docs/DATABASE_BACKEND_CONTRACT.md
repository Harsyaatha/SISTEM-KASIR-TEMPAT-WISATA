# DATABASE-BACKEND INTEGRATION CONTRACT
## SISTEM KASIR WISATA

**Dokumen:** Kontrak Integrasi DBA dan Backend Developer
**Pemilik database:** Mufid (Database Administrator)
**Penanggung jawab backend:** Fatir (Backend Developer)
**Database:** `db_kasir_wisata`
**DBMS:** MariaDB 10.11 / MySQL kompatibel
**Backend:** PHP + PDO
**Komunikasi:** REST API + JSON melalui jaringan LAN

---

## 1. Tujuan

Dokumen ini menetapkan aturan integrasi antara database dan backend agar implementasi PHP menggunakan struktur tabel, relasi, tipe data, dan aturan transaksi yang konsisten.

Dokumen ini melengkapi:
- `database/000_create_core_tables.sql`
- `database/001_add_transaction_details.sql`
- `database/seed.sql`
- `docs/DATABASE_DOCUMENTATION.md`
- `docs/ERD.md`
- `docs/DBA_HANDOFF.md`

Perubahan struktur database harus dikoordinasikan dengan DBA dan dicatat sebagai migration SQL baru. Backend tidak boleh mengubah struktur database secara diam-diam.

## 2. Struktur Database

Database utama: `db_kasir_wisata`

| Tabel | Tanggung jawab |
|---|---|
| `users` | Akun admin, kasir, dan manajer |
| `ticket_types` | Master jenis tiket wisata |
| `product_categories` | Kategori produk |
| `products` | Master produk dan jumlah stok |
| `sales` | Header transaksi penjualan |
| `sale_items` | Rincian tiket dan produk dalam transaksi |
| `issued_tickets` | Tiket yang diterbitkan dari penjualan |
| `stock_movements` | Riwayat perubahan stok produk |

Backend wajib menggunakan nama tabel dan kolom sesuai migration. Jangan membuat tabel duplikat untuk fungsi yang sudah tersedia.

## 3. Konfigurasi Koneksi PHP

Gunakan PDO dengan konfigurasi terpusat. Jangan menulis konfigurasi database berulang kali pada setiap model atau controller.

Contoh konfigurasi lokal XAMPP:

```php
<?php

$host = '127.0.0.1';
$dbname = 'db_kasir_wisata';
$username = 'root';
$password = '';

$dsn = "mysql:host={$host};dbname={$dbname};charset=utf8mb4";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

$pdo = new PDO($dsn, $username, $password, $options);
```

Ketentuan:
- Sesuaikan username dan password dengan konfigurasi XAMPP masing-masing.
- Kredensial produksi atau demonstrasi LAN tidak boleh di-hardcode ke repository.
- Simpan konfigurasi rahasia di file lokal yang tidak di-commit.
- Gunakan `utf8mb4`.
- Gunakan prepared statements untuk seluruh input SQL dari pengguna.
- Jangan mengirim kredensial database kepada frontend.

## 4. Aturan Penyimpanan Penjualan

Setiap transaksi memiliki satu record pada `sales`.

Rincian setiap tiket atau produk disimpan pada `sale_items`.

Pemetaan:

| Informasi | Tabel |
|---|---|
| Nomor invoice, kasir, tanggal, pembayaran | `sales` |
| Jenis barang/tiket, kuantitas, harga, subtotal baris | `sale_items` |
| Tiket yang diterbitkan | `issued_tickets` |
| Pengurangan atau penyesuaian stok | `stock_movements` |

Nilai `sales.transaction_type`:
- `TICKET`: transaksi tiket saja.
- `PRODUCT`: transaksi produk saja.
- `MIXED`: transaksi tiket dan produk.

Nilai `sales.status`:
- `PAID`
- `CANCELLED`
- `REFUNDED`

Backend harus memastikan nilai subtotal, diskon, total, pembayaran, dan kembalian konsisten.

Rumus:
- Subtotal = jumlah seluruh `sale_items.line_total`.
- Grand total = subtotal - diskon transaksi.
- Kembalian = jumlah pembayaran - grand total.

Semua nilai uang disimpan menggunakan DECIMAL, bukan FLOAT atau DOUBLE.

Perhitungan dan pembulatan uang harus konsisten hingga dua angka desimal.

## 5. Aturan Referensi SALE_ITEMS

Kolom `sale_items.item_type` menentukan jenis item:

| item_type | product_id | ticket_type_id |
|---|---|---|
| `PRODUCT` | Wajib diisi | Harus NULL |
| `TICKET` | Harus NULL | Wajib diisi |

Pemeriksaan ini wajib dilakukan oleh backend karena constraint referensi kombinasi tersebut tidak dipasang pada database akibat keterbatasan MariaDB.

Aturan tambahan:
- `sale_id` wajib mengacu pada transaksi yang valid.
- `quantity` harus lebih besar dari nol.
- Harga dan diskon tidak boleh negatif.
- `discount_amount` tidak boleh melebihi nilai kotor baris.
- `line_total` harus sama dengan `quantity * unit_price - discount_amount`.
- Nama item, kode item, unit, dan harga disimpan sebagai snapshot pada saat penjualan.

Kuantitas tiket harus berupa bilangan bulat positif.

## 6. Alur Transaksi Penjualan Produk

Operasi penjualan produk dan pengurangan stok wajib berada dalam satu transaksi database.

Urutan yang direkomendasikan:

1. Validasi identitas kasir dan data produk.
2. Mulai transaksi menggunakan PDO.
3. Ambil data produk dan kunci record stok menggunakan `SELECT ... FOR UPDATE`.
4. Pastikan produk aktif dan stok mencukupi.
5. Buat header pada `sales`.
6. Buat rincian produk pada `sale_items`.
7. Kurangi `products.stock_quantity`.
8. Buat record `stock_movements` dengan tipe `OUT`.
9. Pastikan nilai stok sesudah perubahan sama dengan stok sebelum dikurangi kuantitas.
10. Commit transaksi jika semua operasi berhasil.

Jika satu operasi gagal, lakukan rollback.

Jangan mengurangi stok di luar transaksi yang menyimpan penjualan. Jangan mengurangi stok dua kali untuk satu item penjualan.

### Batasan tipe stok

Saat ini `products.stock_quantity` bertipe INT, sedangkan `sale_items.quantity` dan nilai kuantitas pada `stock_movements` bertipe DECIMAL(12,3).

Untuk menjaga konsistensi:
- Penjualan produk yang mengurangi stok wajib menggunakan kuantitas bilangan bulat.
- Backend harus menolak kuantitas pecahan untuk produk stok pada skema saat ini.
- Jika dibutuhkan penjualan kilogram, liter, atau satuan pecahan lainnya, DBA harus menyiapkan migration untuk mengubah tipe stok sebelum fitur tersebut diaktifkan.

## 7. Alur Penjualan dan Penerbitan Tiket

Penjualan tiket wajib menghasilkan rincian pada `sale_items`.

Untuk setiap item tiket:
1. Pastikan `ticket_type_id` valid dan jenis tiket aktif.
2. Pastikan kuantitas merupakan bilangan bulat positif.
3. Simpan transaksi pada `sales`.
4. Simpan rincian tiket pada `sale_items`.
5. Terbitkan tiket ke `issued_tickets`.
6. Commit seluruh operasi secara bersamaan.

Jumlah tiket yang diterbitkan harus sama dengan kuantitas tiket pada `sale_items`.

Setiap `issued_tickets.ticket_code` wajib unik.

Status tiket:
- `VALID`: tiket dapat digunakan.
- `USED`: tiket telah digunakan.
- `CANCELLED`: tiket dibatalkan.
- `REFUNDED`: tiket dikembalikan dan tidak dapat digunakan.

Penggunaan tiket harus memvalidasi bahwa tiket masih berstatus `VALID`. Proses validasi harus mencegah tiket yang sama digunakan lebih dari sekali.

Kolom `used_by` dapat NULL jika identitas petugas tidak tersedia, sesuai definisi foreign key.

## 8. Aturan Stock Movements

Setiap perubahan stok harus dicatat di `stock_movements`.

| movement_type | Makna |
|---|---|
| `IN` | Stok masuk |
| `OUT` | Stok keluar |
| `ADJUSTMENT` | Koreksi stok |
| `RETURN` | Pengembalian stok |

Ketentuan:
- `quantity_change` tidak boleh nol.
- `quantity_before` dan `quantity_after` tidak boleh negatif.
- `quantity_after` harus sama dengan `quantity_before + quantity_change`.
- Perubahan stok harus konsisten dengan perubahan `products.stock_quantity`.
- Penjualan produk menggunakan movement `OUT` dengan perubahan kuantitas negatif.
- Penambahan stok menggunakan nilai perubahan positif.
- `sale_item_id` boleh NULL untuk pergerakan stok yang bukan berasal dari penjualan.
- `created_by` boleh NULL sesuai definisi foreign key.

Jangan menghapus riwayat pergerakan stok hanya untuk memperbaiki angka stok. Gunakan transaksi koreksi yang tercatat.

## 9. Pembatalan dan Pengembalian

Pembatalan dan pengembalian harus menggunakan transaksi database.

Untuk pembatalan atau refund yang memengaruhi stok:
- Validasi status transaksi.
- Cegah pembatalan atau refund berulang.
- Ubah status transaksi sesuai proses bisnis.
- Kembalikan stok produk jika memang barang dikembalikan dan layak masuk stok.
- Catat perubahan stok dengan movement `RETURN`.
- Ubah status tiket terkait menjadi `CANCELLED` atau `REFUNDED`.
- Pastikan seluruh perubahan berhasil sebelum commit.

Kebijakan pengembalian uang, kondisi barang, dan otorisasi pembatalan harus disepakati dengan Project Leader dan Backend Developer.

## 10. Konsistensi dan Keamanan

Backend wajib:
- Menggunakan prepared statements.
- Menggunakan transaksi PDO untuk operasi multi-tabel.
- Menangani exception dan melakukan rollback.
- Memvalidasi role dan status akun pengguna.
- Memverifikasi input di sisi server, bukan hanya frontend.
- Tidak mempercayai harga atau total yang dikirim frontend.
- Mengambil harga produk dan tiket dari database.
- Menghindari penghapusan permanen transaksi yang sudah tercatat.
- Menggunakan HTTPS jika infrastruktur memungkinkan; untuk demonstrasi LAN, batasi akses jaringan sesuai kebutuhan.
- Tidak membuka port MySQL ke jaringan kelompok.

Database hanya diakses oleh backend pada komputer server. Sistem kelompok lain berkomunikasi melalui REST API menggunakan alamat IP LAN server, bukan koneksi MySQL langsung.

## 11. Kontrak REST API yang Direkomendasikan

Endpoint berikut merupakan usulan kontrak awal. Implementasi dan penamaan akhir harus dikoordinasikan dengan Backend Developer dan Project Leader.

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/login` | Login pengguna |
| GET | `/api/products` | Daftar produk |
| GET | `/api/ticket-types` | Daftar jenis tiket |
| POST | `/api/sales` | Membuat transaksi |
| GET | `/api/sales/{id}` | Detail transaksi |
| GET | `/api/sales/{id}/tickets` | Tiket dari transaksi |
| POST | `/api/tickets/validate` | Validasi penggunaan tiket |
| GET | `/api/stock` | Informasi stok |
| GET | `/api/stock/movements` | Riwayat pergerakan stok |

Contoh payload penjualan yang diusulkan:

```json
{
  "transaction_type": "MIXED",
  "payment_method": "CASH",
  "amount_paid": 100000,
  "discount": 0,
  "items": [
    {
      "item_type": "PRODUCT",
      "product_id": 1,
      "quantity": 2
    },
    {
      "item_type": "TICKET",
      "ticket_type_id": 1,
      "quantity": 2
    }
  ]
}
```

Harga, nama item, subtotal, grand total, dan kembalian harus dihitung ulang oleh backend berdasarkan database. Jangan menerima nilai harga dari frontend sebagai sumber kebenaran.

Contoh respons sukses yang diusulkan:

```json
{
  "success": true,
  "message": "Transaksi berhasil",
  "data": {
    "invoice_number": "INV-20261130-0001",
    "grand_total": 50000,
    "amount_paid": 100000,
    "change_amount": 50000,
    "issued_tickets": []
  }
}
```

Format di atas adalah rancangan integrasi, bukan endpoint yang sudah tersedia.

## 12. Catatan Idempotensi

`invoice_number` memiliki unique constraint.

Backend wajib menghasilkan nomor invoice yang unik dan menangani kemungkinan duplikasi.

Skema saat ini belum menyediakan kolom khusus untuk idempotency key permintaan API. Jika dibutuhkan perlindungan terhadap pengiriman ulang request akibat timeout atau retry jaringan, DBA dan Backend Developer perlu menyepakati migration tambahan.

Jangan menganggap retry request otomatis aman hanya karena `invoice_number` unik.

## 13. Validasi Integrasi Minimum

Sebelum dinyatakan selesai, lakukan pengujian berikut:

| No. | Skenario | Hasil yang diharapkan |
|---|---|---|
| 1 | Koneksi PHP ke MariaDB | Berhasil |
| 2 | Login dengan akun valid | Berhasil |
| 3 | Login dengan password salah | Ditolak |
| 4 | Mengambil daftar produk | Data sesuai database |
| 5 | Mengambil jenis tiket | Data sesuai database |
| 6 | Penjualan produk dengan stok cukup | Transaksi dan stok konsisten |
| 7 | Penjualan produk dengan stok kurang | Ditolak tanpa perubahan data |
| 8 | Penjualan tiket | Tiket diterbitkan sesuai kuantitas |
| 9 | Penjualan campuran | Produk dan tiket tersimpan konsisten |
| 10 | Kegagalan saat proses transaksi | Seluruh perubahan di-rollback |
| 11 | Penjualan dengan item referensi tidak sesuai | Ditolak |
| 12 | Penggunaan tiket valid | Status berubah menjadi USED |
| 13 | Penggunaan tiket yang sudah USED | Ditolak |
| 14 | Pembatalan transaksi | Status dan stok konsisten |
| 15 | Dua permintaan bersamaan untuk stok terbatas | Tidak terjadi overselling |

Pengujian harus menggunakan database pengujian, bukan data transaksi produksi atau database anggota kelompok lain.

## 14. Tanggung Jawab dan Koordinasi

**Database Administrator (Mufid):**
- Menjaga struktur database dan migration.
- Menjaga ERD dan dokumentasi database.
- Memeriksa integritas relasi dan constraint.
- Menyetujui perubahan skema.
- Menyediakan database pengujian dan hasil validasi.

**Backend Developer (Fatir):**
- Membuat konfigurasi koneksi PHP.
- Mengimplementasikan model, controller, dan routes.
- Mengimplementasikan REST API.
- Menjamin transaksi, validasi, keamanan, dan rollback.
- Menjalankan pengujian integrasi backend.

**Project Leader (Harsa):**
- Menyetujui kebutuhan dan ruang lingkup bisnis.
- Menyelesaikan keputusan yang memengaruhi kontrak sistem.
- Mengkoordinasikan integrasi antaranggota.

## 15. Kriteria Penerimaan DBA

Paket database dapat dinyatakan siap diserahkan apabila:
- Migration 000 dan 001 berhasil dijalankan.
- Delapan tabel tersedia.
- Foreign key dan CHECK constraint sesuai dokumentasi.
- Seed dapat dijalankan berulang tanpa duplikasi kategori.
- ERD dan dokumentasi sesuai skema.
- Backup dan prosedur restore terdokumentasi.
- Backend Developer menerima kontrak integrasi ini.

Penerimaan integrasi backend baru dapat dinyatakan selesai setelah pengujian API dan transaksi nyata lulus.

---

**Status dokumen:** Kontrak integrasi awal untuk koordinasi DBA dan Backend Developer.
**Catatan:** Perubahan skema atau keputusan bisnis harus dicatat melalui koordinasi tim dan migration baru.
## 16. Integrasi Data Pengunjung

### 16.1 Tujuan

Modul pengunjung digunakan untuk mengelola profil pengunjung wisata dan menghubungkannya dengan transaksi penjualan.

Data master disimpan pada tabel `visitors`. Hubungan transaksi menggunakan `sales.visitor_id` dan snapshot nama menggunakan `sales.visitor_name`.

### 16.2 Endpoint API

Seluruh endpoint menggunakan prefix `/api`.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/visitors` | Menampilkan daftar pengunjung |
| POST | `/api/visitors` | Menambahkan pengunjung |
| GET | `/api/visitors/{id}` | Mengambil detail pengunjung |
| PUT | `/api/visitors/{id}` | Memperbarui data pengunjung |
| PATCH | `/api/visitors/{id}/status` | Mengubah status aktif |

Daftar pengunjung sebaiknya mendukung pencarian berdasarkan nama atau kode pengunjung serta pagination.

### 16.3 Request menambahkan pengunjung

Contoh request:

```json
{
  "visitor_code": "PGJ-000001",
  "full_name": "Budi Santoso",
  "identity_number": "3500012345678901",
  "phone": "081234567890",
  "address": "Madiun"
}
```

Ketentuan:
1. `visitor_code` wajib diisi dan unik.
2. `full_name` wajib diisi.
3. `identity_number`, `phone`, dan `address` bersifat opsional.
4. Backend menetapkan `is_active` dengan nilai default 1.
5. Backend melakukan validasi input.

### 16.4 Contoh request transaksi dengan pengunjung

```json
{
  "transaction_type": "PRODUCT",
  "visitor_id": 1,
  "payment_method": "CASH",
  "amount_paid": 50000,
  "items": [
    {
      "item_type": "PRODUCT",
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

`visitor_id` boleh tidak dikirim atau bernilai NULL apabila transaksi tidak menggunakan profil pengunjung terdaftar.

Klien tidak boleh menentukan `visitor_name` sebagai sumber data yang dipercaya.

### 16.5 Aturan backend untuk transaksi

1. Backend memeriksa keberadaan `visitor_id`.
2. Backend memastikan pengunjung berstatus aktif.
3. Backend mengambil `full_name` dari tabel `visitors`.
4. Backend menyimpan ID ke `sales.visitor_id`.
5. Backend menyimpan nama hasil pembacaan database ke `sales.visitor_name`.
6. Penyimpanan transaksi dan detailnya dilakukan menggunakan transaksi database.

Jika pengunjung tidak ditemukan atau tidak aktif, backend menolak transaksi.

Jika salah satu proses penyimpanan gagal, seluruh perubahan harus dibatalkan menggunakan rollback.

### 16.6 Perubahan dan penghapusan pengunjung

- Perubahan profil hanya memengaruhi tabel `visitors`.
- Perubahan nama tidak boleh mengubah snapshot transaksi terdahulu.
- Pengunjung yang memiliki riwayat transaksi sebaiknya dinonaktifkan daripada dihapus.
- Jika dihapus, `sales.visitor_id` menjadi NULL melalui `ON DELETE SET NULL`, tanpa menghapus riwayat transaksi.

### 16.7 Format respons API

Contoh respons berhasil:

```json
{
  "success": true,
  "message": "Data pengunjung berhasil disimpan",
  "data": {
    "id": 1,
    "visitor_code": "PGJ-000001",
    "full_name": "Budi Santoso",
    "is_active": 1
  }
}
```

Contoh respons gagal:

```json
{
  "success": false,
  "message": "Pengunjung tidak ditemukan atau tidak aktif",
  "data": null
}
```

Gunakan HTTP status yang sesuai:
- `200 OK`: permintaan berhasil.
- `201 Created`: data baru berhasil dibuat.
- `400 Bad Request`: input tidak valid.
- `404 Not Found`: data tidak ditemukan.
- `409 Conflict`: kode pengunjung sudah digunakan.
- `500 Internal Server Error`: kegagalan server.

### 16.8 Hak akses

Endpoint harus mengikuti autentikasi dan otorisasi sistem.

- ADMIN: mengelola data pengunjung.
- MANAGER: melihat dan mengelola sesuai kebijakan sistem.
- CASHIER: melihat dan memilih pengunjung ketika membuat transaksi.

Backend wajib memeriksa hak akses. Menyembunyikan tombol pada frontend bukan pengganti otorisasi backend.

### 16.9 Kriteria penerimaan

1. Pengunjung baru dapat ditambahkan dengan kode unik.
2. Kode duplikat ditolak.
3. Daftar dan detail pengunjung dapat ditampilkan.
4. Data pengunjung dapat diperbarui.
5. Status aktif dapat diubah.
6. Pengunjung tidak aktif tidak dapat digunakan pada transaksi baru.
7. Transaksi menyimpan `visitor_id` dan snapshot nama yang benar.
8. Transaksi tanpa pengunjung tetap dapat dibuat.
9. Perubahan nama master tidak mengubah snapshot transaksi lama.
10. Penghapusan pengunjung tidak menghapus transaksi lama.
11. Kegagalan penyimpanan transaksi menyebabkan rollback.
