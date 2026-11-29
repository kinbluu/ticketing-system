# Design system Bento · Helpdesk Internal

Helpdesk memakai kartu modular, navigasi mengambang, dan aksen indigo. Gunakan halaman **Design System · Bento** untuk komponen dan **Flow · Helpdesk Internal** untuk layar dan interaksi. [Prototipe FigCraft](docs/helpdesk.figcraft)

## Warna

Gunakan `Canvas` untuk latar, `Surface` untuk kartu, `Glass` untuk navigasi, dan `Action` dengan `OnAction` untuk tindakan utama. `Anchor` menandai kartu fokus SLA. Badge memakai pasangan warna semantik, tepi dari token `Tactile/Badge`, dan label teks. Nilai berikut mengikuti koleksi **Bento · Warna**.

| Token | Terang | Gelap |
| --- | --- | --- |
| `Canvas` | `#F2F4F7` | `#090B10` |
| `Surface` | `#FFFFFF` | `#151A24` |
| `ActionHover` | `#4338CA` | `#5548DB` |
| `OnAction` | `#FFFFFF` | `#FFFFFF` |
| `Accent` | `#8B5CF6` | `#A78BFA` |
| `Focus` | `#596B9C` | `#AEB9FF` |
| `Selected` | `#EEF2FF` | `#252649` |
| `OnSelected` | `#4338CA` | `#C7D2FE` |
| `Info` | `#0369A1` | `#7DD3FC` |
| `InfoBg` | `#E0F2FE` | `#142C3E` |
| `Success` | `#047857` | `#6EE7B7` |
| `SuccessBg` | `#D1FAE5` | `#12332B` |
| `Glass` | `#FFFFFFF2` | `#121620` |
| `Warning` | `#92400E` | `#FCD34D` |
| `WarningBg` | `#FEF3C7` | `#392B17` |
| `Danger` | `#BE123C` | `#FDA4AF` |
| `DangerBg` | `#FFE4E6` | `#3D202D` |
| `Anchor` | `#171738` | `#1B1F36` |
| `OnAnchor` | `#F1F5F9` | `#F1F5F9` |
| `AnchorMuted` | `#C7D2FE` | `#C7D2FE` |
| `Chart` | `#6366F1` | `#A5B4FC` |
| `ControlBorder` | `#7A899F` | `#65748B` |
| `Elevated` | `#FFFFFF` | `#161B26` |
| `Subtle` | `#F8FAFC` | `#181C25` |
| `Control` | `#EFF2F6` | `#212737` |
| `Border` | `#E2E8F0` | `#343D50` |
| `Text` | `#0F172A` | `#F1F5F9` |
| `Muted` | `#52627A` | `#A6B3C7` |
| `Action` | `#4F46E5` | `#4F46E5` |
| `ActionPressed` | `#3730A3` | `#4338CA` |
| `ControlHover` | `#F6F7FA` | `#282F3E` |
| `ControlPressed` | `#E8ECF3` | `#30394C` |
| `DangerSolid` | `#BE123C` | `#BE123C` |
| `DangerSolidHover` | `#9F1239` | `#A61941` |
| `DangerSolidPressed` | `#881337` | `#881337` |
| `Tactile/Drop` | `#0F172A1F` | `#00000080` |
| `Tactile/Control edge` | `#0F172A14` | `#515D75` |
| `Tactile/Raised control` | `#FFFFFF` | `#242B3B` |
| `Tactile/Badge info edge` | `#0369A124` | `#2B4856` |
| `Tactile/Badge success edge` | `#04785724` | `#254F3E` |
| `Tactile/Badge warning edge` | `#92400E24` | `#56481A` |
| `Tactile/Badge danger edge` | `#BE123C24` | `#56383B` |
| `Tactile/Badge selected edge` | `#4338CA24` | `#444756` |

## Tipografi dan bentuk

- **Plus Jakarta Sans** untuk antarmuka. Gunakan 32 px untuk judul layar, 24 px untuk judul bagian dan judul konten, 18 px untuk judul halaman, 16 px untuk judul panel dan isi formulir, 14 px untuk judul kartu dan label formulir, 13 px untuk kontrol, 12 px untuk keterangan data, serta 10 px untuk label kecil. KPI utama memakai 36 px bobot 500.
- **JetBrains Mono** untuk kode tiket, kode aset, waktu, dan pintasan. Gunakan ikon Lucide dan beri nama aksesibel pada tombol ikon.
- Skala jarak **4, 8, 12, 16, 20, 24, 32, dan 48 px**. Radius **8 px** untuk kontrol dan input, **16 px** untuk panel, **24 px** untuk kontainer besar dan overlay, serta **9999 px** untuk pil. Logo memakai **9 px** (khas). Target sentuh utama **44 px** dan ring fokus keyboard **2 px**.
- Gunakan bayangan lembut dan batas tipis. Panduan gerakan memakai **250 ms** untuk respons kartu dan **300 ms** untuk transisi shell atau tema, dengan `cubic-bezier(0.22, 1, 0.36, 1)`. Hormati preferensi pengurangan gerak.

## Shell responsif

| Area | Pola desain |
| --- | --- |
| Desktop | Grid Bento 12 kolom, dengan kartu lebar untuk tren dan antrean. Sidebar penuh **216 px**, rel ikon **82 px**, dan jarak ke konten **20 px**. Tombol ringkas dan perluas berada sebelum breadcrumb di navbar. Logo Helpdesk tetap terlihat di header rel ikon. |
| Tablet | Acuan **1024 × 768** memakai rel ikon. Susun kartu dalam dua kolom saat isi masih terbaca. |
| Ponsel | Gunakan gutter **16 px** dan susun panel vertikal. Header serta tab tetap terlihat saat konten bergulir. Acuan iPhone 17 memakai viewport **402 × 874**, ruang aman di atas header, dan ruang **40 px** sesudah konten panjang. |

Di Present, **Desktop · Sidebar penuh** dan **Tablet · Rel ikon** menentukan mode awal. Konten mengikuti ukuran viewport dan pilihan sidebar bertahan saat berpindah layar. FigCraft memakai titik masuk alur untuk memilih mode awal.

## Komponen Helpdesk

- Gunakan satu tindakan utama per konteks. Tindakan pendamping memakai outline atau `Control`. Pakai token `Danger` untuk tindakan destruktif dan tampilkan state fokus, nonaktif, atau memuat sesuai konteks.
- Bedakan status, prioritas, approval, dan SLA dengan label dan warna. Ikuti status serta transisi yang ditentukan Ticket Type. [Alur kerja](docs/03-workflows.md)
- Pisahkan filter, tabel, dan paginasi. Pada ponsel, tampilkan daftar tiket sebagai kartu. Tempatkan pesan validasi dekat field dan gunakan toast untuk konfirmasi singkat. [Panduan halaman](docs/07-ui-pages.md)

## Autentikasi

**Desktop · Login** dan **Ponsel · Login** langsung membuka kartu masuk. Kartu memiliki lebar maksimum **400 px**, logo Helpdesk, field email dan kata sandi, tombol **Masuk**, serta pengalih tema di luar kartu. Layar lupa kata sandi, periksa email, dan atur ulang kata sandi memakai pola kartu yang sama. Setelah reset, prototipe kembali ke login dengan konfirmasi. Tombol **Keluar** juga kembali ke login.

Akun demo dan konfirmasi login memakai data simulasi. Kontrol **Daftar**, **Google**, dan **GitHub** menampilkan informasi untuk akun kantor. Implementasi mengikuti kebijakan akun karyawan dan fitur Fortify yang tersedia. [Peran dan izin](docs/05-roles-permissions.md)
