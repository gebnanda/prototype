import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const LOGIN_URL = "/api/v1/auth/login";

function LoginPage({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("pelanggan@otw.test");
  const [password, setPassword] = useState("pelanggan123");
  const [message, setMessage] = useState("");

  async function login(event) {
    event.preventDefault();
    const res = await fetch(LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setUser(data);
    navigate(data.role === "admin" ? "/admin/schedules" : "/");
  }

  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-bold">Masuk</h1>
      <form onSubmit={login} className="space-y-3">
        <label htmlFor="email" className="block">Email</label>
        <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded border p-2" />
        <label htmlFor="password" className="block">Password</label>
        <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded border p-2" />
        {message && <p role="alert" className="text-red-600">{message}</p>}
        <button className="w-full rounded bg-blue-700 p-2 text-white">Masuk</button>
      </form>
      <p className="mt-3 text-sm text-gray-600">Admin, admin@otw.test / admin123</p>
      <p className="mt-1 text-sm">Belum punya akun? <Link to="/register" className="text-blue-700 underline">Daftar</Link></p>
    </main>
  );
}

export default LoginPage;
