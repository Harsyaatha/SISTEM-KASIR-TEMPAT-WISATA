<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../controllers/ticket_types.php';
require_once __DIR__ . '/../controllers/visitors.php';

$requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$requestPath = parse_url(
    $_SERVER['REQUEST_URI'] ?? '/',
    PHP_URL_PATH
);

$requestPath = is_string($requestPath) ? $requestPath : '/';

if (str_starts_with($requestPath, '/api/')) {
    $requestPath = substr($requestPath, 4);
}

$requestPath = rtrim($requestPath, '/');

if ($requestPath === '') {
    $requestPath = '/';
}

if ($requestPath === '/health' && $requestMethod === 'GET') {
    json_response(200, 'REST API Sistem Kasir Wisata aktif.', [
        'api_status' => 'online',
        'application' => 'SISTEM KASIR WISATA',
    ]);
}

if ($requestPath === '/health/db' && $requestMethod === 'GET') {
    try {
        $result = db()->query('SELECT 1 AS connection_test')->fetch();

        if ((int) ($result['connection_test'] ?? 0) !== 1) {
            throw new RuntimeException('Database health check failed.');
        }

        json_response(200, 'Koneksi database berhasil.', [
            'database_status' => 'connected',
        ]);
    } catch (Throwable $error) {
        error_log('[DATABASE HEALTH CHECK] ' . $error->getMessage());

        json_response(503, 'Koneksi database belum tersedia.');
    }
}

if ($requestPath === '/auth/login' && $requestMethod === 'POST') {
    auth_login();
}

if ($requestPath === '/auth/me' && $requestMethod === 'GET') {
    auth_me();
}

if ($requestPath === '/auth/logout' && $requestMethod === 'POST') {
    auth_logout();
}


// =====================================================
// TICKET TYPES API
// =====================================================

if ($requestPath === '/ticket-types') {
    if ($requestMethod === 'GET') {
        ticket_types_list();
    }

    if ($requestMethod === 'POST') {
        ticket_types_create();
    }

    header('Allow: GET, POST');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

if (preg_match('#^/ticket-types/([1-9][0-9]*)$#', $requestPath, $matches)) {
    $ticketId = (int) $matches[1];

    if ($requestMethod === 'PUT') {
        ticket_types_update($ticketId);
    }

    header('Allow: PUT');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

if (preg_match('#^/ticket-types/([1-9][0-9]*)/status$#', $requestPath, $matches)) {
    $ticketId = (int) $matches[1];

    if ($requestMethod === 'PATCH') {
        ticket_types_update_status($ticketId);
    }

    header('Allow: PATCH');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

// =====================================================
// VISITORS API
// =====================================================

if ($requestPath === '/visitors') {
    if ($requestMethod === 'GET') {
        visitors_list();
    }

    if ($requestMethod === 'POST') {
        visitors_create();
    }

    header('Allow: GET, POST');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

if (preg_match('#^/visitors/([1-9][0-9]*)$#', $requestPath, $matches)) {
    $visitorId = (int) $matches[1];

    if ($requestMethod === 'PUT') {
        visitors_update($visitorId);
    }

    header('Allow: PUT');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

if (preg_match('#^/visitors/([1-9][0-9]*)/status$#', $requestPath, $matches)) {
    $visitorId = (int) $matches[1];

    if ($requestMethod === 'PATCH') {
        visitors_update_status($visitorId);
    }

    header('Allow: PATCH');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}
if (str_starts_with($requestPath, '/auth/')) {
    header('Allow: GET, POST');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

if ($requestMethod !== 'GET') {
    header('Allow: GET');
    json_response(405, 'Metode HTTP tidak diizinkan.');
}

json_response(404, 'Endpoint API tidak ditemukan.');