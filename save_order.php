<?php
header('Content-Type: application/json');
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['customerName']) || !isset($data['customerPhone']) || !isset($data['cart']) || !isset($data['total'])) {
    echo json_encode(['success' => false, 'message' => 'Missing order data']);
    exit;
}

$customerName = trim($data['customerName']);
$customerPhone = trim($data['customerPhone']);
$total = floatval($data['total']);
$cartItems = $data['cart'];

$itemsJson = json_encode($cartItems);

$sql = "INSERT INTO orders (customer_name, customer_phone, total_amount, items_json) VALUES (?, ?, ?, ?)";
$stmt = $pdo->prepare($sql);
$stmt->execute([$customerName, $customerPhone, $total, $itemsJson]);

echo json_encode(['success' => true, 'order_id' => $pdo->lastInsertId()]);
?>