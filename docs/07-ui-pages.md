# Halaman dan perilaku UI

## Pola tampilan

[Design system Bento](../DESIGN.md) mendefinisikan token, komponen, shell responsif, dan tampilan autentikasi. Presentasi di [FigCraft](helpdesk.figcraft) dimulai dari layar login. Membuka `/` mengarahkan tamu ke halaman masuk dan pengguna yang sudah masuk ke Ringkasan. Akun untuk mencoba tiap peran ada di [Peran dan izin](05-roles-permissions.md#akun-demo).

Gunakan layout aplikasi starter kit dengan sidebar kiri, breadcrumb, dan komponen shadcn yang sudah tersedia. Buat tabel yang padat dan mudah dipindai. Badge status, prioritas, dan SLA memakai label teks dan warna. Halaman detail tiket memakai dua kolom pada layar lebar. Percakapan dan timeline berada di kiri. Metadata, approval, dan aset terkait berada di kanan. Pada layar kecil, susun bagian secara vertikal dan pertahankan hierarki yang sama. [Layout sidebar](../resources/js/layouts/app/app-sidebar-layout.tsx)

[Desain Helpdesk](helpdesk.figcraft) menjadi acuan untuk autentikasi, Ringkasan, dan pengaturan akun. Sidebar mengambang di desktop dan dibuka lewat tombol navigasi di ponsel. Panel memiliki permukaan terang dan gelap, formulir memakai kontrol yang sama di kedua tema, dan konfirmasi hapus akun tampil dari bawah pada ponsel.

Ringkasan pada aplikasi menampilkan keadaan kosong untuk SLA, antrean, dan aktivitas sampai sumber data terkait tersedia. Formulir memakai tindakan yang tersedia di aplikasi. Layar konfirmasi reset mengarahkan pengguna ke tautan di email kantor.

### Ringkasan per peran di FigCraft

Shell, kartu, baris tiket, dan tombol **Buat tiket** mengikuti layer dari dashboard Bento yang sudah ada. Tombol utama Agent dan Approver serta badge status standar di tabel menggunakan instance dari panel **Komponen alur**.

| Peran | Isi pada prototipe | Tindakan utama |
| --- | --- | --- |
| Staf/Agent | Antrean tim menurut tenggat SLA, tiket yang ditugaskan kepada agent, dan tiket tim tanpa penugasan. | Buka ringkasan tiket yang sudah lewat tenggat. |
| Approver | Pengajuan dengan langkah aktif yang ditugaskan, nilai pengajuan, dan posisi langkah dalam urutan persetujuan. | Tinjau pengajuan aktif sebelum membuka detail persetujuan. |
| Requester | Status tiket sendiri, tiket terbaru, dan pembaruan publik. | Buat tiket. |

Di **Present** pada halaman **Flow · Helpdesk Internal**, pilih `Desktop · Dashboard …` atau `Ponsel · Dashboard …` lalu gunakan pengalih tema. Angka, akun, dan tiket pada layar memakai data contoh. Dashboard yang sudah ada menjadi acuan visual untuk ringkasan lintas tim Admin. Akses laporan dan ekspor CSV tetap menjadi pertanyaan review pada [Peran dan izin](05-roles-permissions.md).

### Halaman dan area

| Halaman atau area | Isi dan tindakan |
| --- | --- |
| Tiket Saya | Tabel tiket milik pengguna dengan kode, judul, status, prioritas, dan tenggat. Tindakan membuat tiket dan membuka detail serta riwayat sendiri. |
| Daftar tiket | Tabel sesuai cakupan peran dengan filter, urutan, dan paginasi di server. Tampilkan tim, assignee, status, prioritas, dan indikator SLA sesuai kebutuhan penanganan. |
| Buat atau edit tiket | Field umum sesuai izin dan field dinamis menurut Ticket Type. Bug memiliki severity, langkah reproduksi, dan environment atau versi. Sarana memiliki lokasi, aset, dan foto. Purchase memiliki baris item dan total. Lampiran memiliki preview, pesan validasi, dan status unggah. |
| Detail tiket | Percakapan berlabel komentar publik atau catatan internal, daftar lampiran dan timeline. Metadata mengelompokkan kode, jenis, prioritas, SLA, status, requester, tim, assignee, tiket parent/child, dan aset. Aksi assignment dan perubahan status mengikuti izin dan konfigurasi. |
| Approval dan Purchase pada detail tiket | Tampilkan urutan dan hasil approval. Langkah aktif menyediakan tindakan setuju atau tolak bagi approver yang ditugaskan dan meminta catatan saat penolakan. Tampilkan item serta total. Aksi konversi aset tersedia sesudah `Diterima` bagi pengguna berizin. |
| Daftar dan form aset | Tabel inventaris dengan filter, urutan, dan paginasi server. Form menangani atribut aset, kategori, lokasi berjenjang, pemegang, dan foto. Pengelolaan kategori dan lokasi mengikuti izin. |
| Detail aset | Data aset, status, riwayat, tiket terkait, serta QR untuk ditampilkan atau dicetak. Tombol **Laporkan kerusakan** membuka form Sarana dengan aset tersebut terkait. |
| Scan QR | Area kamera yang nyaman di ponsel. Tampilkan status izin kamera, pemindaian, pencarian hasil, dan kegagalan yang dapat dipahami. Scan hanya berfungsi melalui HTTPS. Hasil valid membuka detail aset setelah pemeriksaan akses. |
| Pengaturan target SLA | Admin mengatur target respons dan penyelesaian untuk tiap prioritas. Daftar tiket menampilkan hasil perhitungan indikator mendekati tenggat atau terlambat. |
| Dashboard dan laporan | Agregat tiket per status, jenis, dan prioritas, rata-rata waktu penyelesaian, tiket terlambat, serta workload agent. Filter jenis, status, tim, dan tanggal diterapkan di server. Aksi CSV memakai filter dan cakupan akses yang sama. |
| Notifikasi in-app | Notifikasi untuk peristiwa tiket, approval, dan SLA yang relevan. Data ringkas diperbarui melalui polling ringan yang terpisah dari data halaman. |

Slicing **Daftar tiket** dan **Detail tiket** sudah mengikuti frame desktop dan menerapkan kartu tiket pada ponsel. Filter, paginasi, cakupan tiket sendiri, balasan, dan perubahan status berjalan lewat query string serta form Inertia memakai data contoh. Tombol pembuatan tiket, papan kanban, assignment, dan lampiran mengikuti fase berikutnya.

## Keadaan halaman

- **Kosong** menjelaskan konteks, misalnya belum ada tiket sendiri atau filter tidak menemukan hasil. Tampilkan aksi membuat tiket atau mengubah filter bila sesuai.
- **Loading** menunjukkan navigasi daftar, pencarian combobox, unggah, atau scan sedang berlangsung. Form menandai proses kirim dan menahan pengiriman ganda.
- **Error** menjelaskan masalah pada field, unggahan, kamera, atau data. Pertahankan masukan yang valid saat perbaikan memungkinkan. Aksi yang ditolak memakai pesan yang sesuai dengan akses pengguna.

## Library dan komponen

| Library atau komponen | Pemakaian dan alasan |
| --- | --- |
| Laravel + Inertia | Menyediakan route, hasil validasi, dan props halaman sebagai data utama. Tabel menggunakan query string Inertia untuk filter, urutan, dan halaman. |
| React + TypeScript | Mendukung pemakaian ulang komponen label, form, tabel, dan detail dengan tipe props yang jelas. |
| Tailwind CSS + shadcn/ui | Menggunakan gaya dan tema starter kit. Input, select, combobox, dialog, sheet, tabs, badge, dan dropdown mengikuti komponen dasar shadcn. |
| `lucide-react` | Ikon navigasi dan aksi memakai set yang sudah tersedia. |
| TanStack Table + Data Table shadcn | Memakai `manualPagination`, `manualSorting`, dan `manualFiltering` agar kontrol tabel mencerminkan hasil server. |
| TanStack Query | Menangani pencarian combobox aset, pengguna, dan lokasi, lookup hasil scan QR, dan polling notifikasi. Setiap data tersebut memiliki keadaan loading, kosong, dan error yang terpisah dari halaman. |
| Sonner, lalu `goey-toast` | Menampilkan konfirmasi aksi atau kegagalan singkat melalui toast. `sonner` dipakai sampai modul notifikasi dikerjakan; `goey-toast` menggantikannya sesuai [keputusan `D-17`](decisions.md), dengan `GooeyToaster` dipasang di akar aplikasi. Kesalahan field tetap tampil di form. |
| `@tanstack/charts` | Menampilkan agregat dashboard lewat `resources/js/components/ui/chart.tsx`; palet `--ts-chart-*` dan tooltip memakai token shadcn sehingga ikut tema terang dan gelap. |
| `react-dropzone` | Mempermudah pemilihan dan drag-and-drop file, dengan preview sebelum pengiriman. |
| `qrcode.react` dan `html5-qrcode` | Menampilkan atau mencetak QR yang dapat dipindai dan menyediakan pemindaian melalui kamera HTTPS. |
| `date-fns` dengan locale `id` | Menyeragamkan tanggal dan waktu di tabel, detail, riwayat, serta laporan. |
| Textarea dan komponen shadcn | Cukup untuk komentar, timeline audit, dan indikator SLA yang sederhana. |
| `spatie/laravel-activitylog` dan `spatie/laravel-medialibrary` | Menyediakan sumber data untuk timeline audit, lampiran tiket, dan foto aset. |
| `users.role`, Laravel Policies, dan opsi `spatie/laravel-permission` | Policy menentukan data dan aksi yang boleh tampil. Package permission dipertimbangkan bila kebutuhan melampaui empat peran awal. |
| API Resources atau `spatie/laravel-data` | Membentuk props serta respons lookup yang konsisten dan sesuai kewenangan. |
| Laravel Notifications, queue, dan Scheduler | Menyediakan data notifikasi in-app, kanal email, dan pemeriksaan SLA terlambat di server. |

TanStack Virtual dipertimbangkan setelah ada bukti daftar panjang lambat. Ekosistem TanStack menjadi pilihan pertama bila logika form membutuhkan tambahan dan tetap mengikuti mekanisme Inertia. Laravel dan Inertia memegang routing. TanStack Router, TanStack Start, `dnd-kit`, MUI, Ant Design, Mantine, Redux, dan Zustand berada di luar pilihan UI. [Arsitektur dan rujukan library](06-architecture.md#stack-dan-alasan-pemilihan)

## Pertanyaan terbuka

- Kolom, filter daftar, urutan default, dan ukuran halaman apa yang dibutuhkan tiap peran?
- Apa teks, warna, dan batas waktu untuk indikator mendekati tenggat? Bahasa apa yang digunakan untuk label status yang masih berbahasa Inggris?
- Apa tipe, ukuran, dan jumlah lampiran yang diizinkan? Format label cetak dan isi QR apa yang diperlukan?
- Di mana notifikasi in-app ditempatkan di layout, dan seberapa sering polling dilakukan?
- Apa kolom CSV dan format tanggal yang digunakan untuk ekspor?

Lihat [Requirements](02-requirements.md) untuk kondisi penerimaan dan [Peran dan izin](05-roles-permissions.md) untuk pembatasan aksi serta data per halaman.
