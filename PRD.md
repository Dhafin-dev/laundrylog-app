# Product Requirements Document (PRD): LaundryLog

## 1. Ringkasan Produk & Tujuan
* **Nama Produk:** LaundryLog (Web App / PWA)
* **Model Eksekusi:** Asset-Light Pilot (bermitra dengan 1–2 laundry eksisting terlebih dahulu) dengan arsitektur *multi-tenant ready*.
* **Latar Belakang Masalah:** Pelanggan laundry (mahasiswa, anak kos, pekerja, dan keluarga sibuk) sering merasa khawatir soal kepastian waktu selesai cucian sehingga terus bertanya ke kasir melalui WhatsApp. Di sisi lain, staf laundry kewalahan membalas pesan manual dan enggan memakai sistem kasir yang rumit di sela pekerjaan fisik.
* **Solusi:** Aplikasi web berbasis QR Code yang memungkinkan staf mencatat pesanan cepat dan memperbarui status cucian hanya dalam **1 klik** (`Diproses` → `Selesai`), sementara pelanggan dapat memantau status cucian, rincian tagihan, dan pembayaran QRIS secara *real-time* tanpa perlu mengunduh aplikasi atau membuat akun (*zero-login*).
* **Tujuan Bisnis:** Meningkatkan efisiensi operasional staf, menekan beban tanya-jawab kasir di WhatsApp, memvalidasi model bisnis secara *asset-light*, dan membuka peluang skalabilitas SaaS (*multi-tenant*).

---

## 2. Target Pengguna (User Personas)
1. **Pelanggan (Mahasiswa, Anak Kos, Pekerja, Keluarga Sibuk):** Membutuhkan kepastian estimasi waktu selesai (ETA), kejelasan apakah cucian masih diproses atau sudah selesai, kemudahan pesan antar-jemput, pembayaran praktis via QRIS, serta akses instan tanpa login.
2. **Staf / Kasir Laundry:** Bekerja di lingkungan sibuk; membutuhkan antarmuka input yang sangat cepat (<20 detik) dan pembaruan status sesederhana mungkin hanya 1 klik (<5 detik) tanpa tahapan berbelit.
3. **Pemilik Laundry / Admin Mitra:** Membutuhkan pencatatan pesanan dan pembayaran yang rapi, pantauan KPI performa layanan secara akurat, pengelolaan harga toko, serta materi promosi siap cetak untuk menarik pelanggan kos.

---

## 3. Roadmap & Ruang Lingkup Fitur

| Kode | Nama Fitur | Prioritas | Fase | Keterangan Singkat |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | Homepage Publik & Login Admin Opsional | P0 (Wajib) | Fase 1 | Homepage bebas diakses publik (cek kode order & akses antar-jemput) tanpa paksaan login; form login hanya muncul saat tombol **Login Admin** diklik. |
| **F-02** | POS Kasir & Katalog Layanan | P0 (Wajib) | Fase 1 | Input pesanan kiloan (desimal), satuan, express, setrika saja, cuci sepatu, dan antar-jemput dengan *auto-lookup* pelanggan & hitung ETA otomatis. |
| **F-03** | Nota Digital, Label Cetak & QR Code Unik | P0 (Wajib) | Fase 1 | Pembuatan kode order unik acak (`LL-XXXXXX`) beserta QR Code yang siap dikirim ke WA atau dicetak (`@media print`) untuk ditempel di keranjang. |
| **F-04** | Halaman Tracking Publik (Zero-Login) | P0 (Wajib) | Fase 1 | Tampilan progres 2 tahap (`Diproses` / `Selesai`), rincian biaya *snapshot*, ETA, dan pencatatan *view* akurat anti-bot melalui `/track/[kode_order]`. |
| **F-05** | Notifikasi WhatsApp (`wa.me`) | P0 (Wajib) | Fase 1 | Generator tautan `wa.me` terformat `628xx` berisi ringkasan nota dan tautan tracking; arsitektur siap sambung ke WhatsApp Gateway/webhook. |
| **F-06** | Isolasi Multi-Tenant (Skema & URL) | P1 (Tinggi) | Fase 1 & 4 | Setiap data terikat pada `tenant_id` dan halaman publik mendukung parameter/slug toko agar siap dipakai banyak mitra laundry tanpa merusak QR cetak. |
| **F-07** | Update Status 1-Klik & Scan QR Keranjang | P1 (Tinggi) | Fase 1 & 2 | Penyelesaian pesanan 1 klik (`Diproses` → `Selesai`) di dashboard kasir dan melalui mode pemindai kamera ponsel staf (`/admin/scan`). |
| **F-08** | Formulir Antar-Jemput Pelanggan | P1 (Tinggi) | Fase 3 | Formulir publik cepat (<30 detik) mendukung slug tenant bagi anak kos/pekerja untuk menjadwalkan penjemputan cucian dan memilih layanan. |
| **F-09** | Pembayaran QRIS Statis & Konfirmasi WA | P2 (Sedang) | Fase 3 | Tampilan gambar QRIS toko di halaman tracking saat `unpaid` lengkap dengan tombol konfirmasi bayar via WA ke kasir & tombol Tandai Lunas di `/admin`. |
| **F-10** | Generator Brosur & Stiker QR Siap Cetak | P2 (Sedang) | Fase 3 | Halaman cetak layout A5/stiker meja kasir berisi QR Code dinamis menuju halaman pemesanan antar-jemput milik tenant terkait. |

---

## 4. Spesifikasi Fungsional & Kriteria Penerimaan (Acceptance Criteria)

### A. Homepage Publik (`/`) & Autentikasi Admin Opsional
1. Setiap pengunjung dapat langsung membuka homepage (`/`) tanpa harus melewati layar login. Homepage menyediakan kolom pencarian cepat kode nota (`LL-XXXXXX`) menuju halaman tracking serta pintasan ke layanan antar-jemput.
2. Pada header homepage tersedia tombol **"Login Admin"**. Modal atau formulir login hanya muncul ketika admin/staf mengeklik tombol tersebut.
3. Rute `/admin/*` dilindungi sesi autentikasi staf per `tenant_id` (dilengkapi opsi kredensial demo siap pakai pada lingkungan MVP untuk memudahkan pengujian).

### B. Modul Kasir & Pembaruan Status (`/admin`)
1. Staf dapat membuat pesanan baru dalam <20 detik dengan mengisi nomor WhatsApp (otomatis dinormalisasi dari `08xx` ke `628xx` dan melakukan *auto-complete* nama pelanggan lama jika sudah terdaftar di `customers`), jenis layanan (mendukung multi-item), berat desimal (`kg`, misal `2.5`) atau jumlah (`pcs`/`trip`), catatan khusus (`notes`), dan opsi antar-jemput.
2. Sistem otomatis menghitung total biaya dan menentukan **Estimasi Waktu Selesai (ETA)** berdasarkan **durasi layanan terlama (`MAX(estimated_hours)`)** dari seluruh item dalam satu transaksi (misal Reguler 48 jam + Sepatu 72 jam → ETA +72 jam), disertai opsi ubah ETA manual oleh kasir bila diperlukan.
3. Status pesanan hanya terdiri dari **dua status** demi kemudahan operator:
   * **`Diproses`**: Status awal otomatis saat pesanan dibuat.
   * **`Selesai`**: Diubah dari `Diproses` hanya dengan **1 klik tombol** di daftar pesanan atau melalui **Scan QR Keranjang** (tanpa skenario lompat status bertingkat).
4. Setiap pembuatan pesanan dan perubahan status menjadi `Selesai` otomatis tercatat beserta waktu pembaruannya (*timestamp*) dan identitas pengubah di tabel `status_logs`.
5. Tersedia Modal Nota Digital berisi QR Code unik menuju `/track/[order_code]` yang bisa langsung dikirim via WA atau dicetak sebagai struk/label keranjang (`@media print`).

### C. Modul Tracking Pelanggan (`/track/[kode_order]`)
1. Dapat diakses langsung melalui peramban ponsel tanpa login atau pendaftaran akun (*zero-login*).
2. Menampilkan indikator progres 2 tahap yang tegas (`Diproses` → `Selesai`), estimasi tanggal dan jam selesai (ETA), rincian item berdasarkan *snapshot* harga saat transaksi, catatan pesanan, total harga, serta status pembayaran (`Belum Lunas` / `Lunas`).
3. Jika `payment_status` masih `unpaid`, halaman menampilkan bagian **Pembayaran QRIS Statis** milik toko beserta tombol **"Saya Sudah Bayar (Konfirmasi WA)"** yang membuka chat WhatsApp ke kasir dengan format konfirmasi kode order otomatis.
4. Menyediakan tombol bantuan (*Customer Support*) yang langsung mengarah ke WhatsApp admin toko.
5. **Akurasi Pencatatan `tracking_views`:** Kunjungan halaman dicatat melalui *client-side trigger* (`POST /api/track/[kode_order]/view`) yang mengabaikan *bot/crawler* (termasuk bot *link preview* WhatsApp), mengabaikan sesi admin/staf toko yang sedang login, dan melakukan deduplikasi per sesi perangkat agar metrik KPI tidak mengalami inflasi palsu.

### D. Modul Notifikasi WhatsApp (`lib/notifications.ts`)
1. Saat pesanan baru dibuat (`Diproses`) atau saat status diubah menjadi `Selesai`, sistem menyediakan tombol **"Kirim Notif WA"** yang membuka pesan siap kirim (`wa.me/628...`) berisi nama pelanggan, kode nota, status terbaru, ETA, status tagihan, dan tautan tracking.
2. Seluruh logika penyusunan pesan dan tautan dipisahkan dalam satu *service layer* (`lib/notifications.ts`) agar mudah diganti dengan API WhatsApp Gateway otomatis pada fase lanjutan.

### E. Modul Antar-Jemput & Promosi Multi-Tenant (`/pickup` & `/promo-print`)
1. URL halaman `/pickup` mendukung identitas tenant (misal `/pickup?t=[tenant_slug]` dengan *fallback* otomatis ke tenant utama saat masa pilot), sehingga QR Code yang tercetak di brosur fisik tetap valid saat jumlah mitra toko bertambah.
2. Pelanggan dapat mengisi formulir penjemputan (nama, nomor WA, alamat kos/rumah, slot waktu jemput, catatan, dan pilihan layanan dengan badge rekomendasi pada paket bermargin tinggi: *Express*, *Cuci Sepatu*, *Setrika Saja*) dalam waktu kurang dari 30 detik.
3. Permintaan antar-jemput langsung masuk ke tab "Antrean Jemput" di dashboard `/admin` dan dapat dikonversi staf menjadi pesanan aktif (`Diproses`) dalam **1 klik** tanpa mengetik ulang data pelanggan maupun layanan pilihan.
4. Halaman `/promo-print` merender desain brosur A5 dan stiker meja kasir yang bersih dan siap cetak (*print to PDF* / `@media print`), memuat QR Code otomatis yang mengarah ke URL `/pickup?t=[tenant_slug]` milik tenant terkait.

---

## 5. Arsitektur Teknis & Skema Database
* **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM.
* **Database:** SQLite untuk pengembangan lokal & MVP, dengan tipe data yang sepenuhnya kompatibel untuk migrasi ke PostgreSQL / Supabase pada fase pilot online.
* **Aturan Tipe Data Penting:**
  * Seluruh nilai mata uang Rupiah (`price`, `unit_price`, `subtotal`, `total_price`) menggunakan **`Int`** untuk menghindari galat pembulatan.
  * Kuantitas layanan (`order_items.quantity`) menggunakan **`Float`** untuk mengakomodasi timbangan kiloan desimal (misal `2.5` kg).
* **Entitas Database Utama:**
  * `tenants`: `id`, `name`, `slug` (unique), `whatsapp_number` (format `628xx`), `address`, `qris_image_url` (nullable), `created_at`
  * `users`: `id`, `tenant_id`, `name`, `email` (unique), `password_hash`, `role` (`owner`, `staff`), `created_at`
  * `customers`: `id`, `tenant_id`, `name`, `phone` (dinormalisasi `628xx`), `address_note` (nullable), `created_at` — memiliki *composite unique index* `@@unique([tenant_id, phone])` untuk *auto-lookup* kasir dan akurasi hitung *repeat order*.
  * `services`: `id`, `tenant_id`, `name`, `category` (`kiloan`, `satuan`, `express`, `setrika`, `sepatu`, `antar_jemput`), `unit` (`kg`, `pcs`, `trip`), `price` (`Int`), `estimated_hours` (`Int`), `is_active` (`Boolean`, default `true`)
  * `orders`: `id`, `tenant_id`, `order_code` (unique, misal `LL-8F4K2A`), `customer_id`, `current_status` (`Diproses`, `Selesai`), `total_price` (`Int`), `payment_status` (`unpaid`, `paid`), `payment_method` (`cash`, `qris`, `transfer` — nullable), `is_pickup` (`Boolean`, default `false`), `notes` (nullable), `eta_at` (`DateTime`), `tracking_views` (`Int`, default `0`), `created_at`, `updated_at`
  * `order_items`: `id`, `order_id`, `service_id`, `service_name` (*snapshot* nama layanan saat transaksi), `unit_price` (`Int` — *snapshot* harga satuan saat transaksi), `quantity` (`Float`), `subtotal` (`Int`)
  * `status_logs`: `id`, `order_id`, `status` (`Diproses`, `Selesai`), `updated_by` (nullable), `created_at`
  * `pickup_requests`: `id`, `tenant_id`, `customer_name`, `phone` (`628xx`), `address`, `service_id` (nullable, relasi ke `services`), `scheduled_slot`, `notes` (nullable), `status` (`pending`, `picked_up`, `converted`, `cancelled`), `converted_order_id` (nullable, unique relasi ke `orders`), `created_at`

---

## 6. Kebutuhan Non-Fungsional (NFR)
* **Performa Input & Eksekusi:** Pencatatan pesanan baru di `/admin` dapat diselesaikan staf dalam <20 detik, dan perubahan status `Diproses` → `Selesai` selesai dalam 1 klik (<5 detik).
* **Aksesibilitas Publik Tanpa Friksi:** Pengunjung umum tidak pernah dipaksa login di homepage (`/`), `/track/[kode_order]`, maupun `/pickup`.
* **Responsivitas (Mobile-First):** Halaman `/`, `/track/[kode_order]`, `/pickup`, dan mode *Scan QR* staf (`/admin/scan`) wajib optimal di layar ponsel kelas menengah.
* **Keamanan Dasar:** Rute `/admin/*` dilindungi autentikasi sesi staf per `tenant_id`, sedangkan halaman `/track/[kode_order]` menggunakan kode acak alfanumerik yang tidak berurutan (misalnya `LL-8F4K2A`).

---

## 7. Metrik Keberhasilan (KPI Pilot 30 Hari)
1. **Tracking Engagement (Terverifikasi Non-Bot):** Minimal 50% dari total pesanan memiliki `tracking_views >= 1` dari kunjungan nyata pelanggan.
2. **Efisiensi Operasional:** Rata-rata waktu staf memperbarui status ke `Selesai` di bawah 5 detik per pesanan, dan penurunan pesan WhatsApp tanya status sebesar minimal 40%.
3. **Adopsi Layanan Margin Tinggi:** Layanan *express*, cuci sepatu, dan setrika saja mencapai minimal 25% dari total nilai transaksi bulanan mitra.
4. **Retensi (Repeat Order):** Minimal 30% pelanggan unik (`customers` per `tenant_id` + `phone`) melakukan pemesanan ulang dalam periode 30 hari.
