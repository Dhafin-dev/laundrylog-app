# User Story Scenarios & UI Blueprint: LaundryLog (Locked v2.0)

Dokumen ini mengunci alur cerita pengguna (*End-to-End User Story*), skenario interaksi **QR-First**, serta daftar halaman & tombol untuk acuan pembuatan desain UI/UX sebelum eksekusi kode dimulai.

---

## 1. Profil Aktor Utama
* **Rina (Pelanggan):** Mahasiswi kos yang sibuk, ingin kepastian kapan cucian selesai, enggan mengetik kode panjang, dan tidak mau membuat akun/login.
* **Budi (Staf / Kasir Laundry):** Mengurus meja kasir sekaligus mencuci & menyetrika; membutuhkan input kilat, 1x bayar untuk semua cucian pelanggan, dan 1x scan/klik saat cucian beres.
* **Pak Hendra (Owner Mitra):** Pemilik *LaundryLog Kampus* yang memantau omzet, akurasi pemakaian QR tracking, dan harga layanan toko.

---

## 2. Skenario Utama (Locked): Pelanggan Datang ke Toko (Awal hingga Selesai)

### Tahap 1 — Kasir Membuka Sistem (Login Opsional dari Homepage)
1. **Budi (Kasir)** membuka web LaundryLog (`/`). Halaman utama tampil bersih untuk publik tanpa penghalang login.
2. Budi mengeklik tombol **`Login Admin`** di pojok kanan atas → muncul **Modal Login** → Budi masuk (atau klik *Akun Demo 1-Klik*) → diarahkan ke dashboard kasir **`/admin`**.

### Tahap 2 — Penerimaan Cucian: Pisah Struk per Layanan, Total Bayar Sekaligus (< 15 Detik)
1. **Rina (Pelanggan)** datang membawa **pakaian Express (`2.5 kg`)** yang butuh cepat selesai sore ini, sekaligus **sepasang sepatu kanvas (`1 pasang`)** yang butuh 3 hari cuci kering.
2. Di panel kiri `/admin`, **Budi** memasukkan data tanpa terhambat kolom catatan cuci:
   * Ketik No WA `081234567890` → sistem menormalisasi ke `6281234567890` (jika Rina pelanggan lama, nama *"Rina"* otomatis terisi).
   * Pilih layanan 1: **Express 6 Jam** → berat `2.5` kg (Rp25.000).
   * Klik **`+ Tambah Layanan (Struk Terpisah)`** dalam sesi transaksi yang sama → pilih layanan 2: **Cuci Sepatu 72 Jam** → jumlah `1` pasang (Rp30.000).
   * **Pembayaran Satu Transaksi (`Invoice`):** Layar langsung menampilkan **Grand Total = Rp55.000**.
     * *Opsi Bayar Langsung:* Jika Rina langsung bayar di tempat, Budi pilih **`Lunas`** (`Tunai` / `QRIS`) → 1x bayar Rp55.000 langsung melunasi kedua struk.
     * *Opsi Bayar Nanti:* Jika Rina ingin bayar nanti, Budi biarkan di **`Belum Lunas`**.
3. Budi klik **`Simpan & Terbitkan QR`**.

### Tahap 3 — Terbit QR Code Mandiri per Keranjang (ETA Akurat & Tidak Bertumpuk)
1. Sistem menyimpan **1 Invoice (`INV-9012`)** senilai Rp55.000 dan otomatis memecahnya menjadi **2 Struk Keranjang ber-QR unik**:
   * **Struk 1 (`LL-8F4K2A`):** *Express 2.5 kg* — Status: **`Diproses`** — **ETA Akurat: Hari ini, 16.00 WIB (+6 jam)**.
   * **Struk 2 (`LL-9B2M1X`):** *Cuci Sepatu 1 pcs* — Status: **`Diproses`** — **ETA Akurat: Kamis, 10.00 WIB (+72 jam)**.
2. Pada **Modal Nota & Label QR** yang muncul:
   * Budi klik **`Cetak Label QR`** → menempelkan label QR `LL-8F4K2A` di keranjang baju Express dan label QR `LL-9B2M1X` di rak sepatu.
   * Budi klik **`Kirim Nota ke WhatsApp`** → Rina menerima ringkasan Grand Total Rp55.000 beserta tautan/QR pelacakan.

### Tahap 4 — Pelanggan Memantau via Scan QR (Tanpa Ketik Kode & Tanpa Login)
1. Siang harinya, **Rina** ingin mengecek apakah baju Express-nya sudah selesai:
   * Rina cukup **mengarahkan kamera HP ke QR kertas struk** (atau membuka `/` lalu menekan tombol besar **`📷 Scan QR Nota Saya`**, atau klik link dari chat WA).
2. Terbuka halaman **`/track/LL-8F4K2A`**:
   * Terlihat status 2 tahap: **`[● Diproses] ─── [○ Selesai]`** khusus untuk *Express 2.5 kg* dengan ETA pukul 16.00 WIB.
   * Di bagian atas/bawah kartu, terlihat pula chip struk pasangannya dalam 1 transaksi: *Cuci Sepatu (`LL-9B2M1X` — Diproses, Kamis 10.00)* beserta status pembayaran gabungan **Rp55.000**.
   * Sistem mencatat `tracking_views + 1` secara akurat (bot preview WhatsApp dan sesi admin tidak dihitung).

### Tahap 5 — Cucian Beres: Staf Scan QR Keranjang → Klik `Selesai` + Catatan Rak Opsional (< 5 Detik)
1. Pukul 15.30 WIB, baju Express Rina sudah selesai disetrika, dikemas menjadi 1 bungkus, dan ditaruh di **Rak A-2** (sementara sepatunya masih dijemur).
2. **Budi** tidak perlu mengetik atau mencari kode di komputer:
   * Budi memindai QR Code pada keranjang `LL-8F4K2A` menggunakan HP staf (melalui halaman `/admin/scan` atau kamera bawaan HP yang langsung memunculkan **Smart Admin Bar** di `/track/LL-8F4K2A`), *atau* langsung klik di layar kasir `/admin`.
   * Budi menekan tombol besar **`✓ Tandai Selesai`**.
   * Muncul kotak kecil **Catatan Selesai *(Opsional)*** → Budi mengetuk chip cepat **`[Rak A]`** atau mengetik singkat *"Rak A-2 (1 bungkus)"* → klik **`Simpan`** (atau lewati jika tanpa catatan).
   * Budi klik **`Kirim Notif WA`** → Rina mendapat pesan bahwa *Express (`LL-8F4K2A`)* sudah **Selesai** dan siap diambil!
3. Perhatikan keunggulannya: Struk *Express* Rina kini berstatus **`Selesai`** (lengkap dengan info *"Rak A-2"*), sedangkan struk *Cuci Sepatu* (`LL-9B2M1X`) tetap berstatus **`Diproses`** dengan waktu tunggu yang tetap akurat!

### Tahap 6 — Pelunasan 1 Transaksi & Pengambilan
1. Saat Rina membuka kembali `/track/LL-8F4K2A`, indikator sudah hijau penuh **`[✓ Selesai]`** disertai keterangan: *"Catatan Selesai: Rak A-2 (1 bungkus)"*.
2. Jika status invoice Rp55.000 tadi masih `Belum Lunas`:
   * Rina dapat langsung membayar di kasir (Budi klik **`Tandai Lunas`** 1x dan kedua struk langsung berubah menjadi **`Lunas`**), **atau** pada Fase 3 Rina scan **QRIS Statis Toko** senilai Grand Total Rp55.000 di halaman tracking lalu klik **`Saya Sudah Bayar (Konfirmasi WA)`**.
3. Kasir melihat info *"Rak A-2"* di layar/QR, mengambil bungkusan dengan cepat tanpa bongkar rak, dan menyerahkannya ke Rina.

---

## 3. Skenario Tambahan (Fase 3 & Fase 4)
* **Jemput Cucian Kos via Scan Brosur (`/promo-print` → `/pickup?t=laundrylog-kampus`):**
  Pak Hendra mencetak brosur A5 ber-QR Code dari `/promo-print` dan menempelkannya di kos. Rina scan QR brosur → terbuka `/pickup?t=laundrylog-kampus` → isi form <30 detik & pilih layanan berlabel *"Rekomendasi"* → masuk ke tab **Antrean Jemput** di `/admin` → Budi konversi 1 klik menjadi transaksi aktif setelah cucian ditimbang.
* **Analitik & Pengaturan Owner (`/admin/analytics` & `/admin/settings`):**
  Pak Hendra memantau persentase *Tracking Engagement*, porsi omzet layanan margin tinggi (*Express, Sepatu, Setrika*), persentase *Repeat Order*, serta memperbarui harga/QRIS toko tanpa mengubah nominal struk transaksi lama.

---

## 4. Daftar *User Stories* Terkunci

| Kode | Peran | User Story | Fase |
| :--- | :--- | :--- | :--- |
| **US-01** | Pelanggan | Sebagai pelanggan, saya ingin memindai QR struk (via kamera HP atau tombol **Scan QR** di Homepage) tanpa login dan tanpa ketik kode, agar saya langsung melihat status cucian saya. | Fase 1 |
| **US-02** | Staf / Owner / Superadmin | Sebagai pengguna internal, saya ingin login melalui tombol **Login Admin** di pojok Homepage (tombol **Masuk**) dan diarahkan otomatis sesuai role (`superadmin` → `/platform`, `owner`/`staff` → `/admin`), agar pengunjung umum tidak pernah terhadang halaman login. | Fase 1 |
| **US-03** | Staf Kasir | Sebagai kasir, saya ingin setiap layanan yang dipilih pelanggan otomatis menjadi struk/QR terpisah namun harganya langsung ditotal dalam 1 pembayaran (`Invoice`), agar ETA tiap cucian akurat dan pelanggan cukup bayar 1 kali. | Fase 1 |
| **US-04** | Staf Kasir | Sebagai kasir, saya tidak ingin diganggu kolom catatan saat input pesanan masuk, dan hanya mengisi catatan singkat opsional (seperti nomor rak) **setelah mengeklik `Selesai`**, agar antrean awal cepat dan pengambilan barang rapi. | Fase 1 |
| **US-05** | Staf Laundry | Sebagai staf bagian cuci/setrika, saya ingin memindai QR pada keranjang cucian dan langsung menekan 1 tombol besar **`✓ Tandai Selesai`** tanpa mengetik kode order, agar pembaruan status selesai <5 detik. | Fase 1 & 2 |
| **US-06** | Pelanggan | Sebagai anak kos, saya ingin memindai QR brosur untuk memesan jemput cucian <30 detik dan membayar Grand Total tagihan via QRIS di halaman tracking dengan konfirmasi WA 1-klik. | Fase 3 |
| **US-07** | Owner & Staf | Sebagai pemilik laundry (`owner`), saya ingin mengatur harga, QRIS, dan profil toko di `/admin/settings` sementara `staff` hanya dapat melihat (*read-only*) halaman `/admin/settings` dan `/admin/analytics`, agar operasional transparan tanpa risiko perubahan harga sepihak. | `/admin/analytics`, `/admin/settings` |
| **US-08** | Platform Admin (`superadmin`) | Sebagai pemilik platform LaundryLog, saya ingin mengelola seluruh mitra laundry (CRUD tenant, suspend `is_active`, membuat/reset akun Owner, dan melihat metrik agregat non-PII) di `/platform`, agar bisnis multi-tenant terkelola tanpa mencampuri data pelanggan toko. | `/platform` |

---

## 5. Peta Halaman & Inventaris Tombol untuk Desain UI (MVP Fase 1)

1. **Homepage Publik (`/`)**
   * **Elemen Utama:** Header brand + tombol **`Login Admin`**; Hero Card dengan tombol utama besar **`📷 Scan QR Nota Saya`** (buka kamera pemindai QR); akordeon/kolom kecil *"Masukkan kode nota manual"* (`LL-XXXXXX` + tombol **`Cek Nota`**); ringkasan katalog harga & tombol **`Hubungi WA Laundry`**.
2. **Modal Login Admin (di atas `/`)**
   * **Elemen Utama:** Input Email & Password, tombol **`Masuk`** (redirect otomatis: `superadmin` → `/platform`, `owner`/`staff` → `/admin`), pilihan demo per peran (**`Demo Staff`**, **`Demo Owner`**, **`Demo Superadmin`**), dan tombol **`Tutup (×)`**.
3. **Dashboard Kasir (`/admin`)**
   * **Panel Kiri (Checkout Cepat):** Input No WA (*auto-lookup* pelanggan lama) & Nama; pemilih layanan + berat/jumlah desimal; tombol **`+ Tambah Layanan (Beda Struk, Satu Bayar)`**; toggle `Antar-Jemput` (+ ongkir opsional); ringkasan daftar struk yang akan terbit beserta **ETA akurat per struk** dan **Grand Total Gabungan**; toggle **`Belum Lunas` / `Lunas`** (`Tunai`/`QRIS`/`Transfer`); tombol utama **`Simpan & Buat QR`** + **`Reset`**. *(Tanpa kolom catatan awal).*
   * **Panel Kanan (Daftar Struk Keranjang & Invoice):** Kartu ringkasan harian (*Diproses*, *Selesai*, *Belum Lunas*); Kartu Struk menampilkan `order_code`, nama & WA pelanggan, 1 jenis layanan & berat, ETA spesifik, badge bayar Invoice, indikator `👁 dilihat`, serta tombol:
     * **`✓ Tandai Selesai`** *(memunculkan popover mini opsional: chip `[Rak A]` `[Rak B]` / input catatan singkat → tombol **`Simpan Selesai`**)*
     * **`Tandai Lunas`** *(melunasi Invoice gabungan dalam 1 klik)*
     * **`Kirim WA`**
     * **`Lihat / Cetak QR`**
4. **Modal Nota Digital & Label QR Keranjang (`/admin`)**
   * **Elemen Utama:** Ringkasan **Grand Total Invoice** + kartu QR Code terpisah untuk tiap layanan dalam transaksi tersebut (lengkap dengan ETA masing-masing); tombol **`Cetak Label QR / Struk`**, **`Kirim ke WhatsApp`**, **`Salin Link`**, dan **`Tutup`**.
5. **Halaman Tracking Publik + Smart Admin Bar (`/track/[kode_order]`)**
   * **Tampilan Pelanggan:** Header toko & kode struk; **2-Step Status (`Diproses` → `Selesai`)**; ETA akurat layanan ini; kotak **Catatan Selesai / Lokasi Rak** *(tampil jika status `Selesai` dan ada catatan)*; rincian biaya layanan + tab struk lain jika dalam 1 Invoice terdapat >1 layanan + **Grand Total Invoice**; tombol **`Tanya Admin via WhatsApp`** & **`📷 Scan QR Lain`**.
   * **Smart Admin Bar *(Hanya muncul otomatis jika dibuka oleh HP Staf yang sedang login)*:** Bar melayang di bagian atas berisi **`✓ Tandai Selesai (+ Catatan Rak)`**, **`Tandai Lunas`**, dan **`Kirim WA`**.
