-- =========================================================
-- DATABASE SCHEMA VERIFICATION - MIGRATION 002
-- Target: db_kasir_wisata
-- MariaDB 10.11+
-- Read-only: hanya membaca information_schema.
-- =========================================================

SELECT
    'BASE TABLES' AS check_name,
    COUNT(*) AS actual_value,
    9 AS expected_value,
    IF(COUNT(*) = 9, 'PASS', 'FAIL') AS result
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_TYPE = 'BASE TABLE';

SELECT
    'FOREIGN KEYS' AS check_name,
    COUNT(*) AS actual_value,
    11 AS expected_value,
    IF(COUNT(*) = 11, 'PASS', 'FAIL') AS result
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = DATABASE()
  AND CONSTRAINT_TYPE = 'FOREIGN KEY';

SELECT
    'CHECK CONSTRAINTS' AS check_name,
    COUNT(*) AS actual_value,
    15 AS expected_value,
    IF(COUNT(*) = 15, 'PASS', 'FAIL') AS result
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = DATABASE()
  AND CONSTRAINT_TYPE = 'CHECK';

SELECT
    'VISITORS REQUIRED COLUMNS' AS check_name,
    COUNT(*) AS actual_value,
    9 AS expected_value,
    IF(COUNT(*) = 9, 'PASS', 'FAIL') AS result
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'visitors'
  AND COLUMN_NAME IN (
      'id', 'visitor_code', 'full_name',
      'identity_number', 'phone', 'address',
      'is_active', 'created_at', 'updated_at'
  );

SELECT
    'SALES VISITOR COLUMNS' AS check_name,
    COUNT(*) AS actual_value,
    2 AS expected_value,
    IF(COUNT(*) = 2, 'PASS', 'FAIL') AS result
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'sales'
  AND (
      (COLUMN_NAME = 'visitor_id' AND IS_NULLABLE = 'YES')
      OR
      (COLUMN_NAME = 'visitor_name' AND IS_NULLABLE = 'YES')
  );

SELECT
    'VISITOR ID TYPE COMPATIBILITY' AS check_name,
    COUNT(*) AS actual_value,
    1 AS expected_value,
    IF(COUNT(*) = 1, 'PASS', 'FAIL') AS result
FROM information_schema.COLUMNS v
JOIN information_schema.COLUMNS s
  ON s.TABLE_SCHEMA = v.TABLE_SCHEMA
WHERE v.TABLE_SCHEMA = DATABASE()
  AND v.TABLE_NAME = 'visitors'
  AND v.COLUMN_NAME = 'id'
  AND s.TABLE_NAME = 'sales'
  AND s.COLUMN_NAME = 'visitor_id'
  AND v.COLUMN_TYPE = s.COLUMN_TYPE;

SELECT
    'VISITOR FOREIGN KEY AND ACTIONS' AS check_name,
    COUNT(*) AS actual_value,
    1 AS expected_value,
    IF(COUNT(*) = 1, 'PASS', 'FAIL') AS result
FROM information_schema.KEY_COLUMN_USAGE k
JOIN information_schema.REFERENTIAL_CONSTRAINTS r
  ON r.CONSTRAINT_SCHEMA = k.CONSTRAINT_SCHEMA
 AND r.TABLE_NAME = k.TABLE_NAME
 AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE k.TABLE_SCHEMA = DATABASE()
  AND k.TABLE_NAME = 'sales'
  AND k.CONSTRAINT_NAME = 'fk_sales_visitor'
  AND k.COLUMN_NAME = 'visitor_id'
  AND k.REFERENCED_TABLE_NAME = 'visitors'
  AND k.REFERENCED_COLUMN_NAME = 'id'
  AND r.DELETE_RULE = 'SET NULL'
  AND r.UPDATE_RULE = 'CASCADE';

-- Detail tabel
SELECT
    TABLE_NAME
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- Detail foreign key pengunjung
SELECT
    k.TABLE_NAME,
    k.CONSTRAINT_NAME,
    k.COLUMN_NAME,
    k.REFERENCED_TABLE_NAME,
    k.REFERENCED_COLUMN_NAME,
    r.UPDATE_RULE,
    r.DELETE_RULE
FROM information_schema.KEY_COLUMN_USAGE k
JOIN information_schema.REFERENTIAL_CONSTRAINTS r
  ON r.CONSTRAINT_SCHEMA = k.CONSTRAINT_SCHEMA
 AND r.TABLE_NAME = k.TABLE_NAME
 AND r.CONSTRAINT_NAME = k.CONSTRAINT_NAME
WHERE k.TABLE_SCHEMA = DATABASE()
  AND k.CONSTRAINT_NAME = 'fk_sales_visitor';