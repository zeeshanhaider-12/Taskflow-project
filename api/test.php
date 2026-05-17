<?php
require_once __DIR__ . '/config.php';

if (!$conn) {
    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'PHP and MySQL are connected.',
]);
