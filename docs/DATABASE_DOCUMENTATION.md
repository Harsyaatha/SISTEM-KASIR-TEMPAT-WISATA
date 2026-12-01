# Dokumentasi Database — SISTEM KASIR WISATA

## 1. Informasi umum

| Properti | Keterangan |
|---|---|
| Nama database | `db_kasir_wisata` |
| DBMS | MariaDB 10.11+ |
| Storage engine | InnoDB |
| Character set | utf8mb4 |
| Collation | utf8mb4_unicode_ci |
| Jumlah tabel | 8 |
| Migration awal | `000_create_core_tables.sql` |
| Migration lanjutan | `001_add_transaction_details.sql` |

Database digunakan oleh aplikasi kasir wisata untuk mengelola pengguna, jenis tiket, produk, kategori produk, transaksi, detail transaksi, tiket yang diterbitkan, dan pergerakan stok.

## 2. Daftar tabel

| Tabel | Fungsi |
|---|---|
| `users` | Menyimpan akun admin, kasir, dan manajer. |
| `ticket_types` | Menyimpan jenis tiket dan harga tiket wisata. |
| `product_categories` | Menyimpan kategori produk. |
| `products` | Menyimpan data produk, harga, dan stok. |
| `sales` | Menyimpan transaksi utama. |
| `sale_items` | Menyimpan rincian item pada transaksi. |
| `issued_tickets` | Menyimpan tiket individual yang diterbitkan dan status validasinya. |
| `stock_movements` | Menyimpan riwayat perubahan stok produk. |

## 3. Struktur tabel

### 3.1 `users`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| full_name | VARCHAR(100) | Wajib |
| username | VARCHAR(50) | Wajib, unique |
| password_hash | VARCHAR(255) | Wajib, simpan hash password |
| role | ENUM | ADMIN, CASHIER, MANAGER; default CASHIER |
| is_active | TINYINT(1) | Default 1 |
| created_at | TIMESTAMP | Otomatis saat dibuat |
| updated_at | TIMESTAMP | Otomatis diperbarui |

### 3.2 `ticket_types`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| ticket_code | VARCHAR(30) | Wajib, unique |
| ticket_name | VARCHAR(100) | Wajib |
| description | VARCHAR(255) | Opsional |
| price | DECIMAL(14,2) | Default 0, CHECK >= 0 |
| is_active | TINYINT(1) | Default 1 |
| created_at | TIMESTAMP | Otomatis saat dibuat |
| updated_at | TIMESTAMP | Otomatis diperbarui |

### 3.3 `product_categories`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| category_name | VARCHAR(80) | Wajib, unique |
| description | VARCHAR(255) | Opsional |
| created_at | TIMESTAMP | Otomatis saat dibuat |

### 3.4 `products`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| category_id | BIGINT UNSIGNED | Foreign key, boleh NULL |
| product_code | VARCHAR(40) | Wajib, unique |
| product_name | VARCHAR(120) | Wajib, indexed |
| unit | VARCHAR(20) | Default pcs |
| purchase_price | DECIMAL(14,2) | Default 0, CHECK >= 0 |
| selling_price | DECIMAL(14,2) | Default 0, CHECK >= 0 |
| stock_quantity | INT | Default 0, CHECK >= 0 |
| minimum_stock | INT | Default 0, CHECK >= 0 |
| is_active | TINYINT(1) | Default 1 |
| created_at | TIMESTAMP | Otomatis saat dibuat |
| updated_at | TIMESTAMP | Otomatis diperbarui |

Relasi kategori: `products.category_id` mengacu ke `product_categories.id`. Jika kategori dihapus, `category_id` pada produk menjadi NULL.

### 3.5 `sales`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| invoice_number | VARCHAR(40) | Wajib, unique |
| cashier_id | BIGINT UNSIGNED | Wajib, FK ke users.id |
| transaction_type | ENUM | TICKET, PRODUCT, MIXED |
| transaction_date | DATETIME | Default waktu transaksi |
| subtotal | DECIMAL(14,2) | Default 0, tidak negatif |
| discount | DECIMAL(14,2) | Default 0, tidak negatif |
| grand_total | DECIMAL(14,2) | Default 0, tidak negatif |
| amount_paid | DECIMAL(14,2) | Default 0, tidak negatif |
| change_amount | DECIMAL(14,2) | Default 0, tidak negatif |
| payment_method | ENUM | CASH, QRIS, TRANSFER, DEBIT, OTHER |
| status | ENUM | PAID, CANCELLED, REFUNDED |
| notes | VARCHAR(255) | Opsional |
| created_at | TIMESTAMP | Otomatis saat dibuat |

### 3.6 `sale_items`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| sale_id | BIGINT UNSIGNED | Wajib, FK ke sales.id |
| item_type | ENUM | TICKET atau PRODUCT |
| product_id | BIGINT UNSIGNED | FK ke products.id, nullable |
| ticket_type_id | BIGINT UNSIGNED | FK ke ticket_types.id, nullable |
| item_code | VARCHAR(40) | Wajib |
| item_name | VARCHAR(120) | Wajib |
| unit | VARCHAR(20) | Default pcs |
| quantity | DECIMAL(12,3) | Wajib, harus > 0 |
| unit_price | DECIMAL(14,2) | Wajib, tidak negatif |
| discount_amount | DECIMAL(14,2) | Default 0, tidak negatif |
| line_total | DECIMAL(14,2) | Wajib |
| created_at | TIMESTAMP | Otomatis saat dibuat |

CHECK constraint memvalidasi kuantitas, harga, diskon, dan total baris. Kesesuaian `item_type` dengan kolom referensi harus divalidasi backend.

### 3.7 `issued_tickets`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| sale_item_id | BIGINT UNSIGNED | Wajib, FK ke sale_items.id |
| ticket_code | VARCHAR(60) | Kode tiket, wajib dan unique |
| status | ENUM | VALID, USED, CANCELLED, REFUNDED |
| issued_at | TIMESTAMP | Waktu penerbitan otomatis |
| used_at | DATETIME | Waktu penggunaan, nullable |
| used_by | BIGINT UNSIGNED | FK ke users.id, nullable |
| notes | VARCHAR(255) | Catatan, nullable |

`used_by` menjadi NULL jika pengguna yang tercatat dihapus.

### 3.8 `stock_movements`

| Kolom | Tipe | Ketentuan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary key, auto increment |
| product_id | BIGINT UNSIGNED | Wajib, FK ke products.id |
| sale_item_id | BIGINT UNSIGNED | FK ke sale_items.id, nullable |
| movement_type | ENUM | IN, OUT, ADJUSTMENT, RETURN |
| quantity_change | DECIMAL(12,3) | Tidak boleh nol |
| quantity_before | DECIMAL(12,3) | Tidak negatif |
| quantity_after | DECIMAL(12,3) | Tidak negatif |
| reference_number | VARCHAR(60) | Referensi, nullable |
| notes | VARCHAR(255) | Catatan, nullable |
| created_by | BIGINT UNSIGNED | FK ke users.id, nullable |
| created_at | TIMESTAMP | Otomatis saat dibuat |

CHECK constraint memastikan nilai perubahan stok tidak nol, stok awal dan akhir tidak negatif, keseimbangan stok benar, serta arah perubahan sesuai jenis pergerakan.

## 4. Relasi foreign key

| Tabel sumber | Kolom | Tabel tujuan | Kolom tujuan | Aturan khusus |
|---|---|---|---|---|
| products | category_id | product_categories | id | ON DELETE SET NULL, ON UPDATE CASCADE |
| sales | cashier_id | users | id | ON UPDATE CASCADE |
| sale_items | sale_id | sales | id | Mengikuti definisi migrasi |
| sale_items | product_id | products | id | Mengikuti definisi migrasi |
| sale_items | ticket_type_id | ticket_types | id | Mengikuti definisi migrasi |
| issued_tickets | sale_item_id | sale_items | id | Mengikuti definisi migrasi |
| issued_tickets | used_by | users | id | ON DELETE SET NULL |
| stock_movements | product_id | products | id | Mengikuti definisi migrasi |
| stock_movements | sale_item_id | sale_items | id | ON DELETE SET NULL |
| stock_movements | created_by | users | id | ON DELETE SET NULL |

## 5. CHECK constraint

Total CHECK constraint pada skema yang diuji adalah 15.

| Tabel | Constraint |
|---|---|
| ticket_types | chk_ticket_price |
| products | chk_product_purchase_price |
| products | chk_product_selling_price |
| products | chk_product_stock |
| products | chk_product_minimum_stock |
| sales | chk_sales_amounts |
| sale_items | chk_sale_items_discount |
| sale_items | chk_sale_items_price |
| sale_items | chk_sale_items_quantity |
| sale_items | chk_sale_items_total |
| stock_movements | CHECK arah pergerakan stok |
| stock_movements | CHECK stok akhir tidak negatif |
| stock_movements | CHECK keseimbangan stok |
| stock_movements | CHECK stok awal tidak negatif |
| stock_movements | CHECK perubahan stok tidak nol |

Nama constraint lengkap dan ekspresi aktual mengikuti file migration SQL.

## 6. Aturan bisnis yang wajib diterapkan backend

1. Jika `sale_items.item_type = 'PRODUCT'`, `product_id` wajib diisi dan `ticket_type_id` harus NULL.
2. Jika `sale_items.item_type = 'TICKET'`, `ticket_type_id` wajib diisi dan `product_id` harus NULL.
3. Kuantitas tiket wajib bilangan bulat positif.
4. Jumlah tiket yang diterbitkan harus sama dengan kuantitas tiket yang dibeli.
5. Penjualan produk harus mengurangi stok dan mencatat `stock_movements` dalam satu transaksi database.
6. Validasi stok dan pengurangan stok harus dilakukan secara aman agar dua transaksi bersamaan tidak menjual stok yang sama.
7. Perubahan transaksi, detail transaksi, tiket, dan stok harus konsisten. Gunakan transaksi database dan rollback jika salah satu operasi gagal.
8. Backend harus memvalidasi pembayaran, diskon, total transaksi, dan hak akses pengguna.
9. Transaksi yang dibatalkan atau direfund memerlukan kebijakan pengembalian stok dan status tiket yang konsisten.

## 7. Catatan implementasi

MariaDB yang digunakan pada pengembangan adalah 10.11.19. Beberapa aturan lintas kolom tidak dapat diterapkan sebagai CHECK pada skema ini dan sengaja divalidasi di backend. Jangan menghapus validasi tersebut hanya karena kolom sudah memiliki foreign key.

## 8. File database

- `database/000_create_core_tables.sql`: membuat lima tabel inti.
- `database/001_add_transaction_details.sql`: membuat tiga tabel detail transaksi, tiket, dan pergerakan stok.
- `database/seed.sql`: data referensi kategori awal.
- `database/tests/verify_schema.sql`: pemeriksaan metadata skema.
- `database/_backups/`: backup lokal yang tidak di-commit ke repository.
## 9. Pengelolaan data pengunjung

### 9.1 Tabel `visitors`

Tabel `visitors` menyimpan profil pengunjung yang dapat dikaitkan dengan transaksi penjualan.

| Kolom | Tipe data | Ketentuan | Keterangan |
|---|---|---|---|
| id | BIGINT UNSIGNED | Primary Key, Auto Increment | ID pengunjung |
| visitor_code | VARCHAR(40) | NOT NULL, UNIQUE | Kode pengunjung |
| full_name | VARCHAR(100) | NOT NULL | Nama lengkap |
| identity_number | VARCHAR(50) | NULL | Nomor identitas |
| phone | VARCHAR(25) | NULL | Nomor telepon |
| address | VARCHAR(255) | NULL | Alamat |
| is_active | TINYINT(1) | NOT NULL, DEFAULT 1 | Status aktif |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Waktu pembuatan |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | Waktu pembaruan |

Indeks:
- `uq_visitors_visitor_code`: memastikan kode pengunjung unik.
- `idx_visitors_full_name`: membantu pencarian berdasarkan nama.
- `idx_visitors_identity_number`: membantu pencarian berdasarkan nomor identitas.

Nomor identitas tidak dibuat UNIQUE karena aturan bisnis belum menetapkan bahwa seluruh pengunjung wajib memiliki nomor identitas yang unik.

### 9.2 Hubungan pengunjung dengan transaksi

Migration `002_add_visitors.sql` menambahkan dua kolom pada tabel `sales`:

| Kolom | Tipe data | Ketentuan | Keterangan |
|---|---|---|---|
| visitor_id | BIGINT UNSIGNED | NULL, Foreign Key | Referensi ke `visitors.id` |
| visitor_name | VARCHAR(100) | NULL | Snapshot nama pengunjung saat transaksi |

Foreign key `fk_sales_visitor` menggunakan:
- `ON UPDATE CASCADE`
- `ON DELETE SET NULL`

`visitor_id` boleh NULL agar transaksi lama dan transaksi tanpa profil pengunjung tetap dapat disimpan.

`visitor_name` berfungsi sebagai snapshot nama pada saat transaksi dibuat. Backend harus mengambil nama tersebut dari database berdasarkan `visitor_id`, bukan mempercayai nama yang dikirim langsung oleh klien.

### 9.3 Aturan pengelolaan data pengunjung

1. `visitor_code` harus unik.
2. `full_name` wajib diisi.
3. Pengunjung tidak aktif tidak boleh dipilih untuk transaksi baru.
4. Transaksi dengan pengunjung terdaftar harus menyimpan `visitor_id` dan snapshot `visitor_name`.
5. Transaksi tanpa pengunjung terdaftar boleh menyimpan kedua kolom tersebut sebagai NULL.
6. Perubahan nama profil pengunjung tidak boleh mengubah snapshot transaksi yang sudah tersimpan.
7. Penghapusan profil pengunjung tidak boleh menghapus riwayat transaksi.

### 9.4 Riwayat migration

| Migration | Perubahan |
|---|---|
| 000 | Membuat tabel inti sistem kasir wisata |
| 001 | Menambahkan detail transaksi, tiket terbit, dan pergerakan stok |
| 002 | Menambahkan tabel pengunjung dan hubungan pengunjung dengan transaksi |

Migration 002 telah diuji pada database validasi `db_kasir_wisata_validation_20261130`. Penerapan pada database aktif `db_kasir_wisata` masih menunggu persetujuan dan jadwal penerapan.