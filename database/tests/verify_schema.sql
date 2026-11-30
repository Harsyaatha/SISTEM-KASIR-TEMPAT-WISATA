-- =========================================================
-- DATABASE SCHEMA VERIFICATION
-- Database target: db_kasir_wisata
-- Jalankan setelah migration 000 dan 001.
-- Skrip ini hanya membaca metadata, tidak mengubah data.
-- =========================================================

SELECT
    'BASE TABLES' AS check_name,
    COUNT(*) AS actual_value,
    8 AS expected_value,
    IF(COUNT(*) = 8, 'PASS', 'FAIL') AS result
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_TYPE = 'BASE TABLE';

SELECT
    'FOREIGN KEYS' AS check_name,
    COUNT(*) AS actual_value,
    10 AS expected_value,
    IF(COUNT(*) = 10, 'PASS', 'FAIL') AS result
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
    TABLE_NAME
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

SELECT
    TABLE_NAME,
    CONSTRAINT_NAME,
    CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = DATABASE()
  AND CONSTRAINT_TYPE IN ('FOREIGN KEY', 'CHECK')
ORDER BY TABLE_NAME, CONSTRAINT_TYPE, CONSTRAINT_NAME;