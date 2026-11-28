# PRD Helpdesk Internal

## Tujuan

Satu sistem untuk karyawan internal mencatat laporan masalah, permintaan perbaikan fasilitas, dan pengajuan pembelian. Karyawan dapat mengikuti perkembangan permintaan mereka. Tim penanggung jawab dapat menindaklanjuti tiket, menelusuri keputusan, dan melihat keterkaitannya dengan aset perusahaan.

| Jenis tiket | Kebutuhan | Hasil yang diharapkan |
| --- | --- | --- |
| Bug / Issue | Melaporkan masalah aplikasi atau sistem beserta tingkat keparahan, langkah reproduksi, dan environment atau versi. | Tim terkait dapat menindaklanjuti masalah dan mencatat penyelesaiannya. |
| Sarana & Prasarana | Melaporkan kerusakan atau meminta perbaikan fasilitas dengan lokasi, aset terkait, dan foto kerusakan. | Perkembangan perbaikan terlihat pada tiket dan riwayat aset terkait. |
| Purchase (GA Request) | Mengajukan pembelian barang beserta rincian dan biaya untuk mendapatkan persetujuan. | Keputusan tiap approver tercatat. Item yang sudah diterima dapat dikonversi menjadi aset. |

Ketiga jenis memakai core tiket yang sama. Konfigurasi Ticket Type menentukan field tambahan, status dan transisi yang sah, tim default, serta langkah approval bila diperlukan. Pelacakan aset merupakan modul tersendiri yang terhubung ke tiket.

## Pengguna

- **Requester** membuat tiket, melihat status dan riwayat tiket sendiri, serta menambahkan komentar.
- **Staf/Agent** menindaklanjuti tiket timnya dan berkolaborasi melalui komentar atau catatan internal.
- **Approver** memutuskan langkah persetujuan yang ditugaskan kepadanya.
- **Admin** dapat melihat seluruh tiket dan mengatur target SLA per prioritas.

Akses mengikuti akun karyawan dan cakupan peran. Matriks tindakan dan akses data dirinci di [Peran dan izin](05-roles-permissions.md).

## Cakupan dan penerimaan produk

| Area | Hasil yang dapat ditinjau |
| --- | --- |
| Tiket dan Tiket Saya | Karyawan dapat membuat tiket sesuai jenisnya, melacak status, melihat riwayat yang boleh diakses, menambahkan komentar, dan mengunggah lampiran yang valid. Staf dapat menangani tiket timnya, termasuk assignment dan perpindahan status yang sah. |
| Approval dan Purchase | Approver bertindak berurutan. Penolakan dengan alasan menghentikan approval. Total item dihitung otomatis dan konversi aset tersedia sesudah barang diterima. |
| Inventaris aset | Tim dapat mengelola aset, melihat riwayat dan tiket terkait, serta membuka detail aset dari hasil scan QR untuk melaporkan kerusakan. Alur perbaikan memperbarui status aset terkait. |
| SLA, notifikasi, dan audit | Daftar menunjukkan tiket mendekati tenggat dan terlambat. Peristiwa tiket mengirim notifikasi in-app dan email. Perubahan tiket dan aset dapat ditelusuri. |
| Dashboard dan laporan | Pengguna berizin dapat memeriksa jumlah dan waktu penyelesaian tiket, keterlambatan, workload agent, serta mengekspor hasil terfilter sebagai CSV. |

ID dan kondisi lulus tiap kebutuhan ada di [Requirements dan kriteria penerimaan](02-requirements.md). Urutan pengerjaan dan titik review ada di [Roadmap](08-roadmap.md).

## Di luar cakupan

- Pembuatan tiket lewat email, chat, atau telepon, serta portal pelanggan publik dan akses pihak eksternal.
- Knowledge base atau FAQ, survei kepuasan (CSAT), dan integrasi CRM.
- Eskalasi L1–L3, automation rules berbasis kata kunci, dan auto-assign round-robin atau skill-based.
- Canned responses, penggabungan tiket duplikat, tagging, dan papan Kanban.

## Pertanyaan terbuka

- Bagaimana organisasi menyediakan dan mencabut akses akun karyawan?
- Tim mana yang menjadi penanggung jawab default untuk masing-masing Ticket Type?
- Siapa approver pertama jika atasan langsung dan kepala divisi adalah orang berbeda?

Sumber kebutuhan ada di [prompt ticketing](../prompt-ticketing.md).
