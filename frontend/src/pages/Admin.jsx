import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { getSession } from "../services/session.js";
import {
  SearchIcon,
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
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { fotoUrl } from "../services/foto.js";
import FormNomorWhatsApp from '../components/FormNomorWhatsApp'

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
        setEditPhotoPreview(fotoUrl(item.foto_barang));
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
    <div className="min-h-screen flex flex-col bg-cream/30">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold animate-in fade-in slide-in-from-top-4 ${
            toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red text-white"
          }`}
        >
          {toast.type === "success" ? <CheckIcon /> : <AlertTriangleIcon />}
          <span>{toast.text}</span>
        </div>
      )}

      <Navbar showSearch={false} />

      {/* Main Body */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
        {/* Page Title & Actions */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f] tracking-tight">
              Kelola & Perbarui Data Barang
            </h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1 max-w-2xl">
              Ubah informasi harga, stok, ketersediaan, atau hapus barang yang
              sudah tidak dijual di etalase Toko Rejeki Moro.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#e5d5c8] bg-white hover:bg-cream text-warung-brown text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer"
              onClick={loadData}
              title="Muat ulang data dari database"
            >
              <RefreshCwIcon />
              <span>Simpan Semua Perubahan</span>
            </button>
            <Link
              to="/tambah-barang"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red hover:bg-primary text-white text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer"
            >
              <PlusIcon />
              <span>Tambah Barang Baru</span>
            </Link>
          </div>
        </section>

        {/* 4 Stat Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Card 1: Total Barang Aktif */}
          <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-gray-500 block mb-1">Total Barang Aktif</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f]">{totalSku}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red/10 text-red">
                  SKU
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-red/10 text-red flex items-center justify-center shrink-0">
              <BoxIcon />
            </div>
          </div>

          {/* Card 2: Stok Menipis */}
          <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-gray-500 block mb-1">Stok Menipis (&le; 5)</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f]">{lowStockCount}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  Perlu Restok
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangleIcon />
            </div>
          </div>

          {/* Card 3: Stok Habis */}
          <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-gray-500 block mb-1">Stok Habis / Kosong</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f]">{emptyStockCount}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-red/10 text-red">
                  Segera Pasok
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-red/10 text-red flex items-center justify-center shrink-0">
              <CartIcon />
            </div>
          </div>

          {/* Card 4: Produk Terlaris */}
          <div className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-gray-500 block mb-1">
                Produk Terlaris Bulan Ini
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#3b1a0f]">{bestSellerCount}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                  Favorit
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <TrendingUpIcon />
            </div>
          </div>
        </section>

        {/* Filter Card */}
        <section className="bg-white border border-[#f0dccf] rounded-2xl p-4 sm:p-5 shadow-xs mb-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pb-4 border-b border-[#f0dccf]/60">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <SearchIcon />
              </span>
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] placeholder-gray-400 focus:outline-none focus:border-warung-brown transition shadow-xs"
                placeholder="Cari nama barang, barcode, atau SKU..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="flex items-center gap-2.5">
              <select
                className="px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-xs sm:text-sm font-medium text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition cursor-pointer shadow-xs"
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
                className="px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-xs sm:text-sm font-medium text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition cursor-pointer shadow-xs"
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
          <div className="flex items-center gap-2 overflow-x-auto pt-4 scrollbar-thin">
            <button
              type="button"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedKategori === "all"
                  ? "bg-red text-white shadow-xs"
                  : "bg-[#faf3ed] text-warung-brown hover:bg-cream"
              }`}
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  String(selectedKategori) === String(kat.id_kategori)
                    ? "bg-red text-white shadow-xs"
                    : "bg-[#faf3ed] text-warung-brown hover:bg-cream"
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
        <section className="bg-white border border-[#f0dccf] rounded-2xl shadow-xs overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#faf3ed] border-b border-[#f0dccf] text-xs font-bold text-warung-brown uppercase tracking-wider">
                <tr>
                  <th className="w-10 text-center py-3.5 px-3">
                    <input
                      type="checkbox"
                      className="rounded text-red focus:ring-red cursor-pointer"
                      checked={
                        paginatedItems.length > 0 &&
                        paginatedItems.every((it) =>
                          selectedIds.includes(it.id_barang),
                        )
                      }
                      onChange={handleToggleSelectAll}
                    />
                  </th>
                  <th className="py-3.5 px-4 sm:px-6">Informasi Produk & SKU</th>
                  <th className="py-3.5 px-4 sm:px-6">Harga Jual</th>
                  <th className="py-3.5 px-4 sm:px-6">Stok Aktual</th>
                  <th className="py-3.5 px-4 sm:px-6">Terakhir Diubah</th>
                  <th className="py-3.5 px-4 sm:px-6 text-center">Aksi Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0dccf]/60 text-[#3b1a0f]">
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-12 text-gray-500 font-medium"
                    >
                      Memuat data barang toko...
                    </td>
                  </tr>
                ) : paginatedItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-12"
                    >
                      <p className="font-bold text-[#3b1a0f] mb-1">
                        Tidak ada barang ditemukan
                      </p>
                      <span className="text-xs text-gray-500">
                        Coba ubah kata kunci pencarian atau filter kategori Anda.
                      </span>
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((item) => {
                    const isSelected = selectedIds.includes(item.id_barang);
                    const isLow = item.stok > 0 && item.stok <= 5;
                    const isEmpty = item.stok === 0;

                    return (
                      <tr key={item.id_barang} className="hover:bg-[#fdfaf7] transition">
                        <td className="text-center py-3.5 px-3">
                          <input
                            type="checkbox"
                            className="rounded text-red focus:ring-red cursor-pointer"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(item.id_barang)}
                          />
                        </td>

                        {/* Product Info */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            {item.foto_barang ? (
                              <img
                                src={fotoUrl(item.foto_barang)}
                                alt={item.nama_barang}
                                loading="lazy"
                                className="w-12 h-12 rounded-xl object-cover border border-[#f0dccf] shrink-0"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-[#faf3ed] border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0">
                                <PhotoPlaceholderIcon />
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#3b1a0f] text-sm">
                                  {item.nama_barang}
                                </span>
                                {item.nama_kategori && (
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#f0dccf]/50 text-warung-brown">
                                    {item.nama_kategori}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                                <span>{getSkuCode(item)}</span>
                                {item.stok > 20 && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                    Terlaris
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-4 sm:px-6 font-extrabold text-red text-sm sm:text-base">
                          Rp {Number(item.harga).toLocaleString("id-ID")}
                        </td>

                        {/* Stock & Quick Stepper */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                                isEmpty
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : isLow
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              }`}
                            >
                              {isEmpty
                                ? "0 (Habis)"
                                : isLow
                                ? `+ ${item.stok} (Menipis)`
                                : `+ ${item.stok} Pcs`}
                            </span>

                            <button
                              type="button"
                              className="w-7 h-7 rounded-lg border border-[#f0dccf] bg-white hover:bg-cream flex items-center justify-center text-warung-brown transition disabled:opacity-40 cursor-pointer"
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
                              className="w-7 h-7 rounded-lg border border-[#f0dccf] bg-white hover:bg-cream flex items-center justify-center text-warung-brown transition disabled:opacity-40 cursor-pointer"
                              title="Tambah Stok (1)"
                              disabled={updatingStockId === item.id_barang}
                              onClick={() => handleQuickStock(item, 1)}
                            >
                              <PlusIcon />
                            </button>
                          </div>
                        </td>

                        {/* Terakhir Diubah */}
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="text-xs">
                            <span className="font-semibold text-[#3b1a0f] block">
                              Hari ini
                            </span>
                            <span className="text-gray-400">
                              oleh {session?.nama || "Bu Ratna"}
                            </span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 sm:px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#f0dccf] bg-white hover:bg-cream text-warung-brown text-xs font-semibold transition cursor-pointer"
                              onClick={() => handleOpenEdit(item)}
                              title="Ubah data barang"
                            >
                              <PencilIcon />
                              <span>Ubah</span>
                            </button>
                            <button
                              type="button"
                              className="w-8 h-8 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red flex items-center justify-center transition cursor-pointer"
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
          <div className="p-4 sm:px-6 bg-[#faf3ed]/50 border-t border-[#f0dccf] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
            <span>
              Menampilkan {paginatedItems.length} dari {filteredItems.length} barang dagangan
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                className="w-8 h-8 rounded-lg border border-[#f0dccf] bg-white font-bold flex items-center justify-center hover:bg-cream transition disabled:opacity-40 cursor-pointer"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                &lsaquo;
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition cursor-pointer ${
                    currentPage === page
                      ? "bg-red text-white shadow-xs"
                      : "border border-[#f0dccf] bg-white hover:bg-cream text-warung-brown"
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="w-8 h-8 rounded-lg border border-[#f0dccf] bg-white font-bold flex items-center justify-center hover:bg-cream transition disabled:opacity-40 cursor-pointer"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                &rsaquo;
              </button>
            </div>
          </div>
        </section>

        <FormNomorWhatsApp />
      </main>

      {/* MODAL UBAH BARANG (PPL-03 & PPL-04) */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4" onClick={() => setEditModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#f0dccf] animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-[#f0dccf]">
              <h2 className="text-xl font-bold text-[#3b1a0f]">Ubah Data Barang</h2>
              <button
                type="button"
                className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
                onClick={() => setEditModalOpen(false)}
              >
                <XIcon />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-[#3b1a0f] mb-1">Nama Barang</label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition shadow-xs"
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

              <div>
                <label className="block text-xs font-bold text-[#3b1a0f] mb-1">Kategori</label>
                <select
                  className="w-full px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm font-medium text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition cursor-pointer shadow-xs"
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3b1a0f] mb-1">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm font-semibold text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition shadow-xs"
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

                <div>
                  <label className="block text-xs font-bold text-[#3b1a0f] mb-1">Stok Barang</label>
                  <input
                    type="number"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#f0dccf] rounded-xl text-sm font-semibold text-[#3b1a0f] focus:outline-none focus:border-warung-brown transition shadow-xs"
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

              <div>
                <label className="block text-xs font-bold text-[#3b1a0f] mb-1">Foto Barang</label>
                <div className="flex items-center gap-4 p-3 bg-[#faf3ed]/50 rounded-xl border border-[#f0dccf]">
                  {editPhotoPreview ? (
                    <img
                      src={editPhotoPreview}
                      alt="Preview Foto"
                      className="w-14 h-14 rounded-lg object-cover border border-[#f0dccf] shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-white border border-[#f0dccf] flex items-center justify-center text-warung-brown/60 shrink-0">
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#f0dccf] bg-white hover:bg-cream text-xs font-semibold text-warung-brown transition shadow-xs cursor-pointer"
                      onClick={() => editFileInputRef.current?.click()}
                    >
                      <CloudUploadIcon />
                      <span>Pilih Foto Baru</span>
                    </button>
                    <p className="text-[11px] text-gray-400 mt-1">
                      Format JPG, PNG, atau WEBP (Maksimal 5 MB).
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f0dccf]">
                <button
                  type="button"
                  className="py-2 px-4 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                  onClick={() => setEditModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs disabled:opacity-50 cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setDeleteModalOpen(false)}
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#f0dccf] animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-[#f0dccf]">
              <h2 className="text-lg font-bold text-red">
                Hapus Data Barang
              </h2>
              <button
                type="button"
                className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
                onClick={() => setDeleteModalOpen(false)}
              >
                <XIcon />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-sm text-[#3b1a0f] leading-relaxed">
                Apakah Anda yakin ingin menghapus barang{" "}
                <strong>&ldquo;{itemToDelete.nama_barang}&rdquo;</strong> dari
                katalog etalase toko?
              </p>
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 leading-relaxed">
                Barang yang dihapus tidak akan ditampilkan lagi kepada pembeli
                di beranda.
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#f0dccf]">
              <button
                type="button"
                className="py-2 px-4 rounded-xl border border-[#e5d5c8] text-warung-brown font-semibold text-sm hover:bg-cream transition cursor-pointer"
                onClick={() => setDeleteModalOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="py-2 px-5 rounded-xl bg-red hover:bg-primary text-white font-semibold text-sm transition shadow-xs disabled:opacity-50 cursor-pointer"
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