# Product Requirements Document (PRD)

## 1. Ringkasan Produk

Mini E-Commerce Quick Order adalah aplikasi toko sederhana untuk menerima
pesanan tanpa akun pelanggan. Pengguna tamu dapat memilih produk, mengelola
keranjang, dan melakukan checkout. Admin dapat mengelola pesanan dan produk
melalui dashboard yang dilindungi autentikasi Supabase.

## 2. Tujuan

- Mempermudah pelanggan membuat pesanan tanpa proses registrasi atau login.
- Menjamin harga dan stok akhir dihitung oleh database, bukan oleh browser.
- Memberikan admin pemantauan pesanan secara realtime serta pengelolaan status
  dan katalog produk.
- Menyediakan laporan order dalam format CSV untuk kebutuhan operasional.

## 3. Pengguna

### Pengguna tamu

- Membuka katalog produk.
- Menambah beberapa produk ke keranjang.
- Mengubah jumlah atau menghapus item.
- Mengisi nama, nomor HP, dan catatan saat checkout.
- Melihat ringkasan pesanan dan nomor order setelah berhasil.

### Admin

- Login menggunakan email dan password Supabase Auth.
- Memantau ringkasan penjualan dan order terbaru.
- Mengubah status order.
- Menambah, mengubah, mengaktifkan, atau menonaktifkan produk.
- Mencari, memfilter, dan mengekspor order ke CSV.

## 4. Fitur

### 4.1 Katalog dan keranjang

- Menampilkan produk aktif dengan gambar, nama, deskripsi, harga, dan stok.
- Menyimpan keranjang di `localStorage`.
- Mendukung beberapa produk, perubahan quantity, penghapusan item, dan total.
- Menampilkan loading, keranjang kosong, serta stok habis.

### 4.2 Guest checkout

- Form nama, nomor HP, dan catatan.
- Validasi input dengan Zod di client action dan server action.
- Pemanggilan RPC `create_order` melalui Server Action.
- Harga dan stok divalidasi serta diperbarui di database dalam satu transaksi.
- Halaman sukses menampilkan nomor order dan ringkasan pesanan.

### 4.3 Autentikasi dan proteksi admin

- Login Supabase Auth dengan email dan password.
- Semua route `/admin/*` diproteksi oleh Next.js Proxy.
- Pengguna belum login diarahkan ke `/admin/login`.
- Pengguna yang sudah login tidak dapat kembali ke halaman login.
- Logout mengakhiri sesi dan kembali ke halaman login.

### 4.4 Dashboard admin

- Ringkasan total pendapatan, jumlah order, rata-rata order, dan order hari ini.
- Grafik penjualan 14 hari dan lima produk terlaris.
- Tabel order dengan pencarian, filter status, dan pagination.
- Perubahan status order secara langsung.
- Realtime untuk insert dan update order.
- Polling fallback setiap 15 detik saat realtime terputus.
- Tombol refresh manual dan indikator status Live, Menghubungkan, atau Offline.
- Export hasil pencarian/filter ke CSV.

### 4.5 Kelola produk

- Menambah produk baru.
- Mengubah nama, deskripsi, harga, URL gambar, dan stok.
- Mengaktifkan atau menonaktifkan produk.
- Produk nonaktif tidak ditampilkan pada katalog publik.

## 5. Batasan

- Tidak tersedia registrasi atau akun pelanggan.
- Tidak ada pembayaran online, pengiriman, kupon, atau integrasi gateway.
- Tidak ada pengelolaan hak akses admin berbasis role; semua user terautentikasi
  diperlakukan sebagai admin.
- Produk tidak dapat dihapus melalui antarmuka; hanya dapat dinonaktifkan.
- Keranjang tersimpan pada perangkat pengguna dan tidak disinkronkan antar
  perangkat.
- Ringkasan checkout disimpan sementara pada `sessionStorage`.
- Laporan CSV dibuat pada browser dari data yang sedang ditampilkan.
- Realtime bergantung pada Supabase Realtime dan memiliki fallback polling.
- Service-role key hanya digunakan di server dan tidak boleh diekspos ke
  browser.

## 6. Kriteria Keberhasilan

- Tamu dapat menyelesaikan checkout tanpa login.
- Total dan stok order selalu berasal dari database.
- Order gagal karena stok tidak cukup ditampilkan sebagai pesan yang jelas.
- Admin hanya dapat mengakses route admin setelah login.
- Perubahan status dan produk tersimpan ke Supabase.
- Dashboard memperbarui order baru melalui realtime atau fallback polling.
- Tampilan tetap dapat digunakan pada layar mobile dan desktop.
