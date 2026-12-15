export const VIRTUAL_ACCOUNT_BANKS = Object.freeze([
  {
    code: "MANDIRI",
    name: "Mandiri Virtual Account",
    shortName: "Mandiri",
    logo: "/images/payment-methods/mandiri-logo.png",
    prefix: "88708",
    randomDigits: 11,
  },
  {
    code: "BCA",
    name: "BCA Virtual Account",
    shortName: "BCA",
    logo: "/images/payment-methods/bca-logo.png",
    prefix: "3901",
    randomDigits: 12,
  },
  {
    code: "BRI",
    name: "BRI Virtual Account",
    shortName: "BRI",
    logo: "/images/payment-methods/bri-logo.png",
    prefix: "26215",
    randomDigits: 11,
  },
  {
    code: "BNI",
    name: "BNI Virtual Account",
    shortName: "BNI",
    logo: "/images/payment-methods/bni-logo.png",
    prefix: "988",
    randomDigits: 13,
  },
]);

export const EWALLET_METHODS = Object.freeze([
  {
    code: "GOPAY",
    name: "GoPay",
    shortName: "GoPay",
    logo: "/images/payment-methods/gopay-logo.jpg",
    paymentMethod: "QRIS",
  },
  {
    code: "OVO",
    name: "OVO",
    shortName: "OVO",
    logo: "/images/payment-methods/ovo-logo.png",
    paymentMethod: "QRIS",
  },
  {
    code: "DANA",
    name: "DANA",
    shortName: "DANA",
    logo: "/images/payment-methods/dana-logo.png",
    paymentMethod: "QRIS",
  },
]);

export const QRIS_METHOD_INFO = Object.freeze({
  code: "QRIS",
  name: "QRIS",
  logo: "/images/payment-methods/qris-logo.png",
  description:
    "Mendukung pembayaran dari berbagai E-Wallet (GoPay, OVO, DANA) dan Mobile Banking.",
  supportedLogos: [
    { name: "GoPay", src: "/images/payment-methods/gopay-logo.jpg" },
    { name: "OVO", src: "/images/payment-methods/ovo-logo.png" },
    { name: "DANA", src: "/images/payment-methods/dana-logo.png" },
  ],
});

export const VA_PAYMENT_GUIDES = Object.freeze({
  BCA: [
    {
      channel: "BCA Mobile",
      steps: [
        "Buka aplikasi BCA Mobile dan pilih menu m-BCA, lalu masukkan kode akses Anda.",
        "Pilih menu m-Transfer, kemudian pilih BCA Virtual Account.",
        "Masukkan nomor Virtual Account yang tertera pada halaman pembayaran.",
        "Periksa detail tagihan (nama BakatKita & nominal sesuai tagihan), lalu masukkan PIN m-BCA untuk menyelesaikan pembayaran.",
      ],
    },
    {
      channel: "myBCA",
      steps: [
        "Login ke aplikasi myBCA menggunakan BCA ID Anda.",
        "Pilih menu Transfer, lalu ketuk Virtual Account.",
        "Masukkan nomor Virtual Account tujuan dan pastikan nominal tagihan sudah sesuai.",
        "Konfirmasi detail transaksi dan masukkan PIN myBCA untuk menyelesaikan pembayaran.",
      ],
    },
    {
      channel: "ATM BCA",
      steps: [
        "Masukkan kartu ATM BCA dan PIN Anda di mesin ATM BCA.",
        "Pilih menu Transaksi Lainnya, pilih Transfer, lalu pilih ke Rek BCA Virtual Account.",
        "Masukkan nomor Virtual Account yang tertera dan tekan Benar.",
        "Verifikasi detail tagihan di layar, lalu pilih Ya untuk menyelesaikan pembayaran.",
      ],
    },
    {
      channel: "KlikBCA",
      steps: [
        "Login ke situs KlikBCA Individual dengan User ID dan PIN Anda.",
        "Pilih menu Transfer Dana, lalu klik Transfer ke BCA Virtual Account.",
        "Masukkan nomor Virtual Account pada kolom yang tersedia dan klik Lanjutkan.",
        "Konfirmasi detail pembayaran lalu masukkan respon KeyBCA Appli 1 untuk menyelesaikan transaksi.",
      ],
    },
  ],
  BNI: [
    {
      channel: "wondr by BNI",
      steps: [
        "Buka aplikasi wondr by BNI dan login ke akun Anda.",
        "Pilih menu Transfer atau Bayar & Beli, lalu pilih Virtual Account.",
        "Masukkan nomor Virtual Account BNI yang tertera pada halaman pembayaran.",
        "Periksa detail tagihan dan nominal pembayaran, lalu konfirmasi dengan PIN transaksi Anda.",
      ],
    },
    {
      channel: "BNI Mobile",
      steps: [
        "Buka aplikasi BNI Mobile Banking dan masukkan User ID serta MPIN Anda.",
        "Pilih menu Transfer, kemudian pilih Virtual Account Billing.",
        "Pilih rekening debet, lalu masukkan nomor Virtual Account pada tab Input Baru.",
        "Pastikan detail tagihan sesuai dan masukkan Password Transaksi untuk menyelesaikan pembayaran.",
      ],
    },
    {
      channel: "ATM BNI",
      steps: [
        "Masukkan kartu ATM BNI dan PIN Anda di mesin ATM BNI.",
        "Pilih Menu Lain, pilih Transfer, pilih Dari Rekening Tabungan, lalu pilih Virtual Account Billing.",
        "Masukkan nomor Virtual Account yang tertera dan tekan Benar.",
        "Periksa konfirmasi tagihan di layar, lalu tekan Ya untuk menyelesaikan pembayaran.",
      ],
    },
    {
      channel: "Internet Banking",
      steps: [
        "Login ke BNI Internet Banking melalui browser.",
        "Pilih menu Transaksi, lalu pilih Virtual Account Billing.",
        "Masukkan nomor Virtual Account dan pilih rekening sumber dana.",
        "Konfirmasi detail pembayaran dan masukkan kode otentikasi BNI e-Secure.",
      ],
    },
  ],
  BRI: [
    {
      channel: "BRImo",
      steps: [
        "Buka aplikasi BRImo dan login dengan username/password atau biometrik Anda.",
        "Pilih menu BRIVA pada halaman utama, lalu ketuk Tambah Transaksi Baru.",
        "Masukkan nomor BRI Virtual Account yang tertera dan ketuk Lanjutkan.",
        "Periksa detail tagihan (nominal Rp 100), ketuk Bayar, lalu masukkan PIN BRImo Anda.",
      ],
    },
    {
      channel: "ATM BRI",
      steps: [
        "Masukkan kartu ATM BRI dan PIN Anda di mesin ATM BRI.",
        "Pilih menu Transaksi Lain, pilih Pembayaran, pilih Lainnya, lalu pilih BRIVA.",
        "Masukkan nomor BRI Virtual Account dan tekan Benar.",
        "Periksa informasi pembayaran di layar, lalu pilih Ya untuk menyelesaikan transaksi.",
      ],
    },
    {
      channel: "IB BRI",
      steps: [
        "Login ke Internet Banking BRI melalui browser Anda.",
        "Pilih menu Pembayaran & Pembelian, lalu pilih sub-menu BRIVA.",
        "Masukkan kode/nomor BRIVA yang tertera dan klik Kirim.",
        "Masukkan Password dan mToken Internet Banking BRI untuk menyelesaikan pembayaran.",
      ],
    },
  ],
  MANDIRI: [
    {
      channel: "Livin' by Mandiri",
      steps: [
        "Buka aplikasi Livin' by Mandiri dan login ke akun Anda.",
        "Pilih menu Bayar atau Cari Penyedia Jasa, lalu ketik atau pilih kode/nama penyedia BakatKita / Virtual Account.",
        "Masukkan nomor Mandiri Virtual Account yang tertera dan ketuk Lanjutkan.",
        "Periksa detail tagihan (nominal Rp 100), ketuk Lanjut Bayar, lalu masukkan PIN Livin' Anda.",
      ],
    },
    {
      channel: "ATM Mandiri",
      steps: [
        "Masukkan kartu ATM Mandiri dan PIN Anda di mesin ATM Mandiri.",
        "Pilih menu Bayar/Beli, lalu pilih Lainnya dan pilih Multi Payment.",
        "Masukkan kode perusahaan (5 digit awal nomor VA) lalu masukkan nomor Virtual Account secara lengkap.",
        "Periksa rincian tagihan di layar dan konfirmasi dengan menekan angka 1 lalu Ya.",
      ],
    },
    {
      channel: "Mandiri Internet",
      steps: [
        "Login ke layanan internet banking Bank Mandiri.",
        "Pilih menu Bayar, kemudian pilih Multi Payment.",
        "Pilih rekening sumber dan penyedia jasa, lalu masukkan nomor Virtual Account.",
        "Konfirmasi transaksi dan masukkan PIN Token Mandiri untuk menyelesaikan pembayaran.",
      ],
    },
  ],
});

export const QRIS_PAYMENT_STEPS = Object.freeze([
  "Buka aplikasi E-Wallet (GoPay, OVO, DANA) atau Mobile Banking yang mendukung QRIS.",
  "Pilih menu Bayar atau Scan QR / QRIS.",
  "Arahkan kamera ke kode QR di samping atau unggah gambar QR yang telah diunduh.",
  "Periksa detail merchant BakatKita dan pastikan nominal pembayaran sesuai tagihan.",
  "Masukkan PIN aplikasi Anda untuk menyelesaikan pembayaran.",
]);

export function getVaPaymentGuides(bankCode, formattedAmount = "") {
  const baseGuides = VA_PAYMENT_GUIDES[bankCode] || [];
  if (!formattedAmount) return baseGuides;
  return baseGuides.map((guide) => ({
    ...guide,
    steps: guide.steps.map((step) =>
      step
        .replace("nominal sesuai tagihan", `nominal ${formattedAmount}`)
        .replace("nominal tagihan sudah sesuai", `nominal ${formattedAmount} sudah sesuai`)
        .replace("nominal pembayaran", `nominal ${formattedAmount}`)
    ),
  }));
}

export function getQrisPaymentSteps(formattedAmount = "") {
  if (!formattedAmount) return QRIS_PAYMENT_STEPS;
  return QRIS_PAYMENT_STEPS.map((step) =>
    step.replace("sesuai tagihan", `sesuai (${formattedAmount})`)
  );
}

export function getEwalletSteps(walletName = "E-Wallet") {
  return [
    `Buka aplikasi ${walletName}.`,
    "Pilih menu Bayar.",
    "Scan kode QR di samping.",
    "Konfirmasi detail pembayaran.",
    "Selesaikan pembayaran.",
  ];
}

export function formatVaNumber(vaNumber) {
  if (!vaNumber) return "";
  return String(vaNumber)
    .replace(/\s+/g, "")
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function getBankMeta(bankCode) {
  return VIRTUAL_ACCOUNT_BANKS.find((item) => item.code === bankCode) || null;
}

export function getEwalletMeta(code) {
  return EWALLET_METHODS.find((item) => item.code === code) || null;
}

export function getPaymentDisplayMeta(paymentMethod, bankCode) {
  if (paymentMethod === "VIRTUAL_ACCOUNT") {
    const bank = getBankMeta(bankCode);
    return {
      shortName: bank?.shortName || bankCode || "Virtual Account",
      fullName: bank?.name || `${bankCode || "Bank"} Virtual Account`,
      logo: bank?.logo || "/images/payment-methods/bca-logo.png",
    };
  }
  const wallet = getEwalletMeta(bankCode);
  if (wallet) {
    return {
      shortName: wallet.shortName,
      fullName: `${wallet.name} (QRIS)`,
      logo: wallet.logo,
    };
  }
  return {
    shortName: "QRIS",
    fullName: "QRIS",
    logo: QRIS_METHOD_INFO.logo,
  };
}
