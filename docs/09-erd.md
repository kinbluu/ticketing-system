# ERD dan katalog tabel

Dokumen ini menerjemahkan data pada prototipe [FigCraft](helpdesk.figcraft) menjadi skema database. Rancangan konseptual dan pertanyaan bisnis ada di [Database](04-database.md); dokumen ini menjadi acuan kolom, relasi, nilai tetap, dan migration fase 1. Setiap tabel di bawah sudah memiliki migration di `database/migrations`. Versi visual column-level ada di [atlas ERD Helpdesk](diagrams/erd-helpdesk.html).

## Sumber pembacaan

Prototipe dibaca lewat MCP FigCraft pada halaman **Flow · Helpdesk Internal**. Frame yang menjadi acuan data:

| Bagian | Frame |
| --- | --- |
| Dashboard | `02 · Dashboard`, `02.1 · Dashboard Agent`, `02.2 · Dashboard Approver`, `02.3 · Dashboard Requester` |
| Tiket | `Daftar tiket`, `Tiket saya`, `Kanban · Bug / Issue`, `Kanban · Sarana & Prasarana`, `Kanban · Purchase` |
| Form tiket | `Buat tiket · Bug / Issue`, `Buat tiket · Sarana & Prasarana`, `Buat tiket · Purchase`, `Buat tiket · Validasi dan unggahan` |
| Detail tiket | `Detail tiket`, `Detail tiket · Sarana & Prasarana`, `Detail Purchase & persetujuan`, `Persetujuan saya`, `Purchase diterima` |
| Inventaris | `Daftar aset`, `Tambah aset`, `Edit aset`, `Detail aset`, `Kategori aset`, `Lokasi aset` |
| Laporan dan notifikasi | `Laporan tiket`, `Notifikasi` |
| Administrasi | `Target SLA`, `Edit target SLA`, `Jenis tiket`, `Konfigurasi jenis tiket` |

## Data yang dibutuhkan menurut layar

| Layar | Data yang tampil | Penyimpanan |
| --- | --- | --- |
| Dashboard | Jumlah tiket masuk per periode, tiket belum ditugaskan, tiket lewat dan mendekati tenggat, jumlah langkah persetujuan yang menunggu | Agregat `tickets` + `tickets.due_at` + `ticket_approvals` |
| Daftar tiket | Filter kode atau judul, status, prioritas, tim. Kolom kode, judul, tim, assignee, status, prioritas, SLA | `tickets` dengan `code`, `title`, `team_id`, `assignee_id`, `status_id`, `priority`, `due_at` |
| Buat tiket | Jenis tiket, prioritas, judul, dan field khusus jenis diambil dari konfigurasi | `tickets` + `ticket_types` + `ticket_type_fields` + `tickets.data` |
| Form Bug | Severity, environment atau versi, langkah reproduksi, lampiran | `ticket_type_fields` untuk kuncinya, nilai pada `tickets.data` |
| Form Sarana | Lokasi, aset terkait, kondisi aset, foto kerusakan | `tickets.data` untuk lokasi dan kondisi, `ticket_assets` untuk aset terkait |
| Form Purchase | Alasan pembelian dan baris item: item, qty, harga satuan, vendor, catatan. Total dihitung | `ticket_purchase_items`, alasan pada `tickets.data` |
| Detail tiket | Status, jenis, prioritas, SLA, pelapor, tim, assignee, ubah status, riwayat | `tickets`, `statuses`, `status_transitions`, `ticket_comments`, media |
| Percakapan | Komentar publik dan catatan internal dengan jenis balasan | `ticket_comments.type` |
| Urutan persetujuan | Langkah berurutan dengan penentu approver dan hasil per langkah | `ticket_type_approval_steps`, `ticket_approvals` |
| Persetujuan saya | Kode, permintaan, tahap aktif, status langkah, total pengajuan | `ticket_approvals` + `tickets` + `ticket_purchase_items` |
| Purchase diterima | Item yang diterima dan konversi menjadi aset | `assets.ticket_purchase_item_id` |
| Detail aset | Kategori, lokasi berjenjang, pemegang, status, label QR, riwayat dengan tiket pemicu | `assets`, `asset_categories`, `locations`, `asset_histories` |
| Kategori aset | Nama kategori, jumlah aset, status aktif | `asset_categories` |
| Lokasi aset | Nama lokasi, induk, status aktif | `locations` |
| Target SLA | Target respons pertama dan penyelesaian per prioritas | `sla_targets` |
| Jenis tiket | Jenis, tim default, rangkuman persetujuan, status aktif | `ticket_types`, `teams`, `ticket_type_approval_steps` |
| Konfigurasi jenis tiket | Nama jenis, tim default, urutan persetujuan, daftar status, daftar field | `ticket_types`, `ticket_type_approval_steps`, `statuses`, `status_transitions`, `ticket_type_fields` |
| Laporan tiket | Filter jenis, status, tim, periode. Metrik tiket masuk, rata-rata selesai, lewat tenggat, sebaran jenis, beban kerja tim | Agregat `tickets` dengan `created_at`, `resolved_at`, `due_at`, `team_id`, `ticket_type_id` |
| Notifikasi | Notifikasi in-app per penerima | `notifications` |
| Unggahan lampiran | PNG, JPG, atau PDF, dengan validasi tipe dan ukuran | `media` dari `spatie/laravel-medialibrary` |

## ERD

### Atlas visual column-level

[Atlas ERD Helpdesk](diagrams/erd-helpdesk.html) adalah versi column-level dari diagram di bawah. Buka file HTML di browser; kanvas 1280px dengan scroll horizontal. Isinya lima view:

| View | Tabel |
| --- | --- |
| 01 Organisasi | `divisions`, `teams`, `users` |
| 02 Konfigurasi Ticket Type | `ticket_types`, `ticket_type_fields`, `statuses`, `status_transitions` |
| 03 Tiket & Approval | `tickets`, `ticket_comments`, `ticket_approvals`, `ticket_type_approval_steps`, `ticket_purchase_items` |
| 04 Inventaris | `assets`, `asset_categories`, `locations`, `ticket_assets`, `asset_histories` |
| 05 SLA, Notifikasi & Audit | `sla_targets`, `notifications`, `media`, `activity_log` |

Atlas menampilkan chip `PK`, `FK`, `UQ`, `NN`, `POLY`, tipe SQL, dan aksi `ON DELETE`. Relasi lintas-view dan dua relasi diri (`users.supervisor_id`, `tickets.parent_id`) dicatat di bawah view terkait, bukan digambar sebagai garis. Kolom non-kunci diringkas sebagai `+N more columns`.

### Organisasi dan konfigurasi Ticket Type

```mermaid
erDiagram
    DIVISIONS ||..o{ USERS : members
    USERS |o..o{ DIVISIONS : heads
    TEAMS ||..o{ USERS : members
    TEAMS ||..o{ TICKET_TYPES : default_for
    USERS |o..o{ USERS : supervises
    TICKET_TYPES ||..o{ TICKET_TYPE_FIELDS : defines
    TICKET_TYPES ||..o{ STATUSES : defines
    TICKET_TYPES ||..o{ TICKET_TYPE_APPROVAL_STEPS : configures
    STATUSES ||..o{ STATUS_TRANSITIONS : starts_from
    STATUSES ||..o{ STATUS_TRANSITIONS : moves_to
    DIVISIONS |o..o{ TICKET_TYPE_APPROVAL_STEPS : assigned_to
```

### Tiket, percakapan, dan approval

```mermaid
erDiagram
    TICKET_TYPES ||..o{ TICKETS : classifies
    STATUSES ||..o{ TICKETS : current_status
    USERS ||..o{ TICKETS : requests
    USERS |o..o{ TICKETS : handles
    TEAMS |o..o{ TICKETS : owns
    TICKETS |o..o{ TICKETS : parent_of
    TICKETS ||..o{ TICKET_COMMENTS : contains
    USERS |o..o{ TICKET_COMMENTS : writes
    TICKETS ||..o{ TICKET_APPROVALS : goes_through
    TICKET_TYPE_APPROVAL_STEPS ||..o{ TICKET_APPROVALS : defines_step
    USERS |o..o{ TICKET_APPROVALS : decides
    TICKETS ||..o{ TICKET_PURCHASE_ITEMS : contains
```

### Inventaris aset

```mermaid
erDiagram
    ASSET_CATEGORIES ||..o{ ASSETS : classifies
    LOCATIONS |o..o{ LOCATIONS : parent_of
    LOCATIONS |o..o{ ASSETS : contains
    USERS |o..o{ ASSETS : holds
    DIVISIONS |o..o{ ASSETS : holds
    TICKET_PURCHASE_ITEMS |o..o{ ASSETS : source_for_conversion
    TICKETS ||..o{ TICKET_ASSETS : links
    ASSETS ||..o{ TICKET_ASSETS : links
    ASSETS ||..o{ ASSET_HISTORIES : records
    TICKETS |o..o{ ASSET_HISTORIES : triggers
    USERS |o..o{ ASSET_HISTORIES : changes
```

## Katalog tabel

Semua tabel memakai `id` big integer auto increment dan `created_at` serta `updated_at`, kecuali disebut lain. Semua foreign key memakai `foreignId`.

### Organisasi

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `divisions` | `name` unik, `head_id` ke `users`, `is_active` | Unit organisasi untuk kepala divisi, GA, dan Finance pada alur approval. |
| `teams` | `name` unik, `is_active` | Antrean kerja tiket: Dukungan TI, Fasilitas, Pengadaan. |
| `users` | `role` default `requester` dan berindeks, `division_id`, `team_id`, `supervisor_id`, `is_active` | Kolom starter kit tidak berubah. `supervisor_id` menunjuk `users` sendiri untuk penerima peringatan SLA. |

### Konfigurasi Ticket Type

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `ticket_types` | `name` unik, `slug` unik, `code_prefix` unik, `default_team_id`, `requires_approval`, `is_active` | Contoh isi: Bug / Issue, Sarana & Prasarana, Purchase. |
| `ticket_type_fields` | `ticket_type_id`, `key`, `label`, `input_type`, `is_required`, `options` JSON, `sort_order` | `key` unik per jenis. Nilai tersimpan di `tickets.data` memakai `key` ini. |
| `statuses` | `ticket_type_id`, `name`, `color`, `is_initial`, `is_closed`, `sort_order` | Status milik satu jenis. Nama unik di dalam jenis. |
| `status_transitions` | `ticket_type_id`, `from_status_id`, `to_status_id`, `asset_status` | Transisi sah per jenis. `asset_status` mengisi status aset tertaut saat transisi dijalankan, misalnya `in_repair` pada Dikerjakan dan `active` pada Selesai. |
| `ticket_type_approval_steps` | `ticket_type_id`, `sequence` unik per jenis, `division_id` | `division_id` kosong berarti kepala divisi requester. Terisi berarti kepala divisi tersebut, misalnya General Affairs atau Finance. |

### Tiket

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `tickets` | `code` unik, `ticket_type_id`, `requester_id`, `assignee_id`, `team_id`, `status_id`, `parent_id`, `title`, `description`, `priority`, `due_at`, `first_responded_at`, `resolved_at`, `data` JSON | `parent_id` menautkan tiket Sarana sebagai induk tiket Purchase. Indeks: tim dan status, assignee dan status, status dan `due_at`, jenis dan `created_at`. |
| `ticket_comments` | `ticket_id`, `user_id`, `type` default `public`, `body` | `type` berisi `public` atau `internal`. |
| `ticket_approvals` | `ticket_id`, `ticket_type_approval_step_id`, `approver_id`, `status`, `note`, `decided_at` | Satu baris per langkah per tiket. `status` berisi `pending`, `approved`, atau `rejected`. `note` wajib diisi saat menolak, divalidasi di level aplikasi. |
| `ticket_purchase_items` | `ticket_id`, `name`, `quantity`, `unit_price`, `vendor`, `notes` | `unit_price` decimal 15,2. Total tiket dihitung dari `quantity` dikali `unit_price`. |

### Inventaris

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `asset_categories` | `name` unik, `is_active` | Contoh isi: Elektronik, Perlengkapan. |
| `locations` | `name`, `parent_id`, `is_active` | Hierarki Gedung, Lantai, Ruangan lewat `parent_id`. |
| `assets` | `code` unik, `name`, `asset_category_id`, `location_id`, `holder_user_id`, `holder_division_id`, `status`, `purchased_at`, `purchase_price`, `vendor`, `serial_number`, `warranty_until`, `notes`, `ticket_purchase_item_id` | `code` menjadi kunci scan QR. Pemegang dapat berupa user atau divisi. `ticket_purchase_item_id` menautkan hasil konversi ke baris Purchase asalnya. |
| `ticket_assets` | `ticket_id`, `asset_id`, primary key gabungan | Satu pasangan tiket dan aset disimpan sekali. |
| `asset_histories` | `asset_id`, `user_id`, `ticket_id`, `from_status`, `to_status`, `changes` JSON | Menjadi isi tabel riwayat pada detail aset: waktu, aktivitas, tiket terkait. |

### SLA dan notifikasi

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `sla_targets` | `priority` unik, `response_minutes`, `resolution_minutes` | Contoh dari desain: Kritis 30 menit dan 4 jam, Tinggi 1 jam dan 8 jam, Sedang 4 jam dan 2 hari kerja, Rendah 1 hari dan 5 hari kerja. Disimpan dalam menit agar perhitungan tidak bergantung zona waktu. |
| `notifications` | `id` UUID primary, `type`, `notifiable` morph, `data` JSON, `read_at` | Tabel bawaan kanal database Laravel, dibuat dengan `make:notifications-table`. |

### Media dan audit

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| `media` | `model` morph, `uuid`, `collection_name`, `name`, `file_name`, `mime_type`, `disk`, `size`, `manipulations`, `custom_properties`, `generated_conversions`, `responsive_images`, `order_column` | Tabel dari package `spatie/laravel-medialibrary`. Menyimpan lampiran tiket, foto kerusakan, dan foto aset per koleksi media. |
| `activity_log` | `log_name`, `description`, `subject` morph, `event`, `causer` morph, `attribute_changes` JSON, `properties` JSON | Tabel dari package `spatie/laravel-activitylog`. Menjadi sumber timeline dan audit tiket serta aset. |

## Nilai tetap

| Kolom | Nilai |
| --- | --- |
| `users.role` | `admin`, `agent`, `approver`, `requester` |
| `tickets.priority` | `low`, `medium`, `high`, `critical` |
| `ticket_comments.type` | `public`, `internal` |
| `ticket_approvals.status` | `pending`, `approved`, `rejected` |
| `assets.status` | `active` Aktif, `in_repair` Dalam Perbaikan, `damaged` Rusak, `on_loan` Dipinjam, `written_off` Dihapusbukukan |
| `ticket_type_fields.input_type` | `text`, `textarea`, `select`, `number`, `date`, `asset`, `location` |

Status tiket tidak memakai nilai tetap karena setiap jenis mendefinisikannya di `statuses`. Contoh dari [Alur kerja](03-workflows.md): Bug memakai Open sampai Closed, Sarana memakai Dilaporkan sampai Selesai, Purchase memakai Diajukan sampai Diterima dan Rejected.

## Keputusan skema pada fase ini

| ID | Keputusan | Alasan |
| --- | --- | --- |
| `D-09` | Keanggotaan organisasi disimpan sebagai `users.division_id` dan `users.team_id` tunggal. | Prototipe menampilkan satu tim per tiket dan satu peran akun. Keanggotaan ganda belum dibutuhkan, dan pertanyaan tim ganda tetap terbuka di [Database](04-database.md#pertanyaan-terbuka). |
| `D-10` | Langkah approval menunjuk divisi, bukan role teks. Langkah tanpa divisi memakai kepala divisi requester. | Satu penentu approver menutup Kadiv, GA, dan Finance tanpa kolom penentu ganda. Kepala divisi dibaca dari `divisions.head_id`. |
| `D-11` | Efek status aset disimpan pada `status_transitions.asset_status`. | Aturan Sarana pada `AST-04` menjadi data yang dapat diuji, bukan kondisi khusus di kode. |
| `D-12` | Kode tiket memakai `ticket_types.code_prefix` sesuai [Requirements](02-requirements.md) `TKT-01`. | Nomor contoh pada prototipe memakai `HD-####` untuk semua jenis, sedangkan kriteria penerimaan meminta awalan per jenis. Lihat pertanyaan terbuka. |
| `D-13` | Harga disimpan sebagai decimal 15,2 dan durasi SLA sebagai menit. | Menjaga presisi nilai uang dan menghindari pergeseran zona waktu pada perhitungan tenggat. |
| `D-14` | Pasang `spatie/laravel-medialibrary` dan `spatie/laravel-activitylog` beserta tabel `media` dan `activity_log`. | Pengguna menyetujui pengecualian `D-06` agar lampiran dan audit memakai package yang sudah direncanakan di [Database](04-database.md), bukan dibangun ulang sendiri. |

## Peta migration

| Tabel | Migration |
| --- | --- |
| `divisions` | `2026_11_30_174101_create_divisions_table` |
| `teams` | `2026_11_30_174102_create_teams_table` |
| `users` kolom organisasi | `2026_11_30_174103_add_organization_columns_to_users_table` |
| `ticket_types` | `2026_11_30_174104_create_ticket_types_table` |
| `ticket_type_fields` | `2026_11_30_174105_create_ticket_type_fields_table` |
| `statuses` | `2026_11_30_174106_create_statuses_table` |
| `status_transitions` | `2026_11_30_174107_create_status_transitions_table` |
| `ticket_type_approval_steps` | `2026_11_30_174108_create_ticket_type_approval_steps_table` |
| `tickets` | `2026_11_30_174109_create_tickets_table` |
| `ticket_comments` | `2026_11_30_174110_create_ticket_comments_table` |
| `ticket_approvals` | `2026_11_30_174111_create_ticket_approvals_table` |
| `ticket_purchase_items` | `2026_11_30_174112_create_ticket_purchase_items_table` |
| `asset_categories` | `2026_11_30_174113_create_asset_categories_table` |
| `locations` | `2026_11_30_174114_create_locations_table` |
| `assets` | `2026_11_30_174115_create_assets_table` |
| `ticket_assets` | `2026_11_30_174116_create_ticket_assets_table` |
| `asset_histories` | `2026_11_30_174117_create_asset_histories_table` |
| `sla_targets` | `2026_11_30_174118_create_sla_targets_table` |
| `notifications` | `2026_11_30_174119_create_notifications_table` |
| `media` | `2026_11_30_175057_create_media_table` |
| `activity_log` | `2026_11_30_175057_create_activity_log_table` |

Dua migration terakhir berasal dari package dan dipublikasikan dengan `vendor:publish`. Keduanya saya beri `down()` agar `migrate:rollback` benar-benar menghapus tabelnya, karena stub bawaan package tidak menyediakannya.

## Pertanyaan terbuka

- Apakah kode tiket memakai awalan per jenis seperti pada requirements atau `HD-` untuk semua jenis seperti pada prototipe?
- Apakah kepala divisi cukup satu user per divisi, dan siapa yang menggantikan approver saat `head_id` kosong atau cuti?
- Apakah satu baris Purchase dikonversi menjadi satu aset atau satu aset per unit qty?
- Apakah nama lokasi dan kategori perlu unik, dan pada tingkat apa?
- Apakah penghapusan tiket ikut menghapus riwayat aset dan lampiran, atau keduanya dipertahankan dengan referensi kosong?

Kriteria penerimaan terkait ada di [Requirements](02-requirements.md). Urutan status dan efek lintas entitas ada di [Alur kerja](03-workflows.md).
