import { useEffect, useState } from "react";

const LOCATIONS_URL = "/api/v1/locations";

function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    const res = await fetch(LOCATIONS_URL);
    setLocations(await res.json());
  }

  async function addLocation(event) {
    event.preventDefault();
    if (name === "") {
      setMessage("Nama kota wajib diisi");
      return;
    }
    const res = await fetch(LOCATIONS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    setMessage(res.ok ? data.message : data.error);
    setName("");
    loadLocations();
  }

  async function deleteLocation(location) {
    if (!window.confirm("Hapus kota " + location.name + "?")) {
      return;
    }
    const res = await fetch(LOCATIONS_URL + "/" + location.id, { method: "DELETE" });
    const data = await res.json();
    setMessage(res.ok ? data.message : data.error);
    loadLocations();
  }

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Kelola Kota</h1>
      <form onSubmit={addLocation} className="flex gap-2">
        <label htmlFor="name" className="sr-only">Nama Kota</label>
        <input id="name" placeholder="Nama Kota" value={name} onChange={(event) => setName(event.target.value)} className="flex-1 rounded border p-2" />
        <button className="rounded bg-blue-700 px-4 text-white">Tambah Kota</button>
      </form>
      {message && <p role="status" className="mt-3">{message}</p>}
      <ul className="mt-4 divide-y rounded-lg bg-white shadow">
        {locations.map((location) => (
          <li key={location.id} className="flex items-center justify-between p-3">
            {location.name}
            <button onClick={() => deleteLocation(location)} className="rounded bg-red-600 px-3 py-1 text-white">Hapus</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default LocationsPage;
