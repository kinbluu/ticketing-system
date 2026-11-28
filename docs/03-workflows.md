# Alur kerja

## Tiket inti

1. Karyawan memilih Ticket Type pada form web. Form memuat field umum dan definisi field dari jenis tersebut.
2. Server memvalidasi data, menetapkan requester, menghasilkan kode unik, dan menetapkan status awal serta tim default sesuai konfigurasi.
3. Staf yang berwenang dapat menetapkan agent atau tim secara manual. Ticket Type menentukan status tujuan yang sah dari status sekarang.
4. Requester menambah komentar publik pada tiketnya. Staf dapat menggunakan catatan internal untuk percakapan tim. Tiket juga dapat dihubungkan sebagai parent dan child.

Diagram status menggunakan contoh dari brief. Daftar transisi awal lengkap menunggu review.

### Bug / Issue

```mermaid
stateDiagram-v2
    state "In Progress" as InProgress
    [*] --> Open
    Open --> InProgress
    InProgress --> Pending
    Pending --> Resolved
    Resolved --> Closed
    state "Reopened" as Reopened
    note right of Reopened
        Asal dan tujuan transisi perlu disepakati.
    end note
```

### Sarana & Prasarana

```mermaid
stateDiagram-v2
    [*] --> Dilaporkan
    Dilaporkan --> Diverifikasi
    Diverifikasi --> Dikerjakan
    Dikerjakan --> Selesai
```

Saat tiket berpindah ke `Dikerjakan`, aset yang ditautkan masuk `Dalam Perbaikan`. Saat tiket mencapai `Selesai`, aset kembali `Aktif`. Setiap perubahan menyimpan nilai sebelumnya, nilai baru, tiket, aktor, dan waktu di riwayat aset. Detail aset menampilkan riwayat dan tiket terkait sesuai izin.

### Purchase (GA Request)

```mermaid
stateDiagram-v2
    [*] --> Diajukan
    Diajukan --> Approval
    Approval --> Pembelian: Semua langkah disetujui
    Approval --> Rejected: Langkah aktif ditolak dengan catatan
    Pembelian --> Diterima
```

Tiket Purchase menyimpan nama item, qty, harga satuan, vendor, dan catatan per baris. Total ialah jumlah dari qty dikalikan harga satuan setiap item. Setelah `Diterima`, item dapat dikonversi menjadi aset menggunakan data tiket untuk kode, kategori, lokasi, dan pemegang.

## Approval linear

- Ticket Type menyimpan urutan dan penentu approver. Contoh urutan ialah Kadiv, GA, lalu Finance.
- Approver pertama ditentukan dari hubungan atasan atau kepala divisi requester. Selama langkah aktif belum disetujui, langkah berikutnya belum tersedia.
- Jika langkah aktif ditolak, catatan wajib diisi. Tiket berpindah ke `Rejected` dan proses persetujuan berhenti.
- Setelah semua langkah disetujui, tiket dapat melanjutkan ke tahap berikutnya sesuai konfigurasi status. Pada Purchase, tahap tersebut ialah `Pembelian`. Urutan approval bersifat linear tanpa cabang atau syarat tambahan.

## QR aset dan pelaporan

1. Pengguna menampilkan atau mencetak QR untuk kode aset.
2. Pemindaian kamera di halaman HTTPS mengenali QR dan membuka detail aset yang sesuai, dengan autentikasi dan izin detail yang berlaku.
3. Tombol **Laporkan kerusakan** membuka form Sarana dengan aset terkait.

## SLA, notifikasi, dan riwayat

- Target respons dan penyelesaian mengikuti prioritas tiket. Daftar tiket menandai kondisi mendekati tenggat atau terlambat.
- Command terjadwal memeriksa keterlambatan dan mengirim notifikasi kepada assignee serta supervisor. Alur berhenti pada pemberitahuan tersebut.
- Pembuatan, assignment, perubahan status, komentar baru, permintaan approval, dan keputusan approval memicu notifikasi in-app serta email sesuai izin penerima.
- Audit merekam aktor, aksi, waktu, dan perubahan nilai. Timeline tiket hanya memuat informasi yang boleh dibaca pengguna.

## Pertanyaan terbuka

- Dari status mana Bug dapat berpindah ke `Reopened` dan ke mana ia melanjutkan? Apakah `Pending` dapat dilewati atau dikembalikan ke `In Progress`?
- Apa transisi tambahan yang sah untuk setiap Ticket Type, termasuk jika tiket `Rejected` perlu diajukan kembali?
- Bagaimana approval pertama ditentukan saat relasi atasan tidak tersedia, dan bagaimana approver GA atau Finance dipilih jika ada beberapa kandidat?
- Bagaimana status aset ditetapkan jika beberapa tiket perbaikan aktif menautkan aset yang sama atau status awalnya selain `Aktif`?
- Apakah konversi Purchase membuat aset per baris atau per unit qty, dan bagaimana konversi sebagian diperlakukan?
- Peristiwa apa yang dihitung sebagai respons pertama, apakah status `Pending` menjeda SLA, dan kapan peringatan terlambat dikirim ulang?

Aturan data dan ruang lingkup akses dirinci di [Database](04-database.md) dan [Peran dan izin](05-roles-permissions.md).
