import { useState } from "react";
import { useNavigate } from "react-router-dom";

const REGISTER_URL = "/api/v1/auth/register";

function RegisterPage({ setUser }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function register(event) {
    event.preventDefault();
    if (name === "" || email === "" || password === "") {
      setMessage("Semua kolom wajib diisi");
      return;
    }
    const res = await fetch(REGISTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setUser(data);
    navigate("/");
  }

  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-bold">Daftar</h1>
      <form onSubmit={register} className="space-y-3">
        <label htmlFor="name" className="block">Nama</label>
        <input id="name" value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded border p-2" />
        <label htmlFor="email" className="block">Email</label>
        <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded border p-2" />
        <label htmlFor="password" className="block">Password</label>
        <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded border p-2" />
        {message && <p role="alert" className="text-red-600">{message}</p>}
        <button className="w-full rounded bg-blue-700 p-2 text-white">Daftar</button>
      </form>
    </main>
  );
}

export default RegisterPage;
