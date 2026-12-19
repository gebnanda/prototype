<?php
const STATUS_ACTIVE = "aktif";
const DATE_FORMAT = "Y-m-d";

function sendJson($status, $data) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}

if ($method !== "GET") {
  sendJson(405, ["error" => "Method tidak diizinkan"]);
}

$origin = $_GET['origin'] ?? "";
$destination = $_GET['destination'] ?? "";
$departDate = $_GET['date'] ?? "";

if ($origin === "" || $destination === "" || $departDate === "") {
  sendJson(400, ["error" => "Kota asal, kota tujuan, dan tanggal wajib diisi"]);
}
if (!ctype_digit($origin) || !ctype_digit($destination)) {
  sendJson(400, ["error" => "Kota tidak valid"]);
}
if ($origin === $destination) {
  sendJson(400, ["error" => "Kota asal dan kota tujuan tidak boleh sama"]);
}

$parsedDate = DateTime::createFromFormat(DATE_FORMAT, $departDate);
if (!$parsedDate || $parsedDate->format(DATE_FORMAT) !== $departDate) {
  sendJson(400, ["error" => "Format tanggal tidak valid"]);
}

$query = $pdo->prepare("
  SELECT schedules.id, schedules.origin_id, schedules.destination_id, schedules.depart_date,
    schedules.depart_time, schedules.price, schedules.quota, schedules.photo,
    origin.name AS origin_name, destination.name AS destination_name,
    schedules.quota - (
      SELECT COUNT(*) FROM booking_items
      JOIN bookings ON bookings.id = booking_items.booking_id
      WHERE bookings.schedule_id = schedules.id AND bookings.status = ?
    ) AS seats_left
  FROM schedules
  JOIN locations AS origin ON origin.id = schedules.origin_id
  JOIN locations AS destination ON destination.id = schedules.destination_id
  WHERE schedules.origin_id = ? AND schedules.destination_id = ? AND schedules.depart_date = ?
  ORDER BY schedules.depart_time
");
$query->execute([STATUS_ACTIVE, $origin, $destination, $departDate]);

sendJson(200, $query->fetchAll());
?>
