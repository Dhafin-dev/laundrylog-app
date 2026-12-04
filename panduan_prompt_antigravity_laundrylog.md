# Panduan Prompt Eksekusi LaundryLog di Antigravity

Pastikan file `PRD.md` berada di folder root proyek Anda, lalu jalankan prompt berikut secara bertahap agar agen Antigravity membangun aplikasi secara terstruktur, konsisten, dan minim *bug*.

---

## Prompt Fase 1: Fondasi, Homepage Publik, Skema Multi-Tenant & MVP Inti (Jalankan Pertama)
> Baca file `PRD.md` di root proyek sebagai acuan utama.
>
> Tugas Anda sekarang adalah membangun **Fase 1 (MVP Inti)** dari aplikasi web **LaundryLog** menggunakan Next.js (App Router), TypeScript, Tailwind CSS, dan Prisma ORM dengan database SQLite lokal.
>
> Pastikan hal-hal berikut selesai dan berjalan mulus:
> 1. **Skema Database & Seed (`PRD.md` Bagian 5):**
>    - Buat skema Prisma lengkap dengan dukungan `tenant_id` (*multi-tenant*), `@@unique([tenant_id, phone])` pada `customers` (nomor WA dinormalisasi ke `628xx`), kuantitas item `Float` (untuk berat desimal kg), nominal Rupiah `Int`, kolom *snapshot* (`service_name`, `unit_price`) di `order_items`, kolom `notes` di `orders`, serta `service_id` & `converted_order_id` di `pickup_requests`.
>    - Status pesanan hanya terdiri dari 2 nilai: **`Diproses`** dan **`Selesai`**.
>    - Buat file `seed.ts` berisi 1 tenant demo ("LaundryLog Kampus", slug: `laundrylog-kampus`), akun owner & staf demo, seluruh katalog layanan (kiloan reguler, express, satuan, setrika saja, cuci sepatu, antar-jemput), serta 8 pesanan dummy dengan variasi status (`Diproses` & `Selesai`) dan variasi pembayaran (`unpaid` & `paid`).
> 2. **Homepage Publik (`/`) & Login Admin Opsional:**
>    - Buat homepage publik yang modern dan tidak mewajibkan login bagi pengunjung umum (berisi input cek kode nota `LL-XXXXXX` langsung ke halaman tracking dan pintasan layanan).
>    - Sediakan tombol **"Login Admin"** di navigasi homepage; modal/form login hanya muncul ketika tombol tersebut diklik oleh admin/staf untuk masuk ke `/admin` (dilindungi *session cookie* per `tenant_id`, lengkap dengan tombol *1-Click Demo Login* untuk kemudahan pengujian).
> 3. **Halaman Kasir (`/admin`):**
>    - Form tambah pesanan cepat (<20 detik) dengan *auto-lookup* nama pelanggan saat mengetik nomor WA, dukungan multi-item (termasuk desimal kg), catatan pesanan (`notes`), hitung total harga otomatis, dan kalkulasi ETA otomatis menggunakan durasi terlama **`MAX(estimated_hours)`** dari item yang dipilih (dengan opsi edit ETA manual).
>    - Daftar pesanan dengan tombol update status **1-klik** (`Diproses` → `Selesai`, tanpa lompat status) yang otomatis mencatat waktu perubahan ke `status_logs`.
>    - Modal Nota Digital berisi QR Code unik menuju `/track/[order_code]` serta tombol cetak struk/label keranjang (`@media print`).
> 4. **Halaman Tracking Publik (`/track/[kode_order]`):**
>    - Desain *mobile-first*, *zero-login*, menampilkan progres visual 2 tahap (`Diproses` → `Selesai`), ETA, rincian biaya dari *snapshot* item, catatan pesanan, status pembayaran, dan tombol bantuan WhatsApp admin.
>    - Catat `tracking_views` secara akurat melalui *client-side trigger* (`POST /api/track/[kode_order]/view`) yang mengabaikan *bot/crawler* (seperti *link preview* WhatsApp), mengabaikan sesi admin yang sedang login, dan mencegah duplikasi hitung berulang dalam 1 sesi perangkat.
> 5. **Service Notifikasi WhatsApp (`lib/notifications.ts`):**
>    - Buat tombol "Kirim Notif WA" di `/admin` (saat pesanan `Diproses` maupun `Selesai`) yang membuka tautan `wa.me/628...` berisi pesan ramah (nama pelanggan, kode order, status terbaru, ETA, dan link tracking). Pisahkan logikanya di `lib/notifications.ts` agar siap disambung ke API Gateway nanti.
>
> Setelah selesai, jalankan server lokal dan lakukan pengujian *end-to-end* untuk memastikan alur homepage publik -> login admin via tombol -> buat pesanan -> 1-klik `Selesai` -> buka halaman tracking berfungsi tanpa error.

---

## Prompt Fase 2: Mode Scan QR Keranjang & Optimasi Kasir
> Lanjutkan pengembangan LaundryLog ke **Fase 2** berdasarkan `PRD.md`.
>
> Tambahkan fitur berikut:
> 1. **Mode Scan QR Staf (`/admin/scan`):** Buat antarmuka khusus ponsel yang menggunakan kamera (serta input manual/simulasi kode order untuk testing di desktop) untuk memindai QR Code pada nota/label keranjang. Begitu terpindai, tampilkan detail singkat pesanan dan **satu tombol besar** untuk mengubah status dari `Diproses` menjadi `Selesai` secara instan (<5 detik), dilengkapi pintasan Kirim Notif WA.
> 2. **Filter & Pencarian Cepat:** Tambahkan filter tab berdasarkan status pesanan (`Semua`, `Diproses`, `Selesai`, `Belum Lunas`) dan pencarian cepat berdasarkan nama pelanggan, nomor WA, atau kode order di halaman `/admin`.
> 3. **Indikator Engagement:** Tampilkan jumlah `tracking_views` secara ringkas di kartu pesanan `/admin` agar pemilik laundry bisa memantau apakah pelanggan benar-benar membuka tautan tracking.

---

## Prompt Fase 3: Antar-Jemput Multi-Tenant, QRIS Statis & Generator Brosur Cetak
> Lanjutkan pengembangan LaundryLog ke **Fase 3** berdasarkan `PRD.md`.
>
> Tambahkan fitur berikut:
> 1. **Formulir Antar-Jemput Multi-Tenant (`/pickup`):** Halaman publik *mobile-first* yang mendukung parameter slug toko (`/pickup?t=[tenant_slug]` dengan *fallback* otomatis ke tenant utama) dan bisa diisi di bawah 30 detik (nama, nomor WA, alamat kos/rumah, slot waktu jemput, catatan, dan pilihan layanan `service_id`). Beri penekanan visual/badge "Rekomendasi" pada layanan bermargin tinggi (*Express*, *Cuci Sepatu*, *Setrika Saja*). Hubungkan juga tombol pintasan dari homepage `/`.
> 2. **Antrean Penjemputan di `/admin`:** Tambahkan tab "Antrean Jemput" agar staf bisa melihat permintaan masuk dan mengonversinya langsung menjadi pesanan aktif (`Diproses`) dalam **1 klik** (otomatis mengisi pelanggan, layanan pilihan, dan menyimpan `converted_order_id`).
> 3. **Pembayaran QRIS Statis & Konfirmasi WA:** Tampilkan bagian pembayaran berisi gambar QRIS toko di halaman `/track/[kode_order]` jika `payment_status` masih `unpaid`, lengkap dengan tombol **"Saya Sudah Bayar (Konfirmasi WA)"** yang mengirim pesan konfirmasi berformat kode order ke WA kasir, serta tombol 1-klik **"Tandai Lunas"** di halaman `/admin`.
> 4. **Generator Brosur Siap Cetak (`/promo-print`):** Buat halaman khusus dengan CSS `@media print` yang merender desain brosur A5 dan stiker meja kasir LaundryLog secara rapi, lengkap dengan QR Code dinamis yang mengarah ke `/pickup?t=[tenant_slug]` milik toko terkait.

---

## Prompt Fase 4: Dashboard Analitik Mitra & Kesiapan SaaS
> Lanjutkan pengembangan LaundryLog ke **Fase 4** berdasarkan `PRD.md`.
>
> Tambahkan fitur berikut:
> 1. **Dashboard Ringkasan (`/admin/analytics`):** Tampilkan metrik KPI sesuai Bagian 7 di `PRD.md`: persentase pesanan dengan `tracking_views >= 1` (*Tracking Engagement* terverifikasi non-bot), total omzet per kategori layanan beserta porsi persentase layanan margin tinggi (*Express*, *Cuci Sepatu*, *Setrika Saja*), dan tingkat *Repeat Order* pelanggan unik berdasarkan data `customers` per tenant.
> 2. **Pengaturan Tenant (`/admin/settings`):** Halaman bagi pemilik laundry (`owner`) untuk mengubah nama toko, nomor WhatsApp admin (otomatis dinormalisasi ke `628xx`), alamat, gambar/URL QRIS statis toko, dan mengelola daftar harga/durasi layanan tanpa mengubah histori nota pesanan lama.
