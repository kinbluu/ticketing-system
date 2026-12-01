# Peran dan izin

Akses sistem dibatasi untuk karyawan yang masuk dengan autentikasi starter kit. Repo saat ini menggunakan Fortify untuk login, logout, dan reset kata sandi. Registrasi mandiri dinonaktifkan pada konfigurasi Fortify saat ini. Sumber akun karyawan masih perlu dipastikan. [Konfigurasi Fortify](../config/fortify.php)

## Model peran

| Peran | Cakupan dari brief |
| --- | --- |
| Admin | Seluruh tiket dan pengaturan target SLA per prioritas. |
| Staf/Agent | Tiket milik timnya, termasuk percakapan staf sesuai izin. |
| Approver | Langkah approval aktif yang ditugaskan. Cakupan baca di luar informasi yang diperlukan untuk memutuskan langkah masih terbuka. |
| Requester | Tiket yang ia ajukan beserta status, komentar publik, dan riwayat yang boleh dibaca. |

Peran awal disimpan pada `users.role`. Laravel Policies mengevaluasi peran beserta relasi objek, misalnya kepemilikan tiket, anggota tim, dan penugasan langkah approval. Istilah Kadiv, GA, dan Finance menjelaskan contoh tanggung jawab pada langkah approval. Cara memetakan tanggung jawab tersebut ke user atau role masih perlu diputuskan.

## Matriks tindakan

`Perlu review` berarti brief belum menetapkan izin aksi. Aturan dasar Tiket Saya berlaku untuk karyawan. Penerapannya pada karyawan dengan peran lain perlu diselaraskan dengan aturan cakupan tim.

| Tindakan | Admin | Staf/Agent | Approver | Requester |
| --- | --- | --- | --- | --- |
| Buka daftar dan detail tiket | Semua tiket | Tiket timnya | Informasi yang diperlukan pada tiket dengan langkah yang ditugaskan | Tiket sendiri |
| Buat tiket dan komentar publik pada tiket sendiri | Hak dasar karyawan | Hak dasar karyawan | Hak dasar karyawan | Diizinkan |
| Baca dan tulis catatan internal | Perlu review untuk aksi membaca dan menulis | Tiket timnya sesuai izin | Perlu review untuk aksi membaca. Hak menulis mengikuti cakupan staf. | Ditolak |
| Edit, hapus, assignment, transisi status, atau tautkan tiket | Perlu review per aksi | Tiket timnya sesuai izin per aksi | Perlu review | Perlu review untuk edit dan hapus tiket sendiri |
| Setujui atau tolak approval | Hanya jika ditugaskan pada langkah aktif | Hanya jika ditugaskan pada langkah aktif | Hanya jika ditugaskan pada langkah aktif | Ditolak sebagai requester |
| Atur target SLA | Diizinkan | Ditolak | Ditolak | Ditolak |
| Lihat aset, riwayat aset, dan hasil scan | Perlu review | Perlu review | Perlu review | Perlu cakupan untuk pelaporan kerusakan |
| Kelola aset, kategori, atau lokasi dan konversi item Purchase | Perlu review | Perlu review | Perlu review | Perlu review |
| Lihat dashboard, laporan, dan ekspor CSV | Perlu review | Perlu review | Perlu review | Perlu review |

## Penerapan otorisasi

- Terapkan cakupan yang sesuai sebelum menjalankan query daftar, agregasi, dan ekspor. Terapkan policy untuk membaca detail dan setiap aksi yang mengubah data, sekalipun aksi dipanggil langsung dari URL atau endpoint.
- Gunakan izin baca yang sama pada detail, aset atau tiket yang ditautkan, lampiran, lookup combobox dan QR, data Inertia, serta konten notifikasi. Setiap tautan tetap memeriksa izin objek tujuan.
- Saring catatan internal dan aktivitas terkait di server sebelum membentuk props, timeline, atau notifikasi untuk requester. Tombol yang tampil di UI mengikuti aksi yang diberikan server.
- Approval memverifikasi approver dan langkah aktif. Role approver saja belum memenuhi penugasan untuk tiket tertentu.
- Aturan sementara fase 2 untuk edit, hapus, assignment, transisi, tautan, dan lampiran dicatat pada `D-20` dan menunggu review.

## Akun demo

`DemoUsersSeeder` membuat satu akun per peran untuk review lokal. Semua akun memakai kata sandi `password`, sudah terverifikasi, dan aktif; jangan dipakai di luar lingkungan pengembangan.

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Admin | `admin@helpdesk.test` | `password` |
| Staf/Agent | `agent@helpdesk.test` | `password` |
| Approver | `approver@helpdesk.test` | `password` |
| Requester | `requester@helpdesk.test` | `password` |

Instalasi baru menjalankan `php artisan migrate --seed`; akun demo dapat diperbarui ulang dengan `php artisan db:seed --class=DemoUsersSeeder`.

## Pertanyaan terbuka

- Siapa yang menyediakan, mencabut, dan menetapkan role pada akun karyawan? Apakah akses ticketing memerlukan verifikasi email tersendiri berdasarkan aturan organisasi?
- Saat seorang agent atau approver membuat tiket untuk dirinya dan tiket masuk ke tim lain, bagaimana cakupan Tiket Saya digabung dengan cakupan perannya? Apakah satu akun memerlukan lebih dari satu peran bisnis?
- Siapa yang boleh mengubah, menghapus, meng-assign, memindahkan status, dan menautkan tiket? Siapa yang boleh menentukan prioritas dan tenggat?
- Apakah admin dapat membaca dan menulis catatan internal? Apakah approver boleh melihat lampiran, catatan internal, serta riwayat tiket, termasuk sesudah langkahnya selesai?
- Siapa yang boleh membuka aset melalui scan, mengelola katalog dan aset, menerima barang, mengonversi item, serta mengakses dashboard dan ekspor?
- Siapa penerima tiap peristiwa notifikasi dan siapa supervisor yang menerima peringatan SLA bila jalur supervisor berbeda dari jalur approver?

Contoh yang perlu diuji tercatat pada `ACC-01` sampai `ACC-03`, `TKT-05`, dan `APR-01` di [Requirements](02-requirements.md).
