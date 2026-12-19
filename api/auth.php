<?php
function sendJson($status, $data) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}

$body = json_decode(file_get_contents("php://input"), true) ?? [];

if ($method === "GET") {
  if (!isset($_SESSION['user'])) {
    sendJson(401, ["error" => "Belum login"]);
  }
  sendJson(200, $_SESSION['user']);
}

if ($method === "POST" && $id === "register") {
  $query = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'pelanggan')");
  try {
    $query->execute([$body['name'] ?? "", $body['email'] ?? "", $body['password'] ?? ""]);
  } catch (PDOException $error) {
    sendJson(409, ["error" => "Email sudah dipakai"]);
  }
  $_SESSION['user'] = ["id" => (int) $pdo->lastInsertId(), "name" => $body['name'], "role" => "pelanggan"];
  sendJson(201, $_SESSION['user']);
}

if ($method === "POST" && $id === "login") {
  $query = $pdo->prepare("SELECT id, name, role FROM users WHERE email = ? AND password = ?");
  $query->execute([$body['email'] ?? "", $body['password'] ?? ""]);
  $user = $query->fetch();
  if (!$user) {
    sendJson(401, ["error" => "Email atau password salah"]);
  }
  $_SESSION['user'] = $user;
  sendJson(200, $user);
}

if ($method === "POST" && $id === "logout") {
  session_destroy();
  sendJson(200, ["message" => "Berhasil keluar"]);
}

sendJson(405, ["error" => "Method tidak diizinkan"]);
?>
