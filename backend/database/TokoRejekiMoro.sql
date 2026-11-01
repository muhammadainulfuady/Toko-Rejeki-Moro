CREATE TABLE
  `pengguna` (
    `id_pengguna` int PRIMARY KEY AUTO_INCREMENT,
    `nama` varchar(100) NOT NULL,
    `no_whatsapp` varchar(20) UNIQUE NOT NULL,
    `password` varchar(255) NOT NULL,
    `peran` enum ('Penjual', 'Pembeli') NOT NULL
  );

CREATE TABLE
  `kategori` (
    `id_kategori` int PRIMARY KEY AUTO_INCREMENT,
    `nama_kategori` varchar(100) NOT NULL
  );

CREATE TABLE
  `barang` (
    `id_barang` int PRIMARY KEY AUTO_INCREMENT,
    `id_kategori` int NOT NULL,
    `nama_barang` varchar(150) NOT NULL,
    `deskripsi` text,
    `harga` int NOT NULL,
    `stok` int NOT NULL,
    `berat_gram` int NOT NULL,
    `foto_barang` varchar(255) NOT NULL,
    `status_aktif` boolean NOT NULL DEFAULT true
  );

CREATE TABLE
  `keranjang` (
    `id_keranjang` int PRIMARY KEY AUTO_INCREMENT,
    `id_pengguna` int NOT NULL,
    `id_barang` int NOT NULL,
    `jumlah` int NOT NULL
  );

CREATE TABLE
  `pesanan` (
    `id_pesanan` int PRIMARY KEY AUTO_INCREMENT,
    `id_pengguna` int NOT NULL,
    `alamat_pengiriman` text NOT NULL,
    `lokasi_tujuan_id` int NOT NULL,
    `lokasi_tujuan_nama` varchar(255) NOT NULL,
    `kurir` varchar(50) NOT NULL,
    `ongkos_kirim` int NOT NULL,
    `total_tagihan` int NOT NULL,
    `catatan_pesanan` text,
    `metode_pembayaran` enum ('COD', 'QRIS') NOT NULL,
    `status_pembayaran` enum ('Dibayar', 'Belum dibayar') NOT NULL DEFAULT 'Belum dibayar',
    `status_pesanan` enum (
      'Masuk Antrean',
      'Sedang Diproses',
      'Sudah Selesai',
      'Dibatalkan'
    ) NOT NULL DEFAULT 'Masuk Antrean',
    `waktu_pesan` datetime NOT NULL DEFAULT (CURRENT_TIMESTAMP)
  );

CREATE TABLE
  `detail_pesanan` (
    `id_detail_pesanan` int PRIMARY KEY AUTO_INCREMENT,
    `id_pesanan` int NOT NULL,
    `id_barang` int NOT NULL,
    `jumlah_beli` int NOT NULL,
    `harga_satuan` int NOT NULL
  );

CREATE TABLE
  `pengaturan_warung` (
    `id_pengaturan_warung` int PRIMARY KEY AUTO_INCREMENT,
    `status_buka` boolean NOT NULL,
    `no_whatsapp_warung` varchar(20) NOT NULL,
    `lokasi_asal_id` int NOT NULL,
    `lokasi_asal_nama` varchar(255) NOT NULL
  );

CREATE UNIQUE INDEX `keranjang_index_0` ON `keranjang` (`id_pengguna`, `id_barang`);

ALTER TABLE `barang` ADD FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`);

ALTER TABLE `keranjang` ADD FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`);

ALTER TABLE `keranjang` ADD FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`);

ALTER TABLE `pesanan` ADD FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`);

ALTER TABLE `detail_pesanan` ADD FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`);

ALTER TABLE `detail_pesanan` ADD FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`);