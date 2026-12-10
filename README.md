# Mini E-Commerce Quick Order

Mini e-commerce dengan guest checkout, keranjang lokal, dan dashboard admin
berbasis Next.js, Supabase, dan Tailwind CSS.

## Setup lokal

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan
   `SUPABASE_SERVICE_ROLE_KEY` dari project Supabase. Jangan pernah mengekspos
   service-role key melalui variabel `NEXT_PUBLIC_*`.
3. Jalankan schema database:

   ```bash
   # Jalankan isi supabase/schema.sql pada SQL Editor Supabase
   ```

4. Install dependency dan jalankan aplikasi:

   ```bash
   npm install
   npm run dev
   ```

5. Buka `http://localhost:3000`.

## Membuat user admin

User admin dibuat melalui Supabase Auth, bukan melalui formulir aplikasi.

1. Buka project Supabase, lalu pilih **Authentication > Users**.
2. Klik **Add user** atau **Invite user**.
3. Isi email dan password yang kuat.
4. Aktifkan **Auto Confirm User** jika ingin user langsung dapat login tanpa
   konfirmasi email.
5. Simpan user. Akun tersebut dapat masuk melalui
   `http://localhost:3000/admin/login`.

Semua route `/admin/*` dilindungi. Pengguna tanpa sesi aktif akan diarahkan ke
halaman login, dan pengguna yang sudah login akan diarahkan dari halaman login
ke dashboard.
