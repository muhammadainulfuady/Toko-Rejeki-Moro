# 🚀 Panduan Kolaborasi & Integrasi Tools Tim Pengembang IT (PPL)

Dokumen ini memuat panduan utama alur kerja (*workflow*) Agile, standar penamaan kode tugas (`PPL-xx`), integrasi otomatis **GitHub Projects $\leftrightarrow$ GitHub Repository $\leftrightarrow$ Discord** menggunakan **Webhook bawaan GitHub (`/github`)**, serta skenario demonstrasi untuk seluruh anggota tim (6 orang).

---

## 🔗 1. Konsep & Arsitektur Integrasi Wajib

Informasi progres tugas dan kode mengalir secara otomatis tanpa perlu laporan manual berulang:

```mermaid
flowchart LR
    Board["📋 Agile Board\n(GitHub Projects)"] <-->|"I-2: Kode PPL-xx &\nCloses #NomorIssue"| GH["💻 GitHub Repository\n(Branch, Commit, PR)"]
    GH -->|"I-1: Webhook /github"| GNotif["🔔 Discord\n#github-notif"]
    Board -->|"I-3: Webhook /github"| BNotif["📢 Discord\n#board-notif"]
```

### Ringkasan 3 Integrasi Wajib
| Kode | Arah Integrasi | Pemicu (*Trigger*) | Hasil Otomatis |
| :-: | :--- | :--- | :--- |
| **I-1** | **GitHub $\rightarrow$ Discord** | Commit/push, buat PR, review/approve PR, merge PR | Notifikasi otomatis masuk ke kanal **`#github-notif`** |
| **I-2** | **Board $\leftrightarrow$ GitHub** | PR memuat `Closes #NomorIssue` dan kode `PPL-xx` | Kartu di Board otomatis tertaut dengan PR & statusnya (*Open* / *Merged*) |
| **I-3** | **Board $\rightarrow$ Discord** | Kartu dibuat atau dipindah ke **Done** (*Closed*) | Notifikasi otomatis masuk ke kanal **`#board-notif`** |

---

## 💬 2. Struktur Kanal Komunikasi Discord & Pengaturan Webhook

| Kanal | Fungsi Utama | Diisi Oleh | Pengaturan Webhook GitHub (`Settings -> Webhooks`) |
| :--- | :--- | :--- | :--- |
| **`#diskusi`** | Diskusi tim, pengumuman, dan *stand-up* mingguan | Anggota (Manual) | - |
| **`#github-notif`** | Notifikasi otomatis aktivitas kode | Bot Webhook (Otomatis) | URL Webhook + `/github` (`application/json`)<br>Centang: **Pushes**, **Pull requests**, **Pull request reviews**, **Pull request review comments**, **Branch or tag creation** |
| **`#board-notif`** | Notifikasi otomatis progres tugas di Board | Bot Webhook (Otomatis) | URL Webhook + `/github` (`application/json`)<br>Centang: **Issues**, **Issue comments**, **Milestones** |

---

## 🔑 3. Aturan Emas: Konsistensi Kode Tugas (`PPL-xx`)

Setiap *User Story* / tugas di Board memiliki **satu kode unik** (misalnya `PPL-15`) yang **WAJIB ditulis seragam di 4 tempat**:

1. **Judul Kartu (Issue) di Board:**
   ```text
   PPL-15 Ubah teks tombol checkout
   ```
2. **Nama Branch di Git:**
   ```text
   feature/PPL-15-teks-checkout
   ```
   *(Atau `backend/PPL-15-...`, `frontend/PPL-15-...`)*
3. **Pesan Commit (`git commit`):**
   ```text
   [PPL-15] ubah teks tombol checkout
   ```
4. **Judul & Deskripsi Pull Request (PR):**
   * **Judul PR:** `[PPL-15] Ubah teks tombol checkout`
   * **Deskripsi PR (Wajib untuk I-2 & I-3):**
     ```markdown
     Closes #15
     ```
     *(Ganti `15` dengan nomor `#Issue` asli dari kartu di GitHub agar kartu otomatis tertaut dan otomatis pindah ke kolom **Done** saat PR di-merge!)*

---

## 🛠️ 4. Panduan Perintah Git Harian untuk Seluruh Anggota Tim

### Langkah A — Buat Branch Tugas Baru
```bash
git checkout main
git pull origin main
git checkout -b feature/PPL-15-nama-fitur
```

### Langkah B — Simpan Perubahan Kode (Commit & Push)
```bash
git add .
git commit -m "[PPL-15] deskripsi perubahan kode yang dikerjakan"
git push -u origin feature/PPL-15-nama-fitur
```
> 🔔 *Notifikasi commit/push baru akan langsung muncul otomatis di **`#github-notif`**.*

### Langkah C — Buat Pull Request (PR) di GitHub
1. Buka repositori di GitHub $\rightarrow$ klik **Compare & pull request**.
2. Isi judul PR: `[PPL-15] Nama Fitur yang Dikerjakan`.
3. Di kolom **Deskripsi PR**, ketik `Closes #NomorIssue` (contoh: `Closes #12`).
4. Klik **Create pull request**.
> 🔔 *PR otomatis menempel di kartu Board (**I-2**) dan notifikasi PR baru muncul di **`#github-notif`** (**I-1**).*

### Langkah D — Review & Merge oleh Anggota Lain
1. **Anggota tim lain (Reviewer)** membuka PR tersebut $\rightarrow$ tab **Files changed** $\rightarrow$ klik **Review changes**.
2. Pilih **Approve** $\rightarrow$ klik **Submit review**.
3. Klik **Merge pull request** $\rightarrow$ **Confirm merge**.
> 🔔 *Notifikasi review & merge muncul di **`#github-notif`** (**I-1**), status PR di kartu menjadi **Merged** (**I-2**), serta kartu otomatis tertutup dan berpindah ke kolom **Done** sambil mengirim notifikasi ke **`#board-notif`** (**I-3**).*

### Langkah E — Menghapus Branch Setelah Selesai (Opsional/Bersih-bersih)
```bash
# Pindah dulu ke branch main
git checkout main
git pull origin main

# Hapus branch di laptop (lokal)
git branch -D feature/PPL-15-nama-fitur

# Hapus branch di GitHub (remote)
git push origin --delete feature/PPL-15-nama-fitur
```

---

## 🎬 5. Skenario Demonstrasi Monev UTS & Presentasi UAS (±5 Menit)

Saat presentasi di depan dosen, **presenter membuka 3 tab berdampingan**:
1. **Agile Board (GitHub Projects)**
2. **Repositori GitHub**
3. **Discord (`#board-notif` & `#github-notif`)**

### Urutan 5 Langkah Demo Langsung (Tabel 10):
| No | Pelaku | Tindakan yang Dilakukan | Bukti yang Harus Terlihat | Kode Integrasi |
| :-: | :--- | :--- | :--- | :-: |
| **1** | **Anggota A** | Membuat kartu `PPL-15 Ubah teks tombol checkout` (Issue) di Board & *Assign* ke dirinya | Pesan otomatis muncul di **`#board-notif`**: kartu `PPL-15` dibuat | **I-3** |
| **2** | **Anggota A** | Buat branch `feature/PPL-15-teks-checkout`, ubah kode, commit `[PPL-15] ubah teks tombol checkout`, lalu `push` | Pesan otomatis muncul di **`#github-notif`**: ada commit/push baru dari Anggota A | **I-1** |
| **3** | **Anggota A** | Membuat Pull Request di GitHub (dengan menulis `Closes #NomorIssue` di deskripsi PR) | PR tampil tertaut pada kartu `PPL-15` di Board; notifikasi PR baru muncul di **`#github-notif`** | **I-2, I-1** |
| **4** | **Anggota B** | Me-review, klik **Approve**, lalu klik **Merge PR** | Pesan otomatis review dan merge muncul di **`#github-notif`**; status PR di kartu berubah jadi *Merged* | **I-1, I-2** |
| **5** | **Anggota A** | Memindahkan kartu `PPL-15` ke kolom **Done** (otomatis saat merge atau klik *Close issue*) | Pesan otomatis muncul di **`#board-notif`**: kartu `PPL-15` dipindahkan ke **Done** (*Closed*) | **I-3** |

---

## 📂 6. Struktur Folder Backend PHP Native (`backend/`)

```text
backend/
├── config/             # Konfigurasi koneksi database (mysqli / PDO) & CORS header
├── helpers/            # Fungsi bantuan umum (format response JSON, validasi input, autentikasi)
├── api/                # Endpoint API yang dikelompokkan per modul fitur
│   ├── auth/           # Endpoint autentikasi (login.php, register.php, logout.php)
│   ├── produk/         # Endpoint manajemen produk (list.php, detail.php, tambah.php, ubah.php, hapus.php)
│   └── transaksi/      # Endpoint transaksi & kasir (checkout.php, riwayat.php, laporan.php)
├── database/           # File dump SQL (.sql) skema tabel dan data awal (seeder)
└── docs/               # Dokumentasi spesifikasi API (api-spec.json & Swagger UI)
```
