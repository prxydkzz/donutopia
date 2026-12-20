/* ==== PENGATURAN TOKO – ubah di sini ==== */
const DONUTOPIA = {
  // Contact person: hanya untuk pelanggan bertanya / melapor kendala
  kontak: [
    // avatar: 'cowo' atau 'cewe' (gambar ilustrasi). foto: 'images/kontak/nama-file' (tanpa .jpg) untuk memakai foto asli, boleh dikosongkan
    { nama: 'Contact Person 1', wa: '62895350507788', tampil: '0895-3505-07788', avatar: 'cowo', foto: '' },
    { nama: 'Contact Person 2', wa: '6285794229823', tampil: '0857-9422-9823', avatar: 'cewe', foto: '' }
  ],
  // Tim produksi: menerima pesan WhatsApp saat pelanggan membuat pesanan
  // !! GANTI nomor di bawah dengan nomor WhatsApp asli (format 62, tanpa 0 / + / spasi) !!
  tim: {
    donat: { nama: 'Raizal', wa: '6281913206959' },   // tim produksi DONAT
    atk:   { nama: 'Zahra',  wa: '6287847094093' }    // tim produksi ALAT TULIS (ATK)
  },
  // Akun admin untuk MODE LOKAL saja (percobaan)
  adminEmail: 'admin@donutopia.id',
  adminPass:  'donut123',
  storeKey: 'donutopia_orders',

  // Metode pembayaran. E-wallet: pesanan langsung tercatat LUNAS. COD: menunggu sampai barang diterima & dibayar.
  // !! GANTI nomor & nama rekening tim keuangan di bawah dengan yang asli !!
  bayar: {
    cod:       { nama: 'Cash di tempat (COD)', ewallet: false },
    dana:      { nama: 'DANA',      ewallet: true, atasNama: 'Farah ardiyanti nur safitri', nomor: '088994297896' },
    shopeepay: { nama: 'ShopeePay', ewallet: true, atasNama: 'Farah ardiyanti nur safitri', nomor: '087867137095' },
    seabank:   { nama: 'SeaBank',   ewallet: true, atasNama: 'Marshelinomorgan', nomor: '901404862840' }
  },

  // Backsound santai (taruh file mp3 di folder audio/)
  musik: 'audio/backsound.mp3',

  // Info proyek (tampil di halaman Tentang > "Tim di Balik DONUTOPIA"). Kosongkan teks yang tidak perlu.
  proyek: { kampus: 'Universitas Muhammadiyah Sidoarjo', prodi: 'Bisnis Digital', kelas: '3-A1', matkul: 'Design Web', dosen: 'Akbar Wiguna, S.Pd., M..Pd.', tahun: 2026 },

  // Daftar anggota kelompok (6 orang: 3 cowo, 3 cewe). avatar: 'cowo' / 'cewe'.
  // foto: 'images/tim/nama-file' (tanpa .jpg, opsional). nim: boleh dikosongkan.
  anggota: [
    { nama: 'Dika', peran: 'Contact Person',                  avatar: 'cowo', foto: '', nim: '' },
    { nama: 'Chelsea',  peran: 'Contact Person',              avatar: 'cewe', foto: '', nim: '' },
    { nama: 'Raizal', peran: 'Tim Produksi Donat',            avatar: 'cowo', foto: '', nim: '' },
    { nama: 'Zahra',  peran: 'Tim Produksi Alat Tulis (ATK)', avatar: 'cewe', foto: '', nim: '' },
    { nama: 'Farah',  peran: 'Admin Keuangan',                avatar: 'cewe', foto: '', nim: '' },
    { nama: 'Candra', peran: 'Admin Pesanan',                 avatar: 'cowo', foto: '', nim: '' }
  ]
};
