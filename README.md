# 🚀 Panduan Kolaborasi & Integrasi Tools Tim Pengembang IT (PPL)

Dokumen ini memuat panduan utama alur kerja (*workflow*) Agile, standar penamaan kode tugas (`PPL-xx`), integrasi otomatis **GitHub Projects $\leftrightarrow$ GitHub Repository $\leftrightarrow$ Discord**, serta skenario demonstrasi untuk seluruh anggota tim (6 orang).

---

## 🔗 1. Konsep & Arsitektur Integrasi Wajib

Informasi progres tugas dan kode mengalir secara otomatis tanpa perlu laporan manual berulang:

```mermaid
flowchart LR
    Board["📋 Agile Board\n(GitHub Projects)"] <-->|"I-2: Kode PPL-xx &\nCloses #NomorIssue"| GH["💻 GitHub Repository\n(Branch, Commit, PR)"]
    GH -->|"I-1: GitHub Actions /\nWebhook"| GNotif["🔔 Discord\n#github-notif"]
    Board -->|"I-3: GitHub Actions /\nWebhook"| BNotif["📢 Discord\n#board-notif"]
```

### Ringkasan 3 Integrasi Wajib
| Kode | Arah Integrasi | Pemicu (*Trigger*) | Hasil Otomatis |
| :-: | :--- | :--- | :--- |
| **I-1** | **GitHub $\rightarrow$ Discord** | Buat branch, `git push` commit, buat PR, review/approve PR, merge PR | Notifikasi otomatis masuk ke kanal **`#github-notif`** |
| **I-2** | **Board $\leftrightarrow$ GitHub** | PR memuat `Closes #NomorIssue` dan kode `PPL-xx` | Kartu di Board otomatis tertaut dengan PR & statusnya (*Open* / *Merged*) |
| **I-3** | **Board $\rightarrow$ Discord** | Kartu dibuat, ditugaskan (*assign*), atau dipindah ke **Done** (*Closed*) | Notifikasi otomatis masuk ke kanal **`#board-notif`** |

---

## 💬 2. Struktur Kanal Komunikasi Discord

| Kanal | Fungsi Utama | Diisi Oleh |
| :--- | :--- | :--- |
| **`#diskusi`** | Diskusi tim, pengumuman kelompok, koordinasi tugas, dan *stand-up* mingguan | Seluruh Anggota (Manual) |
| **`#github-notif`** | Notifikasi otomatis aktivitas kode (branch baru, commit/push, PR baru, review & merge PR) | Bot / GitHub Actions (Otomatis) |
| **`#board-notif`** | Notifikasi otomatis progres tugas di Board (kartu baru, penugasan anggota, kartu pindah ke *Done*) | Bot / GitHub Actions (Otomatis) |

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

Sebelum mulai mengerjakan tugas baru, selalu pastikan branch `main` di laptop Anda sudah paling baru:

### Langkah A — Ambil Update Terbaru & Buat Branch Tugas Baru
```bash
git checkout main
git pull origin main
git checkout -b feature/PPL-15-nama-fitur
git push -u origin feature/PPL-15-nama-fitur
```
> 🔔 *Saat perintah `git push -u` dijalankan, notifikasi **"🌿 Branch Baru Dibuat"** akan otomatis muncul di `#github-notif`.*

### Langkah B — Simpan Perubahan Kode (Commit & Push)
```bash
git add .
git commit -m "[PPL-15] deskripsi perubahan kode yang dikerjakan"
git push origin feature/PPL-15-nama-fitur
```
> 🔔 *Notifikasi **"💻 Commit & Push Baru"** akan otomatis muncul di `#github-notif`.*

### Langkah C — Buat Pull Request (PR) di GitHub
1. Buka repositori di GitHub $\rightarrow$ klik **Compare & pull request**.
2. Isi judul PR: `[PPL-15] Nama Fitur yang Dikerjakan`.
3. Di kolom **Deskripsi PR**, ketik `Closes #NomorIssue` (contoh: `Closes #12`).
4. Klik **Create pull request**.
> 🔔 *PR otomatis menempel di kartu Board (**I-2**) dan notifikasi **"🔀 Pull Request Baru Dibuat"** muncul di `#github-notif` (**I-1**).*

### Langkah D — Review & Merge oleh Anggota Lain
1. **Anggota tim lain (Reviewer)** membuka PR tersebut $\rightarrow$ tab **Files changed** $\rightarrow$ klik **Review changes**.
2. Pilih **Approve** $\rightarrow$ klik **Submit review**.
3. Klik **Merge pull request** $\rightarrow$ **Confirm merge**.
> 🔔 *Notifikasi **Approve** & **Merge** muncul di `#github-notif` (**I-1**), status PR di kartu menjadi **Merged** (**I-2**), serta kartu otomatis tertutup dan berpindah ke kolom **Done** sambil mengirim notifikasi ke `#board-notif` (**I-3**).*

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
| **1** | **Anggota A** | Membuat kartu `PPL-15 Ubah teks tombol checkout` (Issue) di Board & *Assign* ke dirinya | Pesan otomatis muncul di **`#board-notif`**: kartu `PPL-15` dibuat & ditugaskan | **I-3** |
| **2** | **Anggota A** | Buat branch `feature/PPL-15-teks-checkout`, ubah kode, commit `[PPL-15] ubah teks tombol checkout`, lalu `push` | Pesan otomatis muncul di **`#github-notif`**: ada branch & commit/push baru dari Anggota A | **I-1** |
| **3** | **Anggota A** | Membuat Pull Request di GitHub (dengan menulis `Closes #NomorIssue` di deskripsi PR) | PR tampil tertaut pada kartu `PPL-15` di Board; notifikasi PR baru muncul di **`#github-notif`** | **I-2, I-1** |
| **4** | **Anggota B** | Me-review, klik **Approve**, lalu klik **Merge PR** | Pesan otomatis *Approved* dan *Merged* muncul di **`#github-notif`**; status PR di kartu berubah jadi *Merged* | **I-1, I-2** |
| **5** | **Anggota A** | Kartu `PPL-15` berpindah ke kolom **Done** (otomatis saat merge atau klik *Close issue*) | Pesan otomatis muncul di **`#board-notif`**: kartu `PPL-15` dipindahkan ke kolom **Done** | **I-3** |

---

## ✅ 6. Checklist Kesiapan Tim (6 Anggota)

- [x] Seluruh 6 anggota sudah menjadi **Collaborator** di repositori GitHub (`Settings -> Collaborators`).
- [x] Seluruh 6 anggota sudah memiliki akses **Write/Admin** di **GitHub Projects Board** (`Settings -> Manage access`).
- [x] File otomasi `.github/workflows/discord-notif.yml` sudah terpasang di branch `main`.
- [x] Secret `DISCORD_GITHUB_WEBHOOK` dan `DISCORD_BOARD_WEBHOOK` sudah terpasang di `Settings -> Secrets and variables -> Actions`.
- [x] Minimal **5 kartu berstatus `Done`** di Board sudah memiliki tautan PR/commit yang terlihat jelas.
