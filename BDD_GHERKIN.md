# BDD Gherkin Scenarios: LaundryLog (Locked v2.0)

> **Status Dokumen:** Terkunci (*Locked Baseline* — jangan diubah kecuali ada perubahan resmi pada `PRD.md` & `USER_STORIES.md`)

Dokumen ini memetakan seluruh alur halaman dan fitur **LaundryLog** ke dalam skenario **Gherkin** (`Given / When / Then`) untuk kebutuhan **Behaviour Driven Development (BDD)** serta verifikasi bahwa setiap halaman berjalan sesuai [PRD.md](PRD.md) dan [USER_STORIES.md](USER_STORIES.md).

---

## Feature 1: Homepage Publik & Login Admin Opsional (`/`)
```gherkin
Feature: Homepage Publik QR-First dan Login Admin Opsional
  Sebagai pengunjung atau staf laundry
  Saya ingin mengakses homepage tanpa paksaan login
  Agar pelanggan bisa langsung cek cucian dan staf bisa login hanya saat dibutuhkan

  Scenario: Pelanggan membuka Homepage tanpa login
    Given pelanggan berada di halaman "/"
    Then sistem menampilkan tombol utama "Scan QR Nota Saya"
    And sistem menampilkan kolom input manual kode nota sebagai cadangan
    And sistem menampilkan tombol "Login Admin" di pojok kanan atas
    And sistem tidak menampilkan halaman atau modal login secara otomatis

  Scenario: Pelanggan mengecek nota menggunakan kode manual
    Given pelanggan berada di halaman "/"
    And terdapat pesanan dengan kode "LL-8F4K2A"
    When pelanggan memasukkan "LL-8F4K2A" ke kolom kode nota
    And pelanggan menekan tombol "Cek"
    Then sistem mengarahkan pelanggan ke halaman "/track/LL-8F4K2A"

  Scenario: Staf atau Owner masuk lewat Modal Login Admin dari Homepage
    Given staf berada di halaman "/"
    When staf menekan tombol "Login Admin"
    Then sistem menampilkan modal "Login Staf / Admin"
    When staf menekan tombol "Demo Staff" dan menekan "Masuk"
    Then sistem mengarahkan staf ke halaman "/admin"

  Scenario: Platform Admin (superadmin) masuk lewat Modal Login yang sama
    Given platform admin berada di halaman "/"
    When platform admin menekan tombol "Login Admin"
    And platform admin menekan "Demo Superadmin" dan menekan "Masuk"
    Then sistem mengarahkan platform admin ke halaman "/platform"
```

---

## Feature 2: Kasir Cepat — 1 Total Bayar, Pisah Struk QR per Layanan (`/admin`)
```gherkin
Feature: Pencatatan Transaksi Kasir dengan Pemisahan Struk QR
  Sebagai staf kasir
  Saya ingin mencatat beberapa layanan dalam satu pembayaran (Invoice)
  Agar harga langsung ditotal namun setiap layanan memiliki QR Code dan ETA akurat masing-masing

  Background:
    Given staf "Budi" sudah login di halaman "/admin"

  Scenario: Auto-lookup pelanggan lama berdasarkan nomor WhatsApp
    Given pelanggan "Rina" sudah terdaftar dengan nomor "6281234567890"
    When staf mengetik "081234567890" pada kolom Nomor WhatsApp
    Then sistem menormalisasi nomor menjadi "6281234567890"
    And sistem otomatis mengisi kolom Nama Pelanggan dengan "Rina"

  Scenario: Membuat 1 Invoice dengan 2 layanan berbeda (Express dan Cuci Sepatu)
    Given staf mengisi data pelanggan "Rina" ("6281234567890")
    When staf memilih layanan "Express 6 Jam" dengan berat "2.5" kg (Rp25.000)
    And staf menekan "+ Tambah Layanan (Beda Struk)"
    And staf memilih layanan "Cuci Sepatu" dengan jumlah "1" pcs (Rp30.000)
    Then sistem menampilkan Grand Total "Rp55.000"
    And sistem tidak menampilkan kolom catatan proses cuci awal
    When staf memilih status pembayaran "Belum Lunas"
    And staf menekan "Simpan & Terbitkan 2 QR"
    Then sistem membuat 1 Invoice dengan grand_total 55000
    And sistem menerbitkan 2 struk QR terpisah dengan status awal "Diproses"
    And struk Express memiliki ETA +6 jam sedangkan struk Cuci Sepatu memiliki ETA +72 jam
    And sistem menampilkan Modal Nota Digital berisi 2 QR Code dan Grand Total "Rp55.000"
```

---

## Feature 3: Penyelesaian 1-Klik & Pelunasan Invoice (`/admin` & `/admin/scan`)
```gherkin
Feature: Pembaruan Status 1-Klik dan Catatan Rak Opsional
  Sebagai operator laundry
  Saya ingin mengubah status cucian dari Diproses ke Selesai dalam 1 klik atau 1 scan QR
  Agar operasional cepat dan lokasi rak cucian tercatat rapi

  Scenario: Staf menyelesaikan 1 struk di Dashboard Kasir dengan catatan rak opsional
    Given terdapat struk "LL-8F4K2A" (Express) dan "LL-9B2M1X" (Cuci Sepatu) dalam "INV-9012"
    And kedua struk berstatus "Diproses"
    When staf menekan tombol "Tandai Selesai" pada kartu "LL-8F4K2A"
    And staf memilih chip cepat "Rak A" atau mengetik "Rak A-2 (1 bungkus)"
    And staf menekan "Simpan Selesai"
    Then status "LL-8F4K2A" berubah menjadi "Selesai" dengan completion_note "Rak A-2 (1 bungkus)"
    And status "LL-9B2M1X" tetap "Diproses"
    And sistem mencatat perubahan ke "status_logs"

  Scenario: Staf melunasi seluruh struk dalam 1 Invoice sekaligus
    Given "INV-9012" berstatus pembayaran "unpaid"
    When staf menekan tombol "Tandai Lunas" pada kartu "LL-8F4K2A"
    Then status pembayaran "INV-9012" berubah menjadi "paid"
    And baik "LL-8F4K2A" maupun "LL-9B2M1X" menampilkan badge "Lunas"

  Scenario: Staf menyelesaikan cucian lewat Mode Scan QR (/admin/scan)
    Given staf membuka halaman "/admin/scan" di ponsel
    When kamera staf memindai QR Code "LL-8F4K2A"
    Then sistem menampilkan detail ringkas "Rina · Express 6 Jam · 2.5 kg"
    When staf menekan tombol besar "Tandai Selesai"
    Then status "LL-8F4K2A" langsung berubah menjadi "Selesai"
```

---

## Feature 4: Halaman Tracking Publik & Smart Admin Bar (`/track/[kode_order]`)
```gherkin
Feature: Pelacakan Cucian Zero-Login dan Smart Admin Bar
  Sebagai pelanggan atau staf yang memindai QR struk
  Saya ingin langsung melihat status cucian atau memprosesnya tanpa mengetik kode
  Agar pelanggan tenang dan staf bekerja lebih cepat

  Scenario: Pelanggan melihat status cucian dan struk pasangan dalam 1 Invoice
    Given pelanggan tidak sedang login admin
    When pelanggan membuka "/track/LL-8F4K2A" dari hasil scan QR
    Then sistem menampilkan progres 2 tahap dengan posisi aktif "Diproses"
    And sistem menampilkan ETA akurat untuk layanan Express
    And sistem menampilkan tautan ke struk pasangan "LL-9B2M1X · Cuci Sepatu (Diproses)"
    And sistem menampilkan Grand Total "Rp55.000" dengan status "Belum Lunas"
    And sistem menambah "tracking_views" sebanyak 1 untuk sesi perangkat tersebut

  Scenario: Bot link preview WhatsApp membuka tautan tracking
    Given request berasal dari user-agent bot preview WhatsApp
    When tautan "/track/LL-8F4K2A" diakses oleh bot
    Then nilai "tracking_views" di database tidak bertambah

  Scenario: Staf yang sedang login memindai QR struk dengan kamera HP biasa
    Given staf sudah memiliki sesi login admin yang aktif di browser ponsel
    When staf membuka "/track/LL-8F4K2A"
    Then sistem menampilkan "Smart Admin Bar" di bagian atas layar dengan tombol "Selesai", "Lunas", dan "WA"
    And sistem tidak menambah "tracking_views" pelanggan
```

---

## Feature 5: Antar-Jemput Multi-Tenant, QRIS Statis & Brosur Cetak (Fase 3)
```gherkin
Feature: Pemesanan Antar-Jemput, Pembayaran QRIS Statis, dan Brosur Cetak
  Sebagai pelanggan kos dan pemilik laundry
  Saya ingin memesan jemput lewat QR brosur dan membayar QRIS dari halaman tracking
  Agar transaksi berjalan tanpa harus datang ke toko

  Scenario: Pelanggan memesan antar-jemput melalui QR brosur
    Given pelanggan memindai QR pada brosur menuju "/pickup?t=laundrylog-kampus"
    When pelanggan mengisi nama, nomor WhatsApp, alamat kos, memilih slot "Sore 15-17", dan memilih layanan "Express 6 Jam"
    And pelanggan menekan "Pesan Jemput Sekarang"
    Then permintaan tersimpan di "pickup_requests" dengan status "pending"
    And permintaan muncul pada tab "Antrean Jemput" di halaman "/admin"

  Scenario: Pelanggan melihat QRIS Statis dan konfirmasi bayar via WhatsApp
    Given "INV-9012" masih berstatus "Belum Lunas"
    When pelanggan membuka "/track/LL-8F4K2A"
    Then sistem menampilkan gambar QRIS Statis toko beserta nominal "Rp55.000"
    And pelanggan dapat menekan "Saya Sudah Bayar (Konfirmasi WA)" untuk membuka chat WhatsApp ke kasir
```

---

## Feature 6: Analitik KPI & Pengaturan Tenant (Fase 4)
```gherkin
Feature: Dashboard Analitik KPI dan Pengaturan Toko
  Sebagai pemilik laundry (Owner)
  Saya ingin memantau KPI pilot 30 hari dan mengubah harga layanan toko
  Agar performa bisnis terukur tanpa merusak nota transaksi lama

  Scenario: Owner melihat KPI Pilot 30 Hari di /admin/analytics
    Given owner sudah login dan membuka "/admin/analytics"
    Then sistem menampilkan persentase "Tracking Engagement (Non-Bot)"
    And sistem menampilkan porsi omzet layanan margin tinggi (Express, Cuci Sepatu, Setrika Saja)
    And sistem menampilkan persentase "Repeat Order" pelanggan unik dalam 30 hari

  Scenario: Staf hanya dapat melihat halaman Pengaturan Toko (Read-Only)
    Given staf dengan role "staff" sudah login dan membuka "/admin/settings"
    Then sistem menampilkan banner "Mode Lihat (Staf) — Hanya Owner yang dapat mengubah pengaturan toko"
    And tombol simpan atau ubah harga tidak dapat diklik oleh staf
    And permintaan API mutasi ke "/api/admin/settings" oleh role "staff" ditolak dengan status 403

  Scenario: Owner mengubah harga layanan tanpa mengubah nota lama
    Given terdapat nota lama "LL-8F4K2A" dengan snapshot harga "Rp10.000/kg"
    When owner dengan role "owner" mengubah harga layanan "Express 6 Jam" menjadi "Rp12.000/kg" di "/admin/settings"
    Then transaksi baru menggunakan harga "Rp12.000/kg"
    And nota lama "LL-8F4K2A" tetap menampilkan harga "Rp10.000/kg"
    And sistem mencatat perubahan ke "audit_logs"
```

---

## Feature 7: Platform Admin Multi-Tenant (`/platform`)
```gherkin
Feature: Kontrol Multi-Tenant Platform Admin
  Sebagai Platform Admin (superadmin)
  Saya ingin mengelola mitra laundry di halaman /platform
  Agar saya dapat menambah, menonaktifkan, dan mereset akun Owner tanpa melihat data pribadi pelanggan toko

  Scenario: Superadmin membuat tenant baru dan akun Owner perdana
    Given platform admin dengan role "superadmin" sudah login di "/platform"
    When platform admin menekan "+ Tambah Tenant"
    And mengisi nama toko "Laundry Bersih Jaya", slug "laundry-bersih-jaya", serta email Owner baru
    Then sistem membuat tenant baru dengan status aktif dan akun "owner" terkait
    And sistem tidak menampilkan daftar nama atau nomor WhatsApp pelanggan akhir di "/platform"

  Scenario: Superadmin menonaktifkan (soft-suspend) tenant tanpa merusak QR lama
    Given tenant "LaundryLog Kampus" memiliki pesanan aktif
    When platform admin menonaktifkan tenant tersebut (is_active = false)
    Then staf dan owner toko tersebut tidak dapat mengakses "/admin"
    And tautan tracking "/track/[kode_order]" yang sudah tercetak tetap terbaca tanpa error database

  Scenario: Non-superadmin dilarang mengakses /platform
    Given pengguna login dengan role "owner" atau "staff"
    When pengguna mencoba membuka "/platform"
    Then sistem menolak akses atau mengarahkan kembali ke "/admin"
```
