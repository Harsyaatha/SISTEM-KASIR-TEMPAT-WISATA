<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

if (PHP_SAPI !== 'cli') {
    exit("CLI only.\n");
}

$username = trim(getenv('KASIR_ADMIN_USERNAME') ?: '');
$fullName = trim(getenv('KASIR_ADMIN_NAME') ?: '');
$password = getenv('KASIR_ADMIN_PASSWORD');

if (
    $username === '' ||
    $fullName === '' ||
    $password === false ||
    $password === '' ||
    strlen($username) > 50 ||
    strlen($fullName) > 100 ||
    strlen($password) > 72
) {
    exit("Input akun tidak valid.\n");
}

$pdo = db();

$count = (int) $pdo->query(
    "SELECT COUNT(*) FROM users"
)->fetchColumn();

if ($count !== 0) {
    exit("DIBATALKAN: Tabel users tidak kosong.\n");
}

$hash = password_hash($password, PASSWORD_DEFAULT);

if ($hash === false) {
    exit("Gagal membuat password hash.\n");
}

$stmt = $pdo->prepare(
    "INSERT INTO users (full_name, username, password_hash, role, is_active)
     VALUES (:full_name, :username, :password_hash, 'ADMIN', 1)"
);

$stmt->execute([
    'full_name' => $fullName,
    'username' => $username,
    'password_hash' => $hash,
]);

echo "ADMIN_CREATED\n";
echo "User ID: " . $pdo->lastInsertId() . "\n";
echo "Username: " . $username . "\n";
echo "Role: ADMIN\n";