-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: tokorejekimoro
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `barang`
--

DROP TABLE IF EXISTS `barang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `barang` (
  `id_barang` int NOT NULL AUTO_INCREMENT,
  `id_kategori` int NOT NULL,
  `nama_barang` varchar(150) NOT NULL,
  `deskripsi` text,
  `harga` int NOT NULL,
  `stok` int NOT NULL,
  `berat_gram` int NOT NULL,
  `foto_barang` varchar(255) NOT NULL,
  `status_aktif` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_barang`),
  KEY `id_kategori` (`id_kategori`),
  CONSTRAINT `barang_ibfk_1` FOREIGN KEY (`id_kategori`) REFERENCES `kategori` (`id_kategori`)
) ENGINE=InnoDB AUTO_INCREMENT=294 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `barang`
--

LOCK TABLES `barang` WRITE;
/*!40000 ALTER TABLE `barang` DISABLE KEYS */;
INSERT INTO `barang` VALUES (224,26,'Galon Air Tulus 19 Liter','Air mineral galon Tulus kemasan 19 liter, higienis, segar, dan siap dikonsumsi untuk kebutuhan harian anak kos dan keluarga.',19000,50,19000,'Galon/GalonTulus.jpg',1),(225,26,'Air Minum Galon Isi Ulang 19L','Air minum isi ulang galon 19 liter diproses melalui filtrasi higienis dan sterilisasi ultraviolet.',6000,50,19000,'Galon/Isiulang.jpg',1),(226,27,'Mama Lemon Jeruk Nipis 680ml','Sabun cuci piring Mama Lemon ekstrak jeruk nipis, ampuh bersihkan lemak membandel dan higienis.',9500,50,680,'Kebersihan/Mamalemon.jpg',1),(227,27,'So Klin Pembersih Lantai 780ml','Cairan pembersih lantai So Klin dengan formula wangi segar tahan lama dan membunuh kuman.',11000,50,780,'Kebersihan/Soklinlantai.jpg',1),(228,27,'Sunlight Jeruk Nipis 650ml','Sabun pencuci piring Sunlight formula jeruk nipis asli, bersihkan lemak membandel lebih cepat.',10500,50,650,'Kebersihan/Sunligt.jpg',1),(229,27,'Tissue Facial Paseo 250 Sheets','Tisu wajah lembut 2 ply kemasan besar, nyaman untuk kulit dan menyerap dengan baik.',12000,50,250,'Kebersihan/TisuBesar.jpg',1),(230,27,'Tissue Pocket Saku Praktis','Tisu saku travel pack praktis dibawa ke mana saja, lembut dan higienis.',3500,50,50,'Kebersihan/TisuKecil.jpg',1),(231,27,'Vanish Cair Penghilang Noda Pakaian 425ml','Cairan penghilang noda membandel tanpa merusak serat dan warna pakaian.',18500,50,425,'Kebersihan/Vanish.jpg',1),(232,28,'Indomie Goreng / Rebus + Telur','Menu siap saji mie instan hangat disajikan dengan telur matang/setengah matang dan bumbu spesial.',10000,50,300,'Makanan/IndomieTelur.jpg',1),(233,28,'Nasi Lalapan Ayam Goreng','Nasi hangat dengan ayam goreng renyah bumbu rempah, lalapan segar, dan sambal pedas khas Rejeki Moro.',17000,50,450,'Makanan/LalapanAyam.jpg',1),(234,28,'Nasi Lalapan Lele Goreng','Nasi hangat dengan ikan lele goreng garing, lalapan timun kemangi, serta sambal terasi gurih pedas.',15000,50,400,'Makanan/LalapanLele.jpg',1),(235,28,'Nasi Mie Telur Komplit','Porsi kenyang favorit anak kos: perpaduan nasi putih hangat, mie instan goreng gurih, dan telur.',13000,50,450,'Makanan/MieNasiTelur.jpg',1),(236,28,'Nasi Ayam Geprek Sambal Bawang','Ayam krispi digeprek dengan sambal bawang pedas nampol, disajikan hangat lengkap bersama nasi.',16000,50,450,'Makanan/NasiAyamGeprek.jpg',1),(237,29,'Indomie Mi Goreng Rasa Cabe Ijo 85g','Mie instan goreng dengan bumbu aroma cabai hijau khas Padang yang pedas gurih menggugah selera.',3500,50,85,'Mie/IndomieCabeIjo.jpg',1),(238,29,'Indomie Mi Goreng Spesial 85g','Mie instan goreng legendaris Indonesia dengan taburan bawang goreng renyah dan bumbu gurih lezat.',3500,50,85,'Mie/IndomieGoreng.jpg',1),(239,29,'Indomie Mi Goreng Rasa Rendang 91g','Mie instan goreng dengan racikan bumbu rendang daging sapi kaya rempah dan wangi khas nusantara.',3500,50,91,'Mie/IndomieRendang.jpg',1),(240,29,'Mie Sedaap Korean Cheese Buldak 86g','Mie instan kuah pedas ala Korea berpadu keju gurih creamy yang nikmat dan bikin ketagihan.',3800,50,86,'Mie/SedapKoreanCheezebuldak.jpg',1),(241,29,'Mie Sedaap Selection Singapore Spicy Laksa 83g','Mie instan kuah laksa khas Singapura dengan kuah gurih kental berpadu santan dan pedas mantap.',3800,50,83,'Mie/SedapSelectionSingapore.jpg',1),(242,29,'Mie Sedaap Rasa Soto 75g','Mie kuah rasa soto dengan serbuk koya gurih renyah dan perasan jeruk nipis segar.',3300,50,75,'Mie/SedapSoto.jpg',1),(243,29,'Mie Sukses\'s Isi 2 Rasa Ayam Geprek','Mie instan isi 2 porsi dobel kenyang dengan rasa pedas gurih ayam geprek mantap.',4500,50,130,'Mie/SuksesAyamGeprek.jpg',1),(244,29,'Mie Sukses\'s Isi 2 Rasa Ayam Kremes','Mie goreng isi 2 porsi melimpah lengkap dengan taburan kremes ayam gurih renyah.',4500,50,130,'Mie/SuksesAyamKremes.jpg',1),(245,30,'Air Mineral Fit Botol Besar 1500ml','Air mineral Fit ukuran besar 1500ml, segar, higienis, dan pas untuk persediaan minum harian.',6000,50,1550,'Minuman/AirFitBesar.jpg',1),(246,30,'Air Mineral Fit Botol Tanggung 600ml','Air mineral Fit ukuran praktis 600ml, cocok dibawa beraktivitas sehari-hari.',3500,50,650,'Minuman/AirFitTanggung.jpg',1),(247,30,'Susu Bear Brand Steril 189ml','Susu sapi murni steril siap minum tanpa bahan pengawet untuk menjaga kesegaran dan kesehatan.',10500,50,200,'Minuman/BearBrand.jpg',1),(248,30,'Cincau Hitam Cap Panda Kaleng 310ml','Minuman cincau hitam asli dalam kaleng yang menyegarkan dan meredakan panas dalam.',7000,50,330,'Minuman/CincauHitamKaleng.jpg',1),(249,30,'Coca-Cola Botol 390ml','Minuman berkarbonasi rasa kola yang segar dingin disajikan.',5500,50,420,'Minuman/CocaCola.jpg',1),(250,30,'Fanta Rasa Stroberi Botol 390ml','Minuman berkarbonasi rasa buah stroberi ceria dan menyegarkan.',5500,50,420,'Minuman/Fanta.jpg',1),(251,30,'Fruit Tea Blackcurrant Botol 350ml','Minuman teh rasa blackcurrant dengan sensasi teh asli dan buah menyegarkan.',4000,50,380,'Minuman/FruitTeaBlacarent.jpg',1),(252,30,'Golda Coffee Cappuccino Botol 200ml','Kopi susu cappuccino siap minum dengan rasa kopi lembut dan manis pas.',3500,50,220,'Minuman/GoldaCapucino.jpg',1),(253,30,'Good Day Cappuccino Botol 250ml','Minuman kopi Good Day kemasan botol siap minum rasa cappuccino harum dan creamy.',7000,50,270,'Minuman/GoodDayCappucino.jpg',1),(254,30,'Isoplus Minuman Isotonik Botol 350ml','Minuman isotonik cepat menggantikan cairan dan elektrolit tubuh yang hilang setelah beraktivitas.',3500,50,380,'Minuman/Isoplus.jpg',1),(255,30,'Kratingdaeng Minuman Energi Botol 150ml','Minuman suplemen energi untuk membantu menjaga stamina dan kesegaran tubuh.',6500,50,250,'Minuman/Keratingdeng.jpg',1),(256,30,'Larutan Cap Kaki Tiga 320ml','Minuman pereda panas dalam alami tanpa perasa buatan, segar dan menyejukkan tenggorokan.',7500,50,340,'Minuman/LarutanCapKakiTiga.jpg',1),(257,30,'Susu Milku Rasa Cokelat Botol 200ml','Susu cair segar rasa cokelat lezat kaya akan kalsium dan vitamin.',3500,50,220,'Minuman/MilkuCoklat.jpg',1),(258,30,'Mizone Minuman Isotonik Botol 500ml','Minuman isotonik beraroma buah segar untuk memulihkan hidrasi harian.',5500,50,530,'Minuman/Mizone.jpg',1),(259,30,'Nipis Madu Minuman Jeruk Nipis 330ml','Minuman sari jeruk nipis asli berpadu manis madu yang segar melegakan dahaga.',4500,50,350,'Minuman/NipisMadu.jpg',1),(260,30,'Minute Maid Nutriboost Jeruk 300ml','Kombinasi susu dan sari buah jeruk segar kaya vitamin B3, B6, E, dan Kalsium.',7000,50,320,'Minuman/NutriboostJeruk.jpg',1),(261,30,'Pocari Sweat Minuman Isotonik Botol 500ml','Minuman isotonik pengganti ion tubuh dengan komposisi mirip cairan tubuh.',7500,50,530,'Minuman/PocariSweat.jpg',1),(262,30,'Sprite Botol 390ml','Minuman berkarbonasi rasa lemon-lime yang segar dan menyengat nikmat.',5500,50,420,'Minuman/Sprite.jpg',1),(263,30,'Teh Kotak Jasmine Melati 300ml','Minuman teh melati asli siap minum dalam kemasan kotak steril.',4500,50,320,'Minuman/TehKotak.jpg',1),(264,30,'Teh Pucuk Harum Botol 350ml','Minuman teh beraroma melati dari pucuk daun teh pilihan, manisnya pas.',4000,50,380,'Minuman/TehPucukHarum.jpg',1),(265,30,'Susu Steril Tujuh Kurma Kaleng 189ml','Susu sapi steril dengan kebaikan buah kurma murni untuk menjaga imunitas.',9500,50,210,'Minuman/TujuhKurma.jpg',1),(266,30,'Ultra Milk Rasa Stroberi Kotak 250ml','Susu UHT segar rasa stroberi nikmat yang kaya kalsium dan vitamin.',6500,50,270,'Minuman/UltramilkStawberry.jpg',1),(267,30,'Yakult Minuman Fermentasi (1 Pack Isi 5)','Minuman susu fermentasi dengan bakteri baik Lactobacillus casei Shirota strain.',11000,50,350,'Minuman/Yakult.jpg',1),(268,30,'Floridina Minuman Jeruk Pulpy 350ml','Jus jeruk segar dengan bulir jeruk asli yang manis dan menyegarkan.',3500,50,380,'Minuman/floridina.jpg',1),(269,31,'Djarum 76 Madu Apel 12 Batang','Rokok kretek filter dengan aroma madu apel khas nusantara yang harum dan manis lembut.',17000,50,30,'Rokok/Apel76.jpg',1),(270,31,'Djarum Black Matcha 16 Batang','Rokok kretek modern berpadu aroma teh matcha khas Jepang yang unik.',32000,50,35,'Rokok/BlackMatcha.jpg',1),(271,31,'Camel Option Purple 16 Batang','Rokok filter dengan kapsul rasa buah berry ungu yang segar dingin.',22000,50,35,'Rokok/CamelUngu.jpg',1),(272,31,'Camel Deep Blue 20 Batang','Rokok filter halus dengan cita rasa tembakau pilihan kualitas internasional.',26000,50,38,'Rokok/Camelbiru.jpg',1),(273,31,'Esse Change Double / Evo Blue 20 Batang','Rokok sigaret slim modern dengan rasa halus dan sensasi klik segar.',38000,50,35,'Rokok/Evobiru.jpg',1),(274,31,'Geo Mild 16 Batang','Rokok kretek mild tar rendah rasa halus dan tembakau berkualitas.',16000,50,32,'Rokok/GeoMild.jpg',1),(275,31,'Korek Api Gas Tokai Original','Korek api gas Tokai original api stabil, aman, dan tahan lama.',4000,50,25,'Rokok/KorekApi.jpg',1),(276,31,'LA Bold 16 Batang','Rokok filter premium dengan tarikan mantap dan rasa tembakau berkarakter.',33000,50,35,'Rokok/LA_BoldHitam.jpg',1),(277,31,'LA Ice Purple Boost 16 Batang','Rokok kretek mild inovasi capsule aroma berry dingin menyegarkan.',34000,50,35,'Rokok/LA_IceUngu.jpg',1),(278,31,'Marlboro Merah Hard Pack 20 Batang','Rokok putih filter rasa orisinal legendaris berkualitas dunia.',44000,50,40,'Rokok/Malboro.jpg',1),(279,31,'Djarum 76 Kurma Madu / Mangga 12 Batang','Rokok kretek tangan khas 76 dengan perpaduan aroma buah manis menggoda.',17000,50,30,'Rokok/Mangga76.jpg',1),(280,31,'Sampoerna A Mild 16 Batang','Rokok kretek filter rendah tar dan nikotin nomor 1 di Indonesia.',35000,50,35,'Rokok/SampoernaMild.jpg',1),(281,31,'Gudang Garam Surya 12 Batang','Rokok kretek filter premium dengan aroma cengkeh dan tembakau khas Surya.',26000,50,32,'Rokok/Surya12.jpg',1),(282,32,'Basreng Pedas Daun Jeruk 100g','Bakso goreng gurih renyah dengan taburan bumbu cabai pedas dan aroma daun jeruk.',8000,50,100,'Snack/Basreng.jpg',1),(283,32,'Better Sandwich Biscuit Vanilla 120g','Biskuit renyah salut cokelat tebal dengan isian krim vanila lembut.',7500,50,120,'Snack/Better.jpg',1),(284,32,'Chitato Sapi Panggang 68g','Keripik kentang bergelombang rasa sapi panggang gurih bumbu mantap.',11500,50,68,'Snack/Chitato.jpg',1),(285,32,'Chocolatos Wafer Roll Cokelat Dus Isi 24','Wafer roll renyah isi krim cokelat pekat khas Italia yang manis lezat.',14000,50,250,'Snack/Chocolatos.jpg',1),(286,32,'Snack Gopek Keripik Tradisional 50g','Camilan ringan renyah harga bersahabat cocok untuk teman santai.',2500,50,50,'Snack/Gopek.jpg',1),(287,32,'Makaroni Bantet Pedas Gurih 100g','Makaroni goreng renyah tidak keras dengan balutan bumbu pedas gurih sedap.',7000,50,100,'Snack/Makaroni.jpg',1),(288,32,'Roma Malkist Abon Sapi 135g','Biskuit malkist renyah dengan taburan abon sapi asli gurih dan manis pas.',8500,50,135,'Snack/MalkistAbon.jpg',1),(289,32,'Nabati Wafer Richoco Coklat 132g','Wafer renyah dengan krim cokelat padat kaya vitamin A, B1, B2, B6, B12.',8500,50,132,'Snack/NabatiCoklat.jpg',1),(290,32,'Nabati Wafer Richeese Keju 132g','Wafer renyah dengan krim keju gurih creamy kaya vitamin.',8500,50,132,'Snack/NabatiKeju.jpg',1),(291,32,'Oreo Biskuit Sandwich Krim Coklat 119.6g','Biskuit cokelat renyah dengan krim vanila/cokelat tebal nikmat diputar, dijilat, dicelup.',9500,50,120,'Snack/OreoCoklat.jpg',1),(292,32,'Khong Guan Superco Biskuit Cokelat 138g','Biskuit cokelat isi krim cokelat klasik yang renyah dan nikmat.',8000,50,138,'Snack/Superco.jpg',1),(293,32,'Snack Jagung Bakar Komo Renyah 40g','Camilan ekstrudat jagung renyah rasa jagung bakar manis asin kesukaan semua usia.',2500,50,40,'Snack/komo.jpg',1);
/*!40000 ALTER TABLE `barang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `detail_pesanan`
--

DROP TABLE IF EXISTS `detail_pesanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `detail_pesanan` (
  `id_detail_pesanan` int NOT NULL AUTO_INCREMENT,
  `id_pesanan` int NOT NULL,
  `id_barang` int NOT NULL,
  `jumlah_beli` int NOT NULL,
  `harga_satuan` int NOT NULL,
  PRIMARY KEY (`id_detail_pesanan`),
  KEY `id_pesanan` (`id_pesanan`),
  KEY `id_barang` (`id_barang`),
  CONSTRAINT `detail_pesanan_ibfk_1` FOREIGN KEY (`id_pesanan`) REFERENCES `pesanan` (`id_pesanan`),
  CONSTRAINT `detail_pesanan_ibfk_2` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `detail_pesanan`
--

LOCK TABLES `detail_pesanan` WRITE;
/*!40000 ALTER TABLE `detail_pesanan` DISABLE KEYS */;
/*!40000 ALTER TABLE `detail_pesanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kategori`
--

DROP TABLE IF EXISTS `kategori`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `kategori` (
  `id_kategori` int NOT NULL AUTO_INCREMENT,
  `nama_kategori` varchar(100) NOT NULL,
  PRIMARY KEY (`id_kategori`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kategori`
--

LOCK TABLES `kategori` WRITE;
/*!40000 ALTER TABLE `kategori` DISABLE KEYS */;
INSERT INTO `kategori` VALUES (26,'Galon'),(27,'Kebersihan'),(28,'Makanan'),(29,'Mie'),(30,'Minuman'),(31,'Rokok'),(32,'Snack');
/*!40000 ALTER TABLE `kategori` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `keranjang`
--

DROP TABLE IF EXISTS `keranjang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `keranjang` (
  `id_keranjang` int NOT NULL AUTO_INCREMENT,
  `id_pengguna` int NOT NULL,
  `id_barang` int NOT NULL,
  `jumlah` int NOT NULL,
  PRIMARY KEY (`id_keranjang`),
  UNIQUE KEY `keranjang_index_0` (`id_pengguna`,`id_barang`),
  KEY `id_barang` (`id_barang`),
  CONSTRAINT `keranjang_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`),
  CONSTRAINT `keranjang_ibfk_2` FOREIGN KEY (`id_barang`) REFERENCES `barang` (`id_barang`)
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `keranjang`
--

LOCK TABLES `keranjang` WRITE;
/*!40000 ALTER TABLE `keranjang` DISABLE KEYS */;
/*!40000 ALTER TABLE `keranjang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengaturan_warung`
--

DROP TABLE IF EXISTS `pengaturan_warung`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pengaturan_warung` (
  `id_pengaturan_warung` int NOT NULL AUTO_INCREMENT,
  `status_buka` tinyint(1) NOT NULL,
  `no_whatsapp_warung` varchar(20) NOT NULL,
  `lokasi_asal_id` int NOT NULL,
  `lokasi_asal_nama` varchar(255) NOT NULL,
  PRIMARY KEY (`id_pengaturan_warung`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengaturan_warung`
--

LOCK TABLES `pengaturan_warung` WRITE;
/*!40000 ALTER TABLE `pengaturan_warung` DISABLE KEYS */;
INSERT INTO `pengaturan_warung` VALUES (1,1,'081234567890',70284,'Toko Rejeki Moro, Jl. Raya Telang, Kamal, Bangkalan, Jawa Timur 69162');
/*!40000 ALTER TABLE `pengaturan_warung` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pengguna` (
  `id_pengguna` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `no_whatsapp` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `peran` enum('Penjual','Pembeli') NOT NULL,
  PRIMARY KEY (`id_pengguna`),
  UNIQUE KEY `no_whatsapp` (`no_whatsapp`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */;
INSERT INTO `pengguna` VALUES (3,'Heri Susanto','081234567890','$2y$12$Y6v3.5ohZLFIpHRvs2hVquVfS/CNH2ilUGa0UHwH45AcEbD5y3kKK','Penjual'),(4,'Budi Santoso','081211110001','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(5,'Siti Nurhaliza','081211110002','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(6,'Agus Setiawan','081211110003','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(7,'Dewi Lestari','081211110004','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(8,'Rian Hidayat','081211110005','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(9,'Nur Aini','081211110006','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(10,'Eko Prasetyo','081211110007','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(11,'Sri Wahyuni','081211110008','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(12,'Hendro Susilo','081211110009','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(13,'Maya Anggraini','081211110010','$2y$12$Pq9iXfLdpX4/pCNzSbK9fO4514g320WDWd/w6TNhPvwW..Qf6OXl6','Pembeli'),(14,'Ainulfuady','085808406486','$2y$12$it.47R9DPWGzspouSRrsXeGUG0w2jNFk0s4qRDfUSUTzKdIX1I3ZK','Pembeli');
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pesanan`
--

DROP TABLE IF EXISTS `pesanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pesanan` (
  `id_pesanan` int NOT NULL AUTO_INCREMENT,
  `id_pengguna` int NOT NULL,
  `alamat_pengiriman` text NOT NULL,
  `lokasi_tujuan_id` int NOT NULL,
  `lokasi_tujuan_nama` varchar(255) NOT NULL,
  `kurir` varchar(50) NOT NULL,
  `ongkos_kirim` int NOT NULL,
  `total_tagihan` int NOT NULL,
  `catatan_pesanan` text,
  `metode_pembayaran` enum('COD','QRIS') NOT NULL,
  `status_pembayaran` enum('Dibayar','Belum dibayar') NOT NULL DEFAULT 'Belum dibayar',
  `status_pesanan` enum('Masuk Antrean','Sedang Diproses','Sudah Selesai','Dibatalkan') NOT NULL DEFAULT 'Masuk Antrean',
  `waktu_pesan` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id_pesanan`),
  KEY `id_pengguna` (`id_pengguna`),
  CONSTRAINT `pesanan_ibfk_1` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pesanan`
--

LOCK TABLES `pesanan` WRITE;
/*!40000 ALTER TABLE `pesanan` DISABLE KEYS */;
/*!40000 ALTER TABLE `pesanan` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-30 19:42:57
