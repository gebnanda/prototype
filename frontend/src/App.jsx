import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import TicketPage from "./pages/TicketPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import LocationsPage from "./pages/admin/LocationsPage.jsx";
import SchedulesPage from "./pages/admin/SchedulesPage.jsx";
import BookingsPage from "./pages/admin/BookingsPage.jsx";

const AUTH_URL = "/api/v1/auth";

function App() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    const res = await fetch(AUTH_URL);
    if (res.ok) {
      setUser(await res.json());
    }
    setChecked(true);
  }

  if (!checked) {
    return <p className="p-4">Memuat...</p>;
  }

  const login = <Navigate to="/login" />;
  const isAdmin = user !== null && user.role === "admin";

  return (
    <BrowserRouter>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage setUser={setUser} />} />
        <Route path="/booking/:id" element={user ? <BookingPage user={user} /> : login} />
        <Route path="/ticket/:code" element={user ? <TicketPage /> : login} />
        <Route path="/history" element={user ? <HistoryPage /> : login} />
        <Route path="/admin/locations" element={isAdmin ? <LocationsPage /> : login} />
        <Route path="/admin/schedules" element={isAdmin ? <SchedulesPage /> : login} />
        <Route path="/admin/bookings" element={isAdmin ? <BookingsPage /> : login} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
