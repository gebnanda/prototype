import { Link, useNavigate } from "react-router-dom";

const LOGOUT_URL = "/api/v1/auth/logout";

function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  async function logout() {
    await fetch(LOGOUT_URL, { method: "POST" });
    setUser(null);
    navigate("/");
  }

  const linkClass = "rounded px-2 py-1 hover:bg-blue-600";

  return (
    <nav className="bg-blue-700 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 p-3">
        <Link to="/" className="mr-auto text-xl font-bold">OTW</Link>
        <Link to="/" className={linkClass}>Cari Jadwal</Link>
        {user && user.role === "pelanggan" && <Link to="/history" className={linkClass}>Riwayat</Link>}
        {user && user.role === "admin" && <Link to="/admin/locations" className={linkClass}>Kota</Link>}
        {user && user.role === "admin" && <Link to="/admin/schedules" className={linkClass}>Jadwal</Link>}
        {user && user.role === "admin" && <Link to="/admin/bookings" className={linkClass}>Penumpang</Link>}
        {user && <span className="px-2 text-sm text-blue-100">{user.name}</span>}
        {user && <button onClick={logout} className="rounded bg-white px-3 py-1 text-blue-700">Keluar</button>}
        {!user && <Link to="/login" className={linkClass}>Masuk</Link>}
        {!user && <Link to="/register" className="rounded bg-white px-3 py-1 text-blue-700">Daftar</Link>}
      </div>
    </nav>
  );
}

export default Navbar;
