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
  // QR QRIS: taruh gambarnya di folder images/qris/ (dana.png, gopay.png, shopeepay.png, seabank.png)
  bayar: {
    cod:       { nama: 'Cash di tempat (COD)', ewallet: false },
    dana:      { nama: 'DANA',      ewallet: true, atasNama: 'Tim Keuangan DONUTOPIA', nomor: '081200000011', qr: 'images/qris/dana' },
    gopay:     { nama: 'GoPay',     ewallet: true, atasNama: 'Tim Keuangan DONUTOPIA', nomor: '081200000012', qr: 'images/qris/gopay' },
    shopeepay: { nama: 'ShopeePay', ewallet: true, atasNama: 'Tim Keuangan DONUTOPIA', nomor: '081200000013', qr: 'images/qris/shopeepay' },
    seabank:   { nama: 'SeaBank',   ewallet: true, atasNama: 'Tim Keuangan DONUTOPIA', nomor: '901234567890', qr: 'images/qris/seabank' }
  },

  // Backsound santai (taruh file mp3 di folder audio/)
  musik: 'audio/backsound.mp3'
};
