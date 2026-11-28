# Konteks

Kamu bekerja di project Laravel yang masih fresh, dibuat dari Laravel starter kit React (Inertia + React + TypeScript + Tailwind + shadcn/ui, auth bawaan starter kit).
Bangun sebuah sistem ticketing internal yang kustom. Sistem ini bukan hanya issue tracker
untuk bug, tapi satu sistem terpadu untuk tiga jenis permintaan:

1. Bug / Issue: pelaporan masalah pada aplikasi atau sistem.
2. Sarana & Prasarana: pelaporan kerusakan atau permintaan perbaikan fasilitas dan aset.
3. Purchase (GA Request): pengajuan pembelian barang yang memerlukan approval.

Pengguna hanya karyawan internal. Tidak ada portal publik, tidak ada pihak eksternal.
Sebelum menulis kode, baca struktur project yang ada (routes, layouts, komponen UI, auth, konvensi penamaan) dan ikuti konvensi tersebut. Jangan menimpa fitur bawaan starter kit.

# Prinsip desain
Satu core ticket yang generik. Perbedaan perilaku tiap jenis diatur lewat konfigurasi Ticket Type (form field, daftar status, tim penanggung jawab, langkah approval), bukan lewat tiga modul terpisah.

# Stack & library

Pakai yang sudah ada di starter kit sebagai fondasi, jangan mengganti atau menduplikasi:
Laravel, Inertia, React, TypeScript, Tailwind, shadcn/ui, lucide-react.
State utama ada di server (props Inertia). Jangan menambah state management global
(Redux, Zustand, dll).

## UI (frontend)
- shadcn/ui untuk semua komponen dasar (input, select, combobox, dialog, sheet, tabs,
  badge, dropdown, dll). Jangan menambah library UI lain (MUI, Ant Design, Mantine).
- TanStack Table untuk tabel tiket dan aset (komponen Data Table shadcn).
  Sorting, filter, dan paginasi dilakukan di server lewat query string Inertia,
  bukan di klien.
- TanStack Query hanya untuk data asinkron di luar navigasi halaman: pencarian combobox
  (aset, user, lokasi), lookup hasil scan QR, dan polling ringan (notifikasi). Data
  halaman utama tetap dari props Inertia, jangan dimuat ulang lewat Query.
- TanStack Table untuk tabel tiket dan aset (komponen Data Table shadcn), dengan
  sorting, filter, dan paginasi di server lewat query string Inertia (manualPagination,
  manualSorting, manualFiltering).
- TanStack Virtual hanya jika ada daftar panjang yang terbukti lambat. Jangan dipasang
  di awal.
- JANGAN memakai TanStack Router atau TanStack Start. Routing ditangani Laravel +
  Inertia.
- Sonner untuk toast.
- shadcn Charts (Recharts) untuk dashboard.
- react-dropzone untuk upload lampiran dengan preview dan drag-and-drop.
- qrcode.react untuk menampilkan/mencetak QR aset, html5-qrcode untuk scan lewat kamera
  (scan butuh HTTPS).
- date-fns dengan locale "id" untuk format tanggal.
- Komentar memakai textarea biasa dulu. Timeline audit log dan indikator SLA dibuat
  sendiri dari komponen shadcn, tanpa library tambahan.
- dnd-kit (papan kanban) TIDAK dipasang sekarang. Daftar tabel sudah cukup.

## Backend
- spatie/laravel-activitylog untuk audit log tiket dan aset.
- spatie/laravel-medialibrary untuk lampiran tiket dan foto aset.
- Role awal cukup kolom users.role dengan Policies. spatie/laravel-permission
  hanya dipasang kalau kebutuhan role/permission memang melampaui itu.
- API Resources (atau spatie/laravel-data) untuk membentuk data yang dikirim ke Inertia.
- Notifikasi memakai Laravel Notifications + queue. Scheduler untuk cek SLA terlambat.

## Aturan menambah dependensi
Jangan memasang package di luar daftar ini tanpa menyebutkan alasannya dan meminta
persetujuan saya terlebih dahulu. Lebih baik memakai komponen yang sudah ada atau
menulis komponen kecil sendiri daripada menambah dependensi baru.
Ekosistem TanStack menjadi pilihan utama untuk logika frontend (tabel, form, data
asinkron), selama tidak bertentangan dengan Inertia sebagai lapisan routing dan data
halaman.

## Gaya tampilan
Sederhana dan padat informasi, konsisten dengan layout starter kit (sidebar kiri).
Halaman utama berupa tabel yang rapi dengan filter. Status dan prioritas ditampilkan
sebagai badge berwarna. Halaman detail tiket dua kolom: percakapan di kiri, metadata,
approval, dan aset terkait di kanan. Semua halaman punya state kosong, loading, dan
error yang jelas, serta responsif (halaman scan QR dan form lapor harus nyaman di HP).

# Fitur yang dibangun

## 1. Tiket inti

- Pembuatan tiket lewat form web. Tiap tiket punya kode unik per type (contoh: BUG-0012, FAC-0034, PUR-0007).
- Field umum: judul, deskripsi, requester, assignee, tim, status, prioritas (low, medium, high, critical), tenggat (due_at), lampiran.
- Field khusus per type disimpan di kolom JSON `data`, definisinya di tabel
    `ticket_type_fields` (key, label, tipe input, required, options).
    - Bug: severity, langkah reproduksi, environment/versi.
    - Sarana & Prasarana: lokasi, aset terkait, foto kerusakan.
    - Purchase: lihat bagian Purchase di bawah.
- Status/lifecycle didefinisikan per type (tabel statuses + transisi yang diizinkan),
    bukan di-hardcode dengan if-else. Contoh:
    - Bug: Open → In Progress → Pending → Resolved → Closed (+ Reopened)
    - Sarana: Dilaporkan → Diverifikasi → Dikerjakan → Selesai
    - Purchase: Diajukan → Approval → Pembelian → Diterima
- Assignment manual ke agent atau tim, plus tim penanggung jawab default per type.
- Percakapan per tiket: komentar publik dan internal note (internal hanya terlihat staf, tidak terlihat requester).
- Lampiran: gambar, log, dokumen (validasi tipe dan ukuran file).
- Linking tiket parent/child (contoh: tiket sarana yang memicu tiket purchase).

## 2. Approval linear (untuk type yang membutuhkannya)

- Langkah approval berurutan per ticket type, misal Kadiv → GA → Finance (tabel `ticket_type_approval_steps`: type, urutan, role/approver).
- Approver pertama diambil dari relasi atasan/kepala divisi requester.
- Tiket lanjut ke tahap berikutnya hanya setelah tahap sebelumnya disetujui. Ditolak di tahap mana pun = tiket berstatus Rejected, dengan catatan wajib diisi.
- Tidak ada approval bercabang atau bersyarat.

## 3. Purchase

- Item pembelian disimpan di tabel anak `ticket_purchase_items` (nama item, qty, harga satuan, vendor, catatan), total dihitung otomatis.
- Setelah status "Diterima", tiap item bisa dikonversi menjadi record aset baru (kode aset, kategori, lokasi, pemegang terisi dari data tiket).

## 4. Pelacakan aset

Modul terpisah yang ditautkan ke tiket:
- `asset_categories`, `locations` (hierarki Gedung > Lantai > Ruangan via parent\_id), `assets` (kode, nama, kategori, lokasi, pemegang user/divisi, status, tanggal & harga beli, vendor, serial number, garansi sampai, catatan), `asset_histories`, pivot `ticket_assets`.
- Status aset: Aktif, Dalam Perbaikan, Rusak, Dipinjam, Dihapusbukukan.
- Tiket sarana yang menautkan aset: saat dikerjakan status aset otomatis menjadi "Dalam Perbaikan", kembali "Aktif" saat selesai. Setiap perubahan tercatat di `asset_histories` beserta ticket\_id dan user.
- Kode aset punya QR code. Scan membuka halaman aset dengan tombol "Laporkan kerusakan".
- Halaman detail aset menampilkan riwayat perubahan dan tiket terkait.

## 5. Roles & permission

Role: Admin, Staf/Agent (penanggung jawab), Approver, Requester (karyawan).
Gunakan Laravel Policies + permission yang eksplisit. Requester hanya melihat tiketnya
sendiri; staf melihat tiket tim-nya; admin melihat semuanya.

## 6. SLA sederhana

- Target waktu respons dan penyelesaian per prioritas (dikonfigurasi admin).
- Indikator "mendekati tenggat" dan "terlambat" di daftar tiket.
- Notifikasi ke assignee dan supervisor saat tiket terlambat (scheduled command).
- Tanpa eskalasi bertingkat otomatis.

## 7. Notifikasi
- Notifikasi in-app dan email saat: tiket dibuat, di-assign, status berubah, ada komentar baru, butuh approval, approval diputuskan, tiket terlambat.
- Gunakan Laravel Notifications + queue.


## 8. Audit log
Catat semua perubahan tiket dan aset (siapa, apa yang berubah, nilai lama dan baru, kapan).
Tampilkan sebagai timeline di halaman detail tiket.

## 9. Dashboard & laporan dasar
- Jumlah tiket per status, per type, dan per prioritas.
- Waktu rata-rata penyelesaian, tiket terlambat, workload per agent.
- Filter berdasarkan type, status, tim, rentang tanggal. Ekspor CSV.

## 10. Halaman "Tiket Saya"

Karyawan bisa membuat tiket, melihat status dan riwayat tiketnya, serta menambah komentar.

# Tidak dibangun (di luar scope)

Pembuatan tiket lewat email/chat/telepon, portal pelanggan publik, knowledge base/FAQ, survei kepuasan (CSAT), integrasi CRM, eskalasi L1-L3, automation rules berbasis kata kunci, auto-assign round-robin/skill-based, canned responses, merge tiket duplikat, tagging. Rancang kode agar fitur-fitur ini bisa ditambah nanti tanpa refactor besar, tapi jangan dibangun sekarang.

# Cara kerja

Kerjakan bertahap dan berhenti di akhir tiap fase untuk saya review:

0. Dokumentasi (sebelum menulis kode aplikasi)
Buat folder docs/ dan file AGENTS.md di root, berisi:
01-overview.md, 02-requirements.md, 03-workflows.md, 04-database.md,
05-roles-permissions.md, 06-architecture.md, 07-ui-pages.md, 08-roadmap.md,
decisions.md.

- Turunkan isinya dari deskripsi di prompt ini, jangan menambah fitur baru.
- Diagram alur status dan ERD ditulis dengan Mermaid.
- Requirements diberi ID dan kriteria selesai yang bisa diuji.
- Hal yang belum jelas dicatat di bagian "Pertanyaan terbuka" tiap dokumen, jangan ditebak diam-diam.
- AGENTS.md berisi ringkasan project, stack, perintah umum, konvensi kode, dan daftar link ke docs/.
- Selama fase berikutnya, perbarui docs/ dan 08-roadmap.md setiap ada keputusan atau perubahan desain. Docs adalah sumber kebenaran, bukan catatan sekali jadi.
- 06-architecture.md dan 07-ui-pages.md harus memuat daftar library di atas beserta alasan pemilihannya, dan decisions.md mencatat aturan "tidak menambah dependensi tanpa persetujuan".

Berhenti setelah fase ini untuk saya review sebelum lanjut ke fase 1.<br>

1. Skema database (migration, model, relasi, factory, seeder untuk type, status, dan role awal).
2. Core tiket: CRUD, komentar, lampiran, status per type, halaman Inertia/React.
3. Modul aset: kategori, lokasi, CRUD aset, riwayat.
4. Tautan tiket-aset dan alur Sarana & Prasarana.
5. Approval linear dan alur Purchase, termasuk konversi item menjadi aset.
6. Roles/policies, notifikasi, SLA, audit log.
7. Dashboard, laporan, QR code aset.

Standar kode: Eloquent relationships dengan eager loading (hindari N+1), Form Request untuk validasi, Policies untuk otorisasi, Enum untuk status/prioritas bila cocok, komponen React yang reusable, dan test Pest untuk alur kritis (transisi status, approval, otorisasi, perubahan status aset).

Sebutkan asumsi yang kamu ambil di akhir tiap fase.
