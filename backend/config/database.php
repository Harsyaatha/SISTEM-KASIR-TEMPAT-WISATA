<?php

declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $localConfig = __DIR__ . '/database.local.php';

    if (is_file($localConfig)) {
        $config = require $localConfig;
    } else {
        $config = [
            'host' => getenv('DB_HOST') ?: '127.0.0.1',
            'port' => getenv('DB_PORT') ?: '3306',
            'database' => getenv('DB_NAME') ?: 'db_kasir_wisata',
            'username' => getenv('DB_USER') ?: 'root',
            'password' => getenv('DB_PASSWORD') ?: '',
        ];
    }

    $host = $config['host'] ?? '127.0.0.1';
    $port = $config['port'] ?? '3306';
    $database = $config['database'] ?? 'db_kasir_wisata';
    $username = $config['username'] ?? 'root';
    $password = $config['password'] ?? '';

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $host,
        $port,
        $database
    );

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ];

    $pdo = new PDO($dsn, $username, $password, $options);

    return $pdo;
}