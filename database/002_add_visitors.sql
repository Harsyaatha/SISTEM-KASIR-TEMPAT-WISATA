-- Migration 002: Visitor Management
-- Project: SISTEM KASIR WISATA
-- MariaDB 10.11+
--
-- Adds visitor profiles and links sales to visitors.
-- visitor_id is nullable to preserve compatibility with historical sales.
-- visitor_name stores a snapshot of the visitor name at transaction time.

CREATE TABLE IF NOT EXISTS visitors (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    visitor_code VARCHAR(40) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    identity_number VARCHAR(50) DEFAULT NULL,
    phone VARCHAR(25) DEFAULT NULL,
    address VARCHAR(255) DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_visitors_visitor_code (visitor_code),
    KEY idx_visitors_full_name (full_name),
    KEY idx_visitors_identity_number (identity_number)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

ALTER TABLE sales
    ADD COLUMN visitor_id BIGINT UNSIGNED NULL AFTER cashier_id,
    ADD COLUMN visitor_name VARCHAR(100) DEFAULT NULL AFTER visitor_id,
    ADD KEY idx_sales_visitor_id (visitor_id),
    ADD CONSTRAINT fk_sales_visitor
        FOREIGN KEY (visitor_id)
        REFERENCES visitors(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL;