SET time_zone = '+07:00';
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE booking_items;
TRUNCATE bookings;
TRUNCATE schedules;
TRUNCATE locations;
TRUNCATE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (name, email, password, role) VALUES
('Admin OTW', 'admin@otw.test', 'admin123', 'admin'),
('Pelanggan Demo', 'pelanggan@otw.test', 'pelanggan123', 'pelanggan');

INSERT INTO locations (id, name) VALUES
(1, 'Surabaya'), (2, 'Malang'), (3, 'Jember'), (4, 'Banyuwangi'), (5, 'Kediri');

INSERT INTO schedules (origin_id, destination_id, depart_date, depart_time, price, quota)
SELECT route.origin_id, route.destination_id, CURDATE() + INTERVAL day.number DAY, route.depart_time, route.price, route.quota
FROM (
  SELECT 1 AS origin_id, 2 AS destination_id, '08:00' AS depart_time, 120000 AS price, 10 AS quota
  UNION ALL SELECT 1, 2, '14:00', 120000, 10
  UNION ALL SELECT 2, 1, '09:00', 120000, 10
  UNION ALL SELECT 1, 3, '07:00', 175000, 12
  UNION ALL SELECT 1, 4, '06:00', 220000, 12
  UNION ALL SELECT 1, 5, '10:00', 110000, 8
) AS route
CROSS JOIN (
  SELECT 0 AS number UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
) AS day;

INSERT INTO bookings (code, user_id, schedule_id, total_price)
SELECT 'OTWDEMO1', 2, id, 240000 FROM schedules
WHERE origin_id = 1 AND destination_id = 2 AND depart_date = CURDATE() AND depart_time = '08:00';

INSERT INTO booking_items (booking_id, passenger_name)
SELECT id, 'Budi Santoso' FROM bookings WHERE code = 'OTWDEMO1'
UNION ALL SELECT id, 'Siti Aminah' FROM bookings WHERE code = 'OTWDEMO1';
