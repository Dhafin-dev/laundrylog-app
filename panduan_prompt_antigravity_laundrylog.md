# Panduan Prompt Eksekusi LaundryLog di Antigravity (Locked v2.0)

Pastikan file `PRD.md` dan `USER_STORIES.md` berada di folder root proyek Anda sebagai acuan tunggal (*Locked Baseline*), lalu jalankan prompt berikut secara bertahap.

---

## Prompt Fase 1: Fondasi, Skema Invoice + Struk QR Mandiri & MVP Inti (Jalankan Pertama)
> Baca file `PRD.md` dan `USER_STORIES.md` di root proyek sebagai acuan utama yang telah dikunci.
>
> Tugas Anda sekarang adalah membangun **Fase 1 (MVP Inti)** dari aplikasi web **LaundryLog** menggunakan Next.js (App Router), TypeScript, Tailwind CSS, dan Prisma ORM dengan database SQLite lokal.
>
> Pastikan aturan operasional & fitur berikut terimplementasi penuh tanpa celah:
> 1. **Skema Database & Seed (`PRD.md` Bagian 6):**
>    - Terapkan pemisahan **`invoices` (1 Transaksi Pembayaran / Grand Total)** dan **`orders` (1 Layanan = 1 Struk Keranjang / QR Mandiri)** beserta dukungan `tenant_id` (*multi-tenant*), `tenants.is_active`, `users.tenant_id` (nullable untuk `superadmin`), `users.role` (`superadmin`, `owner`, `staff`), `audit_logs`, `@@unique([tenant_id, phone])` pada `customers` (nomor WA dinormalisasi `628xx`), kuantitas `Float` (mendukung kg desimal), nominal Rupiah `Int`, dan *snapshot* layanan pada `orders`.
>    - Status pesanan hanya terdiri dari 2 nilai: **`Diproses`** dan **`Selesai`**.
>    - Kolom `completion_note` pada `orders` hanya diisi secara opsional saat/setelah pesanan ditandai **`Selesai`** (tidak ada catatan proses cuci di awal).
>    - Buat `seed.ts` berisi 1 tenant demo ("LaundryLog Kampus", slug: `laundrylog-kampus`), akun owner & staf demo, katalog layanan lengkap, serta data dummy `invoices` dan `orders` (termasuk contoh 1 invoice multi-layanan yang menghasilkan 2 struk QR berbeda ETA, variasi status `Diproses` & `Selesai` dengan contoh catatan lokasi rak, serta variasi `unpaid` & `paid`).
> 2. **Homepage Publik QR-First (`/`) & Login Admin Opsional:**
>    - Homepage bebas diakses tanpa login, menampilkan tombol utama besar **`📷 Scan QR Nota Saya`** (mengaktifkan kamera browser untuk membaca QR Code menuju `/track/[order_code]`) serta opsi sekunder input kode nota manual sebagai cadangan.
>    - Tombol **`Login Admin`** di header hanya memunculkan **Modal Login** saat diklik oleh staf/owner untuk mengakses `/admin` (dilindungi *session cookie* per `tenant_id` + tombol *1-Click Demo Login*).
> 3. **Halaman Kasir (`/admin`):**
>    - Form checkout cepat (<15 detik) tanpa kolom catatan awal: input No WA (*auto-lookup* pelanggan lama) & Nama, pilih 1 layanan atau tambah layanan lain ke dalam **1 Invoice pembayaran yang sama**.
>    - Sistem otomatis menghitung **Grand Total gabungan** untuk dibayar sekaligus (`Belum Lunas` / `Lunas`), namun saat disimpan otomatis menerbitkan **Struk & QR Code terpisah (`orders`) untuk setiap layanan** dengan **ETA akurat sesuai `estimated_hours` masing-masing layanan**.
>    - Daftar struk pesanan dengan tombol **`✓ Tandai Selesai`** (memunculkan input/chip cepat opsional **Catatan Selesai / Lokasi Rak** tanpa menghambat eksekusi cepat, lalu mencatat ke `status_logs`), tombol **`Tandai Lunas`** (melunasi satu Invoice gabungan dalam 1 klik), dan **Modal Nota & Label QR** siap cetak (`@media print`) maupun kirim WA.
> 4. **Halaman Tracking Publik & Smart Admin Bar (`/track/[kode_order]`):**
>    - setiap kode acak unik dikodekan ke dalam QR Code berupa URL penuh `/track/[kode_order]`.
>    - Desain *mobile-first*, *zero-login*, menampilkan progres 2 tahap (`Diproses` → `Selesai`), ETA akurat struk tersebut, **Catatan Selesai (`completion_note`)** jika sudah selesai, navigasi struk pasangan apabila berada dalam 1 Invoice multi-layanan beserta **Grand Total Invoice**, dan tombol bantuan WA admin.
>    - **Smart Admin Bar:** Jika `/track/[kode_order]` dibuka oleh browser staf yang memiliki sesi login admin aktif, tampilkan panel aksi cepat staf (`✓ Tandai Selesai + Catatan Rak`, `Tandai Lunas`, `Kirim WA`) di bagian atas halaman.
>    - Catat `tracking_views` via *client-side trigger* (`POST /api/track/[kode_order]/view`) yang mengabaikan bot preview WA, mengabaikan sesi admin aktif, dan deduplikasi per sesi perangkat.
> 5. **Service Notifikasi WhatsApp (`lib/notifications.ts`):**
>    - Pisahkan generator pesan `wa.me/628...` di `lib/notifications.ts` (mendukung pesan nota awal beserta Grand Total & link QR, serta pesan cucian `Selesai` beserta info lokasi rak/catatan selesai).
>
> Setelah selesai, jalankan server lokal dan uji *end-to-end* seluruh alur untuk memastikan semuanya berjalan tanpa error.

---

## Prompt Fase 2: Mode Kamera Scanner Staf Beruntun & Filter Kasir
> Lanjutkan pengembangan LaundryLog ke **Fase 2** berdasarkan `PRD.md` dan `USER_STORIES.md`.
>
> Tambahkan fitur berikut:
> 1. **Mode Scanner Kamera Staf (`/admin/scan`):** Antarmuka layar penuh khusus ponsel staf yang mengaktifkan kamera untuk memindai QR Code pada label keranjang secara cepat (dilengkapi input kode simulasi untuk testing di desktop). Begitu QR terpindai, tampilkan kartu ringkas struk tersebut dan satu tombol besar **`✓ Tandai Selesai`** (beserta chip cepat opsional lokasi rak), tombol **`Tandai Lunas`** (jika Invoice belum lunas), dan pintasan **`Kirim WA`**.
> 2. **Filter & Pencarian Cepat di `/admin`:** Tambahkan filter tab (`Semua`, `Diproses`, `Selesai`, `Belum Lunas`) serta pencarian instan berdasarkan nama pelanggan, nomor WA, kode struk (`LL-...`), atau kode invoice (`INV-...`).
> 3. **Indikator Engagement:** Tampilkan badge jumlah `tracking_views` secara jelas pada setiap kartu struk di `/admin`.

---

## Prompt Fase 3: Antar-Jemput Multi-Tenant, QRIS Invoice Gabungan & Brosur QR Cetak
> Lanjutkan pengembangan LaundryLog ke **Fase 3** berdasarkan `PRD.md` dan `USER_STORIES.md`.
>
> Tambahkan fitur berikut:
> 1. **Formulir Antar-Jemput Multi-Tenant (`/pickup`):** Halaman publik *mobile-first* mendukung `/pickup?t=[tenant_slug]` (*fallback* ke tenant utama) yang tuntas diisi <30 detik, menonjolkan badge **"Rekomendasi"** pada layanan bermargin tinggi (*Express*, *Cuci Sepatu*, *Setrika Saja*), serta terhubung dari Homepage `/`.
> 2. **Antrean Penjemputan & Konversi 1-Klik di `/admin`:** Tambahkan tab "Antrean Jemput" agar staf dapat mengonversi permintaan masuk langsung ke form/transaksi aktif (`Diproses`) dengan membawa data pelanggan dan layanan pilihan (`converted_invoice_id`).
> 3. **Pembayaran QRIS Statis (Grand Total Invoice) & Konfirmasi WA:** Tampilkan bagian pembayaran QRIS toko di `/track/[kode_order]` apabila `invoice.payment_status` masih `unpaid`, menampilkan nominal **Grand Total Invoice** beserta tombol **"Saya Sudah Bayar (Konfirmasi WA)"** ke kasir.
> 4. **Generator Brosur & Stiker QR Siap Cetak (`/promo-print`):** Halaman desain cetak A5 dan stiker meja kasir dengan `@media print` berisi QR Code dinamis menuju `/pickup?t=[tenant_slug]`.

---

## Prompt Fase 4: Dashboard Analitik Mitra & Pengaturan SaaS
> Lanjutkan pengembangan LaundryLog ke **Fase 4** berdasarkan `PRD.md` dan `USER_STORIES.md`.
>
> Tambahkan fitur berikut:
> 1. **Dashboard Analitik KPI (`/admin/analytics`):** Tampilkan KPI sesuai Bagian 8 di `PRD.md`: persentase struk dengan `tracking_views >= 1` (*Tracking Engagement* non-bot), total omzet (`grand_total`) & porsi persentase layanan margin tinggi (*Express*, *Cuci Sepatu*, *Setrika Saja*), serta persentase *Repeat Order* pelanggan unik.
> 2. **Pengaturan Tenant (`/admin/settings`):** Halaman toko di mana `staff` hanya dapat melihat (*read-only* dengan banner pemberitahuan), sedangkan hanya `owner` yang dapat mengubah nama toko, nomor WA admin (`628xx`), alamat, gambar/URL QRIS statis, serta tambah/ubah harga & durasi layanan tanpa merusak *snapshot* struk transaksi lama (tercatat di `audit_logs`).
> 3. **Platform Admin (`/platform`):** Halaman khusus `superadmin` untuk CRUD mitra laundry (tambah toko, atur `slug`, soft-suspend `is_active`), membuat/reset akun `owner`, dan melihat metrik agregat non-PII lintas tenant.
