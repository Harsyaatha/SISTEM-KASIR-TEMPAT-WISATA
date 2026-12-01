<?php

declare(strict_types=1);

function ticket_types_require_admin(): array
{
    $user = auth_current_user();

    if (($user['role'] ?? '') !== 'ADMIN') {
        json_response(403, 'Hanya ADMIN yang dapat mengelola jenis tiket.');
    }

    return $user;
}

function ticket_types_read_payload(): array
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

function ticket_types_validate_data(array $payload): array
{
    $name = $payload['ticket_name'] ?? null;
    $description = $payload['description'] ?? null;
    $price = $payload['price'] ?? null;

    if (!is_string($name) || trim($name) === '') {
        json_response(422, 'Nama tiket wajib diisi.');
    }

    $name = trim($name);

    if (strlen($name) > 100) {
        json_response(422, 'Nama tiket maksimal 100 karakter.');
    }

    if ($description !== null && !is_string($description)) {
        json_response(422, 'Deskripsi harus berupa teks.');
    }

    if (is_string($description)) {
        $description = trim($description);

        if ($description === '') {
            $description = null;
        }

        if ($description !== null && strlen($description) > 255) {
            json_response(422, 'Deskripsi maksimal 255 karakter.');
        }
    }

    if (!is_string($price) && !is_int($price) && !is_float($price)) {
        json_response(422, 'Harga tiket wajib berupa angka.');
    }

    $price = (string) $price;

    if (!preg_match('/^[0-9]{1,12}(\.[0-9]{1,2})?$/', $price)) {
        json_response(422, 'Harga tidak valid. Maksimal dua angka desimal.');
    }

    $parts = explode('.', $price, 2);
    $integerPart = ltrim($parts[0], '0');
    $integerPart = $integerPart === '' ? '0' : $integerPart;
    $decimalPart = str_pad($parts[1] ?? '00', 2, '0');

    return [
        'ticket_name' => $name,
        'description' => $description,
        'price' => $integerPart . '.' . $decimalPart,
    ];
}

function ticket_types_list(): never
{
    try {
        $user = auth_current_user();
        $includeInactive = ($_GET['include_inactive'] ?? '') === '1';

        if ($includeInactive && ($user['role'] ?? '') !== 'ADMIN') {
            json_response(403, 'Hanya ADMIN yang dapat melihat tiket nonaktif.');
        }

        $sql = '
            SELECT id, ticket_code, ticket_name, description,
                   price, is_active, created_at, updated_at
            FROM ticket_types
        ';

        if (!$includeInactive) {
            $sql .= ' WHERE is_active = 1';
        }

        $sql .= ' ORDER BY id DESC';

        $tickets = db()->query($sql)->fetchAll();

        foreach ($tickets as &$ticket) {
            $ticket['id'] = (int) $ticket['id'];
            $ticket['price'] = (string) $ticket['price'];
            $ticket['is_active'] = (int) $ticket['is_active'];
        }

        unset($ticket);

        json_response(200, 'Daftar jenis tiket berhasil diambil.', [
            'tickets' => $tickets,
            'total' => count($tickets),
        ]);
    } catch (Throwable $error) {
        error_log('[TICKET TYPES LIST] ' . $error->getMessage());
        json_response(500, 'Gagal mengambil daftar jenis tiket.');
    }
}

function ticket_types_create(): never
{
    ticket_types_require_admin();

    $data = ticket_types_validate_data(ticket_types_read_payload());

    try {
        $pdo = db();
        $ticketCode = 'TKT' . strtoupper(bin2hex(random_bytes(6)));

        $statement = $pdo->prepare(
            'INSERT INTO ticket_types
                (ticket_code, ticket_name, description, price, is_active)
             VALUES
                (:ticket_code, :ticket_name, :description, :price, 1)'
        );

        $statement->execute([
            'ticket_code' => $ticketCode,
            'ticket_name' => $data['ticket_name'],
            'description' => $data['description'],
            'price' => $data['price'],
        ]);

        json_response(201, 'Jenis tiket berhasil ditambahkan.', [
            'id' => (int) $pdo->lastInsertId(),
            'ticket_code' => $ticketCode,
            'ticket_name' => $data['ticket_name'],
            'description' => $data['description'],
            'price' => $data['price'],
            'is_active' => 1,
        ]);
    } catch (PDOException $error) {
        error_log('[TICKET TYPES CREATE] ' . $error->getMessage());

        if ($error->getCode() === '23000') {
            json_response(409, 'Terjadi konflik data saat membuat tiket.');
        }

        json_response(500, 'Gagal menyimpan jenis tiket.');
    } catch (Throwable $error) {
        error_log('[TICKET TYPES CREATE] ' . $error->getMessage());
        json_response(500, 'Gagal menyimpan jenis tiket.');
    }
}

function ticket_types_update(int $id): never
{
    ticket_types_require_admin();

    if ($id < 1) {
        json_response(400, 'ID tiket tidak valid.');
    }

    $data = ticket_types_validate_data(ticket_types_read_payload());

    try {
        $pdo = db();

        $check = $pdo->prepare(
            'SELECT id FROM ticket_types WHERE id = :id LIMIT 1'
        );
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            json_response(404, 'Jenis tiket tidak ditemukan.');
        }

        $statement = $pdo->prepare(
            'UPDATE ticket_types
             SET ticket_name = :ticket_name,
                 description = :description,
                 price = :price
             WHERE id = :id'
        );

        $statement->execute([
            'ticket_name' => $data['ticket_name'],
            'description' => $data['description'],
            'price' => $data['price'],
            'id' => $id,
        ]);

        json_response(200, 'Jenis tiket berhasil diperbarui.', [
            'id' => $id,
            'ticket_name' => $data['ticket_name'],
            'description' => $data['description'],
            'price' => $data['price'],
        ]);
    } catch (Throwable $error) {
        error_log('[TICKET TYPES UPDATE] ' . $error->getMessage());
        json_response(500, 'Gagal memperbarui jenis tiket.');
    }
}

function ticket_types_update_status(int $id): never
{
    ticket_types_require_admin();

    if ($id < 1) {
        json_response(400, 'ID tiket tidak valid.');
    }

    $payload = ticket_types_read_payload();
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
            'SELECT id FROM ticket_types WHERE id = :id LIMIT 1'
        );
        $check->execute(['id' => $id]);

        if (!$check->fetch()) {
            json_response(404, 'Jenis tiket tidak ditemukan.');
        }

        $statement = $pdo->prepare(
            'UPDATE ticket_types
             SET is_active = :is_active
             WHERE id = :id'
        );

        $statement->execute([
            'is_active' => $status,
            'id' => $id,
        ]);

        json_response(200, 'Status jenis tiket berhasil diperbarui.', [
            'id' => $id,
            'is_active' => $status,
        ]);
    } catch (Throwable $error) {
        error_log('[TICKET TYPES STATUS] ' . $error->getMessage());
        json_response(500, 'Gagal memperbarui status jenis tiket.');
    }
}