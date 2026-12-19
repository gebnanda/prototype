<?php
function sendJson($status, $data) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}

$user = $_SESSION['user'] ?? null;
if ($method !== "GET" && ($user === null || $user['role'] !== "admin")) {
  sendJson(403, ["error" => "Hanya admin"]);
}

if ($method === "GET") {
  $query = $pdo->query("SELECT id, name FROM locations ORDER BY name");
  sendJson(200, $query->fetchAll());
}

if ($method === "POST") {
  $body = json_decode(file_get_contents("php://input"), true) ?? [];
  try {
    $query = $pdo->prepare("INSERT INTO locations (name) VALUES (?)");
    $query->execute([$body['name'] ?? ""]);
  } catch (PDOException $error) {
    sendJson(409, ["error" => "Kota sudah ada"]);
  }
  sendJson(201, ["message" => "Kota ditambahkan"]);
}

if ($method === "DELETE") {
  try {
    $query = $pdo->prepare("DELETE FROM locations WHERE id = ?");
    $query->execute([$id]);
  } catch (PDOException $error) {
    sendJson(409, ["error" => "Kota masih dipakai di jadwal"]);
  }
  sendJson(200, ["message" => "Kota dihapus"]);
}

sendJson(405, ["error" => "Method tidak diizinkan"]);
?>
