import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight, Plus, LogOut, LayoutDashboard, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const closeNav = () => setOpen(false);

  return (
    <header className="header">
      <div className="nav wrap">
        <Link to="/" className="brand" onClick={closeNav}>
          <span className="brand-mark">S</span>
          <span>
            Sapphire<span className="brand-light">Estate</span>
            <small>FIND YOUR PLACE</small>
          </span>
        </Link>
        <button className="mobile-menu" aria-label="Toggle Navigation" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav className={open ? "nav-links show" : "nav-links"}>
          <Link to="/" onClick={closeNav}>Explore</Link>
          {import.meta.env.VITE_ENABLE_AI_HUB === "true" && (
            <Link to="/ai-hub" onClick={closeNav}>
              <Sparkles size={15} /> AI Hub
            </Link>
          )}
          {user ? (
            <>
              <Link to="/list-property" className="nav-cta" onClick={closeNav}>
                <Plus size={16} /> List property
              </Link>
              <Link to="/dashboard" onClick={closeNav}>
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button className="link-button" onClick={() => { logout(); closeNav(); }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeNav}>Log in</Link>
              <Link to="/register" className="nav-cta" onClick={closeNav}>
                Get started <ArrowRight size={15} />
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
