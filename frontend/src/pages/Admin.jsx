import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { getSession } from "../services/session.js";
import {
  SearchIcon,
  BellIcon,
  BoxIcon,
  AlertTriangleIcon,
  TrendingUpIcon,
  CartIcon,
  RefreshCwIcon,
  PlusIcon,
  MinusIcon,
  PencilIcon,
  TrashIcon,
  XIcon,
  CheckIcon,
  PhotoPlaceholderIcon,
  CloudUploadIcon,
} from "../components/icons.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/admin.css";

export default function Admin() {
  const navigate = useNavigate();
  const session = getSession();

  // Data states
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: '' }

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("all");
  const [stockFilter, setStockFilter] = useState("all"); // 'all' | 'safe' | 'low' | 'empty'
  const [sortBy, setSortBy] = useState("name-asc"); // 'name-asc' | 'stock-desc' | 'stock-asc' | 'price-desc' | 'price-asc'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selection states
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal Ubah states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({
    nama_barang: "",
    id_kategori: "",
    harga: 0,
    stok: 0,
  });
  const [editPhotoFile, setEditPhotoFile] = useState(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const editFileInputRef = useRef(null);

  // Modal Hapus states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick updating stock lock
  const [updatingStockId, setUpdatingStockId] = useState(null);

  // Show toast notification helper
  function showToast(text, type = "success") {
    setToast({ text, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  }

  // Load data from backend
  async function loadData() {
    setLoading(true);
    try {
      const [barangData, kategoriData] = await Promise.all([
        api("/barang/daftar"),
        api("/kategori/daftar"),
      ]);
      setItems(barangData || []);
      setCategories(kategoriData || []);
    } catch (err) {
      showToast(err.message || "Gagal memuat data barang", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Quick stock adjuster (+ / -)
  async function handleQuickStock(item, delta) {
    const newStock = Math.max(0, Number(item.stok) + delta);
    if (newStock === item.stok) return;

    setUpdatingStockId(item.id_barang);
    try {
      await api("/barang/ubah", {
        method: "PUT",
        body: {
          id_barang: item.id_barang,
          nama_barang: item.nama_barang,
          id_kategori: item.id_kategori,
          harga: item.harga,
          stok: newStock,
        },
      });

      // Update local state smoothly
      setItems((prev) =>
        prev.map((it) =>
          it.id_barang === item.id_barang ? { ...it, stok: newStock } : it,
        ),
      );
      showToast(`Stok "${item.nama_barang}" diperbarui: ${newStock}`);
    } catch (err) {
      showToast(err.message || "Gagal memperbarui stok", "error");
    } finally {
      setUpdatingStockId(null);
    }
  }

  // Open Edit Modal
  function handleOpenEdit(item) {
    setEditItem(item);
    setEditForm({
      nama_barang: item.nama_barang,
      id_kategori: item.id_kategori,
      harga: item.harga,
      stok: item.stok,
    });
    setEditPhotoFile(null);
    setEditPhotoPreview(
      item.foto_barang ? `/uploads/barang/${item.foto_barang}` : null,
    );
    setEditModalOpen(true);
  }

  // Handle Photo input in Edit modal
  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
      showToast(
        "Format foto tidak valid. Gunakan JPG, PNG, atau WEBP.",
        "error",
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto maksimal 5 MB.", "error");
      return;
    }

    if (editPhotoPreview && editPhotoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(editPhotoPreview);
    }
    setEditPhotoFile(file);
    setEditPhotoPreview(URL.createObjectURL(file));
  }

  // Submit Edit Modal
  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editItem) return;

    if (!editForm.nama_barang.trim()) {
      showToast("Nama barang wajib diisi", "error");
      return;
    }

    setIsUpdating(true);
    try {
      if (editPhotoFile) {
        // Gunakan multipart/form-data jika ada foto baru
        const formData = new FormData();
        formData.append("id_barang", editItem.id_barang);
        formData.append("nama_barang", editForm.nama_barang.trim());
        formData.append("id_kategori", editForm.id_kategori);
        formData.append("harga", editForm.harga);
        formData.append("stok", editForm.stok);
        formData.append("foto_barang", editPhotoFile);

        await api("/barang/ubah", {
          method: "PUT",
          body: formData,
        });
      } else {
        // Gunakan JSON jika tidak ada perubahan foto
        await api("/barang/ubah", {
          method: "PUT",
          body: {
            id_barang: editItem.id_barang,
            nama_barang: editForm.nama_barang.trim(),
            id_kategori: Number(editForm.id_kategori),
            harga: Number(editForm.harga),
            stok: Number(editForm.stok),
          },
        });
      }

      showToast("Data barang berhasil diperbarui!");
      setEditModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message || "Gagal mengubah data barang", "error");
    } finally {
      setIsUpdating(false);
    }
  }

  // Open Delete Modal
  function handleOpenDelete(item) {
    setItemToDelete(item);
    setDeleteModalOpen(true);
  }

  // Confirm Delete
  async function handleConfirmDelete() {
    if (!itemToDelete) return;

    setIsDeleting(true);
    try {
      await api("/barang/hapus", {
        method: "DELETE",
        body: { id_barang: itemToDelete.id_barang },
      });
      showToast(
        `Barang "${itemToDelete.nama_barang}" berhasil dihapus dari etalase!`,
      );
      setDeleteModalOpen(false);
      setItemToDelete(null);
      loadData();
    } catch (err) {
      showToast(err.message || "Gagal menghapus barang", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  // Metrics calculation
  const totalSku = items.length;
  const lowStockCount = items.filter((i) => i.stok > 0 && i.stok <= 5).length;
  const emptyStockCount = items.filter((i) => i.stok === 0).length;
  const bestSellerCount = Math.min(
    12,
    Math.max(1, Math.floor(items.length * 0.25)),
  );

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      counts[item.id_kategori] = (counts[item.id_kategori] || 0) + 1;
    });
    return counts;
  }, [items]);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        // Search filter (nama / sku)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = item.nama_barang.toLowerCase().includes(q);
          const matchesCategory = item.nama_kategori?.toLowerCase().includes(q);
          const matchesSku = `sku-${item.id_barang}`.includes(q);
          if (!matchesName && !matchesCategory && !matchesSku) return false;
        }

        // Category filter
        if (
          selectedKategori !== "all" &&
          String(item.id_kategori) !== String(selectedKategori)
        ) {
          return false;
        }

        // Stock filter
        if (stockFilter === "safe" && item.stok <= 5) return false;
        if (stockFilter === "low" && (item.stok <= 0 || item.stok > 5))
          return false;
        if (stockFilter === "empty" && item.stok > 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name-asc")
          return a.nama_barang.localeCompare(b.nama_barang);
        if (sortBy === "stock-desc") return b.stok - a.stok;
        if (sortBy === "stock-asc") return a.stok - b.stok;
        if (sortBy === "price-desc") return b.harga - a.harga;
        if (sortBy === "price-asc") return a.harga - b.harga;
        return 0;
      });
  }, [items, searchQuery, selectedKategori, stockFilter, sortBy]);

  // Pagination calculation
  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / itemsPerPage),
  );
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage, itemsPerPage]);

  // Helper formatting SKU
  function getSkuCode(item) {
    const prefix = item.nama_kategori
      ? item.nama_kategori.substring(0, 3).toUpperCase()
      : "BRG";
    return `SKU : ${prefix} - ${String(item.id_barang).padStart(3, "0")}`;
  }

  // Toggle selection
  function handleToggleSelectAll(e) {
    if (e.target.checked) {
      setSelectedIds(paginatedItems.map((it) => it.id_barang));
    } else {
      setSelectedIds([]);
    }
  }

  function handleToggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }

  return (
    <div className="kelola-page">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notice toast-notice--${toast.type}`}>
          {toast.type === "success" ? <CheckIcon /> : <AlertTriangleIcon />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Seller Top Navigation Bar */}
      <header className="seller-nav">
        <div className="seller-nav__container">
          <nav className="seller-nav__tabs" aria-label="Menu Navigasi Penjual">
            <Link
              to="/admin"
              className="seller-nav__tab seller-nav__tab--active"
            >
              Kelola Produk
            </Link>
            <Link to="/kelola-stok" className="seller-nav__tab">
              Kelola Stok
            </Link>
            <Link to="/tambah-barang" className="seller-nav__tab">
              Tambah Barang
            </Link>
            <span
              className="seller-nav__tab"
              style={{ cursor: "pointer", opacity: 0.85 }}
            >
              Pesanan Masuk
            </span>
            <span
              className="seller-nav__tab"
              style={{ cursor: "pointer", opacity: 0.85 }}
            >
              Laporan Penjualan
            </span>
          </nav>

          <div className="seller-nav__right">
            <div className="status-toko-badge">
              <span className="status-toko-badge__dot" />
              <span>Toko Buka</span>
            </div>

            <button
              type="button"
              className="seller-nav__icon-btn"
              title="Notifikasi Toko"
              aria-label="Notifikasi"
            >
              <BellIcon />
              <span className="seller-nav__badge-dot" />
            </button>

            <div className="seller-profile-chip">
              <div className="seller-profile-chip__avatar">
                {session?.nama
                  ? session.nama.substring(0, 2).toUpperCase()
                  : "IR"}
              </div>
              <div className="seller-profile-chip__info">
                <span className="seller-profile-chip__name">
                  {session?.nama || "Ibu Ratna"}
                </span>
                <span className="seller-profile-chip__role">Pemilik Toko</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="kelola-container">
        {/* Page Title & Actions */}
        <section className="kelola-header">
          <div>
            <h1 className="kelola-header__title">
              Kelola & Perbarui Data Barang
            </h1>
            <p className="kelola-header__desc">
              Ubah informasi harga, stok, ketersediaan, atau hapus barang yang
              sudah tidak dijual di etalase Toko Rejeki Moro.
            </p>
          </div>
          <div className="kelola-header__actions">
            <button
              type="button"
              className="btn-secondary-peach"
              onClick={loadData}
              title="Muat ulang data dari database"
            >
              <RefreshCwIcon />
              <span>Simpan Semua Perubahan</span>
            </button>
            <Link to="/tambah-barang" className="btn-primary-maroon">
              <PlusIcon />
              <span>Tambah Barang Baru</span>
            </Link>
          </div>
        </section>

        {/* 4 Stat Summary Cards */}
        <section className="stat-cards-grid">
          {/* Card 1: Total Barang Aktif */}
          <div className="stat-card">
            <div className="stat-card__info">
              <span className="stat-card__label">Total Barang Aktif</span>
              <div className="stat-card__value-row">
                <span className="stat-card__number">{totalSku}</span>
                <span className="stat-card__badge stat-card__badge--sku">
                  SKU
                </span>
              </div>
            </div>
            <div className="stat-card__icon-box stat-card__icon-box--red">
              <BoxIcon />
            </div>
          </div>

          {/* Card 2: Stok Menipis */}
          <div className="stat-card">
            <div className="stat-card__info">
              <span className="stat-card__label">Stok Menipis (&le; 5)</span>
              <div className="stat-card__value-row">
                <span className="stat-card__number">{lowStockCount}</span>
                <span className="stat-card__badge stat-card__badge--amber">
                  Perlu Restok
                </span>
              </div>
            </div>
            <div className="stat-card__icon-box stat-card__icon-box--amber">
              <AlertTriangleIcon />
            </div>
          </div>

          {/* Card 3: Stok Habis */}
          <div className="stat-card">
            <div className="stat-card__info">
              <span className="stat-card__label">Stok Habis / Kosong</span>
              <div className="stat-card__value-row">
                <span className="stat-card__number">{emptyStockCount}</span>
                <span className="stat-card__badge stat-card__badge--red">
                  Segera Pasok
                </span>
              </div>
            </div>
            <div className="stat-card__icon-box stat-card__icon-box--red">
              <CartIcon />
            </div>
          </div>

          {/* Card 4: Produk Terlaris */}
          <div className="stat-card">
            <div className="stat-card__info">
              <span className="stat-card__label">
                Produk Terlaris Bulan Ini
              </span>
              <div className="stat-card__value-row">
                <span className="stat-card__number">{bestSellerCount}</span>
                <span className="stat-card__badge stat-card__badge--green">
                  Favorit Warga
                </span>
              </div>
            </div>
            <div className="stat-card__icon-box stat-card__icon-box--green">
              <TrendingUpIcon />
            </div>
          </div>
        </section>

        {/* Filter Card */}
        <section className="filter-card">
          <div className="filter-card__top">
            <div className="search-box">
              <span className="search-box__icon">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="search-box__input"
                placeholder="Cari nama barang, barcode, atau SKU..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="filter-dropdowns">
              <select
                className="filter-select"
                value={stockFilter}
                onChange={(e) => {
                  setStockFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">Semua Status Stok</option>
                <option value="safe">Stok Aman (&gt; 5)</option>
                <option value="low">Stok Menipis (&le; 5)</option>
                <option value="empty">Stok Habis (0)</option>
              </select>

              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name-asc">Nama (A - Z)</option>
                <option value="stock-desc">Stok Terbanyak</option>
                <option value="stock-asc">Stok Tersedikit</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="price-asc">Harga Terendah</option>
              </select>
            </div>
          </div>

          {/* Category Pill Tabs */}
          <div className="category-pills">
            <button
              type="button"
              className={`category-pill ${selectedKategori === "all" ? "category-pill--active" : ""}`}
              onClick={() => {
                setSelectedKategori("all");
                setCurrentPage(1);
              }}
            >
              Semua Barang ({items.length})
            </button>
            {categories.map((kat) => (
              <button
                key={kat.id_kategori}
                type="button"
                className={`category-pill ${
                  String(selectedKategori) === String(kat.id_kategori)
                    ? "category-pill--active"
                    : ""
                }`}
                onClick={() => {
                  setSelectedKategori(kat.id_kategori);
                  setCurrentPage(1);
                }}
              >
                {kat.nama_kategori} ({categoryCounts[kat.id_kategori] || 0})
              </button>
            ))}
          </div>
        </section>

        {/* Table Card */}
        <section className="kelola-table-card">
          <div className="table-responsive">
            <table className="kelola-table">
              <thead>
                <tr>
                  <th style={{ width: 40, textAlign: "center" }}>
                    <input
                      type="checkbox"
                      checked={
                        paginatedItems.length > 0 &&
                        paginatedItems.every((it) =>
                          selectedIds.includes(it.id_barang),
                        )
                      }
                      onChange={handleToggleSelectAll}
                    />
                  </th>
                  <th>Informasi Produk & SKU</th>
                  <th>Harga Jual</th>
                  <th>Stok Aktual</th>
                  <th>Terakhir Diubah</th>
                  <th style={{ textAlign: "center" }}>Aksi Kelola</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      style={{ textAlign: "center", padding: "40px 0" }}
                    >
                      <p style={{ color: "#786558", fontSize: "0.9375rem" }}>
                        Memuat data barang toko...
                      </p>
                    </td>
                  </tr>
                ) : paginatedItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      style={{ textAlign: "center", padding: "48px 0" }}
                    >
                      <p
                        style={{
                          color: "#786558",
                          fontWeight: 600,
                          margin: "0 0 6px",
                        }}
                      >
                        Tidak ada barang ditemukan
                      </p>
                      <span style={{ color: "#9c8a7d", fontSize: "0.8125rem" }}>
                        Coba ubah kata kunci pencarian atau filter kategori
                        Anda.
                      </span>
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((item) => {
                    const isSelected = selectedIds.includes(item.id_barang);
                    const isLow = item.stok > 0 && item.stok <= 5;
                    const isEmpty = item.stok === 0;
                    const isSafe = item.stok > 5;

                    return (
                      <tr key={item.id_barang}>
                        <td style={{ textAlign: "center" }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(item.id_barang)}
                          />
                        </td>

                        {/* Product Info */}
                        <td>
                          <div className="product-cell">
                            {item.foto_barang ? (
                              <img
                                src={`/uploads/barang/${item.foto_barang}`}
                                alt={item.nama_barang}
                                className="product-cell__thumb"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <div className="product-cell__thumb-placeholder">
                                <PhotoPlaceholderIcon />
                              </div>
                            )}
                            <div className="product-cell__meta">
                              <div className="product-cell__top">
                                <span className="product-cell__name">
                                  {item.nama_barang}
                                </span>
                                {item.nama_kategori && (
                                  <span className="product-cell__category-badge">
                                    {item.nama_kategori}
                                  </span>
                                )}
                              </div>
                              <div className="product-cell__sub">
                                <span>{getSkuCode(item)}</span>
                                {item.stok > 20 && (
                                  <span className="product-cell__tag">
                                    Terlaris
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td>
                          <span style={{ fontWeight: 700, color: "#b8432a", fontSize: "0.9375rem" }}>
                            Rp {Number(item.harga).toLocaleString("id-ID")}
                          </span>
                        </td>

                        {/* Stock & Quick Stepper */}
                        <td>
                          <div className="stock-stepper">
                            <span
                              className={`stock-pill ${
                                isEmpty
                                  ? "stock-pill--empty"
                                  : isLow
                                    ? "stock-pill--low"
                                    : "stock-pill--safe"
                              }`}
                            >
                              {isEmpty
                                ? "0 (Habis)"
                                : isLow
                                  ? `+ ${item.stok} (Menipis)`
                                  : `+ ${item.stok} Sak/Pcs`}
                            </span>

                            <button
                              type="button"
                              className="stock-stepper__btn"
                              title="Kurangi Stok (1)"
                              disabled={
                                item.stok === 0 ||
                                updatingStockId === item.id_barang
                              }
                              onClick={() => handleQuickStock(item, -1)}
                            >
                              <MinusIcon />
                            </button>

                            <button
                              type="button"
                              className="stock-stepper__btn"
                              title="Tambah Stok (1)"
                              disabled={updatingStockId === item.id_barang}
                              onClick={() => handleQuickStock(item, 1)}
                            >
                              <PlusIcon />
                            </button>
                          </div>
                        </td>

                        {/* Terakhir Diubah */}
                        <td>
                          <div
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            <span style={{ fontWeight: 600, color: "#3b2c22" }}>
                              Hari ini
                            </span>
                            <span
                              style={{ fontSize: "0.75rem", color: "#8c7668" }}
                            >
                              oleh {session?.nama || "Bu Ratna"}
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td>
                          <div
                            className="actions-cell"
                            style={{ justifyContent: "center" }}
                          >
                            <button
                              type="button"
                              className="btn-action-edit"
                              onClick={() => handleOpenEdit(item)}
                              title="Ubah data barang"
                            >
                              <PencilIcon />
                              <span>Ubah</span>
                            </button>
                            <button
                              type="button"
                              className="btn-action-delete"
                              onClick={() => handleOpenDelete(item)}
                              title="Hapus barang"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div className="kelola-table-footer">
            <span>
              Menampilkan {paginatedItems.length} dari {filteredItems.length}{" "}
              barang dagangan
            </span>

            <div className="pagination">
              <button
                type="button"
                className="pagination__btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                &lsaquo;
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    className={`pagination__btn ${
                      currentPage === page ? "pagination__btn--active" : ""
                    }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                className="pagination__btn"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                &rsaquo;
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* MODAL UBAH BARANG (PPL-03 & PPL-04) */}
      {editModalOpen && (
        <div className="modal-overlay" onClick={() => setEditModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Ubah Data Barang</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditModalOpen(false)}
              >
                <XIcon />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="modal-body">
                {/* Nama Barang */}
                <div className="form-group">
                  <label className="form-label">Nama Barang</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.nama_barang}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        nama_barang: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Beras Pulen Rojo Lele 5kg"
                    required
                  />
                </div>

                {/* Kategori */}
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <select
                    className="form-select"
                    value={editForm.id_kategori}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        id_kategori: e.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map((kat) => (
                      <option key={kat.id_kategori} value={kat.id_kategori}>
                        {kat.nama_kategori}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Harga & Stok Row */}
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Harga Jual (Rp)</label>
                    <input
                      type="number"
                      className="form-input"
                      min="1"
                      value={editForm.harga}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          harga: Math.max(1, Number(e.target.value)),
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Stok Barang</label>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      value={editForm.stok}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          stok: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      required
                    />
                  </div>
                </div>

                {/* Foto Barang */}
                <div className="form-group">
                  <label className="form-label">Foto Barang</label>
                  <div className="modal-photo-picker">
                    {editPhotoPreview ? (
                      <img
                        src={editPhotoPreview}
                        alt="Preview Foto"
                        className="modal-photo-preview"
                      />
                    ) : (
                      <div className="modal-photo-placeholder">
                        <PhotoPlaceholderIcon />
                      </div>
                    )}
                    <div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        ref={editFileInputRef}
                        style={{ display: "none" }}
                        onChange={handlePhotoChange}
                      />
                      <button
                        type="button"
                        className="btn-secondary-peach"
                        style={{ padding: "6px 14px", fontSize: "0.8125rem" }}
                        onClick={() => editFileInputRef.current?.click()}
                      >
                        <CloudUploadIcon />
                        <span>Pilih Foto Baru</span>
                      </button>
                      <p
                        style={{
                          margin: "4px 0 0",
                          fontSize: "0.6875rem",
                          color: "#8c7668",
                        }}
                      >
                        Format JPG, PNG, atau WEBP (Maksimal 5 MB).
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary-peach"
                  onClick={() => setEditModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-primary-maroon"
                  disabled={isUpdating}
                >
                  {isUpdating ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL HAPUS BARANG (PPL-03) */}
      {deleteModalOpen && itemToDelete && (
        <div
          className="modal-overlay"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title" style={{ color: "#b91c1c" }}>
                Hapus Data Barang
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDeleteModalOpen(false)}
              >
                <XIcon />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ margin: 0, color: "#3b2c22", lineHeight: 1.5 }}>
                Apakah Anda yakin ingin menghapus barang{" "}
                <strong>&ldquo;{itemToDelete.nama_barang}&rdquo;</strong> dari
                katalog etalase toko?
              </p>
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  border: "1px solid #fecaca",
                  borderRadius: 8,
                  padding: "10px 14px",
                  color: "#991b1b",
                  fontSize: "0.8125rem",
                }}
              >
                Barang yang dihapus tidak akan ditampilkan lagi kepada pembeli
                di beranda.
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary-peach"
                onClick={() => setDeleteModalOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-primary-maroon"
                style={{ backgroundColor: "#dc2626" }}
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Barang"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
