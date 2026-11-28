# Requirements dan kriteria penerimaan

ID berikut menjadi acuan review fase dan cakupan pengujian. Untuk nilai dan aturan bisnis yang masih terbuka, uji kriteria setelah nilai dan aturannya disepakati.

## Akses dan tiket inti

| ID | Kebutuhan | Kriteria selesai |
| --- | --- | --- |
| `ACC-01` | Akses khusus karyawan melalui autentikasi yang sudah ada. | Pengguna tanpa sesi autentikasi tidak dapat membuka modul tiket, aset, atau laporan. Akun karyawan dapat masuk menggunakan alur login starter kit. |
| `ACC-02` | Cakupan tiket mengikuti peran dan relasi pengguna. | Dalam data uji berisi dua requester dan dua tim, requester hanya melihat tiket miliknya, staf hanya melihat tiket timnya, dan admin melihat seluruh tiket. Aturan yang sama berlaku saat membuka detail langsung. |
| `ACC-03` | Laravel Policies mengotorisasi pembacaan dan tindakan. | Permintaan langsung untuk membaca, mengubah, atau mengambil lampiran di luar kewenangan ditolak dan tidak mengubah data. Lookup, notifikasi, audit yang tampil, dan ekspor juga mengikuti cakupan akses. |
| `TKT-01` | Buat tiket web dengan kode unik per Ticket Type dan field umum. | Pengajuan valid menghasilkan kode unik sesuai format jenis tiket, misalnya `BUG-0012`, `FAC-0034`, atau `PUR-0007`. Judul, deskripsi, requester, assignee bila ada, tim, status, prioritas, `due_at`, dan lampiran dapat ditelusuri dari tiket. Prioritas hanya `low`, `medium`, `high`, atau `critical`. |
| `TKT-02` | Form dan data khusus berasal dari `ticket_type_fields`. | Form Bug menampilkan severity, langkah reproduksi, dan environment atau versi dari konfigurasi. Mengubah definisi field pada jenis uji mengubah form serta validasinya. Server menolak field wajib yang kosong atau opsi yang tidak valid dan menyimpan nilai khusus yang valid di `tickets.data`. Form Sarana dan Purchase dilengkapi sesuai `AST-03` dan `PUR-01`. |
| `TKT-03` | Status awal, daftar status, dan perpindahan sah mengikuti konfigurasi Ticket Type. | Tiket baru memakai status awal jenisnya. Perpindahan yang tercatat sebagai transisi sah pada jenis tersebut berhasil bagi pengguna berwenang. Transisi yang tidak terdaftar atau memakai status jenis lain ditolak tanpa mengubah tiket. |
| `TKT-04` | Assignment ke agent atau tim bersifat manual dengan tim default per jenis. | Tiket baru yang tidak diberi tim secara eksplisit masuk ke tim default jenisnya. Pengguna berwenang dapat mengganti tim atau menetapkan agent, dan hasilnya muncul di detail tiket. |
| `TKT-05` | Percakapan berisi komentar publik dalam cakupan tiket dan catatan internal staf. | Requester dapat membaca dan menambah komentar publik di tiketnya. Staf berizin dapat menambah komentar publik dan membuat catatan internal. Catatan internal dapat dibaca staf berizin dan tidak termuat dalam halaman, riwayat, atau notifikasi untuk requester. |
| `TKT-06` | Lampiran tiket mendukung gambar, log, dan dokumen dengan validasi tipe dan ukuran. | Berkas valid tersimpan dan dapat diakses oleh pengguna berizin. Tipe di luar daftar dan berkas di atas batas ukuran ditolak server dengan pesan validasi. |
| `TKT-07` | Tautkan tiket sebagai parent dan child. | Pengguna berwenang dapat menautkan tiket Sarana sebagai parent bagi tiket Purchase. Detail masing-masing menampilkan relasi sesuai izin akses. |
| `TKT-08` | Perubahan dan penghapusan tiket termasuk dalam CRUD fase 2. | Pengguna berwenang dapat mengubah atau menghapus tiket sesuai aturan yang disepakati. Permintaan dari pengguna tanpa izin ditolak dan riwayat mengikuti aturan retensi. |
| `TKT-09` | Halaman Tiket Saya menjadi akses utama requester. | Dari Tiket Saya, seorang karyawan dapat membuat tiket, membuka tiketnya sendiri, melihat status dan riwayat yang diizinkan, serta menambah komentar. Tiket karyawan lain tidak muncul. |

## Approval dan Purchase

| ID | Kebutuhan | Kriteria selesai |
| --- | --- | --- |
| `APR-01` | Approval linear dikonfigurasi per Ticket Type melalui urutan dan role atau approver. | Pada contoh tiga langkah, approver pertama ditentukan dari relasi atasan atau kepala divisi requester. Langkah kedua baru aktif setelah langkah pertama disetujui, demikian juga langkah ketiga. Pengguna yang bukan approver aktif tidak dapat memutuskan langkah tersebut. |
| `APR-02` | Penolakan pada langkah aktif mengubah status tiket menjadi `Rejected` dan mewajibkan catatan. | Permintaan penolakan tanpa catatan gagal validasi. Penolakan dengan catatan menghentikan urutan dan langkah selanjutnya tidak aktif. Purchase hanya dapat masuk `Pembelian` setelah semua langkah disetujui. |
| `PUR-01` | Item Purchase tersimpan di `ticket_purchase_items` dengan nama, qty, harga satuan, vendor, dan catatan. | Form Purchase menerima dua item dengan qty dan harga berbeda lalu menyimpannya sebagai baris milik tiket. Total sama dengan jumlah dari qty dikalikan harga satuan tiap baris dan ikut berubah saat item diubah. |
| `PUR-02` | Item yang sudah diterima dapat dikonversi menjadi aset. | Konversi sebelum status `Diterima` ditolak. Setelah diterima, pengguna berwenang dapat mengonversi item menjadi aset dengan kode, kategori, lokasi, dan pemegang berdasarkan data tiket serta pemetaan yang disepakati. |

## Aset

| ID | Kebutuhan | Kriteria selesai |
| --- | --- | --- |
| `AST-01` | Kelola kategori aset dan lokasi berjenjang. | Kategori dapat dipakai pada aset. Contoh Gedung, Lantai, dan Ruangan dapat tersimpan sebagai relasi lokasi induk melalui `parent_id` dan ditelusuri kembali dari ruangan. |
| `AST-02` | CRUD inventaris aset menyimpan identitas, pemegang, kondisi, dan informasi pembelian. | Aset dapat dibuat, dibuka, diubah, dan dihapus sesuai izin. Foto dapat disimpan pada aset. Data mencakup kode, nama, kategori, lokasi, pemegang user atau divisi, status, tanggal dan harga beli, vendor, serial number, garansi sampai, dan catatan. Status yang tersedia ialah Aktif, Dalam Perbaikan, Rusak, Dipinjam, dan Dihapusbukukan. |
| `AST-03` | Tautkan tiket ke aset dan tampilkan tiket terkait serta riwayat pada detail aset. | Form Sarana menyediakan lokasi, aset terkait, dan foto kerusakan. Tautan tersimpan di `ticket_assets`. Pengguna berizin melihat aset dari detail tiket, serta tiket terkait dan riwayat dari detail aset, dengan cakupan akses masing-masing. |
| `AST-04` | Alur Sarana mengubah status aset dan mencatat riwayat. | Pada satu tiket Sarana dengan aset terkait, transisi ke `Dikerjakan` mengubah aset ke `Dalam Perbaikan` dan transisi ke `Selesai` mengembalikannya ke `Aktif`. Setiap perubahan memiliki entri `asset_histories` dengan tiket, pengguna, dan perubahan status. |
| `AST-05` | Tampilkan, cetak, dan scan QR kode aset. | QR yang dicetak dapat dipindai lewat kamera pada halaman HTTPS. Hasil yang valid membuka detail aset yang sesuai dan tombol `Laporkan kerusakan` membuka form Sarana dengan aset itu terkait. Pengguna tetap melalui pemeriksaan akses. |

## SLA, notifikasi, dan audit

| ID | Kebutuhan | Kriteria selesai |
| --- | --- | --- |
| `SLA-01` | Admin menetapkan target respons dan penyelesaian untuk tiap prioritas. | Admin dapat menyimpan target kedua jenis untuk keempat prioritas. Perhitungan tenggat pada tiket uji memakai target yang sesuai dan aturan waktu yang disepakati. |
| `SLA-02` | Tampilkan indikator SLA dan jalankan pemeriksaan keterlambatan terjadwal. | Dengan waktu uji yang dikendalikan, tiket sebelum ambang, mendekati tenggat, dan melewati tenggat menunjukkan kondisi yang sesuai. Command terjadwal mengirim notifikasi keterlambatan ke assignee dan supervisor sesuai aturan pengiriman yang disepakati. |
| `NTF-01` | Kirim notifikasi in-app dan email melalui antrean Laravel. | Pengujian mencakup tiket dibuat, assignment, perubahan status, komentar baru, permintaan approval, keputusan approval, dan keterlambatan. Kedua kanal menerima notifikasi untuk penerima berizin menurut peristiwa, dengan catatan internal hanya untuk penerima yang boleh membacanya. |
| `AUD-01` | Audit perubahan tiket dan aset serta tampilkan timeline tiket. | Setelah tiket atau aset berubah, audit memuat aktor, waktu, aksi, dan nilai lama serta baru yang relevan. Detail tiket menampilkan kronologi audit yang boleh dilihat oleh pengguna. |

## Dashboard, laporan, dan UI

| ID | Kebutuhan | Kriteria selesai |
| --- | --- | --- |
| `RPT-01` | Dashboard menampilkan ringkasan tiket dan penanganan. | Dengan dataset uji yang diketahui, dashboard menampilkan jumlah tiket per status, Ticket Type, dan prioritas, waktu rata-rata penyelesaian, tiket terlambat, serta workload per agent sesuai definisi metrik yang disepakati. |
| `RPT-02` | Laporan mendukung filter dan ekspor CSV. | Filter jenis tiket, status, tim, dan rentang tanggal membatasi hasil yang ditampilkan. Ekspor CSV dari filter yang sama berisi data yang sesuai dan berada dalam cakupan akses pengguna. |
| `UI-01` | Tabel tiket dan aset memakai Data Table shadcn dengan TanStack Table yang dikendalikan server. | Mengubah filter, urutan, atau halaman mengubah query string Inertia dan server mengembalikan data yang sesuai melalui props, termasuk total baris atau halaman. Membuka ulang URL mempertahankan hasil sesuai parameter. |
| `UI-02` | Halaman memakai layout sidebar dan jelas pada keadaan kosong, loading, dan error. | Status dan prioritas tampil sebagai badge berlabel. Detail tiket menampilkan percakapan di kiri dan metadata, approval, serta aset terkait di kanan pada layar lebar. Form laporan dan scanner dapat dipakai pada layar ponsel. Setiap halaman memperlihatkan keadaan kosong, loading, dan error pada skenario yang relevan. |
| `UI-03` | TanStack Query dipakai khusus untuk pencarian combobox, lookup QR, dan polling notifikasi. | Pencarian aset, user, dan lokasi, lookup hasil scan, serta notifikasi dapat dimuat secara asinkron. Daftar, detail, dan dashboard tetap menerima data halaman dari props Inertia. |

## Pertanyaan terbuka

- Field khusus mana yang wajib, dan apa opsi serta tipe input yang berlaku untuk tiap Ticket Type?
- Apa batas ukuran, daftar tipe berkas yang diterima, dan aturan visibilitas setiap jenis lampiran?
- Kapan edit atau hapus tiket dan aset diperbolehkan, dan berapa lama data serta riwayatnya disimpan?
- Apa definisi waktu respons pertama, penyelesaian, keterlambatan, workload, dan kolom CSV?

Rincian aturan ada di [Alur kerja](03-workflows.md) dan [Peran dan izin](05-roles-permissions.md).
