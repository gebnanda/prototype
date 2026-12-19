import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const BOOKINGS_URL = "/api/v1/bookings";

function HistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    const res = await fetch(BOOKINGS_URL);
    setBookings(await res.json());
  }

  async function cancelBooking(code) {
    if (!window.confirm("Batalkan booking " + code + "?")) {
      return;
    }
    const res = await fetch(BOOKINGS_URL + "/" + code, { method: "PATCH" });
    const data = await res.json();
    setMessage(data.message);
    loadBookings();
  }

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Riwayat Pesanan</h1>
      {message && <p role="status" className="mb-3 text-green-700">{message}</p>}
      {bookings.length === 0 && <p>Belum ada pesanan.</p>}
      <div className="space-y-3">
        {bookings.map((booking) => (
          <article key={booking.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 shadow">
            <div className="mr-auto">
              <p className="font-mono font-bold">{booking.code}</p>
              <p>{booking.origin_name} → {booking.destination_name}, {booking.depart_date} {booking.depart_time.slice(0, 5)}</p>
              <p className="text-sm text-gray-600">{booking.passengers.length} penumpang, status {booking.status}</p>
            </div>
            <Link to={"/ticket/" + booking.code} className="rounded border border-blue-700 px-3 py-1 text-blue-700">Lihat Tiket</Link>
            {booking.status === "aktif" && <button onClick={() => cancelBooking(booking.code)} className="rounded bg-red-600 px-3 py-1 text-white">Batalkan</button>}
          </article>
        ))}
      </div>
    </main>
  );
}

export default HistoryPage;
