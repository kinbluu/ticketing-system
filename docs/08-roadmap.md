# Roadmap dan review per fase

Kerjakan fase secara berurutan. Di akhir setiap fase, catat hasil verifikasi, keputusan desain, dan asumsi. Selalu jalankan tes dengan `php artisan test --compact --parallel`. Berhenti untuk review pengguna sebelum memulai fase berikutnya. Fase 0 sampai fase 7 selesai dan siap ditinjau.

| Fase | Cakupan | Syarat siap ditinjau |
| --- | --- | --- |
| **0. Dokumentasi** | PRD, requirements, alur status dan ERD Mermaid, peran, arsitektur, halaman, roadmap, keputusan, dan panduan kerja `AGENTS.md`. | Setiap requirement memiliki ID dan kriteria selesai. Tautan dan diagram dapat diperiksa. Ketidakjelasan ditulis sebagai pertanyaan terbuka. |
| **1. Skema database** | Migration, model dan relasi, factory, serta seeder Ticket Type, status, dan role awal. | Migrasi berjalan pada database pengujian. Seeder membentuk konfigurasi yang disepakati, dan relasi model serta factory dapat digunakan dalam tes. Tinjau skema dan daftar pertanyaan di [Database](04-database.md). |
| **2. Core tiket** | CRUD tiket, Tiket Saya, komentar, lampiran, status per Ticket Type, assignment, tautan parent/child, serta halaman Inertia dan React. | `TKT-01` sampai `TKT-09` lulus sesuai izin yang disepakati, termasuk transisi ditolak, lampiran tidak valid, catatan internal, dan navigasi tabel tiket dengan `UI-01`. |
| **3. Modul aset** | Kategori, lokasi berjenjang, CRUD aset, foto, daftar, detail, dan riwayat. | Kelola data aset dan lihat riwayat sesuai izin. Penuhi `AST-01`, `AST-02`, dan bagian tabel aset pada `UI-01`. |
| **4. Tautan tiket-aset dan Sarana** | Pivot `ticket_assets`, tiket terkait pada detail, dan perubahan status otomatis saat perbaikan. | `AST-03` dan `AST-04` lulus dengan pengujian Pest untuk transisi serta pencatatan riwayat beserta aktor dan referensi tiket. |
| **5. Approval linear dan Purchase** | Langkah approval, item, perhitungan total, penyelesaian Purchase, dan konversi aset. | `APR-01`, `APR-02`, `PUR-01`, dan `PUR-02` lulus. Uji urutan, penolakan, akses approver aktif, dan status yang membolehkan konversi. |
| **6. Peran, notifikasi, SLA, dan audit** | Lengkapi Policies dan pengujian akses, kanal notifikasi dengan toast `goey-toast`, target dan scheduler SLA, serta audit dan timeline. | `ACC-01` sampai `ACC-03`, `SLA-01`, `SLA-02`, `NTF-01`, dan `AUD-01` lulus. Gunakan data uji lintas pemilik, tim, dan peran untuk membuktikan batas akses. |
| **7. Dashboard, laporan, dan QR aset** | Grafik dan agregat, filter dan CSV, QR cetak dan scan kamera, serta pelaporan Sarana dari detail aset. | `RPT-01`, `RPT-02`, dan `AST-05` lulus. Verifikasi agregasi serta CSV dengan filter dan uji scan kamera lewat HTTPS pada ponsel. |

`UI-02` berlaku pada halaman sejak fase pertama yang memperkenalkannya. `UI-03` diverifikasi saat combobox, notifikasi, atau lookup QR diperkenalkan. Autentikasi dan pembatasan akses yang relevan sudah berlaku saat halaman dan aksi ditambahkan. Fase 6 melengkapi cakupan dan pengujiannya.

## Memelihara dokumentasi

- Gunakan `docs/` sebagai sumber kebenaran untuk perilaku yang disepakati. Perbarui dokumen yang terdampak dan roadmap setiap kali ada keputusan atau perubahan desain.
- Catat keputusan yang sudah disepakati di [Keputusan](decisions.md), lalu perbarui pertanyaan, diagram, dan kriteria terkait agar selaras.
- Tautkan hasil review dan kondisi lulus ke ID di [Requirements](02-requirements.md). Catat asumsi di akhir setiap fase.

## Asumsi dokumentasi fase 0

[Design system Bento](../DESIGN.md) mencatat acuan visual di [FigCraft](helpdesk.figcraft). Review prototipe mencakup navigasi tetap saat ponsel digulir, rel ikon desktop dan tablet, serta alur masuk dan pemulihan kata sandi. Hasil review ini menjadi acuan saat mengimplementasikan halaman.

PRD ditempatkan di `01-overview.md` dan kriteria penerimaannya di `02-requirements.md` agar sesuai dengan daftar dokumen. Diagram status memakai contoh dari brief. Bentuk skema dan detail aturan bisnis masih menunggu review.


## Review slicing UI awal

- Rute masuk, pemulihan kata sandi, Ringkasan, Profil, Keamanan, dan Tampilan sudah memakai dasar visual Figcraft. Cakupan [UI-02](02-requirements.md#dashboard-laporan-dan-ui) yang diuji mencakup navigasi ponsel, keadaan kosong Ringkasan, status kirim email, dan dialog hapus akun.
- Build, pemeriksaan TypeScript dan lint file yang berubah, serta tes fitur autentikasi, pengaturan, dan dashboard lulus. Chromium diuji pada lebar 320, 402, dan 1.440 px, termasuk login, permintaan reset, navigasi ponsel, dialog hapus akun, dan tema yang bertahan setelah muat ulang.
- Tampilan tiket, approval, inventaris, laporan, notifikasi, dan administrasi mengikuti fase modul masing-masing. Integrasi data Ringkasan mengikuti fase 7. Perubahan visual ini siap ditinjau pengguna.

## Review prototipe dashboard per peran

- [FigCraft](helpdesk.figcraft) menambahkan ringkasan Staf/Agent, Approver, dan Requester. Keenam titik masuk Present mencakup desktop dan ponsel dengan tema terang dan gelap.
- Render kedua tema dan tujuan tautan prototipe diperiksa. Akun, tiket, dan angka pada layar adalah data contoh untuk review [cakupan peran](05-roles-permissions.md) dan [isi dashboard](07-ui-pages.md#ringkasan-per-peran-di-figcraft). Implementasi dashboard dan izin laporan mengikuti fase terkait.

## Review skema database fase 1

- Prototipe [FigCraft](helpdesk.figcraft) dibaca lewat MCP FigCraft. Data yang tampil pada tiap layar dipetakan ke tabel dan dicatat di [ERD dan katalog tabel](09-erd.md).
- Dua puluh satu migration dibuat untuk `divisions`, `teams`, kolom organisasi `users`, `ticket_types`, `ticket_type_fields`, `statuses`, `status_transitions`, `ticket_type_approval_steps`, `tickets`, `ticket_comments`, `ticket_approvals`, `ticket_purchase_items`, `asset_categories`, `locations`, `assets`, `ticket_assets`, `asset_histories`, `sla_targets`, `notifications`, `media`, dan `activity_log`.
- Verifikasi: `php artisan migrate` dan `php artisan migrate:rollback` berjalan bersih pada SQLite, `php artisan test --compact` lulus 23 tes dengan 62 asersi, dan `vendor/bin/pint --dirty` lulus.
- Model, relasi, factory, dan seeder Ticket Type, status, serta role awal belum dibuat dan menjadi sisa fase 1.
- `media` dan `activity_log` dibuat lewat `spatie/laravel-medialibrary` dan `spatie/laravel-activitylog` setelah persetujuan `D-14`. Stub bawaan package tidak punya `down()`, jadi keduanya diberi `down()` agar rollback menghapus tabelnya.

## Review slicing halaman tiket

- Halaman **Daftar tiket** dan **Detail tiket** diambil dari frame FigCraft `1955` dan `2753`, termasuk filter, tabel, paginasi, percakapan, riwayat, dan panel informasi. Versi ponsel memakai kartu tiket sesuai [Design system Bento](../DESIGN.md#shell-responsif).
- Token warna, radius, dan bayangan pada `resources/css/app.css` diselaraskan dengan koleksi **Bento · Warna** dan **Bento · Ukuran** di [DESIGN.md](../DESIGN.md). Header shell memakai tinggi 72 px pada desktop.
- Data tiket masih berupa contoh di `TicketController`; balasan dan perubahan status disimpan di session agar alur form Inertia dapat diuji sebelum fase 2. Ukuran halaman 3 dipakai sementara untuk membuktikan paginasi dan menunggu jawaban pertanyaan ukuran halaman di [Halaman dan perilaku UI](07-ui-pages.md#pertanyaan-terbuka).
- Status, prioritas, dan SLA memakai pasangan warna semantik. Label yang sama selalu memakai warna yang sama, sehingga prioritas "Tinggi" tidak berganti warna mengikuti tenggat seperti pada prototipe.
- Verifikasi: 11 tes Pest baru untuk daftar, filter, paginasi, cakupan tiket sendiri, detail, balasan, perubahan status, dan validasi lulus bersama suite parallel. `npm run types:check`, `npm run build`, dan `npm run check` pada berkas yang berubah lulus, begitu juga `vendor/bin/pint --dirty`.
- Diperiksa di Chromium pada 1440 px dan 402 px, tema terang dan gelap: filter dan paginasi memakai query string server, balasan tersimpan, perubahan status menambah riwayat, dan keadaan kosong tampil saat filter tidak menemukan hasil.
- Belum dikerjakan: tombol **Buat tiket** dan **Kanban**, notifikasi pada top bar, tombol **Edit tiket** dan lampiran yang dapat diunduh, serta pemuatan font antarmuka dan JetBrains Mono dari desain. Tombol **Buat tiket**, **Edit tiket**, dan lampiran sudah dikerjakan pada review fase 2 di bawah; **Kanban**, notifikasi, dan font masih terbuka.

## Review dashboard, laporan, dan QR aset fase 7

- `DashboardController` menghitung agregat dari tiket dalam cakupan akses pengguna: jumlah per status, jenis, dan prioritas, rata-rata penyelesaian, tiket terlambat, beban kerja agent, dan tren tujuh hari. Ringkasan memakai grafik `@tanstack/charts` yang sudah ada dengan data dari server, beserta keadaan kosong saat belum ada tiket (`RPT-01`, `UI-02`).
- `ReportController` menyediakan halaman laporan dengan filter jenis, status, tim, dan rentang tanggal, serta ekspor CSV memakai filter dan cakupan akses yang sama. Kolom dan definisi metrik dicatat pada `D-27` (`RPT-02`, `UI-01`).
- Halaman `assets/qr` mencetak label QR berisi kode aset tanpa sidebar, dan `assets/scan` menyediakan pemindaian kamera lewat `html5-qrcode` beserta masukan kode manual. Lookup `assets/lookup` memeriksa izin baca sebelum mengembalikan tautan detail aset, dan pemanggilannya memakai TanStack Query. Tombol **Laporkan kerusakan** membuka form Sarana dengan aset dan lokasi terisi (`AST-05`, `UI-03`).
- `UI-03` terpenuhi untuk polling notifikasi dan lookup hasil scan. Pemilihan aset, pengguna, dan lokasi pada form masih memakai pilihan yang dimuat dari props Inertia karena jumlah datanya kecil; pencarian asinkron menunggu keputusan paging katalog.
- Verifikasi: 8 tes Pest baru untuk agregat dashboard per cakupan, filter laporan, CSV dengan filter dan cakupan, penjagaan tamu, halaman QR, halaman scan, dan lookup kode aset. `php artisan test --compact --parallel` lulus 109 tes dengan 938 asersi, `vendor/bin/pint --dirty`, `npm run types:check`, `npx vp check` pada 71 berkas frontend, dan `npm run build` lulus.

## Verifikasi Chromium fase 3–7

Diperiksa pada Chromium headless dengan aplikasi berjalan di `http://localhost:8000` dan data seeder (3 tiket, 6 aset, 5 akun).

- Masuk sebagai `admin@helpdesk.test`: Ringkasan menampilkan 3 tiket terbuka, 0 terlambat, dan 0 selesai sesuai isi database, dengan tren tujuh hari serta beban kerja per assignee.
- Inventaris menampilkan hierarki `Gedung Utama / Lantai 1 / Ruang 101` dan status tiap aset. Detail aset menampilkan QR, tombol **Cetak QR**, **Scan QR**, dan **Laporkan kerusakan**. Halaman `/assets/AST-0004/qr` tercetak tanpa sidebar.
- Detail tiket `FAC-0001` menautkan `AST-0004` lewat form aset terkait, lalu transisi `Diverifikasi → Dikerjakan → Selesai` mengubah status aset menjadi `Aktif` dan menambah riwayat "Status: Dalam Perbaikan → Aktif · Admin Helpdesk · FAC-0001". Transisi yang tidak terdaftar ditolak server dengan pesan validasi.
- Laporan menampilkan tiga tiket dengan filter; tautan **Unduh CSV** memakai filter yang sama. Pengaturan **Target SLA** menampilkan empat prioritas beserta nilai menit.
- Scan QR: kamera tidak tersedia di Chromium headless, sehingga jalur yang diuji ialah masukan kode manual `ast-0002` yang membuka detail `AST-0002` setelah lookup.
- Notifikasi in-app: setelah `php artisan queue:work --stop-when-empty` memproses antrean, akun agent menerima 3 notifikasi pada tabel `notifications`. Polling lonceng memakai TanStack Query dan panel menampilkan keadaan kosong untuk akun tanpa notifikasi.

## Review peran, notifikasi, SLA, dan audit fase 6

- `TicketNotification` mengirim kanal `database` dan `mail` melalui antrean. Penerima mengikuti peristiwa: tiket baru ke staf tim, assignment ke assignee baru, perubahan status ke requester dan assignee, komentar publik ke peserta, catatan internal hanya ke staf tim, permintaan approval ke approver langkah aktif, keputusan approval ke requester, dan keterlambatan ke assignee serta supervisornya (`NTF-01`).
- `tickets:check-overdue` berjalan setiap lima belas menit lewat `routes/console.php`, menandai `tickets.sla_notified_at` agar tidak mengirim ulang, dan melewati tiket dengan status tertutup (`SLA-02`).
- Admin mengatur target respons dan penyelesaian pada `settings/sla`. `SlaTargetSeeder` mengisi nilai awal, dan tiket baru memakai target penyelesaian prioritasnya sebagai `due_at` bila pengguna tidak mengisi tenggat (`SLA-01`).
- Notifikasi in-app tampil pada lonceng di header shell dengan polling 30 detik lewat TanStack Query dan aksi tandai dibaca (`UI-03`). Toast singkat memakai `goey-toast` menggantikan `sonner` dengan pemetaan variabel `--gooey-*` ke token tema (`D-17`).
- Timeline tiket memuat aktor, waktu, dan aksi. Perubahan aset tetap tercatat di `activity_log` dan `asset_histories` (`AUD-01`).
- Cakupan akses diperiksa ulang lewat tes kebijakan: requester tidak dapat menyentuh aksi staf, approver hanya langkah aktifnya, dan katalog aset hanya untuk admin (`ACC-01` sampai `ACC-03`).
- Verifikasi: 12 tes Pest baru untuk penerima tiap peristiwa notifikasi, catatan internal, keputusan approval, keterlambatan sekali kirim, tiket tertutup, target SLA oleh admin, tenggat dari target, tenggat manual, dan indikator SLA. `php artisan test --compact --parallel` lulus 101 tes dengan 839 asersi, `vendor/bin/pint --dirty`, `npm run types:check`, `npx vp check` pada berkas yang berubah, dan `npm run build` lulus.
- Belum dikerjakan pada fase ini: agregat dashboard, laporan CSV, QR aset, dan pemeriksaan Chromium yang digabung pada review akhir fase 3–7.

## Review approval linear dan Purchase fase 5

- `TicketTypeSeeder` mengisi tiga langkah approval Purchase: relasi atasan requester, divisi Umum, lalu divisi Keuangan. `StartTicketApprovals` menentukan approver tiap langkah dari atasan atau kepala divisi (`APR-01`).
- Tiket dengan `requires_approval` langsung masuk status lanjutan pertama saat dibuat, lalu baris `ticket_approvals` dibentuk. Hanya approver langkah aktif yang dapat memutuskan; `TicketPolicy@approve` memeriksa penugasan langkah aktif, bukan hanya peran.
- Penolakan tanpa catatan gagal validasi. Penolakan dengan catatan menghentikan urutan, mengosongkan langkah aktif, dan memindahkan tiket ke transisi tertutup. Persetujuan terakhir memindahkan tiket ke transisi terbuka berikutnya, yaitu `Pembelian` (`APR-02`).
- Item Purchase disimpan di `ticket_purchase_items` dengan qty, harga satuan, vendor, dan catatan. Total dihitung dari jumlah `qty × harga` dan ikut berubah saat item diperbarui (`PUR-01`).
- Konversi item menjadi aset hanya tersedia pada status tiket tertutup (`Diterima`), membuat `assets` dengan `ticket_purchase_item_id`, harga, vendor, dan riwayat aset (`PUR-02`).
- Halaman detail tiket menampilkan urutan approval beserta keputusan dan catatan, aksi setujui atau tolak pada langkah aktif, daftar item dengan total, dan form konversi ke aset. Form Purchase memakai pengulang item dengan subtotal dan total.
- Verifikasi: 7 tes Pest baru untuk rantai approval, batas approver aktif, penolakan wajib catatan, status setelah semua langkah disetujui, item beserta total, konversi sebelum dan sesudah `Diterima`, dan jenis tanpa langkah approval. `php artisan test --compact --parallel` lulus 89 tes dengan 789 asersi, `vendor/bin/pint --dirty`, `npm run types:check`, `npx vp check` pada berkas yang berubah, dan `npm run build` lulus.
- Belum dikerjakan pada fase ini: notifikasi approval, SLA, audit lintas modul, serta pemeriksaan Chromium yang digabung pada review akhir fase 3–7.

## Review tautan tiket-aset dan Sarana fase 4

- Form Sarana memakai pemilih lokasi berjenjang dan pemilih aset, menyimpan `tickets.data.location_id`, dan menautkan aset lewat `ticket_assets` (`AST-03`). Lampiran pada form Sarana berlabel **Foto kerusakan**.
- `TicketAssetController` menautkan dan melepas aset dari detail tiket dengan policy `link` yang sama seperti fase 2.
- `status_transitions.asset_status` mengisi `in_repair` pada `Diverifikasi → Dikerjakan` dan `active` pada `Dikerjakan → Selesai`. `TransitionTicket` menerapkan status itu ke semua aset tertaut dan menulis `asset_histories` berisi aktor, tiket, dan status lama serta baru, ditambah entri `activity_log` (`AST-04`).
- Detail tiket menampilkan aset terkait beserta status, kategori, dan lokasinya; detail aset menampilkan tiket yang menautkannya dengan cakupan baca pengguna.
- Verifikasi: 8 tes Pest baru untuk lokasi dan tautan Sarana, validasi lokasi wajib, tampilan aset pada detail tiket, tautan dan lepas aset, penolakan requester, perubahan status aset beserta riwayat, transisi tanpa status aset, dan daftar tiket pada detail aset. `php artisan test --compact --parallel` lulus 82 tes dengan 739 asersi, `vendor/bin/pint --dirty`, `npm run types:check`, dan `npm run build` lulus.
- Belum dikerjakan pada fase ini: cetak dan scan QR aset, serta pemeriksaan Chromium yang digabung pada review akhir fase 3–7.

## Review modul aset fase 3

- `Location` mendapat `path()` dan `descendantIds()` sehingga Gedung, Lantai, dan Ruangan dapat ditelusuri kembali dari ruangan. `Asset` memakai koleksi media `photos` di disk `local`.
- Policy `AssetPolicy`, `AssetCategoryPolicy`, dan `LocationPolicy`: seluruh karyawan membaca aset, sedangkan pembuatan, perubahan, penghapusan, dan pengelolaan katalog hanya untuk admin (`D-21`). Foto disajikan lewat route `assets.photo` setelah pemeriksaan izin.
- Halaman `assets/index`, `assets/create`, `assets/edit`, `assets/show`, dan `assets/catalog`. Daftar memakai Data Table dengan filter status, kategori, lokasi, pencarian kode atau nama atau serial, pengurutan, dan paginasi server (`UI-01`, `AST-01`, `AST-02`).
- Setiap perubahan status dan atribut aset menulis baris `asset_histories`; perubahan umum juga dicatat di `activity_log` (`AUD-01`). Detail aset menampilkan riwayat, tiket terkait sesuai izin baca, dan asal pembelian.
- `AssetSeeder` mengisi empat kategori, hierarki dua gedung dengan lantai dan ruangan, serta enam aset contoh.
- Verifikasi: 16 tes Pest baru untuk baca lintas peran, filter, pengurutan, hierarki lokasi, pembuatan dengan foto, validasi kode dan harga, batas izin tulis, riwayat perubahan, penghapusan, dan route foto. `php artisan test --compact --parallel` lulus 74 tes dengan 685 asersi, `vendor/bin/pint --dirty`, `npm run types:check`, dan `npm run build` lulus.
- Belum dikerjakan pada fase ini: tautan tiket ke aset, perubahan status aset dari transisi Sarana, cetak dan scan QR, serta pemeriksaan Chromium yang digabung pada review akhir fase 3–7.

## Grafik dan skill TanStack

- Ringkasan memakai grafik `@tanstack/charts` lewat `resources/js/components/ui/chart.tsx`; kartu **Tren tiket** memakai data contoh 12–18 Mei dengan batang berkelompok dan tooltip bergaya shadcn.
- Palet `--ts-chart-*` dan permukaan `--ts-chart-tooltip-*` dipetakan ke token di `resources/css/app.css` (kelas `.helpdesk-chart`), sehingga warna dan tooltip ikut tema terang dan gelap.
- Skill TanStack dipasang dengan `@tanstack/intent`: `intent.skills` di `package.json` membatasi ke `@tanstack/charts`, dan blok panduan ada di `AGENTS.md`. Muat dengan `npm exec --no -- intent load @tanstack/charts#<skill>`.
- Verifikasi: build, `types:check`, `vp check` pada berkas yang berubah, serta SSR dev tanpa `Hydration failed` baru; tema terang dan gelap diperiksa di Chromium.

## Review core tiket fase 2

- Model, relasi, factory, dan seeder fase 1 dilengkapi untuk `Division`, `Team`, `TicketType`, `TicketTypeField`, `Status`, `StatusTransition`, `TicketTypeApprovalStep`, `Ticket`, `TicketComment`, `TicketApproval`, `TicketPurchaseItem`, `Asset`, `AssetCategory`, `Location`, `AssetHistory`, dan `SlaTarget`. `TicketTypeSeeder` mengisi tiga jenis dengan status, transisi, field, dan tim default dari [Alur kerja](03-workflows.md).
- Tiket bersumber dari database: kode per jenis (`BUG-0001`, `FAC-0001`, `PUR-0001`), status awal, tim default, field dinamis di `tickets.data`, assignment manual, transisi yang divalidasi `status_transitions`, komentar publik dan catatan internal, lampiran privat lewat `spatie/laravel-medialibrary`, tautan parent/child, serta timeline dari `spatie/laravel-activitylog`.
- Halaman `tickets/index`, `tickets/mine`, `tickets/create`, `tickets/edit`, dan `tickets/show` memakai data server. Tabel memakai `@tanstack/react-table` v9 dengan pengurutan, filter, dan paginasi server; query string menyimpan `search`, `status`, `priority`, `team`, `type`, `sort`, `direction`, dan `page`.
- Cakupan akses sementara: admin melihat semua tiket; agent melihat tiket timnya dan tiket yang ia ajukan; approver melihat tiket yang ia ajukan dan tiket dengan langkah approval miliknya; requester hanya tiket sendiri. Edit, hapus, assignment, transisi, dan tautan hanya untuk admin dan agent tim. Requester hanya menerima komentar publik.
- Catatan internal tidak termuat untuk requester: komentar disaring di server dan entri timeline catatan internal disembunyikan. Tiket parent/child juga disaring dengan izin baca yang sama.
- Lampiran menerima PNG, JPG, PDF, TXT, dan LOG, maksimal 5 MB per berkas dan 5 berkas per unggahan, disimpan di disk `local` dan diunduh lewat route berizin.
- Verifikasi: `php artisan test --compact --parallel` lulus 58 tes dengan 441 asersi (2 tes two-factor tetap dilewati karena fitur Fortify tidak aktif), `vendor/bin/pint --dirty`, `composer run types:check` tanpa error, `npm run types:check`, `vp check` pada berkas yang berubah, dan `npm run build` lulus.
- Diperiksa di Chromium pada 1440 px dan 402 px: daftar kosong dan terisi, pengurutan lewat header, pembuatan tiket Bug dan Sarana dengan field dinamis, balasan publik, perubahan status `Open → In Progress`, assignment, unggah dan unduh lampiran, tautan parent/child, serta requester yang ditolak saat membuka tiket tim lain (403) dan tidak melihat aksi staf.
- Asumsi yang menunggu review: status `Reopened` belum di-seed karena asal dan tujuannya belum disepakati; ukuran halaman masih 3; requester belum boleh mengedit atau menghapus tiketnya sendiri; pembuat tiket masih dapat mengisi prioritas dan tenggat; lampiran belum punya aturan visibilitas terpisah; field Sarana memakai input teks sampai modul aset fase 3.
- Belum dikerjakan pada fase ini: penegakan approval dan item Purchase (fase 5), notifikasi, SLA, dan audit formal (fase 6), Kanban, serta integrasi dashboard (fase 7).

## Pertanyaan terbuka

Pertanyaan berikut perlu dibahas sebelum menetapkan data awal fase 1.

- Apa struktur tim, keanggotaan, divisi, atasan, dan supervisor yang perlu direpresentasikan pada skema awal?
- Apa konfigurasi awal untuk tim default, field wajib, status, transisi, dan role yang akan dimasukkan ke seeder?
- Apa format kode per Ticket Type dan kode aset, aturan penautan parent/child, serta aturan retensi relasi?

Rujukan awal untuk review ada di [PRD](01-overview.md), [Database](04-database.md), dan [Peran dan izin](05-roles-permissions.md).
