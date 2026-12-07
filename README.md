<div align="center">

<img src="./public/readme-banner.svg?raw=true&v=1" alt="LaundryLog — QR-First Laundry OS" width="100%" />

<br /><br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-087572?style=for-the-badge&logo=vercel&logoColor=white)](https://laundrylog-app.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js_15-App_Router-0F1F2E?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-16A34A?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0FB5AE?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Aplikasi kasir kilat, label QR keranjang, dan pelacakan cucian *zero-login* berbasis arsitektur *multi-tenant*.**

[Buka Live App](https://laundrylog-app.vercel.app/) · [Contoh Tracking Nota](https://laundrylog-app.vercel.app/track/LL-8F4K2A) · [Form Antar-Jemput](https://laundrylog-app.vercel.app/pickup?t=laundrylog-kampus)

</div>

---

## Mengapa LaundryLog?

Pelanggan laundry (mahasiswa, anak kos, dan pekerja) sering mengirim chat WhatsApp berulang untuk menanyakan *"cucian saya sudah jadi belum?"*, sementara staf kasir kewalahan membalas di sela pekerjaan fisik.

**LaundryLog** menyelesaikan masalah ini dengan pendekatan **QR-First**:

* **1 Layanan = 1 Struk QR Mandiri, 1 Total Bayar (`Invoice`):** Setiap layanan (*Express 6 Jam*, *Cuci Sepatu*, *Kiloan Reguler*) menerbitkan struk & QR Code terpisah dengan **ETA akurat masing-masing**, namun seluruh tagihan digabung dalam **1 Grand Total** agar pelanggan cukup membayar 1 kali.
* **Alur 2 Status (1-Klik):** Status disederhanakan menjadi **`Diproses`** → **`Selesai`** (dengan catatan lokasi rak opsional seperti `Rak A-2` yang hanya diisi saat selesai).
* **Pelacakan *Zero-Login* + *Smart Admin Bar*:** Pelanggan cukup scan QR struk tanpa membuat akun. Jika QR yang sama dipindai oleh HP staf/owner yang sedang login, panel aksi cepat (**`✓ Selesai`**, **`Lunas`**, **`WA`**) otomatis muncul di bagian atas halaman.
* **Pembayaran QRIS Statis & Konfirmasi WA:** Menampilkan QRIS toko sebesar *Grand Total* saat belum lunas, dilengkapi tombol 1-klik konfirmasi bayar via WhatsApp ke kasir.
* **Multi-Tenant & RBAC Ketat:** Mendukung banyak mitra laundry dengan isolasi data per `tenant_id` dan pemisahan peran **`superadmin`**, **`owner`**, dan **`staff`**.

---

## Peta Rute & Hak Akses

| Rute | Pengguna | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | Publik & Internal | Beranda QR-First (*Scan QR Nota*, cek kode manual, pintasan antar-jemput, & modal Login Admin) |
| `/track/[order_code]` | Pelanggan *(Zero-Login)* | Progres 2 tahap, ETA akurat, catatan rak, link struk pasangan, QRIS statis, & **Smart Admin Bar** (khusus staf toko) |
| `/pickup?t=[slug]` | Pelanggan | Formulir antar-jemput cepat dengan rekomendasi paket margin tinggi |
| `/admin` | `owner`, `staff` | Kasir cepat (*auto-lookup* pelanggan via WA), multi-struk QR, pelunasan 1-klik, & antrean jemput |
| `/admin/scan` | `owner`, `staff` | Pemindai kamera QR khusus ponsel staf untuk menyelesaikan keranjang dalam hitungan detik |
| `/promo-print` | `owner`, `staff` | Generator brosur A5 & stiker meja kasir siap cetak (`@media print`) ber-QR dinamis |
| `/admin/analytics` | `owner`, `staff` *(Read)* | KPI *Tracking Engagement* (non-bot), omzet layanan margin tinggi, & *Repeat Order* 30 hari |
| `/admin/settings` | `owner` *(Write)*, `staff` *(Read)* | Profil toko, upload gambar QRIS statis ke Supabase Storage, & manajemen harga layanan |
| `/platform` | `superadmin` | Kontrol multi-tenant: tambah mitra, *soft-suspend*, reset akun Owner, & KPI agregat non-PII |

---

## Tech Stack

* **Framework:** Next.js 15 (App Router) & React 19
* **Bahasa:** TypeScript
* **Styling:** Tailwind CSS v4
* **Database & ORM:** PostgreSQL (Supabase) + Prisma ORM (`@prisma/client`)
* **Storage:** Supabase Storage (`qris-images` public bucket)
* **Auth:** HTTP-only signed JWT cookie (`jose` + `bcryptjs`)
* **QR & Kamera:** `qrcode` & `html5-qrcode`

---

## Menjalankan Secara Lokal

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Dhafin-dev/laundrylog-app.git
cd laundrylog-app
npm install
```

### 2. Konfigurasi Environment Variables
Buat file `.env.local` (dan `.env` untuk Prisma CLI) di root proyek:
```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
# Opsional: untuk menyimpan upload QRIS langsung ke bucket Supabase Storage
SUPABASE_SERVICE_ROLE_KEY=""
```

### 3. Push Skema Database & Seed Data
```bash
npx prisma db push
node prisma/setup-bucket.mjs
npm run db:seed
```

### 4. Jalankan Server Development
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

---

## Akun Demo (Hasil Seed)

| Peran | Email | Password |
| :--- | :--- | :--- |
| **Platform Admin (`superadmin`)** | `superadmin@laundrylog.id` | `Superadmin123!` |
| **Pemilik Toko (`owner`)** | `owner@laundrylog.id` | `Owner123!` |
| **Staf Kasir (`staff`)** | `staf@laundrylog.id` | `Staff123!` |

> **Catatan:** Segera ganti password default di atas sebelum menggunakan aplikasi untuk operasional toko nyata.

---

<div align="center">
  <sub>Dibangun dengan arsitektur QR-First untuk efisiensi operasional laundry modern · <strong>LaundryLog</strong></sub>
</div>
