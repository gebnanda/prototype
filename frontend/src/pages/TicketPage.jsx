import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const BOOKINGS_URL = "/api/v1/bookings/";

function TicketPage() {
  const { code } = useParams();
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadBooking();
  }, []);

  async function loadBooking() {
    const res = await fetch(BOOKINGS_URL + code);
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setBooking(data);
  }

  if (message) {
    return <p role="alert" className="p-4 text-red-600">{message}</p>;
  }
  if (!booking) {
    return <p className="p-4">Memuat tiket...</p>;
  }

  return (
    <main className="mx-auto max-w-md p-4">
      <section className="rounded-lg border-2 border-dashed border-blue-700 bg-white p-6 text-center shadow">
        <p className="text-sm text-gray-500">E-Ticket OTW</p>
        <p className="my-2 font-mono text-3xl font-bold tracking-widest">{booking.code}</p>
        <p className={booking.status === "aktif" ? "text-green-700" : "text-red-600"}>Status {booking.status}</p>
        <hr className="my-4" />
        <p className="text-lg font-semibold">{booking.origin_name} → {booking.destination_name}</p>
        <p>{booking.depart_date}, jam {booking.depart_time.slice(0, 5)}</p>
        <ul className="mt-3">
          {booking.passengers.map((name) => <li key={name}>{name}</li>)}
        </ul>
        <p className="mt-3 font-bold">Total Rp {booking.total_price.toLocaleString("id-ID")}</p>
      </section>
      <Link to="/history" className="mt-4 block text-center text-blue-700 underline">Lihat Riwayat</Link>
    </main>
  );
}

export default TicketPage;
