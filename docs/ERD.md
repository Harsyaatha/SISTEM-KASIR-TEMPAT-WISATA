# Entity Relationship Diagram — SISTEM KASIR WISATA

## Diagram

```mermaid
erDiagram
    USERS ||--o{ SALES : processes
    USERS o|--o{ ISSUED_TICKETS : validates
    USERS o|--o{ STOCK_MOVEMENTS : records

    PRODUCT_CATEGORIES o|--o{ PRODUCTS : groups
    PRODUCTS o|--o{ SALE_ITEMS : sold_as
    TICKET_TYPES o|--o{ SALE_ITEMS : sold_as

    VISITORS o|--o{ SALES : registers
    SALES ||--o{ SALE_ITEMS : contains
    SALE_ITEMS ||--o{ ISSUED_TICKETS : generates
    PRODUCTS ||--o{ STOCK_MOVEMENTS : tracks
    SALE_ITEMS o|--o{ STOCK_MOVEMENTS : references

    USERS {
        bigint id PK
        varchar full_name
        varchar username UK
        varchar password_hash
        enum role
        tinyint is_active
    }

    TICKET_TYPES {
        bigint id PK
        varchar ticket_code UK
        varchar ticket_name
        decimal price
        tinyint is_active
    }

    PRODUCT_CATEGORIES {
        bigint id PK
        varchar category_name UK
        varchar description
    }

    PRODUCTS {
        bigint id PK
        bigint category_id FK
        varchar product_code UK
        varchar product_name
        decimal purchase_price
        decimal selling_price
        int stock_quantity
        int minimum_stock
        tinyint is_active
    }

    VISITORS {
        bigint id PK
        varchar visitor_code UK
        varchar full_name
        varchar identity_number
        varchar phone
        varchar address
        tinyint is_active
    }

    SALES {
        bigint id PK
        varchar invoice_number UK
        bigint cashier_id FK
        bigint visitor_id FK
        varchar visitor_name
        enum transaction_type
        datetime transaction_date
        decimal subtotal
        decimal discount
        decimal grand_total
        decimal amount_paid
        decimal change_amount
        enum payment_method
        enum status
    }

    SALE_ITEMS {
        bigint id PK
        bigint sale_id FK
        enum item_type
        bigint product_id FK
        bigint ticket_type_id FK
        varchar item_code
        varchar item_name
        decimal quantity
        decimal unit_price
        decimal discount_amount
        decimal line_total
    }

    ISSUED_TICKETS {
        bigint id PK
        bigint sale_item_id FK
        varchar ticket_code UK
        enum status
        datetime issued_at
        datetime used_at
        bigint used_by FK
    }

    STOCK_MOVEMENTS {
        bigint id PK
        bigint product_id FK
        bigint sale_item_id FK
        enum movement_type
        decimal quantity_change
        decimal quantity_before
        decimal quantity_after
        bigint created_by FK
    }
```

## Penjelasan relasi

1. `users` ke `sales`: satu kasir dapat memproses banyak transaksi.
2. `sales` ke `sale_items`: satu transaksi memiliki satu atau lebih detail item.
3. `product_categories` ke `products`: satu kategori dapat mengelompokkan banyak produk. Kategori produk boleh kosong.
4. `products` ke `sale_items`: produk dapat muncul pada banyak detail transaksi.
5. `ticket_types` ke `sale_items`: jenis tiket dapat muncul pada banyak detail transaksi.
6. `sale_items` ke `issued_tickets`: satu detail penjualan tiket dapat menghasilkan beberapa tiket individual.
7. `products` ke `stock_movements`: setiap produk dapat memiliki riwayat perubahan stok.
8. `sale_items` ke `stock_movements`: pergerakan stok dapat dikaitkan dengan detail transaksi.
9. `users` ke `issued_tickets`: pengguna dapat tercatat sebagai petugas yang memvalidasi tiket.
10. `users` ke `stock_movements`: pengguna dapat tercatat sebagai pembuat catatan pergerakan stok.

## Catatan integritas

- Relasi `sale_items.product_id` dan `sale_items.ticket_type_id` bersifat opsional sesuai jenis item.
- Aturan bahwa item PRODUCT wajib memiliki `product_id` saja, sedangkan item TICKET wajib memiliki `ticket_type_id` saja, harus divalidasi backend.
- Kuantitas tiket harus berupa bilangan bulat. Validasi dilakukan backend.
- Diagram menunjukkan relasi konseptual; detail aksi ON DELETE dan ON UPDATE mengikuti definisi constraint pada file migrasi.

## Relasi pengunjung dan transaksi

11. `visitors` ke `sales`: satu profil pengunjung dapat terhubung dengan banyak transaksi. Setiap transaksi dapat memiliki paling banyak satu pengunjung terdaftar.
12. `sales.visitor_id` mengacu ke `visitors.id`. Kolom ini nullable untuk kompatibilitas data transaksi lama.
13. `sales.visitor_name` menyimpan snapshot nama pengunjung saat transaksi dibuat. Snapshot ini tidak berubah ketika nama profil pengunjung diperbarui.
14. Jika profil pengunjung dihapus, `sales.visitor_id` menjadi NULL melalui `ON DELETE SET NULL`. Riwayat transaksi dan snapshot nama tetap tersimpan.