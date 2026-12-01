# Keputusan desain

Daftar ini mencatat keputusan dari brief dan alasan yang mendasarinya. Tambahkan hasil review pengguna ketika keputusan baru diambil atau keputusan lama berubah. Perbarui dokumen terkait dan [Roadmap](08-roadmap.md) bersamaan dengan perubahan.

| ID | Keputusan | Alasan |
| --- | --- | --- |
| `D-01` | Gunakan satu core tiket dengan konfigurasi Ticket Type untuk field, status dan transisi, tim default, serta urutan approval. | Ketiga jenis berbagi pelacakan tiket, percakapan, dan assignment. Konfigurasi membedakan prosesnya. |
| `D-02` | Gunakan autentikasi starter kit, `users.role`, dan Laravel Policies untuk akses karyawan. | Cakupan awal terdiri dari empat peran dan relasi pemilik, tim, serta approver aktif. |
| `D-03` | Gunakan Laravel dan Inertia untuk routing dan data halaman. TanStack Table membaca hasil server dan TanStack Query dibatasi ke combobox, lookup QR, serta polling notifikasi. | Filter, urutan, paginasi, dan cakupan akses tetap ditentukan server. Lookup asinkron memiliki kebutuhan terpisah dari data halaman. |
| `D-04` | Gunakan approval linear dengan approver pertama dari relasi atasan atau kepala divisi requester. Penolakan wajib disertai catatan. | Keputusan dan urutan dapat ditelusuri pada tiap langkah. |
| `D-05` | Kelola aset dalam modul inventaris yang ditautkan ke tiket. Rekam dampak perbaikan di riwayat aset dan perubahan umum di audit. | Status, kondisi aset, dan kaitannya dengan pekerjaan atau pembelian dapat dilacak. |
| `D-06` | Tidak menambah dependensi tanpa persetujuan. | Pertahankan stack starter kit dan gunakan komponen yang sudah tersedia ketika mencukupi. Ajukan alasan dan minta persetujuan sebelum memasang package di luar daftar pada brief. Penambahan lain mengikuti aturan persetujuan dependensi di proyek. |
| `D-07` | Gunakan dokumentasi sebagai sumber kebenaran dan review di akhir tiap fase. | Perubahan kebutuhan, keputusan, dan hasil verifikasi tetap terhubung sepanjang pengerjaan. |
| `D-15` | Selalu jalankan tes secara parallel dengan `php artisan test --compact --parallel` atau `vendor/bin/pest --parallel`. | Pest 5 sudah menyertakan `brianium/paratest`, dan setiap proses memakai database SQLite `:memory:` sendiri sehingga suite lebih cepat tanpa berbagi state. |
| `D-16` | Halaman tiket memakai data contoh di `TicketController`, dengan balasan dan status disimpan di session sampai skema tiket tersambung pada fase 2. | Slicing desain dapat diuji lewat form Inertia, validasi, dan paginasi server tanpa membuat model yang belum disepakati. Ukuran halaman 3 dipakai sementara agar paginasi terbukti dan ditinjau bersama pertanyaan ukuran halaman. |
| `D-17` | Ganti `sonner` dengan `goey-toast` (v0.6.0) untuk notifikasi singkat di aplikasi, dipasang saat modul notifikasi fase 6 dikerjakan. | [goey-toast](https://goey-toast.vercel.app/) menyediakan `GooeyToaster` dan `gooeyToast` dengan varian success, error, warning, info, promise, serta pemetaan variabel `--gooey-*` ke token shadcn sehingga tema ikut kelas `.dark`. Package ini memerlukan peer `react`, `react-dom`, dan `framer-motion`, jadi pemasangannya tetap menunggu persetujuan sesuai `D-06`. Sampai saat itu `sonner` tetap dipakai. |
| `D-18` | Pakai `@tanstack/charts` untuk grafik dengan pembungkus bergaya shadcn di `resources/js/components/ui/chart.tsx`, menggantikan rencana shadcn Charts dan `recharts`. | Grafik mewarisi paint dari container (`color`, `--ts-chart-*`, variabel `--ts-chart-tooltip-*`) sehingga palet dan tooltip mengikuti token Bento serta kelas `.dark` tanpa membangun ulang definisi. Adapter React resmi tersedia di `@tanstack/charts/react`, dan skill ekosistem dipasang lewat `@tanstack/intent` (devDependency, `intent.skills` di `package.json`, blok panduan di `AGENTS.md`). `recharts` tidak dipasang. |
| `D-19` | Pasang `@tanstack/react-table` v9 untuk tabel tiket pada `resources/js/components/ui/data-table.tsx`. | `UI-01` meminta Data Table shadcn dengan TanStack Table. v9 memakai `tableFeatures`, `useTable`, dan `table.FlexRender`; pengurutan, filter, dan paginasi tetap manual di server sehingga query string Inertia menjadi sumber state. Pengguna menyetujui pengecualian `D-06` pada review fase 2. |
| `D-21` | Aturan aset: semua karyawan boleh membaca daftar, detail, dan foto aset; pembuatan, perubahan, penghapusan aset serta pengelolaan kategori dan lokasi hanya untuk admin. Foto aset disimpan di disk `local` dan disajikan lewat route berizin. | `AST-01`, `AST-02`, `AST-05` membutuhkan pembacaan aset lintas peran untuk pelaporan kerusakan dan scan QR, sedangkan matriks [Peran dan izin](05-roles-permissions.md) belum menetapkan pengelola aset. Nilai ini dipakai agar modul aset dapat diuji dan diganti setelah review. |
| `D-22` | Setujui pemasangan `@tanstack/react-query`, `goey-toast`, `qrcode.react`, dan `html5-qrcode`. | Pengguna menyetujui pengecualian `D-06` pada review fase 3. `@tanstack/react-query` melanjutkan `D-03` dan `UI-03` untuk combobox, lookup QR, serta polling notifikasi; `goey-toast` menjalankan `D-17`; `qrcode.react` dan `html5-qrcode` memenuhi `AST-05`. |
| `D-20` | Aturan sementara fase 2: kode `PREFIX-0001` per Ticket Type; edit, hapus, assignment, transisi, dan tautan hanya untuk admin dan agent tim; requester hanya tiket sendiri dan komentar publik; lampiran PNG, JPG, PDF, TXT, LOG maksimal 5 MB dan 5 berkas, disimpan di disk `local`. | Pertanyaan terbuka tentang izin aksi, format kode, dan batas lampiran belum dijawab. Nilai ini dipakai agar `TKT-01` sampai `TKT-09` dapat diuji, dicatat sebagai asumsi di [Roadmap](08-roadmap.md), dan diganti setelah review. |


## Untuk review

- Gunakan palet biru-ungu dan tata letak dari [desain Helpdesk](helpdesk.figcraft) pada halaman yang sudah memiliki rute. Tombol utama memakai warna aksen dari desain. Tindakan sekunder, fokus keyboard, dan permukaan gelap mengikuti pola tactile-design. Angka, grafik, dan tindakan yang memerlukan modul lanjutan mengikuti jadwal modul di roadmap.
| `D-08` | Gunakan [Design system Bento](../DESIGN.md) dan mulai prototipe dari login. | Staf langsung mencapai formulir akun kantor. Shell responsif memberi ruang untuk antrean dan tenggat SLA. |
| `D-14` | Setujui pemasangan `spatie/laravel-medialibrary` dan `spatie/laravel-activitylog` untuk tabel `media` dan `activity_log`. | Pengguna menyetujui pengecualian `D-06` pada review fase 1, sehingga lampiran dan audit memakai package yang sudah direncanakan di [Database](04-database.md). |

- Untuk prototipe dashboard per peran, Agent melihat antrean tim, Approver melihat langkah aktif yang ditugaskan, dan Requester melihat tiket sendiri. Ringkasan yang sudah ada menjadi acuan visual Admin. Cakupan ini adalah usulan desain untuk review. [Ringkasan per peran](07-ui-pages.md#ringkasan-per-peran-di-figcraft)

## Pertanyaan terbuka

- Bagaimana kepemilikan tiket sendiri berinteraksi dengan peran tambahan dan keanggotaan tim? [Peran dan izin](05-roles-permissions.md#pertanyaan-terbuka)
- Apa konfigurasi status awal, transisi lengkap, dan aturan pemilihan approver yang disepakati? [Alur kerja](03-workflows.md#pertanyaan-terbuka)
- Bagaimana pemetaan konversi item ke aset dan rumus SLA akan disimpan? [Database](04-database.md#pertanyaan-terbuka)
- Apakah pembentukan props memakai API Resources atau `spatie/laravel-data`? [Arsitektur](06-architecture.md#pertanyaan-terbuka)
