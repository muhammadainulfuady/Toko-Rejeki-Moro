import { useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getSession, logout } from "../services/auth.js";
import { CartIcon, UserIcon } from "./icons.jsx";

export default function Navbar({
  search = "",
  onSearchChange,
  cartCount = 0,
  showSearch,
  containerClass,
  onLogoutClick,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();

  const isSellerPage =
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/tambah-barang") ||
    location.pathname.startsWith("/kelola-stok") ||
    location.pathname.startsWith("/kelola-pesanan") ||
    location.pathname.startsWith("/daftar-barang");
  const isSeller = session?.role === "penjual" || isSellerPage;

  const shouldShowSearch =
    showSearch !== undefined
      ? showSearch
      : location.pathname === "/" && !isSellerPage;

  useEffect(() => {
    document
      .querySelector(".nav-link-active")
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [location.pathname]);

  async function handleLogout() {
    if (onLogoutClick) {
      onLogoutClick();
      return;
    }
    await logout();
    navigate("/login");
  }

  const linkClass = ({ isActive }) =>
    `px-4 py-2.5 rounded-lg font-semibold whitespace-nowrap text-sm md:text-base transition-colors ${
      isActive
        ? "bg-red text-white nav-link-active"
        : "text-ink hover:bg-[#faf1ec]"
    }`;

  const displayName = session?.nama || (isSeller ? "Penjual" : "Tamu");
  const innerClass = containerClass || "w-full max-w-[1200px] mx-auto px-6";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-line">
      <div className={`flex flex-wrap lg:flex-nowrap items-center gap-3 sm:gap-5 min-h-[72px] py-3 lg:py-0 ${innerClass}`}>
        <Link to="/" className="shrink-0 flex items-center">
          <img src="/logo.png" alt="Toko Rejeki Moro" className="block h-[44px] sm:h-[52px] w-auto" />
        </Link>

        <nav className="order-3 lg:order-2 flex items-center gap-2 overflow-x-auto min-w-0 max-w-full pb-1 lg:pb-0" aria-label="Menu utama">
          <NavLink to="/" end className={linkClass}>
            Beranda
          </NavLink>  

          {!isSeller && (
            <NavLink
              to="/pesanan-saya"
              className={linkClass}
              onClick={(e) => {
                if (!session) {
                  e.preventDefault();
                  navigate("/login");
                }
              }}
            >
              Pesanan Saya
            </NavLink>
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
          <div className="order-4 lg:order-3 w-full lg:w-auto flex-1 basis-[200px] lg:basis-[240px] min-w-[200px]">
            <input
              type="search"
              placeholder="Cari barang..."
              aria-label="Cari barang"
              value={search}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="w-full h-11 px-4 border border-[#ddd] rounded-lg bg-white text-[#111] focus:outline-red"
            />
          </div>
        )}

        <div
          className={`order-2 lg:order-4 flex items-center gap-3 ${shouldShowSearch ? "ml-auto lg:ml-0" : "ml-auto"}`}
        >
          {!isSeller && (
            <button
              type="button"
              className="relative w-11 h-11 grid place-items-center border border-[#ddd] rounded-lg bg-white text-ink hover:bg-[#faf1ec] cursor-pointer focus-visible:outline-2 focus-visible:outline-red"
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
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-red text-white text-[0.7rem] font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {session ? (
            <>
              <span className="hidden md:inline font-semibold whitespace-nowrap text-ink text-sm sm:text-base">
                {displayName}
              </span>
              <span className="w-10 h-10 grid place-items-center rounded-full bg-red text-white shrink-0">
                <UserIcon />
              </span>
              <button
                type="button"
                className="h-10 px-3.5 border border-[#ddd] rounded-lg bg-white text-ink font-semibold text-sm hover:bg-[#faf1ec] cursor-pointer focus-visible:outline-2 focus-visible:outline-red"
                onClick={handleLogout}
              >
                Keluar
              </button>
            </>
          ) : (
            <button
              type="button"
              className="h-10 px-4 border border-[#ddd] rounded-lg bg-white text-ink font-semibold text-sm hover:bg-[#faf1ec] cursor-pointer focus-visible:outline-2 focus-visible:outline-red"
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