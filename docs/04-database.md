# Rancangan database

`users` sudah ada di starter kit. Entitas dan kolom baru di bawah menggambarkan rancangan skema untuk review. Diagram berfokus pada relasi inti. Pertanyaan tentang penamaan teknis, kardinalitas, dan aturan bisnis dicatat di akhir dokumen.

## Tiket dan konfigurasi Ticket Type

```mermaid
erDiagram
    USERS ||..o{ TICKETS : requests
    USERS |o..o{ TICKETS : handles
    TEAMS ||..o{ TICKET_TYPES : default_for
    TEAMS ||..o{ TICKETS : owns
    TICKET_TYPES ||..o{ TICKETS : classifies
    TICKET_TYPES ||..o{ TICKET_TYPE_FIELDS : defines_fields
    TICKET_TYPES ||..o{ STATUSES : defines_statuses
    TICKET_TYPES ||..o{ STATUS_TRANSITIONS : defines_transitions
    STATUSES ||..o{ TICKETS : current_status
    STATUSES ||..o{ STATUS_TRANSITIONS : starts_from
    STATUSES ||..o{ STATUS_TRANSITIONS : moves_to
    TICKETS }o..o{ TICKETS : parent_child
    TICKETS ||..o{ TICKET_COMMENTS : contains
    USERS ||..o{ TICKET_COMMENTS : writes
    TICKET_TYPES ||..o{ TICKET_TYPE_APPROVAL_STEPS : configures
    TICKET_TYPE_APPROVAL_STEPS ||..o{ TICKET_APPROVALS : defines_step
    TICKETS ||..o{ TICKET_APPROVALS : goes_through
    USERS |o..o{ TICKET_APPROVALS : decides
    TICKETS ||..o{ TICKET_PURCHASE_ITEMS : contains
```

Kolom, indeks, nilai tetap, dan nama migration yang sudah dibuat dirinci di [ERD dan katalog tabel](09-erd.md). Relasi parent/child pada diagram menggambarkan tautan yang dibutuhkan. Jumlah parent yang dapat dimiliki satu child dan cara penyimpanannya masih perlu diputuskan.

| Entitas | Data dan relasi utama |
| --- | --- |
| `users`, tim, dan divisi | Perluasan identitas yang sudah ada dengan `users.role`. Keanggotaan tim menentukan cakupan staf. Relasi organisasi menyediakan atasan atau kepala divisi untuk approval pertama dan supervisor untuk SLA. Model keanggotaan dan hubungan organisasi masih terbuka. |
| `ticket_types` | Identitas jenis, awalan kode, dan referensi tim default. Satu jenis memiliki definisi field, status, transisi, dan urutan approval. |
| `ticket_type_fields` | Identitas Ticket Type, `key`, `label`, tipe input, `required`, dan `options`. `key` unik dalam satu jenis agar nilai dapat dipetakan ke `tickets.data`. |
| `statuses` | Status milik satu Ticket Type. Konfigurasi jenis menetapkan status awal dan status yang dapat tampil. |
| `status_transitions` | Ticket Type, status asal, dan status tujuan. Kedua status harus berasal dari jenis yang sama. |
| `tickets` | Kode, jenis, judul, deskripsi, requester, assignee bila ditetapkan, tim, status, prioritas, `due_at`, dan `data` JSON. Relasi menyediakan lampiran, percakapan, tiket parent/child, langkah approval, dan aset terkait. |
| `ticket_comments` | Tiket, penulis, isi, jenis komentar publik atau catatan internal, dan waktu pencatatan. |
| `ticket_type_approval_steps` | Ticket Type, urutan unik dalam jenis, dan penentu role atau approver. Langkah pertama memakai relasi organisasi requester. |
| `ticket_approvals` | Rancangan penyimpanan keputusan per tiket dan langkah. Memuat approver, hasil, catatan, dan waktu keputusan. Catatan wajib saat menolak. |
| `ticket_purchase_items` | Tiket Purchase, nama item, qty, harga satuan, vendor, dan catatan. Total tiket dihitung dari jumlah nilai tiap baris (`qty × harga satuan`). |

Field tambahan yang mengikuti definisi jenis berada di `tickets.data`. Item Purchase, lampiran, dan tautan aset mempunyai penyimpanan khusus. Nilai form yang menunjuk lokasi, aset, atau lampiran tetap divalidasi terhadap referensi dan izin yang sesuai.

## Inventaris aset

```mermaid
erDiagram
    ASSET_CATEGORIES ||..o{ ASSETS : classifies
    LOCATIONS |o..o{ LOCATIONS : parent_of
    LOCATIONS ||..o{ ASSETS : contains
    USERS |o..o{ ASSETS : holds
    DIVISIONS |o..o{ ASSETS : holds
    ASSETS ||..o{ ASSET_HISTORIES : records
    USERS ||..o{ ASSET_HISTORIES : changes
    TICKETS |o..o{ ASSET_HISTORIES : triggers
    TICKETS ||..o{ TICKET_ASSETS : links
    ASSETS ||..o{ TICKET_ASSETS : links
    TICKET_PURCHASE_ITEMS |o..o{ ASSETS : source_for_conversion
```

Relasi konversi menunjukkan asal aset dari item Purchase. Pemetaan per baris atau per unit dan cara menyimpan relasinya masih perlu diputuskan.

| Entitas | Data dan relasi utama |
| --- | --- |
| `asset_categories` | Kategori yang dapat digunakan oleh beberapa aset. |
| `locations` | Nama lokasi dan `parent_id` opsional. Hierarki mencakup Gedung, Lantai, dan Ruangan. |
| `assets` | Kode aset unik untuk lookup QR, nama, kategori, lokasi, pemegang user atau divisi, status, tanggal dan harga beli, vendor, serial number, garansi sampai, dan catatan. |
| `asset_histories` | Aset, aktor user, waktu, perubahan kondisi atau atribut yang dicatat, dan referensi tiket pemicu saat ada. Tiket Sarana memakai riwayat ini saat status aset berubah. |
| `ticket_assets` | Pivot `ticket_id` dan `asset_id`. Satu pasangan tiket dan aset disimpan sekali. |

Status aset yang ditetapkan brief ialah Aktif, Dalam Perbaikan, Rusak, Dipinjam, dan Dihapusbukukan. Representasinya dapat memakai enum karena daftarnya tetap. Status tiket diambil dari konfigurasi jenis.

## Media, audit, notifikasi, dan SLA

| Data | Rancangan penyimpanan |
| --- | --- |
| Lampiran dan foto | Koleksi media terhubung ke tiket dan aset melalui `spatie/laravel-medialibrary`. Berkas dan metadata diperiksa sesuai tipe, ukuran, dan izin. |
| Audit tiket dan aset | `spatie/laravel-activitylog` menyimpan objek, aktor, aksi, waktu, serta nilai lama dan baru. Audit tiket menjadi sumber timeline yang ditampilkan menurut izin akses. |
| Notifikasi | Kanal database Laravel menyimpan notifikasi in-app per penerima. Kanal email dikirim melalui antrean yang sama dengan mekanisme notifikasi Laravel. |
| Target SLA | Konfigurasi per prioritas menyimpan target respons dan penyelesaian. Tiket memiliki `due_at`. Data tambahan untuk waktu respons aktual dan riwayat pengiriman SLA ditentukan bersama aturan perhitungannya. |

## Integritas dan query

- Alokasi kode tiket harus menjaga keunikan per jenis saat beberapa tiket dibuat bersamaan. Status aktif dan transisi harus konsisten dengan Ticket Type tiket.
- Simpan nilai uang dengan tipe yang mempertahankan presisi. Mata uang, pembulatan, dan batas qty perlu disepakati.
- Gunakan foreign key untuk relasi yang telah disepakati. Pilih indeks berdasarkan filter daftar, relasi, dan query SLA yang benar-benar digunakan.
- Saat satu aksi memperbarui beberapa record terkait, jaga konsistensinya dalam transaksi database. Contohnya ialah keputusan approval beserta status dan transisi Sarana beserta status serta riwayat aset.

## Pertanyaan terbuka

- Apakah pengguna dapat menjadi anggota lebih dari satu tim atau divisi? Bagaimana tim, divisi, atasan, serta supervisor dihubungkan ke akun yang sudah ada?
- Apa format awalan, panjang nomor, dan aturan pengurutan kode tiket serta kode aset? Bagaimana kode aset saat konversi Purchase ditentukan dari data tiket?
- Apakah satu tiket dapat memiliki lebih dari satu parent? Bagaimana hubungan tiket, lampiran, dan histori dipertahankan saat penghapusan?
- Apakah lokasi, kategori, dan pemegang wajib saat membuat aset? Bagaimana asal item konversi ditelusuri saat satu baris menghasilkan beberapa aset?
- Mata uang, presisi harga, dan batas qty apa yang berlaku?
- Bagaimana target yang sudah berlaku pada tiket diperlakukan saat konfigurasi SLA berubah? Waktu apa yang dipakai untuk mencatat respons pertama dan penyelesaian?

Kriteria penerimaan yang terkait ada di [Requirements](02-requirements.md). Urutan status dan efek lintas entitas ada di [Alur kerja](03-workflows.md).
