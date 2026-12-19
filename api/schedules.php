<?php
const ALLOWED_TYPES = ["jpg", "jpeg", "png", "webp"];
const MAX_PHOTO_SIZE = 2097152;

function sendJson($status, $data) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}

$user = $_SESSION['user'] ?? null;
if ($method !== "GET" && ($user === null || $user['role'] !== "admin")) {
  sendJson(403, ["error" => "Hanya admin"]);
}

$select = "
  SELECT schedules.*, origin.name AS origin_name, destination.name AS destination_name,
    schedules.quota - (
      SELECT COUNT(*) FROM booking_items JOIN bookings ON bookings.id = booking_items.booking_id
      WHERE bookings.schedule_id = schedules.id AND bookings.status = 'aktif'
    ) AS seats_left
  FROM schedules
  JOIN locations AS origin ON origin.id = schedules.origin_id
  JOIN locations AS destination ON destination.id = schedules.destination_id
";

if ($method === "GET" && $id !== "") {
  $query = $pdo->prepare($select . " WHERE schedules.id = ?");
  $query->execute([$id]);
  $schedule = $query->fetch();
  if (!$schedule) {
    sendJson(404, ["error" => "Jadwal tidak ditemukan"]);
  }
  sendJson(200, $schedule);
}

if ($method === "GET") {
  $query = $pdo->query($select . " ORDER BY depart_date, depart_time");
  sendJson(200, $query->fetchAll());
}

if ($method === "POST") {
  $photo = null;
  if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
    $extension = strtolower(pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, ALLOWED_TYPES) || $_FILES['photo']['size'] > MAX_PHOTO_SIZE) {
      sendJson(400, ["error" => "Foto harus jpg, png, atau webp, maksimal 2 MB"]);
    }
    $photo = uniqid() . "." . $extension;
    move_uploaded_file($_FILES['photo']['tmp_name'], __DIR__ . "/../uploads/" . $photo);
  }

  $values = [$_POST['origin_id'], $_POST['destination_id'], $_POST['depart_date'], $_POST['depart_time'], $_POST['price'], $_POST['quota']];

  if ($id === "") {
    $values[] = $photo;
    $query = $pdo->prepare("INSERT INTO schedules (origin_id, destination_id, depart_date, depart_time, price, quota, photo) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $query->execute($values);
    sendJson(201, ["message" => "Jadwal ditambahkan"]);
  }

  $values[] = $id;
  $query = $pdo->prepare("UPDATE schedules SET origin_id = ?, destination_id = ?, depart_date = ?, depart_time = ?, price = ?, quota = ? WHERE id = ?");
  $query->execute($values);
  if ($photo !== null) {
    $query = $pdo->prepare("UPDATE schedules SET photo = ? WHERE id = ?");
    $query->execute([$photo, $id]);
  }
  sendJson(200, ["message" => "Jadwal diubah"]);
}

if ($method === "DELETE") {
  try {
    $query = $pdo->prepare("DELETE FROM schedules WHERE id = ?");
    $query->execute([$id]);
  } catch (PDOException $error) {
    sendJson(409, ["error" => "Jadwal sudah punya booking"]);
  }
  sendJson(200, ["message" => "Jadwal dihapus"]);
}

sendJson(405, ["error" => "Method tidak diizinkan"]);
?>
