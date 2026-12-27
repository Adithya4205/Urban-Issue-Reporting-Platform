import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import MapView from "./pages/MapView";
import AdminPanel from "./pages/AdminPanel";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        {/* Header */}
        <header className="navbar">
          <div className="logo">
            <Link to="/" style={{ textDecoration: "none", color: "white" }}>
              Urban Report
            </Link>
          </div>
          <nav className="nav-links">
            {/* Changed from /login to /admin */}
            <Link to="/admin">Admin</Link>
          </nav>
        </header>

        {/* Pages */}
        <main className="main">
          <Routes>
            <Route path="/" element={<MapView />} />
            {/* Removed '/login' route */}
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="footer">
          © 2025 Urban Issue Reporting | Hackathon Project
        </footer>
      </div>
    </BrowserRouter>
  );
}
