# Arsitektur

## Fondasi repo

Repo memakai Laravel 13 pada PHP 8.5, Inertia 3 dengan React 19, TypeScript 5, Tailwind CSS 4, dan komponen shadcn/ui. Vite menggabungkan aset frontend. Fortify menangani alur autentikasi yang sudah tersedia. Route web bernama berada di `routes/web.php`, route pengaturan di `routes/settings.php`, dan route konsol di `routes/console.php`. Halaman dashboard memakai grup `auth` dan `verified`. Pengaturan profil memakai controller, Form Request, dan halaman Inertia. [Route web](../routes/web.php) · [Route pengaturan](../routes/settings.php) · [Konfigurasi Fortify](../config/fortify.php)

React dirakit melalui `resources/js/app.tsx`. Halaman React berada di `resources/js/pages`. Halaman utama aplikasi menggunakan `AppLayout` dengan sidebar dan breadcrumb. Komponen dasar berada di `resources/js/components/ui` dan diimpor melalui `@/components/ui`. Impor route dari `@/routes` atau controller dari `@/actions` menggunakan Wayfinder. [Entry point](../resources/js/app.tsx) · [Layout](../resources/js/layouts/app-layout.tsx) · [Konfigurasi shadcn](../components.json)

## Aliran data dan aturan bisnis

1. Route Laravel menetapkan middleware dan mengarahkan permintaan ke controller. Server menerapkan Policy serta cakupan query, lalu memvalidasi input melalui Form Request.
2. Eloquent membaca relasi dengan eager loading sesuai kebutuhan halaman. Daftar tiket dan aset menerima filter, urutan, serta halaman dari query string Inertia. Server mengembalikan data terotorisasi dan metadata paginasi sebagai props.
3. Controller membentuk data halaman melalui API Resources atau `spatie/laravel-data`. Keduanya merupakan pilihan yang tercantum di brief. Resource bawaan dapat membentuk atribut dan relasi yang diizinkan. Alternatif DTO memberi kontrak data bertipe bagi bentuk props yang lebih kompleks.
4. Core tiket membaca definisi field, tim default, status, transisi, dan approval dari konfigurasi Ticket Type. Enum cocok untuk daftar tetap seperti prioritas dan status aset. Status tiket mengikuti tabel konfigurasi.
5. Perubahan yang saling bergantung, seperti approval dan status tiket atau status Sarana dan riwayat aset, disimpan secara konsisten. Notifikasi berbasis perubahan dikirim setelah perubahan sukses tersimpan.
6. TanStack Query menangani pencarian combobox aset, user, dan lokasi, lookup QR, serta polling notifikasi. Navigasi dan data halaman tetap melalui Laravel dan props Inertia. State interaksi form atau tabel boleh lokal pada komponen.

Pest dipakai untuk pengujian alur kritis, termasuk transisi sah dan tidak sah, urutan dan penolakan approval, akses berdasarkan requester dan tim, serta perubahan dan riwayat status aset. Selalu jalankan suite secara parallel dengan `php artisan test --compact --parallel` atau `vendor/bin/pest --parallel`; Pest 5 sudah menyertakan `brianium/paratest`, dan setiap proses memakai database SQLite `:memory:` sendiri. [Requirements](02-requirements.md) · [Roadmap](08-roadmap.md)

## Stack dan alasan pemilihan

| Fondasi yang tersedia | Peran dalam rancangan |
| --- | --- |
| Laravel, Eloquent, dan Policies | Routing server, validasi, relasi, dan otorisasi objek dalam struktur repo yang sudah ada. |
| Inertia | Mengirim props dari controller dan menjaga navigasi dengan route Laravel yang sama. |
| React dan TypeScript | Komponen interaktif yang dapat dipakai ulang dan kontrak tipe untuk props serta form. |
| Tailwind CSS dan shadcn/ui | Menerapkan gaya responsif, token tema, dan komponen dasar yang seragam dengan starter kit. |
| `lucide-react` | Ikon navigasi, aksi, dan status yang konsisten dengan sidebar. |
| Sonner | Toast singkat untuk hasil aksi, selaras dengan flash toast yang sudah dipakai pada halaman pengaturan. |
| Fortify, Wayfinder, dan Vite | Memakai mekanisme autentikasi, helper route bertipe, dan bundling yang tersedia di repo. |
| Pest dan Pint | Memeriksa perilaku alur kritis dan menjaga gaya PHP sesuai konfigurasi proyek. |

| Kebutuhan | Library atau pilihan dalam brief | Alasan |
| --- | --- | --- |
| Tabel tiket dan aset | Data Table shadcn + TanStack Table | Komponen tabel menangani interaksi dengan `manualPagination`, `manualSorting`, dan `manualFiltering`. Hasil baris diproses server dan dikirim sebagai props Inertia. |
| Permintaan asinkron terbatas | TanStack Query | Menangani hasil pencarian combobox dan lookup hasil scan yang terpisah dari navigasi serta polling notifikasi ringan. |
| Grafik dashboard | `@tanstack/charts` dengan pembungkus bergaya shadcn | Menampilkan agregat yang sudah dihitung oleh server; palet dan tooltip mengikuti token aplikasi (`D-18`). |
| Unggah lampiran dan foto | `react-dropzone` | Menyediakan pemilihan file, drag-and-drop, dan preview. Server tetap memvalidasi file. |
| QR aset | `qrcode.react` dan `html5-qrcode` | Menampilkan atau mencetak QR dan memindainya dari kamera pada halaman HTTPS. |
| Format tanggal | `date-fns` dengan locale `id` | Menampilkan waktu dan tanggal yang mudah dibaca karyawan. |
| Komentar, timeline, dan SLA | Textarea biasa dan komponen shadcn | Kebutuhan input teks, badge, dan kronologi dapat dipenuhi dengan komponen sederhana. |
| Audit tiket dan aset | `spatie/laravel-activitylog` | Mencatat perubahan beserta aktor, aksi, nilai lama, dan nilai baru untuk riwayat yang dapat ditelusuri. |
| Media tiket dan aset | `spatie/laravel-medialibrary` | Menghubungkan metadata berkas lampiran dan foto dengan tiket atau aset. |
| Peran dan izin | `users.role` dan Laravel Policies | Menjaga model empat peran awal tetap sederhana. `spatie/laravel-permission` dipertimbangkan jika kebutuhan nyata melampaui model tersebut. |
| Pembentukan props dan respons lookup | Laravel API Resources atau `spatie/laravel-data` | Keduanya dapat membatasi bentuk data keluar. Pemilihan mempertimbangkan kontrak props yang dibutuhkan dan pemakaian fitur bawaan. |
| Notifikasi dan keterlambatan | Laravel Notifications, queue, dan Scheduler | Kanal database dan email memakai antrean. Scheduler menjalankan command pemeriksaan SLA. |

Pilihan logika frontend mengutamakan ekosistem TanStack sejauh selaras dengan Inertia. TanStack Virtual baru dipertimbangkan jika daftar panjang terbukti lambat. Routing tetap Laravel dan Inertia sehingga TanStack Router dan TanStack Start berada di luar rancangan. UI dasar tetap shadcn/ui tanpa MUI, Ant Design, atau Mantine. Redux, Zustand, dan state manager global lain berada di luar rancangan. Daftar tiket memakai tabel. `dnd-kit` dan papan Kanban berada di luar fase yang direncanakan. Aturan penambahan package ada di [Keputusan](decisions.md).

## Pertanyaan terbuka

- Apakah kontrak props awal cukup dengan API Resources atau membutuhkan DTO `spatie/laravel-data`? Kebutuhan tambahan form apa yang perlu dievaluasi sebelum memilih library?
- Penyimpanan berkas, queue worker, transport email, HTTPS, dan jadwal command apa yang digunakan di lingkungan tujuan?
- Bagaimana konfigurasi Ticket Type dan target SLA yang berubah diterapkan pada tiket aktif?
- Bagaimana menjaga pemberitahuan SLA saat job diulang, sesuai aturan pengiriman ulang yang disepakati?

## Rujukan teknis

- Navigasi dan query string Inertia 3. [Manual visits](https://inertiajs.com/docs/v3/the-basics/manual-visits)
- Data tabel yang dipaginasi, diurutkan, dan difilter di server. [TanStack Table v8](https://tanstack.com/table/v8/docs/guide/pagination)
- Permintaan yang diaktifkan sesuai kebutuhan dan interval polling. [TanStack Query v5](https://github.com/TanStack/query/blob/v5.90.3/docs/framework/react/reference/useQuery.md)
- Pembentukan atribut dan relasi respons Laravel. [Eloquent API Resources](https://github.com/laravel/docs/blob/13.x/eloquent-resources.md)
