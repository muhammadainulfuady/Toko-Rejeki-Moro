-- ==============================================================================
-- SCRIPT INSERT TABEL BARANG TOKO REJEKI MORO
-- Total: 70 Produk
-- Kategori ID:
--   26 = Galon
--   27 = Kebersihan
--   28 = Makanan
--   29 = Mie
--   30 = Minuman
--   31 = Rokok
--   32 = Snack
-- ==============================================================================

INSERT INTO `barang` (`id_kategori`, `nama_barang`, `deskripsi`, `harga`, `stok`, `berat_gram`, `foto_barang`, `status_aktif`) VALUES
  -- 26: Galon
  (26, 'Galon Air Tulus 19 Liter', 'Air mineral galon Tulus kemasan 19 liter, higienis, segar, dan siap dikonsumsi untuk kebutuhan harian anak kos dan keluarga.', 19000, 50, 19000, 'Galon/GalonTulus.jpg', 1),
  (26, 'Air Minum Galon Isi Ulang 19L', 'Air minum isi ulang galon 19 liter diproses melalui filtrasi higienis dan sterilisasi ultraviolet.', 6000, 50, 19000, 'Galon/Isiulang.jpg', 1),

  -- 27: Kebersihan
  (27, 'Mama Lemon Jeruk Nipis 680ml', 'Sabun cuci piring Mama Lemon ekstrak jeruk nipis, ampuh bersihkan lemak membandel dan higienis.', 9500, 50, 680, 'Kebersihan/Mamalemon.jpg', 1),
  (27, 'So Klin Pembersih Lantai 780ml', 'Cairan pembersih lantai So Klin dengan formula wangi segar tahan lama dan membunuh kuman.', 11000, 50, 780, 'Kebersihan/Soklinlantai.jpg', 1),
  (27, 'Sunlight Jeruk Nipis 650ml', 'Sabun pencuci piring Sunlight formula jeruk nipis asli, bersihkan lemak membandel lebih cepat.', 10500, 50, 650, 'Kebersihan/Sunligt.jpg', 1),
  (27, 'Tissue Facial Paseo 250 Sheets', 'Tisu wajah lembut 2 ply kemasan besar, nyaman untuk kulit dan menyerap dengan baik.', 12000, 50, 250, 'Kebersihan/TisuBesar.jpg', 1),
  (27, 'Tissue Pocket Saku Praktis', 'Tisu saku travel pack praktis dibawa ke mana saja, lembut dan higienis.', 3500, 50, 50, 'Kebersihan/TisuKecil.jpg', 1),
  (27, 'Vanish Cair Penghilang Noda Pakaian 425ml', 'Cairan penghilang noda membandel tanpa merusak serat dan warna pakaian.', 18500, 50, 425, 'Kebersihan/Vanish.jpg', 1),

  -- 28: Makanan
  (28, 'Indomie Goreng / Rebus + Telur', 'Menu siap saji mie instan hangat disajikan dengan telur matang/setengah matang dan bumbu spesial.', 10000, 50, 300, 'Makanan/IndomieTelur.jpg', 1),
  (28, 'Nasi Lalapan Ayam Goreng', 'Nasi hangat dengan ayam goreng renyah bumbu rempah, lalapan segar, dan sambal pedas khas Rejeki Moro.', 17000, 50, 450, 'Makanan/LalapanAyam.jpg', 1),
  (28, 'Nasi Lalapan Lele Goreng', 'Nasi hangat dengan ikan lele goreng garing, lalapan timun kemangi, serta sambal terasi gurih pedas.', 15000, 50, 400, 'Makanan/LalapanLele.jpg', 1),
  (28, 'Nasi Mie Telur Komplit', 'Porsi kenyang favorit anak kos: perpaduan nasi putih hangat, mie instan goreng gurih, dan telur.', 13000, 50, 450, 'Makanan/MieNasiTelur.jpg', 1),
  (28, 'Nasi Ayam Geprek Sambal Bawang', 'Ayam krispi digeprek dengan sambal bawang pedas nampol, disajikan hangat lengkap bersama nasi.', 16000, 50, 450, 'Makanan/NasiAyamGeprek.jpg', 1),

  -- 29: Mie
  (29, 'Indomie Mi Goreng Rasa Cabe Ijo 85g', 'Mie instan goreng dengan bumbu aroma cabai hijau khas Padang yang pedas gurih menggugah selera.', 3500, 50, 85, 'Mie/IndomieCabeIjo.jpg', 1),
  (29, 'Indomie Mi Goreng Spesial 85g', 'Mie instan goreng legendaris Indonesia dengan taburan bawang goreng renyah dan bumbu gurih lezat.', 3500, 50, 85, 'Mie/IndomieGoreng.jpg', 1),
  (29, 'Indomie Mi Goreng Rasa Rendang 91g', 'Mie instan goreng dengan racikan bumbu rendang daging sapi kaya rempah dan wangi khas nusantara.', 3500, 50, 91, 'Mie/IndomieRendang.jpg', 1),
  (29, 'Mie Sedaap Korean Cheese Buldak 86g', 'Mie instan kuah pedas ala Korea berpadu keju gurih creamy yang nikmat dan bikin ketagihan.', 3800, 50, 86, 'Mie/SedapKoreanCheezebuldak.jpg', 1),
  (29, 'Mie Sedaap Selection Singapore Spicy Laksa 83g', 'Mie instan kuah laksa khas Singapura dengan kuah gurih kental berpadu santan dan pedas mantap.', 3800, 50, 83, 'Mie/SedapSelectionSingapore.jpg', 1),
  (29, 'Mie Sedaap Rasa Soto 75g', 'Mie kuah rasa soto dengan serbuk koya gurih renyah dan perasan jeruk nipis segar.', 3300, 50, 75, 'Mie/SedapSoto.jpg', 1),
  (29, 'Mie Sukses\'s Isi 2 Rasa Ayam Geprek', 'Mie instan isi 2 porsi dobel kenyang dengan rasa pedas gurih ayam geprek mantap.', 4500, 50, 130, 'Mie/SuksesAyamGeprek.jpg', 1),
  (29, 'Mie Sukses\'s Isi 2 Rasa Ayam Kremes', 'Mie goreng isi 2 porsi melimpah lengkap dengan taburan kremes ayam gurih renyah.', 4500, 50, 130, 'Mie/SuksesAyamKremes.jpg', 1),

  -- 30: Minuman
  (30, 'Air Mineral Fit Botol Besar 1500ml', 'Air mineral Fit ukuran besar 1500ml, segar, higienis, dan pas untuk persediaan minum harian.', 6000, 50, 1550, 'Minuman/AirFitBesar.jpg', 1),
  (30, 'Air Mineral Fit Botol Tanggung 600ml', 'Air mineral Fit ukuran praktis 600ml, cocok dibawa beraktivitas sehari-hari.', 3500, 50, 650, 'Minuman/AirFitTanggung.jpg', 1),
  (30, 'Susu Bear Brand Steril 189ml', 'Susu sapi murni steril siap minum tanpa bahan pengawet untuk menjaga kesegaran dan kesehatan.', 10500, 50, 200, 'Minuman/BearBrand.jpg', 1),
  (30, 'Cincau Hitam Cap Panda Kaleng 310ml', 'Minuman cincau hitam asli dalam kaleng yang menyegarkan dan meredakan panas dalam.', 7000, 50, 330, 'Minuman/CincauHitamKaleng.jpg', 1),
  (30, 'Coca-Cola Botol 390ml', 'Minuman berkarbonasi rasa kola yang segar dingin disajikan.', 5500, 50, 420, 'Minuman/CocaCola.jpg', 1),
  (30, 'Fanta Rasa Stroberi Botol 390ml', 'Minuman berkarbonasi rasa buah stroberi ceria dan menyegarkan.', 5500, 50, 420, 'Minuman/Fanta.jpg', 1),
  (30, 'Fruit Tea Blackcurrant Botol 350ml', 'Minuman teh rasa blackcurrant dengan sensasi teh asli dan buah menyegarkan.', 4000, 50, 380, 'Minuman/FruitTeaBlacarent.jpg', 1),
  (30, 'Golda Coffee Cappuccino Botol 200ml', 'Kopi susu cappuccino siap minum dengan rasa kopi lembut dan manis pas.', 3500, 50, 220, 'Minuman/GoldaCapucino.jpg', 1),
  (30, 'Good Day Cappuccino Botol 250ml', 'Minuman kopi Good Day kemasan botol siap minum rasa cappuccino harum dan creamy.', 7000, 50, 270, 'Minuman/GoodDayCappucino.jpg', 1),
  (30, 'Isoplus Minuman Isotonik Botol 350ml', 'Minuman isotonik cepat menggantikan cairan dan elektrolit tubuh yang hilang setelah beraktivitas.', 3500, 50, 380, 'Minuman/Isoplus.jpg', 1),
  (30, 'Kratingdaeng Minuman Energi Botol 150ml', 'Minuman suplemen energi untuk membantu menjaga stamina dan kesegaran tubuh.', 6500, 50, 250, 'Minuman/Keratingdeng.jpg', 1),
  (30, 'Larutan Cap Kaki Tiga 320ml', 'Minuman pereda panas dalam alami tanpa perasa buatan, segar dan menyejukkan tenggorokan.', 7500, 50, 340, 'Minuman/LarutanCapKakiTiga.jpg', 1),
  (30, 'Susu Milku Rasa Cokelat Botol 200ml', 'Susu cair segar rasa cokelat lezat kaya akan kalsium dan vitamin.', 3500, 50, 220, 'Minuman/MilkuCoklat.jpg', 1),
  (30, 'Mizone Minuman Isotonik Botol 500ml', 'Minuman isotonik beraroma buah segar untuk memulihkan hidrasi harian.', 5500, 50, 530, 'Minuman/Mizone.jpg', 1),
  (30, 'Nipis Madu Minuman Jeruk Nipis 330ml', 'Minuman sari jeruk nipis asli berpadu manis madu yang segar melegakan dahaga.', 4500, 50, 350, 'Minuman/NipisMadu.jpg', 1),
  (30, 'Minute Maid Nutriboost Jeruk 300ml', 'Kombinasi susu dan sari buah jeruk segar kaya vitamin B3, B6, E, dan Kalsium.', 7000, 50, 320, 'Minuman/NutriboostJeruk.jpg', 1),
  (30, 'Pocari Sweat Minuman Isotonik Botol 500ml', 'Minuman isotonik pengganti ion tubuh dengan komposisi mirip cairan tubuh.', 7500, 50, 530, 'Minuman/PocariSweat.jpg', 1),
  (30, 'Sprite Botol 390ml', 'Minuman berkarbonasi rasa lemon-lime yang segar dan menyengat nikmat.', 5500, 50, 420, 'Minuman/Sprite.jpg', 1),
  (30, 'Teh Kotak Jasmine Melati 300ml', 'Minuman teh melati asli siap minum dalam kemasan kotak steril.', 4500, 50, 320, 'Minuman/TehKotak.jpg', 1),
  (30, 'Teh Pucuk Harum Botol 350ml', 'Minuman teh beraroma melati dari pucuk daun teh pilihan, manisnya pas.', 4000, 50, 380, 'Minuman/TehPucukHarum.jpg', 1),
  (30, 'Susu Steril Tujuh Kurma Kaleng 189ml', 'Susu sapi steril dengan kebaikan buah kurma murni untuk menjaga imunitas.', 9500, 50, 210, 'Minuman/TujuhKurma.jpg', 1),
  (30, 'Ultra Milk Rasa Stroberi Kotak 250ml', 'Susu UHT segar rasa stroberi nikmat yang kaya kalsium dan vitamin.', 6500, 50, 270, 'Minuman/UltramilkStawberry.jpg', 1),
  (30, 'Yakult Minuman Fermentasi (1 Pack Isi 5)', 'Minuman susu fermentasi dengan bakteri baik Lactobacillus casei Shirota strain.', 11000, 50, 350, 'Minuman/Yakult.jpg', 1),
  (30, 'Floridina Minuman Jeruk Pulpy 350ml', 'Jus jeruk segar dengan bulir jeruk asli yang manis dan menyegarkan.', 3500, 50, 380, 'Minuman/floridina.jpg', 1),

  -- 31: Rokok
  (31, 'Djarum 76 Madu Apel 12 Batang', 'Rokok kretek filter dengan aroma madu apel khas nusantara yang harum dan manis lembut.', 17000, 50, 30, 'Rokok/Apel76.jpg', 1),
  (31, 'Djarum Black Matcha 16 Batang', 'Rokok kretek modern berpadu aroma teh matcha khas Jepang yang unik.', 32000, 50, 35, 'Rokok/BlackMatcha.jpg', 1),
  (31, 'Camel Option Purple 16 Batang', 'Rokok filter dengan kapsul rasa buah berry ungu yang segar dingin.', 22000, 50, 35, 'Rokok/CamelUngu.jpg', 1),
  (31, 'Camel Deep Blue 20 Batang', 'Rokok filter halus dengan cita rasa tembakau pilihan kualitas internasional.', 26000, 50, 38, 'Rokok/Camelbiru.jpg', 1),
  (31, 'Esse Change Double / Evo Blue 20 Batang', 'Rokok sigaret slim modern dengan rasa halus dan sensasi klik segar.', 38000, 50, 35, 'Rokok/Evobiru.jpg', 1),
  (31, 'Geo Mild 16 Batang', 'Rokok kretek mild tar rendah rasa halus dan tembakau berkualitas.', 16000, 50, 32, 'Rokok/GeoMild.jpg', 1),
  (31, 'Korek Api Gas Tokai Original', 'Korek api gas Tokai original api stabil, aman, dan tahan lama.', 4000, 50, 25, 'Rokok/KorekApi.jpg', 1),
  (31, 'LA Bold 16 Batang', 'Rokok filter premium dengan tarikan mantap dan rasa tembakau berkarakter.', 33000, 50, 35, 'Rokok/LA_BoldHitam.jpg', 1),
  (31, 'LA Ice Purple Boost 16 Batang', 'Rokok kretek mild inovasi capsule aroma berry dingin menyegarkan.', 34000, 50, 35, 'Rokok/LA_IceUngu.jpg', 1),
  (31, 'Marlboro Merah Hard Pack 20 Batang', 'Rokok putih filter rasa orisinal legendaris berkualitas dunia.', 44000, 50, 40, 'Rokok/Malboro.jpg', 1),
  (31, 'Djarum 76 Kurma Madu / Mangga 12 Batang', 'Rokok kretek tangan khas 76 dengan perpaduan aroma buah manis menggoda.', 17000, 50, 30, 'Rokok/Mangga76.jpg', 1),
  (31, 'Sampoerna A Mild 16 Batang', 'Rokok kretek filter rendah tar dan nikotin nomor 1 di Indonesia.', 35000, 50, 35, 'Rokok/SampoernaMild.jpg', 1),
  (31, 'Gudang Garam Surya 12 Batang', 'Rokok kretek filter premium dengan aroma cengkeh dan tembakau khas Surya.', 26000, 50, 32, 'Rokok/Surya12.jpg', 1),

  -- 32: Snack
  (32, 'Basreng Pedas Daun Jeruk 100g', 'Bakso goreng gurih renyah dengan taburan bumbu cabai pedas dan aroma daun jeruk.', 8000, 50, 100, 'Snack/Basreng.jpg', 1),
  (32, 'Better Sandwich Biscuit Vanilla 120g', 'Biskuit renyah salut cokelat tebal dengan isian krim vanila lembut.', 7500, 50, 120, 'Snack/Better.jpg', 1),
  (32, 'Chitato Sapi Panggang 68g', 'Keripik kentang bergelombang rasa sapi panggang gurih bumbu mantap.', 11500, 50, 68, 'Snack/Chitato.jpg', 1),
  (32, 'Chocolatos Wafer Roll Cokelat Dus Isi 24', 'Wafer roll renyah isi krim cokelat pekat khas Italia yang manis lezat.', 14000, 50, 250, 'Snack/Chocolatos.jpg', 1),
  (32, 'Snack Gopek Keripik Tradisional 50g', 'Camilan ringan renyah harga bersahabat cocok untuk teman santai.', 2500, 50, 50, 'Snack/Gopek.jpg', 1),
  (32, 'Makaroni Bantet Pedas Gurih 100g', 'Makaroni goreng renyah tidak keras dengan balutan bumbu pedas gurih sedap.', 7000, 50, 100, 'Snack/Makaroni.jpg', 1),
  (32, 'Roma Malkist Abon Sapi 135g', 'Biskuit malkist renyah dengan taburan abon sapi asli gurih dan manis pas.', 8500, 50, 135, 'Snack/MalkistAbon.jpg', 1),
  (32, 'Nabati Wafer Richoco Coklat 132g', 'Wafer renyah dengan krim cokelat padat kaya vitamin A, B1, B2, B6, B12.', 8500, 50, 132, 'Snack/NabatiCoklat.jpg', 1),
  (32, 'Nabati Wafer Richeese Keju 132g', 'Wafer renyah dengan krim keju gurih creamy kaya vitamin.', 8500, 50, 132, 'Snack/NabatiKeju.jpg', 1),
  (32, 'Oreo Biskuit Sandwich Krim Coklat 119.6g', 'Biskuit cokelat renyah dengan krim vanila/cokelat tebal nikmat diputar, dijilat, dicelup.', 9500, 50, 120, 'Snack/OreoCoklat.jpg', 1),
  (32, 'Khong Guan Superco Biskuit Cokelat 138g', 'Biskuit cokelat isi krim cokelat klasik yang renyah dan nikmat.', 8000, 50, 138, 'Snack/Superco.jpg', 1),
  (32, 'Snack Jagung Bakar Komo Renyah 40g', 'Camilan ekstrudat jagung renyah rasa jagung bakar manis asin kesukaan semua usia.', 2500, 50, 40, 'Snack/komo.jpg', 1);
