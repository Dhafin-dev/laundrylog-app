# Product Requirements Document (PRD): LaundryLog (Locked v2.0)

> **Status Dokumen:** Terkunci (*Locked Baseline* untuk Desain UI/UX & Eksekusi Fase 1–4)

## 1. Ringkasan Produk & Tujuan
* **Nama Produk:** LaundryLog (Web App / PWA — *QR-First Laundry Operations & Tracking*)
* **Model Eksekusi:** Asset-Light Pilot (bermitra dengan 1–2 laundry eksisting terlebih dahulu) dengan arsitektur *multi-tenant ready*.
* **Latar Belakang Masalah:** Pelanggan laundry (mahasiswa, anak kos, pekerja, dan keluarga sibuk) sering cemas soal kepastian waktu selesai cucian sehingga terus bertanya ke kasir melalui WhatsApp. Di sisi lain, staf laundry kewalahan membalas pesan manual dan enggan memakai sistem kasir yang rumit atau mengharuskan banyak ketikan.
* **Solusi Utama:** Aplikasi web berbasis **QR-First** di mana setiap jenis layanan menghasilkan **1 Struk/Label QR Keranjang mandiri** dengan waktu tunggu (ETA) yang 100% akurat, namun tetap **ditotal dan dibayar sekaligus dalam 1 transaksi pembayaran**. Staf cukup memindai QR atau menekan **1 tombol** (`Diproses` → `Selesai` + catatan rak opsional), dan pelanggan cukup memindai QR untuk memantau cucian secara *real-time* tanpa membuat akun (*zero-login*).
* **Tujuan Bisnis:** Memangkas waktu antrean kasir (<15 detik), menjaga akurasi ETA per jenis cucian, menekan beban tanya-jawab WhatsApp minimal 40%, dan membuka peluang skalabilitas SaaS (*multi-tenant*).

---

## 2. Prinsip Desain & Operasional Kunci (Locked Rules)
1. **1 Layanan = 1 Struk QR Mandiri, Dibayar dalam 1 Total Transaksi (`Invoice`):**
   * Satu struk keranjang (`Order`) hanya memuat **satu jenis layanan** agar tidak bertumpuk dan agar **ETA akurat sesuai durasi layanan masing-masing** (tidak saling menyandera antara layanan cepat seperti *Express* dan layanan lama seperti *Cuci Sepatu*).
   * Jika pelanggan membawa lebih dari satu layanan sekaligus dalam satu kedatangan, sistem mengelompokkannya dalam **1 Transaksi Pembayaran (`Invoice`)** sehingga harga langsung ditotal (*Grand Total*) dan dibayar **1 kali** (Tunai / 1x QRIS), sembari menerbitkan QR Code terpisah untuk masing-masing keranjang layanan.
2. **Hanya 2 Status Pesanan (Eksekusi 1-Klik):**
   * Status hanya terdiri dari **`Diproses`** dan **`Selesai`** (tanpa skenario lompat status bertingkat).
3. **Catatan Singkat Hanya Saat `Selesai` (*Post-Wash / Rack Note*):**
   * Tidak ada input catatan proses cuci di awal transaksi agar antrean kasir super cepat.
   * Kolom catatan singkat (`completion_note`, misal *"Rak B-2 (2 bungkus)"* atau kondisi akhir cucian) **hanya muncul secara opsional setelah staf mengeklik `Selesai`**.
4. **Full QR-First (Tanpa Ketik Kode untuk Pelanggan & Staf):**
   * Setiap kode acak unik (`order_code`, misal `LL-8F4K2A`) dikodekan menjadi QR Code berisi URL langsung menuju `/track/[order_code]`.
   * Pelanggan cukup memindai QR struk (via kamera HP bawaan atau tombol **Scan QR** di Homepage) untuk melihat status & pembayaran.
   * Staf cukup memindai QR label keranjang yang sama (via `/admin/scan` atau kamera HP staf yang sudah login Admin) untuk langsung menekan tombol **`Selesai`** tanpa mengetik kode.
5. **Homepage Publik Bebas Login:**
   * Homepage (`/`) tidak mewajibkan login bagi pengunjung umum. Modal Login hanya muncul ketika tombol **`Login Admin`** diklik oleh staf/pemilik toko.

---

## 3. Target Pengguna (User Personas)
1. **Pelanggan (Mahasiswa, Anak Kos, Pekerja, Keluarga Sibuk):** Menginginkan kepastian ETA per cucian, kemudahan scan QR tanpa ketik kode dan tanpa login, pembayaran 1x sekaligus via QRIS, serta kemudahan pesan antar-jemput.
2. **Staf / Kasir Laundry:** Bekerja di lingkungan fisik yang sibuk; membutuhkan input transaksi kilat (<15–20 detik), pelunasan 1x untuk multi-keranjang, dan penyelesaian cucian 1 klik / 1x scan QR (<5 detik) beserta pencatatan lokasi rak simpan.
3. **Pemilik Laundry / Admin Mitra:** Membutuhkan pencatatan omzet & pembayaran rapi, pantauan KPI *Tracking Engagement* yang akurat, pengaturan harga layanan mandiri, serta brosur QR siap cetak.

---

## 4. Roadmap & Ruang Lingkup Fitur

| Kode | Nama Fitur | Prioritas | Fase | Keterangan Singkat |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | Homepage QR-First & Login Admin Opsional | P0 (Wajib) | Fase 1 | Homepage publik berisi pemindai kamera **Scan QR Nota** (dengan fallback input kode) & tombol **Login Admin** berbasis modal. |
| **F-02** | POS Kasir: 1 Total Bayar, Pisah Struk per Layanan | P0 (Wajib) | Fase 1 | Kasir memilih 1 atau beberapa layanan dalam 1 checkout; sistem menjumlah *Grand Total* untuk 1x bayar dan memecah struk/QR mandiri per layanan dengan ETA akurat masing-masing. |
| **F-03** | Nota Digital, Label QR Keranjang & Cetak Struk | P0 (Wajib) | Fase 1 | Pembuatan QR Code URL unik (`/track/[order_code]`) per layanan yang siap dikirim ke WA atau dicetak (`@media print`) untuk label keranjang. |
| **F-04** | Penyelesaian 1-Klik + Catatan Selesai Opsional | P0 (Wajib) | Fase 1 | Tombol 1-klik `Diproses` → `Selesai` disertai *input/chip* opsional lokasi rak atau keterangan hasil akhir (`completion_note`). |
| **F-05** | Halaman Tracking Publik & Smart Admin Bar | P0 (Wajib) | Fase 1 | Tampilan progres 2 tahap (`Diproses` / `Selesai`), ETA akurat, catatan selesai, navigasi antar-struk dalam 1 invoice, serta *Smart Admin Bar* jika dibuka oleh HP staf yang login. |
| **F-06** | Notifikasi WhatsApp (`wa.me`) | P0 (Wajib) | Fase 1 | Generator tautan `wa.me` terformat `628xx` berisi ringkasan invoice/struk, catatan selesai/rak, dan link tracking di `lib/notifications.ts`. |
| **F-07** | Isolasi Multi-Tenant (Skema & URL) | P1 (Tinggi) | Fase 1 & 4 | Isolasi penuh berbasis `tenant_id` dan dukungan slug toko pada URL publik agar QR cetak tetap valid lintas mitra. |
| **F-08** | Mode Scanner Kamera Staf (`/admin/scan`) | P1 (Tinggi) | Fase 2 | Halaman kamera khusus staf untuk scan QR keranjang beruntun, menampilkan detail struk, tombol besar `Selesai` + catatan rak opsional, & pelunasan. |
| **F-09** | Formulir Antar-Jemput Multi-Tenant (`/pickup`) | P1 (Tinggi) | Fase 3 | Formulir publik cepat (<30 detik) mendukung `?t=[tenant_slug]` dengan konversi 1-klik menjadi transaksi aktif di `/admin`. |
| **F-10** | Pembayaran QRIS Statis (1x Total Invoice) | P2 (Sedang) | Fase 3 | Tampilan QRIS toko dengan nominal *Grand Total Invoice* di halaman tracking saat `unpaid` + tombol konfirmasi bayar via WA ke kasir. |
| **F-11** | Generator Brosur & Stiker QR Siap Cetak | P2 (Sedang) | Fase 3 | Halaman cetak layout A5 & stiker meja kasir berisi QR Code dinamis menuju `/pickup?t=[tenant_slug]`. |
| **F-12** | Dashboard Analitik KPI, Pengaturan Tenant & Platform Admin | P2 (Sedang) | Fase 4 | Laporan *Tracking Engagement*, omzet margin tinggi, *Repeat Order*; `/admin/settings` (*write* khusus `owner`, *read* untuk `staff`); serta `/platform` (`superadmin` untuk CRUD tenant & reset akun Owner). |

---

## 5. Spesifikasi Fungsional & Kriteria Penerimaan (Acceptance Criteria)

### A. Homepage Publik (`/`) & Autentikasi Berbasis Role
1. Pengunjung umum langsung dapat mengakses `/` tanpa paksaan login.
2. Komponen utama menampilkan tombol besar **`Scan QR Nota Saya`** (membuka kamera perangkat untuk memindai QR struk dan otomatis mengarahkan ke `/track/[order_code]`), disertai opsi sekunder lipat/kecil untuk mengetik kode nota manual bila kertas QR rusak.
3. Tombol **`Login Admin`** di header hanya memunculkan **Modal Login** (tombol submit **`Masuk`**) saat diklik. Sistem mengarahkan pengguna secara otomatis berdasarkan `user.role`:
   * **`superadmin`** → diarahkan ke **`/platform`** (kontrol multi-tenant).
   * **`owner` / `staff`** → diarahkan ke **`/admin`** (operasional toko sesuai `tenant_id`).
   * Pada mode MVP tersedia pilihan *1-Click Demo Login* per peran (`Demo Staff`, `Demo Owner`, `Demo Superadmin`).

### B. Modul Kasir & Checkout (`/admin`)
1. Staf mengisi Nomor WhatsApp pelanggan (`08xx` otomatis dinormalisasi ke `628xx` dan melakukan *auto-lookup* nama pelanggan lama dari tabel `customers`) dan Nama Pelanggan.
2. Staf memilih layanan beserta berat desimal (`kg`, misal `2.5`) atau jumlah (`pcs`).
   * **Tanpa catatan awal:** Tidak ada kolom catatan cuci saat input pesanan masuk.
   * **Jika pelanggan membawa >1 layanan sekaligus:** Staf dapat menambahkan layanan kedua/ketiga ke dalam daftar **Transaksi Pembayaran (`Invoice`)** yang sama (serta opsi biaya ongkir antar-jemput jika ada).
   * Sistem langsung menghitung **Grand Total gabungan** untuk dibayar **1 kali** (`Belum Lunas` atau `Lunas` via `Tunai`/`QRIS`/`Transfer`).
3. Saat tombol simpan ditekan, sistem membuat **1 `Invoice`** pembayaran dan menerbitkan **Struk Keranjang (`Order`) terpisah untuk setiap layanan**, masing-masing memiliki:
   * `order_code` & QR Code unik sendiri (`/track/[order_code]`).
   * **ETA akurat masing-masing** (`waktu_masuk + estimated_hours` layanan terkait, tanpa mengambil durasi terlama lintas struk).
   * Status awal `Diproses`.
4. **Penyelesaian 1-Klik & Catatan Selesai Opsional:**
   * Saat cucian sebuah keranjang beres, staf mengeklik tombol **`✓ Tandai Selesai`** pada kartu struk tersebut.
   * Status berubah menjadi `Selesai` (tercatat di `status_logs`) dan staf diberi *popover/inline input* **opsional** untuk mengisi **Catatan Selesai (`completion_note`)** — contoh: *chip* cepat `[Rak A]` `[Rak B]` `[Rak Sepatu]` atau teks singkat *"2 bungkus, noda saku samar"* — yang dapat langsung disimpan atau dilewati dalam 1 ketukan.
5. **Pelunasan 1-Klik:** Menekan **`Tandai Lunas`** pada transaksi otomatis melunasi seluruh struk keranjang yang bernaung di bawah `Invoice` yang sama.

### C. Modul Tracking QR & Smart Admin Action (`/track/[kode_order]`)
1. Diakses langsung tanpa login ketika QR Code dipindai atau link WA diklik.
2. Menampilkan status 2 tahap yang tegas (`Diproses` → `Selesai`), **ETA spesifik struk tersebut**, rincian layanan (*snapshot* nama, harga satuan, berat/jumlah, subtotal), serta **Catatan Selesai / Lokasi Rak (`completion_note`)** apabila status sudah `Selesai`.
3. **Keterhubungan Satu Transaksi (`Invoice`):** Jika dalam 1 transaksi pembayaran pelanggan memiliki lebih dari 1 struk keranjang (misal Struk 1: *Express* [Selesai], Struk 2: *Cuci Sepatu* [Diproses]), halaman menampilkan tautan tab ringkas untuk berpindah melihat struk pasangannya serta menampilkan **Grand Total gabungan** dan status pembayaran (`Lunas` / `Belum Lunas`).
4. **Smart Admin Action Bar (Zero-Typing bagi Staf/Owner):** Jika halaman `/track/[kode_order]` dibuka dari perangkat staf atau owner toko (`role in ['owner', 'staff']` dengan `tenant_id` cocok) yang memiliki sesi login aktif, bagian atas layar otomatis memunculkan panel aksi cepat (**`✓ Tandai Selesai`**, **`Tandai Lunas`**, **`WA`**). Sesi `superadmin` dan sesi admin toko tersebut tidak dihitung ke metrik `tracking_views` pelanggan.
5. **Akurasi Metrik `tracking_views`:** Kunjungan dicatat via *client-side trigger* (`POST /api/track/[kode_order]/view`) yang mengabaikan *bot/crawler* (seperti *link preview* WhatsApp), mengabaikan sesi admin aktif, dan melakukan deduplikasi per sesi perangkat.

### D. Modul Notifikasi WhatsApp (`lib/notifications.ts`)
1. Menyediakan tombol **"Kirim Notif WA"** saat transaksi dibuat (`Diproses` — memuat daftar link tracking struk & Grand Total) maupun saat sebuah struk selesai (`Selesai` — memuat info siap ambil beserta `completion_note` lokasi rak bila ada).
2. Seluruh fungsi generator pesan terisolasi di `lib/notifications.ts` agar siap diintegrasikan dengan WhatsApp Gateway/Webhook.

### E. Modul Antar-Jemput, QRIS & Brosur (`/pickup` & `/promo-print` — Fase 3)
1. Formulir `/pickup?t=[tenant_slug]` (*fallback* ke tenant default) selesai diisi <30 detik, menonjolkan badge **"Rekomendasi"** pada layanan bermargin tinggi (*Express*, *Cuci Sepatu*, *Setrika Saja*), dan dapat dikonversi 1 klik di `/admin` menjadi transaksi aktif.
2. Jika `Invoice` berstatus `unpaid`, halaman `/track/[kode_order]` menampilkan QRIS Statis toko beserta nominal **Grand Total Invoice** dan tombol **"Saya Sudah Bayar (Konfirmasi WA)"**.
3. Halaman `/promo-print` mencetak brosur A5 dan stiker kasir (`@media print`) dengan QR Code dinamis menuju `/pickup?t=[tenant_slug]`.

---

## 6. Arsitektur Teknis & Skema Database (Locked Schema)
* **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM.
* **Database:** SQLite (MVP lokal) → kompatibel penuh ke PostgreSQL / Supabase.
* **Konvensi Tipe Data:** Seluruh nominal Rupiah menggunakan **`Int`**; kuantitas layanan menggunakan **`Float`** (mendukung berat desimal seperti `2.5` kg).
* **Entitas Database Utama:**
  * `tenants`: `id`, `name`, `slug` (unique — hanya dapat diubah oleh `superadmin`), `whatsapp_number` (`628xx`), `address`, `qris_image_url` (nullable), `is_active` (`Boolean`, default `true` untuk soft-suspend oleh `superadmin`), `created_at`
  * `users`: `id`, `tenant_id` (`String?`, nullable — wajib `null` untuk `superadmin`, wajib terisi untuk `owner` & `staff`), `name`, `email` (unique), `password_hash`, `role` (`superadmin`, `owner`, `staff`), `created_at`
  * `audit_logs`: `id`, `tenant_id` (nullable), `actor_user_id`, `action` (misal `UPDATE_STORE_SETTINGS`, `CREATE_TENANT`, `RESET_OWNER_PASSWORD`), `details` (nullable), `created_at`
  * `customers`: `id`, `tenant_id`, `name`, `phone` (`628xx`), `address_note` (nullable), `created_at` — `@@unique([tenant_id, phone])`
  * `services`: `id`, `tenant_id`, `name`, `category` (`kiloan`, `satuan`, `express`, `setrika`, `sepatu`), `unit` (`kg`, `pcs`), `price` (`Int`), `estimated_hours` (`Int`), `is_active` (`Boolean`, default `true`)
  * `invoices` *(Grup Pembayaran Satu Transaksi)*: `id`, `tenant_id`, `invoice_code` (unique, misal `INV-8F4K2A`), `customer_id`, `delivery_fee` (`Int`, default `0` untuk ongkir antar-jemput), `grand_total` (`Int` — total seluruh `orders.subtotal` + `delivery_fee`), `payment_status` (`unpaid`, `paid`), `payment_method` (`cash`, `qris`, `transfer` — nullable), `is_pickup` (`Boolean`, default `false`), `created_at`, `paid_at` (nullable)
  * `orders` *(Struk Keranjang Mandiri — 1 Layanan = 1 QR Code)*:
    * `id`, `tenant_id`, `invoice_id` (relasi ke `invoices`), `customer_id`, `order_code` (unique, misal `LL-8F4K2A` — dikodekan ke QR `/track/[order_code]`)
    * `service_id`, `service_name` (*snapshot*), `unit_price` (`Int` *snapshot*), `unit` (*snapshot* `kg`/`pcs`), `quantity` (`Float`), `subtotal` (`Int`)
    * `current_status` (`Diproses`, `Selesai`)
    * `completion_note` (`String`, nullable — **hanya diisi opsional saat/setelah status `Selesai`**)
    * `eta_at` (`DateTime` — kalkulasi akurat dari `estimated_hours` layanan ini saja)
    * `tracking_views` (`Int`, default `0`), `created_at`, `completed_at` (nullable), `updated_at`
  * `status_logs`: `id`, `order_id`, `status` (`Diproses`, `Selesai`), `note` (nullable), `updated_by` (nullable), `created_at`
  * `pickup_requests`: `id`, `tenant_id`, `customer_name`, `phone` (`628xx`), `address`, `service_id` (nullable), `scheduled_slot`, `status` (`pending`, `picked_up`, `converted`, `cancelled`), `converted_invoice_id` (nullable, unique relasi ke `invoices`), `created_at`

---

## 7. Kebutuhan Non-Fungsional (NFR)
* **Kecepatan Meja Kasir:** Input pesanan 1 layanan tuntas <15 detik (tanpa kolom catatan awal); penyelesaian pesanan `Diproses` → `Selesai` tuntas <5 detik via 1 klik atau scan QR.
* **Pengalaman QR-First:** Seluruh QR Code menggunakan koreksi error tinggi (*Error Correction Level M/Q*) dan kontras tajam agar terbaca kamera ponsel kelas menengah dalam <1 detik, baik di layar maupun kertas struk thermal 58mm.
* **Aksesibilitas Tanpa Friksi:** Pengunjung umum tidak pernah diwajibkan login pada `/`, `/track/[kode_order]`, maupun `/pickup`.
* **Keamanan Dasar:** Rute `/platform/*` dan `/api/platform/*` hanya dapat diakses oleh `superadmin` (tanpa akses PII pelanggan toko); rute `/admin/*` dan aksi mutasi staf dilindungi sesi autentikasi per `tenant_id` (di mana `staff` hanya memiliki akses *read-only* pada `/admin/settings` dan mutasi `/api/admin/settings/*` dibatasi khusus `owner`); nomor telepon pelanggan pada halaman publik `/track/[kode_order]` disamarkan sebagian (misal `62812****890`).

---

## 8. Metrik Keberhasilan (KPI Pilot 30 Hari)
1. **Tracking Engagement (Non-Bot):** Minimal 50% dari total struk pesanan memiliki `tracking_views >= 1` dari kunjungan nyata pelanggan.
2. **Efisiensi Operasional & Ketepatan ETA:** Rata-rata waktu staf menandai `Selesai` via klik/scan QR di bawah 5 detik, dengan penurunan pesan WhatsApp tanya status minimal 40%.
3. **Adopsi Layanan Margin Tinggi:** Layanan *Express*, *Cuci Sepatu*, dan *Setrika Saja* menyumbang minimal 25% dari total nilai omzet (`grand_total`) bulanan mitra.
4. **Retensi (Repeat Order):** Minimal 30% pelanggan unik (`customers` per `tenant_id` + `phone`) bertransaksi kembali dalam periode 30 hari.
