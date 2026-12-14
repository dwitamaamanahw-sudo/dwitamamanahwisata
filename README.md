# Dwitama Amanah Wisata — Website Portofolio (v5)

## Cara menjalankan

1. Pastikan konfigurasi dan database Supabase mengikuti bagian **Galeri online** di bawah.
2. Jalankan situs melalui VS Code Live Server atau hosting HTTPS; jangan membuka `index.html` sebagai `file://`.
3. Login melalui **Kelola galeri** di footer, lalu pilih **Tambah Portofolio**.
4. Isi judul, kategori, tanggal, deskripsi, pilih/seret foto, centang izin publikasi, lalu simpan.

## Yang baru di v5

File baru: `v5.css` dan `v5.js`.

- Globe 3D interaktif di hero menampilkan rute dari Jakarta ke 25 kota tujuan. Seret globe untuk memutar, atau pilih kota lalu **Rencanakan ke ...** untuk mengisi perencana. Ubah daftar `CITIES` di `v5.js` untuk mengatur rute.
- Perencana bertahap 3 langkah: Layanan, Detail, Kirim.
- Bagian destinasi menampilkan enam kota populer; kota lainnya tersedia di globe dan pilihan tambahan pada perencana.
- Tombol tema terang/gelap; pilihan tema tersimpan di browser.

## Fitur versi sebelumnya

- v4 menambahkan detail layanan, destinasi populer, alur layanan, pengurutan galeri, dan detail interaksi perencana. Teks di `v4.js` (objek `SVC`, `DEST`, `STEPS`) dapat disesuaikan.
- v3 menambahkan efek interaksi dan animasi melalui `effects.css` dan `effects.js`; efek menghormati pengaturan kurangi gerakan.
- Fitur lain mencakup galeri dengan pencarian/filter/lightbox, perencana WhatsApp, tombol WhatsApp dan Instagram, serta logo DAW di header, footer, bagian Tentang Kami, dan favicon.

**Tampilan & interaksi**

- Pesawat mengorbit di hero dan cahaya emas mengikuti gerak kursor.
- Menu aktif mengikuti bagian yang sedang dilihat, plus garis progres scroll.
- Galeri: pencarian, filter dengan jumlah item, lightbox (panah kiri/kanan, geser di HP).
- Kartu layanan punya tombol **Tanya layanan ini** yang mengisi perencana otomatis.
- Perencana WhatsApp: pilih layanan, tujuan, tanggal, jumlah orang, lihat pratinjau pesan, lalu kirim ke nomor yang sesuai (Tiket, Hotel, atau Hotline).
- Tombol WhatsApp dan Instagram melayang, notifikasi dengan **Urungkan** saat menghapus.

## Penyimpanan lokal versi sebelum Supabase

- Versi lama menyimpan data di browser (`localStorage` atau IndexedDB). Data lokal hanya tersedia di browser/perangkat yang menyimpannya.
- Jika memigrasikan galeri lama, gunakan fitur **Unduh cadangan** pada versi lama, lalu **Pulihkan cadangan** setelah versi Supabase siap. Simpan file cadangan dengan aman.

## Galeri online (Supabase)

Galeri menggunakan Supabase Database untuk informasi portofolio, Supabase Storage untuk foto, dan Supabase Auth untuk login admin. Tabel, Row Level Security (RLS), bucket, serta policy dibuat oleh `supabase-schema.sql`.

### Setup pertama kali

1. Gunakan proyek Supabase yang dimiliki perusahaan. `supabase-config.js` berisi Project URL dan publishable key; jangan pernah menaruh `service_role` key atau password database di frontend.
2. Buka **SQL Editor** di Supabase, salin seluruh isi `supabase-schema.sql`, lalu jalankan.
3. Di **Authentication → Users**, buat akun admin dengan email perusahaan dan password kuat. Pendaftaran publik tidak diperlukan.
4. Salin UUID akun admin tersebut, lalu daftarkan di SQL Editor:
   ```sql
   insert into public.portfolio_admins (user_id)
   values ('UUID-AKUN-ADMIN');
   ```
5. Matikan pendaftaran pengguna publik di pengaturan **Authentication**. Akses tulis dibatasi oleh RLS dan daftar `portfolio_admins`.
6. Jalankan situs melalui HTTPS atau VS Code Live Server. Pengunjung umum hanya dapat membaca portofolio yang dipublikasikan.

**Pemeriksaan integrasi:** `app.js` memerlukan Supabase JS v2 dan `supabase-config.js` untuk dimuat sebelum `app.js`. Saat README ini diperbarui, `index.html` belum memuat kedua script tersebut; galeri online dan login admin belum dapat dipakai sampai script ditambahkan. Uji login dan pemuatan galeri setelah integrasi diperbaiki.

Bucket foto bersifat publik agar pengunjung dapat melihat foto portofolio, tetapi unggah dan hapus hanya diizinkan untuk admin. RLS harus tetap aktif. Jangan unggah foto atau dokumen sensitif tanpa izin pelanggan.

### Memindahkan portofolio lama

Sebelum mengganti versi situs lama, unduh cadangan dari browser yang menyimpan galeri. Setelah Supabase siap dan versi baru dibuka lewat HTTPS, login sebagai admin dan pulihkan cadangan. Simpan file cadangan dengan aman dan hapus setelah tidak dibutuhkan.

## Serah-terima pengelola

- Pastikan repository dimiliki akun perusahaan atau GitHub Organization. Untuk Organization, miliki setidaknya dua owner perusahaan dan berikan pengelola pengganti akses yang sesuai.
- Tambahkan akun pengelola baru sendiri di GitHub dan Supabase; jangan berbagi password atau akun pribadi.
- Transfer repository GitHub **tidak** memindahkan proyek Supabase. Pastikan proyek, email pemulihan, autentikasi dua faktor, hosting, domain/DNS, dan kredensial layanan dikelola perusahaan.
- Uji login admin serta galeri publik dengan pengelola baru sebelum mencabut akses pengelola lama.
- Setelah serah-terima diverifikasi, cabut akses GitHub dan Supabase milik orang yang sudah tidak mengelola proyek.

## Privasi

Minta persetujuan pelanggan sebelum menampilkan foto, nama, bukti pemesanan, nomor tiket, paspor, nomor telepon, atau detail perjalanan. Jangan tampilkan dokumen identitas maupun data sensitif pelanggan. File cadangan berisi data pelanggan, jadi simpan dengan aman.
