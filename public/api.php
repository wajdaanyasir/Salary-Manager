<?php
/**
 * InvertiSOL Salary Manager - PHP Backend API for React App
 * Allows the compiled React frontend to read & write data on non-Node PHP Web Hosting.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$dbFile = __DIR__ . '/react_db.json';

// Helper to read database
function readDb($dbFile) {
    if (file_exists($dbFile)) {
        $content = file_get_contents($dbFile);
        $decoded = json_decode($content, true);
        if ($decoded !== null) {
            return $decoded;
        }
    }
    return null;
}

// Helper to write database
function writeDb($dbFile, $data) {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json !== false) {
        return file_put_contents($dbFile, $json) !== false;
    }
    return false;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $data = readDb($dbFile);
    echo json_encode(['success' => true, 'data' => $data]);
    exit();
}

if ($method === 'POST') {
    $input = file_get_contents('php://input');
    $decoded = json_decode($input, true);

    if ($decoded && is_array($decoded)) {
        $saved = writeDb($dbFile, $decoded);
        if ($saved) {
            echo json_encode(['success' => true, 'message' => 'Data saved successfully on PHP server']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to save data on PHP server']);
        }
    } else {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Invalid JSON payload']);
    }
    exit();
}

http_response_code(405);
echo json_encode(['success' => false, 'error' => 'Method not allowed']);
