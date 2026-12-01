<?php

declare(strict_types=1);

function visitors_require_admin(): array
{
    $user = auth_current_user();

    if (($user['role'] ?? '') !== 'ADMIN') {
        json_response(403, 'Hanya ADMIN yang dapat mengelola data pengunjung.');
    }

    return $user;
}

function visitors_read_payload(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($contentType, 'application/json') !== 0) {
        json_response(415, 'Content-Type harus application/json.');
    }

    $rawBody = file_get_contents('php://input');

    if ($rawBody === false || strlen($rawBody) > 16384) {
        json_response(400, 'Ukuran permintaan tidak valid.');
    }

    try {
        $payload = json_decode($rawBody, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $error) {
        json_response(400, 'Format JSON tidak valid.');
    }

    if (!is_array($payload)) {
        json_response(400, 'Format permintaan tidak valid.');
    }

    return $payload;
}

function visitors_validate_data(array $payload): array
{
    $name = $payload['full_name'] ?? null;
    $identity = $payload['identity_number'] ?? null;
    $phone = $payload['phone'] ?? null;
    $address = $payload['address'] ?? null;

    if (!is_string($name) || trim($name) === '') {
        json_response(422, 'Nama pengunjung wajib diisi.');
    }

    $name = trim($name);

    if (strlen($name) > 100) {
        json_response(422, 'Nama pengunjung maksimal 100 karakter.');
    }

    $optionalFields = [
        'identity_number' => [$identity, 50],
        'phone' => [$phone, 25],
        'address' => [$address, 255],
    ];

    foreach ($optionalFields as $field => [$value, $maxLength]) {
        if ($value !== null && !is_string($value)) {
            json_response(422, 'Data pengunjung tidak valid.');
        }

        if (is_string($value)) {
            $value = trim($value);

            if ($value === '') {
                $value = null;
            }

            if ($value !== null && strlen($value) > $maxLength) {
                json_response(422, 'Panjang salah satu data pengunjung melebihi batas.');
            }

            if ($field === 'identity_number') {
                $identity = $value;
            } elseif ($field === 'phone') {
                $phone = $value;
            } else {
                $address = $value;
            }
        }
    }

    return [
        'full_name' => $name,
        'identity_number' => $identity,
        'phone' => $phone,
        'address' => $address,
    ];
}

function visitors_check_duplicate_identity(
    PDO $pdo,
    ?string $identity,
    ?int $excludeId = null
): void {
    if ($identity === null) {
        return;
    }

    $sql = '
        SELECT id
        FROM visitors
        WHERE identity_number = :identity_number
    ';

    $params = ['identity_number' => $identity];

    if ($excludeId !== null) {
        $sql .= ' AND id <> :exclude_id';
        $params['exclude_id'] = $excludeId;
    }

    $sql .= ' LIMIT 1';

    $statement = $pdo->prepare($sql);
    $statement->execute($params);

    if ($statement->fetch()) {
        json_response(409, 'Nomor identitas sudah terdaftar.');
    }
}

function visitors_list(): never
{
    try {
        $user = auth_current_user();
        $includeInactive = ($_GET['include_inactive'] ?? '') === '1';

        if ($includeInactive && ($user['role'] ?? '') !== 'ADMIN') {
            json_response(403, 'Hanya ADMIN yang dapat melihat pengunjung nonaktif.');
        }

        $sql = '
            SELECT id, visitor_code, full_name, identity_number,
                   phone, address, is_active, created_at, updated_at
            FROM visitors
        ';

        if (!$includeInactive) {
            $sql .= ' WHERE is_active = 1';
        }

        $sql .= ' ORDER BY id DESC';

        $pdo = db();
        $visitors = $pdo->query($sql)->fetchAll();

        foreach ($visitors as &$visitor) {
            $visitor['id'] = (int) $visitor['id'];
            $visitor['is_active'] = (int) $visitor['is_active'];
        }

        unset($visitor);

        $summarySql = '
            SELECT
                COUNT(*) AS total_visitors,
                COALESCE(SUM(DATE(created_at) = CURDATE()), 0) AS today_visitors
            FROM visitors
            WHERE is_active = 1
        ';

        $summary = $pdo->query($summarySql)->fetch();

        json_response(200, 'Daftar pengunjung berhasil diambil.', [
            'visitors' => $visitors,
            'total' => count($visitors),
            'summary' => [
                'total_visitors' => (int) $summary['total_visitors'],
                'today_visitors' => (int) $summary['today_visitors'],
            ],
        ]);
    } catch (Throwable $error) {
        error_log('[VISITORS LIST] ' . $error->getMessage());
        json_response(500, 'Gagal mengambil daftar pengunjung.');
    }
}

function visitors_create(): never
{
    visitors_require_admin();

    $data = visitors_validate_data(visitors_read_payload());

    try {
        $pdo = db();

        visitors_check_duplicate_identity(
            $pdo,
            $data['identity_number']
        );

        $visitorCode = 'PGJ' . strtoupper(bin2hex(random_bytes(8)));

        $statement = $pdo->prepare(
            'INSERT INTO visitors
                (visitor_code, full_name, identity_number, phone, address, is_active)
             VALUES
                (:visitor_code, :full_name, :identity_number, :phone, :address, 1)'
        );

        $statement->execute([
            'visitor_code' => $visitorCode,
            'full_name' => $data['full_name'],
            'identity_number' => $data['identity_number'],
            'phone' => $data['phone'],
            'address' => $data['address'],
        ]);

        json_response(201, 'Pengunjung berhasil ditambahkan.', [
            'id' => (int) $pdo->lastInsertId(),
            'visitor_code' => $visitorCode,
            'full_name' => $data['full_name'],
            'identity_number' => $data['identity_number'],
            'phone' => $data['phone'],
            'address' => $data['address'],
            'is_active' => 1,
        ]);
    } catch (PDOException $error) {
        error_log('[VISITORS CREATE] ' . $error->getMessage());

        if ($error->getCode() === '23000') {
            json_response(409, 'Terjadi konflik data saat menambahkan pengunjung.');
        }

        json_response(500, 'Gagal menyimpan data pengunjung.');
    } catch (Throwable $error) {
        error_log('[VISITORS CREATE] ' . $error->getMessage());
        json_response(500, 'Gagal menyimpan data pengunjung.');
    }
}

function visitors_update(int $id): never
{
    visitors_require_admin();

    if ($id < 1) {
        json_response(400, 'ID pengunjung tidak valid.');
    }

    $data = visitors_validate_data(visitors_read_payload());

    try {
        $pdo = db();

        $check = $pdo->prepare(
            'SELECT id FROM visitors WHERE id = :id LIMIT 1'
        );
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            json_response(404, 'Pengunjung tidak ditemukan.');
        }

        visitors_check_duplicate_identity(
            $pdo,
            $data['identity_number'],
            $id
        );

        $statement = $pdo->prepare(
            'UPDATE visitors
             SET full_name = :full_name,
                 identity_number = :identity_number,
                 phone = :phone,
                 address = :address
             WHERE id = :id'
        );

        $statement->execute([
            'full_name' => $data['full_name'],
            'identity_number' => $data['identity_number'],
            'phone' => $data['phone'],
            'address' => $data['address'],
            'id' => $id,
        ]);

        json_response(200, 'Data pengunjung berhasil diperbarui.', [
            'id' => $id,
            'full_name' => $data['full_name'],
            'identity_number' => $data['identity_number'],
            'phone' => $data['phone'],
            'address' => $data['address'],
        ]);
    } catch (Throwable $error) {
        error_log('[VISITORS UPDATE] ' . $error->getMessage());
        json_response(500, 'Gagal memperbarui data pengunjung.');
    }
}

function visitors_update_status(int $id): never
{
    visitors_require_admin();

    if ($id < 1) {
        json_response(400, 'ID pengunjung tidak valid.');
    }

    $payload = visitors_read_payload();
    $status = $payload['is_active'] ?? null;

    if (
        !is_bool($status) &&
        !in_array($status, [0, 1, '0', '1'], true)
    ) {
        json_response(422, 'Status harus berupa true atau false.');
    }

    $status = (int) $status;

    try {
        $pdo = db();

        $check = $pdo->prepare(
            'SELECT id FROM visitors WHERE id = :id LIMIT 1'
        );
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            json_response(404, 'Pengunjung tidak ditemukan.');
        }

        $statement = $pdo->prepare(
            'UPDATE visitors
             SET is_active = :is_active
             WHERE id = :id'
        );

        $statement->execute([
            'is_active' => $status,
            'id' => $id,
        ]);

        json_response(200, 'Status pengunjung berhasil diperbarui.', [
            'id' => $id,
            'is_active' => $status,
        ]);
    } catch (Throwable $error) {
        error_log('[VISITORS STATUS] ' . $error->getMessage());
        json_response(500, 'Gagal memperbarui status pengunjung.');
    }
}