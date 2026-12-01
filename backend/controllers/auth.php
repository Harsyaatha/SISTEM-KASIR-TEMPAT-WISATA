<?php

declare(strict_types=1);

function auth_login(): never
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($contentType, 'application/json') !== 0) {
        json_response(415, 'Content-Type harus application/json.');
    }

    $rawBody = file_get_contents('php://input');

    if ($rawBody === false || strlen($rawBody) > 16384) {
        json_response(400, 'Permintaan tidak valid.');
    }

    try {
        $payload = json_decode(
            $rawBody,
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    } catch (JsonException $error) {
        json_response(400, 'Format JSON tidak valid.');
    }

    if (!is_array($payload)) {
        json_response(400, 'Format permintaan tidak valid.');
    }

    $username = $payload['username'] ?? null;
    $password = $payload['password'] ?? null;

    if (
        !is_string($username) ||
        !is_string($password) ||
        trim($username) === '' ||
        $password === '' ||
        strlen($username) > 50 ||
        strlen($password) > 72
    ) {
        json_response(400, 'Username atau password tidak valid.');
    }

    try {
        $pdo = db();

        $statement = $pdo->prepare(
            'SELECT id, full_name, username, password_hash, role, is_active
             FROM users
             WHERE username = :username
             LIMIT 1'
        );

        $statement->execute([
            'username' => trim($username),
        ]);

        $user = $statement->fetch();

        if (
            !$user ||
            (int) $user['is_active'] !== 1 ||
            !password_verify($password, $user['password_hash'])
        ) {
            json_response(401, 'Username atau password salah.');
        }

        session_regenerate_id(true);

        $_SESSION['auth_user_id'] = (int) $user['id'];
        $_SESSION['last_activity'] = time();

        if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
            $newHash = password_hash($password, PASSWORD_DEFAULT);

            $update = $pdo->prepare(
                'UPDATE users SET password_hash = :password_hash WHERE id = :id'
            );

            $update->execute([
                'password_hash' => $newHash,
                'id' => $user['id'],
            ]);
        }

        unset($user['password_hash'], $user['is_active']);

        json_response(200, 'Login berhasil.', [
            'user' => $user,
        ]);
    } catch (PDOException $error) {
        error_log('[AUTH LOGIN] ' . $error->getMessage());

        json_response(500, 'Terjadi kesalahan pada server.');
    }
}

function auth_current_user(): array
{
    $userId = $_SESSION['auth_user_id'] ?? null;
    $lastActivity = $_SESSION['last_activity'] ?? 0;

    if (
        !is_numeric($userId) ||
        (int) $userId < 1 ||
        !is_numeric($lastActivity) ||
        time() - (int) $lastActivity > 1800
    ) {
        json_response(401, 'Sesi berakhir. Silakan login kembali.');
    }

    $statement = db()->prepare(
        'SELECT id, full_name, username, role, is_active
         FROM users
         WHERE id = :id
         LIMIT 1'
    );

    $statement->execute(['id' => (int) $userId]);

    $user = $statement->fetch();

    if (!$user || (int) $user['is_active'] !== 1) {
        $_SESSION = [];
        session_regenerate_id(true);

        json_response(401, 'Akun tidak aktif atau tidak ditemukan.');
    }

    $_SESSION['last_activity'] = time();

    unset($user['is_active']);

    return $user;
}

function auth_me(): never
{
    json_response(200, 'Sesi pengguna aktif.', [
        'user' => auth_current_user(),
    ]);
}

function auth_logout(): never
{
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(
            session_name(),
            '',
            [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'domain' => $params['domain'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => $params['samesite'] ?? 'Lax',
            ]
        );
    }

    session_destroy();

    json_response(200, 'Logout berhasil.');
}