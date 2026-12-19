import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const BOOKINGS_URL = "/api/v1/bookings";
const SCHEDULES_URL = "/api/v1/schedules";

function BookingsPage() {
  const [searchParams] = useSearchParams();
  const [schedules, setSchedules] = useState([]);
  const [scheduleId, setScheduleId] = useState(searchParams.get("schedule") || "");
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    loadSchedules();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [scheduleId]);

  async function loadSchedules() {
    const res = await fetch(SCHEDULES_URL);
    setSchedules(await res.json());
  }

  async function loadBookings() {
    const res = await fetch(BOOKINGS_URL + "?schedule=" + scheduleId);
    setBookings(await res.json());
  }

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Daftar Penumpang</h1>
      <label htmlFor="schedule" className="block">Jadwal</label>
      <select id="schedule" value={scheduleId} onChange={(event) => setScheduleId(event.target.value)} className="w-full rounded border p-2 sm:w-auto">
        <option value="">Semua jadwal</option>
        {schedules.map((schedule) => (
          <option key={schedule.id} value={schedule.id}>
            {schedule.origin_name} → {schedule.destination_name}, {schedule.depart_date} {schedule.depart_time.slice(0, 5)}
          </option>
        ))}
      </select>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full bg-white text-left shadow">
          <thead className="bg-gray-100">
            <tr><th className="p-2">Kode</th><th className="p-2">Nama Penumpang</th><th className="p-2">Pemesan</th><th className="p-2">Jadwal</th><th className="p-2">Status</th></tr>
          </thead>
          <tbody>
            {bookings.map((booking) => booking.passengers.map((name, index) => (
              <tr key={booking.id + "-" + index} className="border-t">
                <td className="p-2 font-mono">{booking.code}</td>
                <td className="p-2">{name}</td>
                <td className="p-2">{booking.customer_name}</td>
                <td className="p-2">{booking.origin_name} → {booking.destination_name}, {booking.depart_date} {booking.depart_time.slice(0, 5)}</td>
                <td className="p-2">{booking.status}</td>
              </tr>
            )))}
          </tbody>
        </table>
        {bookings.length === 0 && <p className="mt-3">Belum ada booking.</p>}
      </div>
    </main>
  );
}

export default BookingsPage;
