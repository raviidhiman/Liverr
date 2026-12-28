import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import Logo from "./Logo";
import Avatar from "./Avatar";
import Icon from "./Icons";
import { CATEGORIES } from "../../utils/helpers";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);
  const menuRef = useRef(null);

  // Poll unread message count while logged in
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    let alive = true;
    const load = () => api.get("/messages/unread").then((r) => alive && setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, [user, location.pathname]);

  useEffect(() => { setMenu(false); }, [location.pathname]);
  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/gigs${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ""}`);
  };
  const linkCls = ({ isActive }) => `text-sm font-medium transition-colors hover:text-brand ${isActive ? "text-brand" : "text-ink-soft"}`;

  return (
    <header className="sticky top-0 z-40 bg-paper border-b border-black/10">
      <div className="container flex items-center gap-4 lg:gap-6 h-16">
        <Logo />
        <form onSubmit={submit} className="flex-1 max-w-lg hidden sm:flex" role="search">
          <label htmlFor="nav-search" className="sr-only">Search services</label>
          <input
            id="nav-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input rounded-r-none border-r-0"
            placeholder="Search services"
          />
          <button className="btn-primary rounded-l-none px-4" aria-label="Search" type="submit">
            <Icon name="search" size={18} />
          </button>
        </form>
        <nav className="ml-auto flex items-center gap-4 md:gap-5" aria-label="Main">
          <NavLink to="/gigs" className={linkCls}>Explore</NavLink>
          {user ? (
            <>
              <NavLink to="/inbox" className={linkCls}>
                <span className="relative inline-flex items-center gap-1.5">
                  Messages
                  {unread > 0 && (
                    <span className="bg-brand text-white text-[11px] font-medium rounded-full min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center tabular-nums">{unread}</span>
                  )}
                </span>
              </NavLink>
              <NavLink to="/orders" className={`${linkCls} hidden md:inline`}>Orders</NavLink>
              <NavLink to="/favorites" className={`${linkCls} hidden md:inline`}>Saved</NavLink>
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenu((m) => !m)} className="flex items-center rounded-full" aria-label="Account menu" aria-expanded={menu}>
                  <Avatar user={user} size={32} />
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-56 bg-paper-card border border-black/10 rounded-xl shadow-[0_8px_24px_rgba(31,27,22,0.10)] py-2 text-sm">
                    <div className="px-4 pb-2 pt-1 border-b border-black/5 mb-1">
                      <div className="font-medium truncate">{user.name}</div>
                      <div className="text-xs text-ink-mute capitalize">{user.role}</div>
                    </div>
                    <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors" to="/dashboard">Dashboard</Link>
                    {user.role === "seller" && <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors" to="/my-gigs">My gigs</Link>}
                    {user.role === "seller" && <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors" to="/gigs/new">Create a gig</Link>}
                    <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors md:hidden" to="/orders">Orders</Link>
                    <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors md:hidden" to="/favorites">Saved gigs</Link>
                    <Link className="block px-4 py-2 hover:bg-paper-raised transition-colors" to={`/profile/${user._id}`}>Profile</Link>
                    <button onClick={() => { logout(); navigate("/"); }} className="w-full text-left px-4 py-2 hover:bg-paper-raised transition-colors text-[#9d2a22] border-t border-black/5 mt-1">Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-ink-soft hover:text-brand transition-colors">Sign in</Link>
              <Link to="/register" className="btn-primary !py-2 !px-4">Join</Link>
            </>
          )}
        </nav>
      </div>
      <div className="hidden lg:block border-t border-black/5">
        <nav aria-label="Categories" className="container flex justify-between h-10 items-center text-[13px] text-ink-soft">
          {CATEGORIES.map((c) => (
            <Link key={c.name} to={`/gigs?category=${encodeURIComponent(c.name)}`} className="hover:text-brand whitespace-nowrap transition-colors">
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
