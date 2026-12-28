# Dwitama Ameera Wisata: website portofolio (v6)

## Cara menjalankan
1. Pastikan konfigurasi dan database Supabase mengikuti bagian **Galeri online** di bawah.
2. Jalankan lewat VS Code Live Server atau hosting HTTPS; jangan membuka `index.html` sebagai `file://`.
3. Login lewat **Kelola galeri** di bagian bawah halaman, lalu pilih **Tambah portofolio**.

## Isi folder
- `index.html`: isi dan teks halaman.
- `styles.css`: seluruh tampilan. Warna diatur di bagian paling atas; tema gelap (tampilan awal, hitam emas) di blok `[data-tema=dark]`.
- `app.js`: galeri online, login admin, cadangan, dan pesan WhatsApp. Nomor WhatsApp ada di `CONTACTS` dan juga di `index.html`.
- `ui.js`: globe, tema, pengisian perencana, dan zoom foto. Kota diatur di `CITIES`.
- `assets/destinasi/`: ilustrasi kota. Untuk memakai foto asli, simpan foto di folder ini lalu ganti nama filenya di `index.html`.
- `assets/logo-dwitama-ameera-wisata-horizontal.png`: logo mendatar untuk bagian atas dan bawah halaman.
- `assets/logo-dwitama-ameera-wisata.png`: logo utama di bagian Tentang kami.
- `assets/logo-mark.png`: simbol DAW kecil di pratinjau WhatsApp.
- `assets/og.jpg`: gambar saat tautan dibagikan. Setelah domain tetap, isi alamat lengkapnya pada `og:image` di `index.html`.

## Yang berubah di v6
- Nama menjadi **Dwitama Ameera Wisata** di halaman, pesan WhatsApp, dan logo.
- Tampilan baru: hitam emas sebagai awal, tema terang lewat tombol di menu.
- Globe memakai peta daratan Natural Earth dan menampilkan rute dari Jakarta ke 25 kota.
- Formulir singkat di beranda mengisi perencana WhatsApp.
- `effects.*`, `v4.*`, dan `v5.*` digabung ke `styles.css` dan `ui.js`. Efek partikel, cahaya kursor, kartu miring, teks berjalan, dan tombol melayang Instagram/TikTok dihapus.
- Database Supabase, foto, dan akun admin tidak berubah.

## Galeri online (Supabase)
Galeri menggunakan Supabase Database untuk informasi portofolio, Supabase Storage untuk foto, dan Supabase Auth untuk login admin.

### Setup pertama kali
1. Pastikan `supabase-config.js` berisi Project URL dan **publishable key** proyek Supabase. Kunci ini memang digunakan frontend; jangan pernah menaruh `service_role` key atau password database di file situs.
2. Buka **SQL Editor** di Supabase, salin seluruh isi `supabase-schema.sql`, lalu jalankan.
3. Di **Authentication → Users**, buat akun admin dengan email dan password kuat. Pendaftaran publik tidak diperlukan.
4. Salin UUID akun admin tersebut, lalu jalankan di SQL Editor:
   ```sql
   insert into public.portfolio_admins (user_id)
   values ('UUID-AKUN-ADMIN');
   ```
5. Matikan pendaftaran pengguna publik di pengaturan **Authentication**. Akses tulis tetap dibatasi oleh Row Level Security dan daftar `portfolio_admins`.
6. Jalankan situs melalui HTTPS atau server lokal seperti VS Code Live Server. Jangan membuka `index.html` sebagai `file://`.
7. Tekan **Kelola galeri** untuk masuk dengan akun admin. Pengunjung umum hanya dapat membaca portofolio yang dipublikasikan.

### Memindahkan portofolio lama
Sebelum mengganti versi situs lama, masuk ke mode kelola di browser yang menyimpan galeri, lalu pilih **Unduh cadangan**. Setelah Supabase siap dan versi baru dibuka lewat HTTPS, login sebagai admin dan pilih **Pulihkan cadangan**. Simpan file cadangan di tempat aman dan hapus setelah tidak dibutuhkan.

Bucket foto bersifat publik agar foto portofolio dapat dilihat pengunjung, tetapi unggah dan hapus hanya diizinkan untuk admin. Unggah hanya foto yang sudah mendapat persetujuan pelanggan; jangan unggah paspor, tiket, nomor telepon, atau informasi sensitif lainnya.

## Privasi
Minta persetujuan pelanggan sebelum menampilkan foto, nama, bukti pemesanan, nomor tiket, paspor, nomor telepon, atau detail perjalanan. Jangan tampilkan dokumen identitas maupun data sensitif pelanggan. File cadangan berisi data pelanggan, jadi simpan dengan aman.
