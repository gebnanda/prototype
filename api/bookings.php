<?php
function sendJson($status, $data) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}

$user = $_SESSION['user'] ?? null;
if ($user === null) {
  sendJson(401, ["error" => "Silakan login dulu"]);
}
$isAdmin = $user['role'] === "admin";

$select = "
  SELECT bookings.*, users.name AS customer_name, schedules.depart_date, schedules.depart_time,
    origin.name AS origin_name, destination.name AS destination_name
  FROM bookings
  JOIN users ON users.id = bookings.user_id
  JOIN schedules ON schedules.id = bookings.schedule_id
  JOIN locations AS origin ON origin.id = schedules.origin_id
  JOIN locations AS destination ON destination.id = schedules.destination_id
";

function addPassengers($pdo, $bookings) {
  $query = $pdo->prepare("SELECT passenger_name FROM booking_items WHERE booking_id = ?");
  foreach ($bookings as $index => $booking) {
    $query->execute([$booking['id']]);
    $bookings[$index]['passengers'] = $query->fetchAll(PDO::FETCH_COLUMN);
  }
  return $bookings;
}

if ($method === "GET" && $id !== "") {
  $query = $pdo->prepare($select . " WHERE bookings.code = ?");
  $query->execute([$id]);
  $booking = $query->fetch();
  if (!$booking || (!$isAdmin && $booking['user_id'] !== $user['id'])) {
    sendJson(404, ["error" => "Booking tidak ditemukan"]);
  }
  sendJson(200, addPassengers($pdo, [$booking])[0]);
}

if ($method === "GET") {
  if ($isAdmin) {
    $schedule = $_GET['schedule'] ?? "";
    $query = $pdo->prepare($select . " WHERE ? = '' OR bookings.schedule_id = ? ORDER BY bookings.id DESC");
    $query->execute([$schedule, $schedule]);
  } else {
    $query = $pdo->prepare($select . " WHERE bookings.user_id = ? ORDER BY bookings.id DESC");
    $query->execute([$user['id']]);
  }
  sendJson(200, addPassengers($pdo, $query->fetchAll()));
}

if ($method === "POST") {
  $body = json_decode(file_get_contents("php://input"), true) ?? [];
  $passengers = $body['passengers'] ?? [];
  if (count($passengers) === 0) {
    sendJson(400, ["error" => "Isi nama penumpang"]);
  }

  $query = $pdo->prepare("
    SELECT price, quota - (
      SELECT COUNT(*) FROM booking_items JOIN bookings ON bookings.id = booking_items.booking_id
      WHERE bookings.schedule_id = schedules.id AND bookings.status = 'aktif'
    ) AS seats_left
    FROM schedules WHERE id = ?
  ");
  $query->execute([$body['schedule_id'] ?? 0]);
  $schedule = $query->fetch();
  if (!$schedule) {
    sendJson(404, ["error" => "Jadwal tidak ditemukan"]);
  }
  if (count($passengers) > $schedule['seats_left']) {
    sendJson(409, ["error" => "Sisa kursi tidak cukup, tinggal " . $schedule['seats_left']]);
  }

  $code = "OTW" . strtoupper(substr(uniqid(), -6));
  $query = $pdo->prepare("INSERT INTO bookings (code, user_id, schedule_id, total_price) VALUES (?, ?, ?, ?)");
  $query->execute([$code, $user['id'], $body['schedule_id'], $schedule['price'] * count($passengers)]);
  $bookingId = $pdo->lastInsertId();

  $query = $pdo->prepare("INSERT INTO booking_items (booking_id, passenger_name) VALUES (?, ?)");
  foreach ($passengers as $name) {
    $query->execute([$bookingId, $name]);
  }
  sendJson(201, ["code" => $code]);
}

if ($method === "PATCH") {
  $query = $pdo->prepare("UPDATE bookings SET status = 'batal' WHERE code = ? AND user_id = ?");
  $query->execute([$id, $user['id']]);
  sendJson(200, ["message" => "Booking dibatalkan"]);
}

sendJson(405, ["error" => "Method tidak diizinkan"]);
?>
