# XiteFit — Aplikasi Kesehatan & Kebugaran Glassmorphism

![Version](https://img.shields.io/badge/version-v1.0.0--beta.2%20(Beta%20Batch%201)-60a5fa?style=flat-square)
![Open Source](https://img.shields.io/badge/Open%20Source-MIT%20License-38bdf8?style=flat-square)
![Total Download](https://img.shields.io/github/downloads/Frse-Xite/xitefit/total?label=Total%20Download&style=flat-square&color=818cf8)
![Latest Release](https://img.shields.io/github/v/release/Frse-Xite/xitefit?label=Release&style=flat-square&color=64748b)

**XiteFit** adalah aplikasi kesehatan & kebugaran **Open Source (MIT License)** bertema **Dark Cosmic Glassmorphism** besutan **XiteHub Developer**. Berjalan 100% lokal di perangkat tanpa perlu akun atau login, dibangun dan didistribusikan langsung melalui **GitHub Releases**.

<p align="center">
  <img src="./docs/xitefit-preview.png" alt="XiteFit Dark Cosmic Glassmorphism Preview" width="300" />
</p>

<p align="center">
  <a href="https://github.com/Frse-Xite/xitefit/releases/download/v1.0.0-beta.2/XiteFit-v1.0.0-beta.2-release.apk">
    <img src="https://img.shields.io/badge/Download_APK_v1.0.0--beta.2-Direct_Download-38bdf8?style=for-the-badge&logo=android&logoColor=ffffff&labelColor=0b1126" alt="Direct Download APK" />
  </a>
  <a href="https://github.com/Frse-Xite/xitefit/releases/tag/v1.0.0-beta.2">
    <img src="https://img.shields.io/badge/Beta_Batch_1-Release_Notes-818cf8?style=for-the-badge&logo=github&logoColor=ffffff&labelColor=0b1126" alt="Release Notes" />
  </a>
</p>

---

## Fitur Utama

- **Pelacak Langkah Otomatis (Sensor Gerakan)**
  - Menghitung langkah harian, kalori aktif, jarak tempuh, dan grafik aktivitas 24 jam secara otomatis dari sensor gerakan perangkat — tanpa input langkah manual.
- **Heart Pts & Koneksi Wearable (Bluetooth BLE)**
  - Mendukung koneksi smartwatch, smartband, dan sensor detak jantung BLE dengan deteksi otomatis serta pemantauan BPM secara *live*.
- **Mode Berkendara & Deteksi Kecepatan Otomatis**
  - Otomatis mendeteksi saat berkendara (`≥ 20 km/jam`), menjeda sensor langkah agar getaran kendaraan tidak tercatat sebagai langkah palsu, dan menyimpan riwayat perjalanan ke Jurnal.
- **Jurnal Aktivitas & Statistik Otomatis**
  - Linimasa aktivitas harian (jalan otomatis, olahraga, perjalanan berkendara, tidur, nutrisi) serta grafik tren 7 hari dan pemilih tanggal khusus di tab Statistik.
- **Tidur, Hidrasi, Nutrisi & Pelacak Siklus Lengkap**
  - Pencatatan fase tidur (*Deep, REM, Ringan*), asupan air harian, kalori & makro makanan, tanda vital, latihan pernapasan 4-7-8, dan pelacak siklus lengkap.
- **Berat & Tinggi Badan + Kalkulator Kesehatan**
  - Pencatatan berat & tinggi badan beserta riwayatnya, dilengkapi kalkulator **Kalori Istirahat**, **Kebutuhan Kalori Harian**, **Berat Badan Ideal**, **Estimasi Lemak Tubuh**, kebutuhan air, dan **Zona Detak Jantung Maksimal**.
- **Notifikasi Pintar & Tips Bergantian**
  - Pemberitahuan target tercapai, ringkasan otomatis pukul 00:00, serta Tips & Trik kesehatan yang berganti otomatis setiap 4 detik.
- **100% Lokal & Privat**
  - Tanpa login, tanpa pelacakan server, seluruh data tersimpan aman langsung di perangkat pengguna.

---

## Distribusi & Build Otomatis (GitHub Actions)

Seluruh proses *build* dan penandatanganan APK rilis (`v1/v2/v3` + `zipalign`) dijalankan otomatis oleh **GitHub Actions** setiap kali tag versi baru diterbitkan di repositori ini.

- **Direct Download APK (Beta Batch 1):** [XiteFit-v1.0.0-beta.2-release.apk](https://github.com/Frse-Xite/xitefit/releases/download/v1.0.0-beta.2/XiteFit-v1.0.0-beta.2-release.apk)
- **Semua Versi & Changelog:** [GitHub Releases](https://github.com/Frse-Xite/xitefit/releases)

---

## Riwayat Versi

- **v1.0.0-beta.2 (Beta Batch 1)** — Perbaikan tanda tangan native Android Gradle Plugin (`v1/v2/v3` + alignment Android 11–15) agar APK terinstal mulus di seluruh perangkat Android, plus fitur Cek Update otomatis via GitHub Releases di Pengaturan.
- **v1.0.0-beta.1 (Beta Batch 1)** — Rilis publik perdana APK Android via GitHub Releases: 100% lokal tanpa login, sensor langkah otomatis, Heart Pts berbasis wearable BLE, Jurnal Aktivitas otomatis, tidur, hidrasi, nutrisi, pelacak siklus lengkap, Mode Berkendara auto-deteksi, Tips fade 4 detik, modal Pengaturan dengan portal dropdown glassmorphism, dan Open Source (MIT License).

---

## Lisensi

Proyek ini dirilis sebagai perangkat lunak **Open Source** di bawah [MIT License](./LICENSE) © 2026 **XiteHub Developer**.
