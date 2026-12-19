import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

const SCHEDULES_URL = "/api/v1/schedules/";
const BOOKINGS_URL = "/api/v1/bookings";

function BookingPage({ user }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState(null);
  const [names, setNames] = useState(makeNames(Number(searchParams.get("passengers") || 1)));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadSchedule();
  }, []);

  function makeNames(count) {
    const list = [];
    for (let index = 0; index < count; index++) {
      list.push(index === 0 ? user.name : "");
    }
    return list;
  }

  async function loadSchedule() {
    const res = await fetch(SCHEDULES_URL + id);
    setSchedule(await res.json());
  }

  function changeName(index, value) {
    const list = [...names];
    list[index] = value;
    setNames(list);
  }

  async function createBooking(event) {
    event.preventDefault();
    if (names.includes("")) {
      setMessage("Semua nama penumpang wajib diisi");
      return;
    }
    setLoading(true);
    const res = await fetch(BOOKINGS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schedule_id: Number(id), passengers: names })
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    navigate("/ticket/" + data.code);
  }

  if (!schedule) {
    return <p className="p-4">Memuat jadwal...</p>;
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="text-2xl font-bold">Pesan Tiket</h1>
      <p className="mt-2">{schedule.origin_name} → {schedule.destination_name}, {schedule.depart_date} jam {schedule.depart_time.slice(0, 5)}</p>
      <p className="text-green-700">Sisa {schedule.seats_left} kursi</p>

      <form onSubmit={createBooking} className="mt-4 space-y-3 rounded-lg bg-white p-4 shadow">
        <label htmlFor="passengers" className="block">Jumlah Penumpang</label>
        <input id="passengers" type="number" min="1" max={schedule.seats_left} value={names.length} onChange={(event) => setNames(makeNames(Number(event.target.value)))} className="w-full rounded border p-2" />
        {names.map((name, index) => (
          <div key={index}>
            <label htmlFor={"name" + index} className="block">Nama Penumpang {index + 1}</label>
            <input id={"name" + index} value={name} onChange={(event) => changeName(index, event.target.value)} className="w-full rounded border p-2" />
          </div>
        ))}
        <p className="text-lg font-bold">Total Rp {(schedule.price * names.length).toLocaleString("id-ID")}</p>
        {message && <p role="alert" className="text-red-600">{message}</p>}
        <button disabled={loading} className="w-full rounded bg-blue-700 p-2 text-white">{loading ? "Memproses..." : "Pesan Sekarang"}</button>
      </form>
    </main>
  );
}

export default BookingPage;
