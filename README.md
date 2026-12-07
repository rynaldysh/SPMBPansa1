# SPMBPansa1 - Sistem Penerimaan Murid Baru (SPMB)
Portal Sistem Penerimaan Murid Baru (SPMB) SMK Pancasila 1 Kutoarjo berbasis **React + Vite + Tailwind CSS** dan **Supabase**.

## Fitur Utama
- **Beranda (`/`)**: Dashboard statistik pendaftar diterima per jurusan & gender (Chart.js) dan navigasi cepat.
- **Pendaftaran Mandiri (`/pendaftaran-mandiri`)**: Formulir pendaftaran online untuk calon siswa baru dengan validasi usia (14-21 tahun) dan pengecekan duplikasi otomatis.
- **Pos 1: Pendaftaran (`/pos1`)**: Input/edit data pendaftar oleh panitia, pencarian berdasarkan nomor pendaftaran, auto-generate nomor pendaftaran (`27xxx`), serta cetak formulir 2 halaman A4 siap print.
- **Pos 2: Minat Bakat (`/pos2`)**: Input tinggi badan, berat badan, lingkar kepala, dan tes buta warna (mendukung Supabase maupun fallback LocalStorage).
- **Pos 3: Data Online (`/pos3`)**: Pelengkapan data kependudukan (NIK, KK, Akta, PIP/KIP), fisik, orang tua, dan wali.
- **Pos 4: Verifikasi & Kontrol Admin (`/pos4`)**: Validasi berkas (SKL, Akte, PIP), atribut (Baju, Celana), status penerimaan, daftar ulang, kode voucher referral, dan aksi massal dinamis.
- **Dashboard Admin (`/admin`)**:
  - **Rekap & Cek Voucher (`/admin/rekap`)**: Filter, pencarian kode voucher, penandaan penukaran voucher, dan ekspor CSV.
  - **Presensi Kehadiran MPLS (`/admin/presensi-mpls`)**: Kontrol kehadiran siswa MPLS secara individual maupun massal.

## Cara Menjalankan di Lokal
1. Install dependensi:
   ```bash
   npm install
   ```
2. Jalankan server development:
   ```bash
   npm run dev
   ```

## Cara Deploy ke GitHub Pages (`SPMBPansa1`)
1. Buat repository baru di GitHub dengan nama **`SPMBPansa1`**.
2. Push seluruh isi folder ini ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit SPMBPansa1 React Vite Tailwind"
   git branch -M main
   git remote add origin https://github.com/<USERNAME_GITHUB>/SPMBPansa1.git
   git push -u origin main
   ```
3. Buka tab **Settings > Pages** di repository GitHub Anda, lalu pada bagian **Build and deployment > Source**, pilih **GitHub Actions**.
4. Workflow `.github/workflows/deploy.yml` akan otomatis mem-build dan men-deploy aplikasi ke `https://<USERNAME_GITHUB>.github.io/SPMBPansa1/`.
