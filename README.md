# XiteFit — Aplikasi Kesehatan & Kebugaran Glassmorphism

![Version](https://img.shields.io/badge/version-v1.3.0-60a5fa?style=flat-square)
![Open Source](https://img.shields.io/badge/Open%20Source-MIT%20License-38bdf8?style=flat-square)
![Total Download](https://img.shields.io/github/downloads/Frse-Xite/xitefit/total?label=Total%20Download&style=flat-square&color=818cf8)
![Latest Release](https://img.shields.io/github/v/release/Frse-Xite/xitefit?label=Release&style=flat-square&color=64748b)

**XiteFit** adalah proyek **Open Source (MIT License)** aplikasi pemantau kesehatan dan kebugaran lengkap bertema **Dark Cosmic Glassmorphism** yang dikembangkan oleh **XiteHub Developer**. Kontribusi, *issue*, dan *pull request* dari komunitas sangat terbuka.

<p align="center">
  <img src="./docs/xitefit-preview.png" alt="XiteFit Dark Cosmic Glassmorphism Preview" width="320" />
</p>

---

## Fitur Utama

- **Dashboard Aktivitas Harian (Beranda)**
  - Cincin progres **Langkah Harian** dengan pencatat langkah cepat & simulasi pedometer *live*.
  - Metrik ringkas: **Kalori**, **Jarak (`km`)**, **Heart Pts**, dan **Move Time (`min`)**.
  - Grafik **Aktivitas Hari Ini** 24 jam interaktif.
- **Aktivitas Tidur**
  - Pencatatan jam tidur & bangun, skor kualitas tidur, serta pembagian fase **Deep, REM, Ringan, dan Terjaga**.
- **Berat Badan, Tinggi Badan & Kalkulator Kesehatan**
  - Input langsung berat badan (`kg`), tinggi badan (`cm`), dan lingkar pinggang (`cm`) beserta riwayat pengukuran.
  - Perhitungan otomatis **BMI**, **Berat Badan Ideal**, **BMR**, **TDEE**, **Estimasi Lemak Tubuh (%)**, kebutuhan air harian, dan **Zona Detak Jantung Maksimal**.
- **Hidrasi, Nutrisi & Olahraga**
  - Pelacak asupan air harian (`+250ml` / `+500ml`), pencatatan kalori & makro makanan (Karbohidrat, Protein, Lemak), sesi olahraga dengan **Timer Live**, tanda vital (BPM, SpO2, Tensi, Stres), dan latihan **Pernapasan 4-7-8**.
- **Jurnal Aktivitas (Ala Google Fit)**
  - Linimasa lengkap aktivitas harian: olahraga, perjalanan berkendara, sesi tidur, makanan, dan catatan refleksi manual dengan filter kategori.
- **Koneksi Perangkat Wearable (Bluetooth BLE & Sinkronisasi Cepat)**
  - Mendukung Web Bluetooth API (`heart_rate` / `battery_service`) serta koneksi cepat smartwatch/smartband dengan pemantauan detak jantung *live* dan status baterai.
- **Mode Berkendara & Deteksi Otomatis**
  - Sensor kecepatan GPS (`≥ 20 km/jam`) otomatis mengaktifkan Mode Berkendara, menjeda penghitungan langkah palsu saat di motor/mobil, dan mencatat perjalanan ke Jurnal.
- **Pelacak Siklus Lengkap**
  - Pemantauan hari siklus, fase (Menstruasi, Folikuler, Masa Subur & Ovulasi, Luteal), hitung mundur siklus berikutnya, dan catatan gejala harian.
- **Akun Google, Backup Otomatis & Foto Profil**
  - Login dengan akun Google untuk sinkronisasi & pencadangan data otomatis (tanpa perlu ekspor/impor file JSON manual).
  - Foto profil otomatis mengikuti akun Google atau dapat diganti langsung dari galeri perangkat.
- **Notifikasi Pintar & Ringkasan 00:00**
  - Notifikasi otomatis saat target harian tercapai (langkah, air minum, tidur, kebiasaan).
  - Penjadwalan **Ringkasan Aktivitas Harian otomatis jam 00:00** + tombol uji langsung di menu Profil.
- **Tips & Trik Kesehatan Personal**
  - Rekomendasi praktis berdasarkan BMI, durasi tidur, langkah, dan hidrasi pengguna.

---

## Menjalankan Secara Lokal & Konfigurasi Google OAuth

```bash
cp .env.example .env
# (Opsional) Isi VITE_GOOGLE_CLIENT_ID dari Google Cloud Console untuk OAuth Google asli
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

---

## Release Android APK (v1.0.0) & Keamanan Google Play Protect

Proyek ini sudah dilengkapi konfigurasi **Capacitor Android** (`capacitor.config.ts`) dengan `applicationId: com.frsexite.xitefit` dan alur otomatisasi **GitHub Actions** (`.github/workflows/release-apk.yml`) untuk menghasilkan APK rilis bertanda tangan (`v1/v2/v3` + `zipalign`).

### Agar APK Tidak Diblokir / Diperingatkan Google Play Protect
1. **Gunakan Release Keystore Permanen (bukan debug key)**:
   Buat keystore rilis satu kali di mesin lokal:
   ```bash
   keytool -genkeypair -v -keystore xitefit-release.keystore -alias xitefit \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **Simpan ke GitHub Repository Secrets** (`Settings → Secrets and variables → Actions`):
   - `ANDROID_KEYSTORE_BASE64` (hasil encode Base64 file `xitefit-release.keystore`)
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS` (`xitefit`)
   - `ANDROID_KEY_PASSWORD`
3. **Buat Tag Versi untuk Merilis APK Otomatis**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   GitHub Actions akan otomatis membangun, menandatangani, dan melampirkan `XiteFit-v1.0.0-release.apk` di halaman **GitHub Releases**.
4. **Verifikasi Publisher (Direkomendasikan untuk Distribusi Publik)**:
   Untuk menghilangkan sepenuhnya peringatan *Play Protect* pada semua perangkat Android baru, daftarkan `applicationId` dan SHA-256 signing key tersebut melalui **Google Play Console** (atau formulir banding/verifikasi Google Play Protect untuk developer).

---

## Versi & Changelog

- **v1.3.0** — Proyek resmi Open Source (MIT License), upgrade alur Login Google OAuth + permintaan izin perangkat (Notifikasi, Lokasi, Wearable) di awal onboarding, hapus tombol uji/izin notifikasi di Pengaturan, dan tampilkan pemilih tanggal khusus di tab Statistik saja.
- **v1.2.0** — Layar login Google saat instalasi pertama, Beranda lebih bersih (tanpa BMI & target berat badan), Tips & Trik fade otomatis tiap 4 detik dengan progress bar, Heart Pts berbasis sensor wearable + popup deteksi Bluetooth otomatis, Jurnal langkah harian tercatat otomatis tanpa input manual, tab Profil ringkas dengan ikon Pengaturan (gear) & dropdown glassmorphism kustom, serta footer XiteHub Developer.
- **v1.1.0** — Penambahan Jurnal Aktivitas ala Google Fit, Koneksi Wearable (Bluetooth BLE & cepat), Mode Berkendara dengan deteksi kecepatan otomatis, dan Pelacak Siklus Lengkap.
- **v1.0.0** — Rilis perdana: UI Dark Cosmic Glassmorphism, pelacak langkah/kalori/jarak/tidur/hidrasi/nutrisi/olahraga/vital, kalkulator BMI/BMR/TDEE, Google Login + auto-backup, ganti foto profil, notifikasi target & ringkasan 00:00, tips kesehatan, dan pipeline release APK.
