SET NAMES utf8mb4;

-- =========================================================
-- MIGRATION 001: DETAIL TRANSAKSI DAN PENGELOLAAN TIKET/STOK
-- Database: db_kasir_wisata
-- Target: MariaDB 10.11+
-- Existing tables are preserved.
-- =========================================================

CREATE TABLE IF NOT EXISTS sale_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    sale_id BIGINT UNSIGNED NOT NULL,
    item_type ENUM('TICKET','PRODUCT') NOT NULL,
    product_id BIGINT UNSIGNED DEFAULT NULL,
    ticket_type_id BIGINT UNSIGNED DEFAULT NULL,
    item_code VARCHAR(40) NOT NULL,
    item_name VARCHAR(120) NOT NULL,
    unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
    quantity DECIMAL(12,3) NOT NULL,
    unit_price DECIMAL(14,2) NOT NULL,
    discount_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    line_total DECIMAL(14,2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_sale_items_sale (sale_id),
    KEY idx_sale_items_product (product_id),
    KEY idx_sale_items_ticket (ticket_type_id),
    KEY idx_sale_items_type (item_type),

    CONSTRAINT fk_sale_items_sale
        FOREIGN KEY (sale_id) REFERENCES sales(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_sale_items_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_sale_items_ticket
        FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT chk_sale_items_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_sale_items_price
        CHECK (unit_price >= 0 AND discount_amount >= 0),

    CONSTRAINT chk_sale_items_discount
        CHECK (discount_amount <= quantity * unit_price),

    CONSTRAINT chk_sale_items_total
        CHECK (line_total = (quantity * unit_price) - discount_amount)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS issued_tickets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    sale_item_id BIGINT UNSIGNED NOT NULL,
    ticket_code VARCHAR(60) NOT NULL,
    status ENUM('VALID','USED','CANCELLED','REFUNDED')
        NOT NULL DEFAULT 'VALID',
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    used_at DATETIME DEFAULT NULL,
    used_by BIGINT UNSIGNED DEFAULT NULL,
    notes VARCHAR(255) DEFAULT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uq_issued_tickets_code (ticket_code),
    KEY idx_issued_tickets_sale_item (sale_item_id),
    KEY idx_issued_tickets_status (status),
    KEY idx_issued_tickets_used_by (used_by),

    CONSTRAINT fk_issued_tickets_sale_item
        FOREIGN KEY (sale_item_id) REFERENCES sale_items(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_issued_tickets_user
        FOREIGN KEY (used_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS stock_movements (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id BIGINT UNSIGNED NOT NULL,
    sale_item_id BIGINT UNSIGNED DEFAULT NULL,
    movement_type ENUM('IN','OUT','ADJUSTMENT','RETURN') NOT NULL,
    quantity_change DECIMAL(12,3) NOT NULL,
    quantity_before DECIMAL(12,3) NOT NULL,
    quantity_after DECIMAL(12,3) NOT NULL,
    reference_number VARCHAR(60) DEFAULT NULL,
    notes VARCHAR(255) DEFAULT NULL,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_stock_product_date (product_id, created_at),
    KEY idx_stock_sale_item (sale_item_id),
    KEY idx_stock_movement_type (movement_type),
    KEY idx_stock_created_by (created_by),

    CONSTRAINT fk_stock_movements_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    CONSTRAINT fk_stock_movements_sale_item
        FOREIGN KEY (sale_item_id) REFERENCES sale_items(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT fk_stock_movements_user
        FOREIGN KEY (created_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,

    CONSTRAINT chk_stock_quantity_change
        CHECK (quantity_change <> 0),

    CONSTRAINT chk_stock_quantity_before
        CHECK (quantity_before >= 0),

    CONSTRAINT chk_stock_quantity_after
        CHECK (quantity_after >= 0),

    CONSTRAINT chk_stock_quantity_balance
        CHECK (quantity_after = quantity_before + quantity_change),

    CONSTRAINT chk_stock_movement_direction
        CHECK (
            (movement_type = 'IN' AND quantity_change > 0)
            OR (movement_type = 'OUT' AND quantity_change < 0)
            OR (movement_type = 'RETURN' AND quantity_change > 0)
            OR (movement_type = 'ADJUSTMENT')
        )

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- End of migration 001.
