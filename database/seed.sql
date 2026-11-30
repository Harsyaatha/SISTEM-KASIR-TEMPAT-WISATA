SET NAMES utf8mb4;

-- =========================================================
-- SEED DATA: DATA REFERENSI AWAL
-- Project: SISTEM KASIR WISATA
--
-- Aman dijalankan berulang kali:
-- INSERT IGNORE tidak menimpa kategori yang sudah ada.
--
-- Tidak membuat akun pengguna, produk, atau harga tiket.
-- Data tersebut harus ditentukan oleh pengelola sistem.
-- =========================================================

INSERT IGNORE INTO product_categories (category_name, description)
VALUES
    ('Makanan', 'Kategori produk makanan yang dijual di area wisata.'),
    ('Minuman', 'Kategori produk minuman yang dijual di area wisata.'),
    ('Souvenir', 'Kategori produk cendera mata dan oleh-oleh.');

SELECT id, category_name, description
FROM product_categories
ORDER BY id;