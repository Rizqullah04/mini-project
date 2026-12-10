# Flowchart Sistem

## 1. Alur Guest Checkout

```mermaid
flowchart TD
    A[Pengguna membuka katalog] --> B[Ambil produk aktif dari Supabase]
    B --> C{Produk tersedia?}
    C -->|Tidak| D[Tampilkan empty state atau stok habis]
    C -->|Ya| E[Tambah produk ke keranjang]
    E --> F[Simpan keranjang ke localStorage]
    F --> G[Ubah quantity atau hapus item]
    G --> H{Keranjang kosong?}
    H -->|Ya| I[Tampilkan keranjang kosong]
    H -->|Tidak| J[Buka halaman checkout]
    J --> K[Isi nama, nomor HP, dan catatan]
    K --> L[Validasi dengan Zod]
    L --> M{Input valid?}
    M -->|Tidak| N[Tampilkan pesan validasi]
    N --> K
    M -->|Ya| O[Server Action createOrder]
    O --> P[Panggil RPC create_order]
    P --> Q[Kunci data produk dan cek stok]
    Q --> R{Stok cukup?}
    R -->|Tidak| S[Kembalikan pesan stok tidak cukup]
    S --> J
    R -->|Ya| T[Hitung total dari harga database]
    T --> U[Buat order dan order_items]
    U --> V[Kurangi stok produk]
    V --> W[Kembalikan UUID order]
    W --> X[Ambil ringkasan order dari database]
    X --> Y[Simpan ringkasan ke sessionStorage]
    Y --> Z[Kosongkan keranjang]
    Z --> AA[Redirect ke halaman sukses]
    AA --> AB[Tampilkan nomor order dan ringkasan]
```

## 2. Alur Dashboard Admin

```mermaid
flowchart TD
    A[Admin membuka route /admin/*] --> B[Next.js Proxy membaca sesi Supabase]
    B --> C{Sesi valid?}
    C -->|Tidak| D[Redirect ke /admin/login]
    D --> E[Admin memasukkan email dan password]
    E --> F[Supabase Auth signInWithPassword]
    F --> G{Login berhasil?}
    G -->|Tidak| H[Tampilkan pesan email atau password salah]
    H --> E
    G -->|Ya| I[Redirect ke /admin/dashboard]
    C -->|Ya| I

    I --> J[Ambil orders beserta order_items]
    J --> K[Tampilkan ringkasan, grafik, dan tabel]
    K --> L[Subscribe Supabase Realtime]
    L --> M{Status channel?}
    M -->|SUBSCRIBED| N[Tampilkan badge Live]
    M -->|Connecting| O[Tampilkan badge Menghubungkan]
    M -->|Error atau Timeout| P[Tampilkan badge Offline]
    P --> Q[Polling data tiap 15 detik]
    Q --> R[Coba subscribe ulang tiap 10 detik]
    R --> L

    N --> S{Event realtime?}
    S -->|INSERT order| T[Ambil order lengkap beserta item]
    T --> U[Tambah order ke atas daftar]
    U --> V[Tampilkan toast order baru]
    S -->|UPDATE order| W[Perbarui status order di state]
    S -->|Tidak ada event| X[Menunggu]
    X --> S

    K --> Y[Admin mencari atau memfilter order]
    Y --> Z[Perbarui halaman dan daftar order]
    K --> AA[Admin mengubah status order]
    AA --> AB[Validasi status dan sesi admin]
    AB --> AC[Update order melalui Server Action]
    AC --> AD{Berhasil?}
    AD -->|Tidak| AE[Tampilkan pesan error]
    AD -->|Ya| AF[Perbarui state dan realtime]

    K --> AG[Admin mengekspor CSV]
    AG --> AH[Buat CSV dari data hasil filter]
    AH --> AI[Unduh file laporan]

    K --> AJ[Admin membuka Kelola Produk]
    AJ --> AK[Ambil seluruh produk]
    AK --> AL{Aksi produk?}
    AL -->|Tambah| AM[Validasi form dan insert produk]
    AL -->|Ubah| AN[Validasi form dan update produk]
    AL -->|Aktifkan atau Nonaktifkan| AO[Update is_active]
    AM --> AP[Revalidasi halaman produk dan katalog]
    AN --> AP
    AO --> AP
    AP --> AQ[Tampilkan hasil terbaru]

    I --> AR[Admin klik Logout]
    AR --> AS[Supabase Auth signOut]
    AS --> AT[Redirect ke /admin/login]
```
