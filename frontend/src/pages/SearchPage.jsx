import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const SEARCH_URL = "/api/v1/search";
const LOCATIONS_URL = "/api/v1/locations";
const MAX_PASSENGERS = 10;

function SearchPage() {
  const today = new Date().toLocaleDateString("en-CA");
  const [locations, setLocations] = useState([]);
  const [origin, setOrigin] = useState("1");
  const [destination, setDestination] = useState("2");
  const [departDate, setDepartDate] = useState(today);
  const [passengers, setPassengers] = useState(1);
  const [schedules, setSchedules] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    const res = await fetch(LOCATIONS_URL);
    setLocations(await res.json());
  }

  function formatRupiah(number) {
    return "Rp " + Number(number).toLocaleString("id-ID");
  }

  async function searchSchedules(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const res = await fetch(SEARCH_URL + "?origin=" + origin + "&destination=" + destination + "&date=" + departDate);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setSchedules(data);
  }

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Cari Jadwal Travel</h1>
      <form onSubmit={searchSchedules} className="grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="origin" className="block text-sm">Kota Asal</label>
          <select id="origin" value={origin} onChange={(event) => setOrigin(event.target.value)} className="w-full rounded border p-2">
            {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="destination" className="block text-sm">Kota Tujuan</label>
          <select id="destination" value={destination} onChange={(event) => setDestination(event.target.value)} className="w-full rounded border p-2">
            {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="departDate" className="block text-sm">Tanggal Pergi</label>
          <input id="departDate" type="date" min={today} value={departDate} onChange={(event) => setDepartDate(event.target.value)} className="w-full rounded border p-2" />
        </div>
        <div>
          <label htmlFor="passengers" className="block text-sm">Jumlah Penumpang</label>
          <input id="passengers" type="number" min="1" max={MAX_PASSENGERS} value={passengers} onChange={(event) => setPassengers(Number(event.target.value))} className="w-full rounded border p-2" />
        </div>
        <button className="self-end rounded bg-blue-700 p-2 text-white">{loading ? "Mencari..." : "Cari Jadwal"}</button>
      </form>

      {message && <p role="alert" className="mt-4 text-red-600">{message}</p>}
      {schedules && schedules.length === 0 && <p role="status" className="mt-4">Tidak ada jadwal di tanggal ini.</p>}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {schedules && schedules.map((schedule) => (
          <article key={schedule.id} className="overflow-hidden rounded-lg bg-white shadow">
            {schedule.photo
              ? <img src={"/uploads/" + schedule.photo} alt={"Armada " + schedule.origin_name + " ke " + schedule.destination_name} className="h-40 w-full object-cover" />
              : <div className="flex h-40 items-center justify-center bg-gray-200 text-gray-500">Belum ada foto armada</div>}
            <div className="space-y-1 p-4">
              <h2 className="text-lg font-semibold">{schedule.origin_name} → {schedule.destination_name}</h2>
              <p>Jam {schedule.depart_time.slice(0, 5)}, {formatRupiah(schedule.price)} per orang</p>
              <p className={schedule.seats_left < passengers ? "text-red-600" : "text-green-700"}>Sisa {schedule.seats_left} kursi</p>
              <p className="font-bold">Total {passengers} orang, {formatRupiah(schedule.price * passengers)}</p>
              {schedule.seats_left >= passengers
                ? <Link to={"/booking/" + schedule.id + "?passengers=" + passengers} className="mt-2 block rounded bg-blue-700 p-2 text-center text-white">Pesan</Link>
                : <p className="mt-2 rounded bg-gray-300 p-2 text-center">Kursi tidak cukup</p>}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export default SearchPage;
