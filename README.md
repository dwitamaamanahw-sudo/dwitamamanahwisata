# Dwitama Amanah Wisata — Website Portofolio

## Halaman aktif

Halaman utama adalah `index.html`. Saat ini halaman memuat `css/styles.css` dan `js/app.js`.

- Bagian hero, empat layanan, portofolio dengan pencarian/filter/lightbox, Tentang Kami, dan kontak.
- Perencana perjalanan yang menyiapkan pesan WhatsApp, serta tautan WhatsApp dan Instagram.
- Formulir kelola galeri, impor/ekspor cadangan, dan login admin tersedia di markup; penyimpanan Supabase belum aktif sampai prasyarat integrasi di bawah dipenuhi.

File `css/effects.css`, `css/v4.css`, `css/v5.css`, `js/effects.js`, `js/v4.js`, dan `js/v5.js` belum dimuat oleh `index.html`. Karena itu globe v5, tema terang/gelap, dan efek tambahan yang dijelaskan oleh file tersebut bukan bagian dari tampilan aktif saat ini.

## Cara menjalankan

Jalankan `index.html` melalui VS Code Live Server atau hosting HTTPS. Jangan membukanya sebagai `file://`. Untuk fitur galeri/admin online, siapkan Supabase dan integrasi script seperti dijelaskan di bagian berikut.

## Galeri online (Supabase)

`js/app.js` dirancang menggunakan Supabase Database untuk data portofolio, Supabase Storage untuk foto, dan Supabase Auth untuk login admin. Skema tabel, Row Level Security (RLS), bucket, serta policy tersedia di `supabase/supabase-schema.sql`.

**Status integrasi:** `index.html` saat ini belum memuat Supabase JS v2 atau `js/supabase-config.js`. Galeri online dan login admin belum dapat digunakan sampai keduanya ditambahkan sebelum `js/app.js`:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-config.js"></script>
<script src="js/app.js"></script>
```

Teks peringatan penyimpanan pada dialog kelola di `index.html` juga masih menyebut penyimpanan di browser; sesuaikan teks itu setelah integrasi Supabase diaktifkan.

### Setup pertama kali

1. Gunakan proyek Supabase yang dimiliki perusahaan. `js/supabase-config.js` berisi Project URL dan publishable key; jangan pernah menaruh `service_role` key atau password database di frontend.
2. Buka **SQL Editor** di Supabase, salin seluruh isi `supabase/supabase-schema.sql`, lalu jalankan.
3. Di **Authentication → Users**, buat akun admin dengan email perusahaan dan password kuat. Pendaftaran publik tidak diperlukan.
4. Salin UUID akun admin tersebut, lalu daftarkan di SQL Editor:
   ```sql
   insert into public.portfolio_admins (user_id)
   values ('UUID-AKUN-ADMIN');
   ```
5. Matikan pendaftaran pengguna publik di pengaturan **Authentication**. Akses tulis dibatasi oleh RLS dan daftar `portfolio_admins`.
6. Tambahkan script Supabase seperti contoh di atas, lalu jalankan situs melalui HTTPS atau VS Code Live Server. Pengunjung umum hanya dapat membaca portofolio yang dipublikasikan.

Bucket foto bersifat publik agar pengunjung dapat melihat foto portofolio, tetapi unggah dan hapus hanya diizinkan untuk admin. RLS harus tetap aktif. Jangan unggah foto atau dokumen sensitif tanpa izin pelanggan.

### Memindahkan portofolio lama

Sebelum mengganti versi situs lama, unduh cadangan dari browser yang menyimpan galeri. Setelah Supabase siap dan integrasi diuji, login sebagai admin dan pulihkan cadangan. Simpan file cadangan dengan aman dan hapus setelah tidak dibutuhkan.

## Serah-terima pengelola

- Pastikan repository dimiliki akun perusahaan atau GitHub Organization. Untuk Organization, miliki setidaknya dua owner perusahaan dan berikan pengelola pengganti akses yang sesuai.
- Tambahkan akun pengelola baru sendiri di GitHub dan Supabase; jangan berbagi password atau akun pribadi.
- Transfer repository GitHub **tidak** memindahkan proyek Supabase. Pastikan proyek, email pemulihan, autentikasi dua faktor, hosting, domain/DNS, dan kredensial layanan dikelola perusahaan.
- Uji login admin serta galeri publik dengan pengelola baru sebelum mencabut akses pengelola lama.
- Setelah serah-terima diverifikasi, cabut akses GitHub dan Supabase milik orang yang sudah tidak mengelola proyek.

## Privasi

Minta persetujuan pelanggan sebelum menampilkan foto, nama, bukti pemesanan, nomor tiket, paspor, nomor telepon, atau detail perjalanan. Jangan tampilkan dokumen identitas maupun data sensitif pelanggan. File cadangan berisi data pelanggan, jadi simpan dengan aman.
