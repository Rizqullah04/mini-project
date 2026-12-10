# Instruksi Proyek

## Konteks

Proyek ini adalah **Mini E-Commerce (Quick Order)** dengan fitur **Guest Checkout** dan **Dashboard Admin real-time**.

## Stack Teknologi

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth, dan Realtime)
- Recharts
- Vercel

## Aturan Pengembangan

- Tulis kode yang rapi, modular, mudah dipahami, dan mudah diuji.
- Gunakan komponen serta utilitas kecil yang memiliki tanggung jawab jelas.
- Validasi seluruh input pengguna dan data eksternal dengan **Zod**.
- Buat UI yang responsif dengan pendekatan **mobile-first**.
- Gunakan bahasa Indonesia untuk teks UI, pesan validasi, dan pesan kesalahan yang terlihat pengguna.
- Jangan pernah hardcode secret atau kredensial; gunakan variabel lingkungan pada `.env.local`.
- Tambahkan komentar singkat hanya pada bagian logika penting yang tidak langsung jelas.
- Terapkan pola aman untuk Supabase, termasuk RLS dan pemisahan akses antara pengguna tamu dan admin.
- Gunakan TypeScript secara ketat dan hindari `any`.
- Pertahankan konsistensi gaya, struktur folder, dan pola yang sudah digunakan proyek.
- Pastikan perubahan tetap aman untuk akses real-time dan tidak menyebabkan pembaruan UI yang tidak perlu.
