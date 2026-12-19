import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const SCHEDULES_URL = "/api/v1/schedules";
const LOCATIONS_URL = "/api/v1/locations";
const EMPTY_FORM = { origin_id: "1", destination_id: "2", depart_date: "", depart_time: "08:00", price: "", quota: "" };

function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState(null);
  const [editId, setEditId] = useState(null);
  const [filterDate, setFilterDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadSchedules();
    loadLocations();
  }, []);

  async function loadSchedules() {
    const res = await fetch(SCHEDULES_URL);
    setSchedules(await res.json());
  }

  async function loadLocations() {
    const res = await fetch(LOCATIONS_URL);
    setLocations(await res.json());
  }

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function saveSchedule(event) {
    event.preventDefault();
    const body = new FormData();
    for (const key in form) {
      body.append(key, form[key]);
    }
    if (photo) {
      body.append("photo", photo);
    }
    const url = editId ? SCHEDULES_URL + "/" + editId : SCHEDULES_URL;
    const res = await fetch(url, { method: "POST", body });
    const data = await res.json();
    setMessage(res.ok ? data.message : data.error);
    if (res.ok) {
      cancelEdit();
      loadSchedules();
    }
  }

  function cancelEdit() {
    setForm(EMPTY_FORM);
    setPhoto(null);
    setEditId(null);
  }

  function editSchedule(schedule) {
    setEditId(schedule.id);
    setForm({
      origin_id: String(schedule.origin_id),
      destination_id: String(schedule.destination_id),
      depart_date: schedule.depart_date,
      depart_time: schedule.depart_time.slice(0, 5),
      price: schedule.price,
      quota: schedule.quota
    });
    window.scrollTo(0, 0);
  }

  async function deleteSchedule(schedule) {
    if (!window.confirm("Hapus jadwal ini?")) {
      return;
    }
    const res = await fetch(SCHEDULES_URL + "/" + schedule.id, { method: "DELETE" });
    const data = await res.json();
    setMessage(res.ok ? data.message : data.error);
    loadSchedules();
  }

  const shown = schedules.filter((schedule) => filterDate === "" || schedule.depart_date === filterDate);
  const inputClass = "w-full rounded border p-2";

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-bold">{editId ? "Ubah Jadwal" : "Tambah Jadwal"}</h1>
      <form onSubmit={saveSchedule} className="grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="origin_id" className="block text-sm">Kota Asal</label>
          <select id="origin_id" name="origin_id" value={form.origin_id} onChange={changeField} className={inputClass}>
            {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="destination_id" className="block text-sm">Kota Tujuan</label>
          <select id="destination_id" name="destination_id" value={form.destination_id} onChange={changeField} className={inputClass}>
            {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="depart_date" className="block text-sm">Tanggal</label>
          <input id="depart_date" name="depart_date" type="date" required value={form.depart_date} onChange={changeField} className={inputClass} />
        </div>
        <div>
          <label htmlFor="depart_time" className="block text-sm">Jam</label>
          <input id="depart_time" name="depart_time" type="time" required value={form.depart_time} onChange={changeField} className={inputClass} />
        </div>
        <div>
          <label htmlFor="price" className="block text-sm">Harga</label>
          <input id="price" name="price" type="number" min="1" required value={form.price} onChange={changeField} className={inputClass} />
        </div>
        <div>
          <label htmlFor="quota" className="block text-sm">Kuota</label>
          <input id="quota" name="quota" type="number" min="1" required value={form.quota} onChange={changeField} className={inputClass} />
        </div>
        <div>
          <label htmlFor="photo" className="block text-sm">Foto Armada (jpg, png, webp, maks 2 MB)</label>
          <input id="photo" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(event) => setPhoto(event.target.files[0])} className={inputClass} />
        </div>
        <div className="flex items-end gap-2">
          <button className="flex-1 rounded bg-blue-700 p-2 text-white">Simpan Jadwal</button>
          {editId && <button type="button" onClick={cancelEdit} className="rounded border p-2">Batal Ubah</button>}
        </div>
      </form>
      {message && <p role="status" className="mt-3">{message}</p>}

      <div className="mt-6 flex items-center gap-2">
        <label htmlFor="filterDate">Tampilkan tanggal</label>
        <input id="filterDate" type="date" value={filterDate} onChange={(event) => setFilterDate(event.target.value)} className="rounded border p-1" />
        <button onClick={() => setFilterDate("")} className="text-blue-700 underline">Semua</button>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full bg-white text-left shadow">
          <thead className="bg-gray-100">
            <tr><th className="p-2">Foto</th><th className="p-2">Rute</th><th className="p-2">Tanggal</th><th className="p-2">Harga</th><th className="p-2">Sisa / Kuota</th><th className="p-2">Aksi</th></tr>
          </thead>
          <tbody>
            {shown.map((schedule) => (
              <tr key={schedule.id} className="border-t">
                <td className="p-2">{schedule.photo && <img src={"/uploads/" + schedule.photo} alt="Foto armada" className="h-10 w-16 object-cover" />}</td>
                <td className="p-2">{schedule.origin_name} → {schedule.destination_name}</td>
                <td className="p-2">{schedule.depart_date} {schedule.depart_time.slice(0, 5)}</td>
                <td className="p-2">Rp {schedule.price.toLocaleString("id-ID")}</td>
                <td className="p-2">{schedule.seats_left} / {schedule.quota}</td>
                <td className="space-x-2 whitespace-nowrap p-2">
                  <button onClick={() => editSchedule(schedule)} className="text-blue-700 underline">Ubah</button>
                  <button onClick={() => deleteSchedule(schedule)} className="text-red-600 underline">Hapus</button>
                  <Link to={"/admin/bookings?schedule=" + schedule.id} className="underline">Penumpang</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

export default SchedulesPage;
