import { useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getSession, logout } from "../services/auth.js";
import { CartIcon, UserIcon } from "./icons.jsx";
import "../styles/layout.css";

export default function Navbar({
  search = "",
  onSearchChange,
  cartCount = 0,
  showSearch,
  containerClass,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();

  const isSellerPage =
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/tambah-barang") ||
    location.pathname.startsWith("/kelola-stok") ||
    location.pathname.startsWith("/kelola-pesanan") ||
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/daftar-barang");
  const isSeller = session?.role === "penjual" || isSellerPage;

  const shouldShowSearch =
    showSearch !== undefined
      ? showSearch
      : location.pathname === "/" && !isSellerPage;

  // geser menu otomatis supaya menu yang sedang aktif selalu kelihatan
  useEffect(() => {
    document
      .querySelector(".navbar__link--active")
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const linkClass = ({ isActive }) =>
    "navbar__link" + (isActive ? " navbar__link--active" : "");

  const displayName = session?.nama || (isSeller ? "Penjual" : "Tamu");
  const innerClass = containerClass || "container";

  return (
    <header className="navbar">
      <div className={`navbar__inner ${innerClass}`}>
        <Link to="/" className="navbar__brand">
          <img src="/logo.png" alt="Toko Rejeki Moro" />
        </Link>

        <nav className="navbar__links" aria-label="Menu utama">
          <NavLink to="/" end className={linkClass}>
            Beranda
          </NavLink>  

          {!isSeller && (
            <>
              <NavLink to="/pesanan-saya" className={linkClass}>
                Pesanan Saya
              </NavLink>
            </>
          )}

          {isSeller && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/kelola-pesanan" className={linkClass}>
                Pesanan
              </NavLink>
              <NavLink to="/daftar-barang" className={linkClass}>
                Daftar Barang
              </NavLink>
              <NavLink to="/kelola-stok" className={linkClass}>
                Kelola Stok
              </NavLink>
              <NavLink to="/tambah-barang" className={linkClass}>
                Tambah Barang
              </NavLink>
            </>
          )}
        </nav>

        {shouldShowSearch && (
          <div className="navbar__search">
            <input
              type="search"
              placeholder="Cari barang..."
              aria-label="Cari barang"
              value={search}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
        )}

        <div
          className="navbar__actions"
          style={{ marginLeft: shouldShowSearch ? undefined : "auto" }}
        >
          {!isSeller && (
            <button
              type="button"
              className="icon-btn"
              aria-label={`Keranjang, ${cartCount} barang`}
              onClick={() => {
                if (!session) {
                  navigate("/login");
                } else {
                  navigate("/keranjang");
                }
              }}
            >
              <CartIcon />
              {cartCount > 0 && (
                <span className="icon-btn__badge">{cartCount}</span>
              )}
            </button>
          )}

          {session ? (
            <>
              <span className="navbar__user">{displayName}</span>
              <span className="avatar">
                <UserIcon />
              </span>
              <button
                type="button"
                className="outline-btn"
                onClick={handleLogout}
              >
                Keluar
              </button>
            </>
          ) : (
            <button
              type="button"
              className="outline-btn"
              onClick={() => navigate("/login")}
            >
              Masuk
            </button>
          )}
        </div>
      </div>
    </header>
  );
}