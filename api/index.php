<?php
const API_VERSION = "v1";
const ROUTES = [
  "auth" => "auth.php",
  "search" => "search.php",
  "locations" => "locations.php",
  "schedules" => "schedules.php",
  "bookings" => "bookings.php"
];

header("Content-Type: application/json");
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$parts = explode("/api/", $path);
$rest = trim($parts[1] ?? "", "/");
$segments = explode("/", $rest);

$version = $segments[0] ?? "";
$resource = $segments[1] ?? "";
$id = $segments[2] ?? "";

if ($version !== API_VERSION) {
  http_response_code(404);
  echo json_encode(["error" => "Versi API tidak ditemukan"]);
  exit;
}

if (!array_key_exists($resource, ROUTES)) {
  http_response_code(404);
  echo json_encode(["error" => "Endpoint tidak ditemukan"]);
  exit;
}

$featureFile = __DIR__ . "/" . ROUTES[$resource];

if (!file_exists($featureFile)) {
  http_response_code(404);
  echo json_encode(["error" => "Endpoint belum dibuat"]);
  exit;
}

require __DIR__ . "/db.php";

try {
  require $featureFile;
} catch (PDOException $error) {
  http_response_code(500);
  echo json_encode(["error" => "Database sedang bermasalah"]);
}
?>
