# LOGITRACK (`logitrack.vercel.app`)

**LOGITRACK: Pengembangan Sistem Monitoring dan Pelacakan Pengiriman Barang Berbasis GPS untuk Meningkatkan Transparansi Logistik**

Aplikasi web modern minimalis untuk platform SaaS monitoring pengiriman barang berbasis GPS (Proposal PKM-Kewirausahaan 2026, Universitas Muhammadiyah Purwokerto).

## Fitur Utama
- **Lacak Resi Publik (Pelanggan):** Cari nomor resi, lihat posisi kurir secara *real-time* di peta interaktif Purwokerto/Banyumas, estimasi waktu tiba (ETA), dan riwayat status pengiriman.
- **Dasbor Admin Monitoring Armada:** Pantau seluruh kurir aktif dalam satu layar peta, statistik pengiriman, dan formulir pembuatan resi baru.
- **Mode Kurir GPS & Proof of Delivery (PoD):** Simulasi broadcast koordinat GPS, pembaruan status (*Picked Up*, *In Transit*, *Delivered*), serta tanda tangan digital penerima (HTML5 Canvas).
- **Paket Harga SaaS:** Informasi paket langganan tahunan Basic (Rp950.000/thn) dan Pro (Rp1.500.000/thn).
- **Mode Siang & Malam (Light/Dark Mode):** Palet warna modern minimalis campuran biru dan putih/hitam dengan tombol *rounded corner*.

## Struktur Repositori
```text
logitrack-web/
├── index.html          # Halaman utama & UI aplikasi
├── src/
│   ├── styles.css      # Styling tambahan & tema Light/Dark
│   └── app.js          # Logika interaktif, simulasi GPS & Canvas PoD
├── vercel.json         # Konfigurasi deployment Vercel
├── package.json        # Metadata proyek
└── README.md           # Dokumentasi
```

## Cara Deploy ke Vercel
### Opsi 1: Melalui GitHub (Direkomendasikan)
1. Ekstrak file `.zip` ini dan unggah isinya ke repositori GitHub baru (misalnya `logitrack`).
2. Buka [vercel.com](https://vercel.com), login, lalu klik **Add New... → Project**.
3. Import repositori GitHub `logitrack`.
4. Biarkan pengaturan *Framework Preset* sebagai **Other**, lalu klik **Deploy**.

### Opsi 2: Melalui Vercel CLI
```bash
npm i -g vercel
vercel
```
