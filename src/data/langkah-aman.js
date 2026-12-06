// Langkah aman yang ditampilkan sesuai tingkat risiko.
export const LANGKAH_AMAN = {
  tinggi: [
    "Jangan klik link dan jangan balas pesan ini.",
    "Jangan pernah membagikan OTP, PIN, atau kata sandi.",
    "Hubungi pihak resmi lewat aplikasi atau nomor di situs aslinya.",
    "Blokir pengirim dan laporkan ke platform tempat pesan masuk.",
  ],
  sedang: [
    "Jangan klik dulu. Buka situs resminya langsung lewat browser.",
    "Cek ulang pengirim lewat jalur lain.",
    "Kalau ragu, tanya orang yang kamu percaya.",
  ],
  rendah: [
    "Tidak ada ciri kuat yang mencurigakan, tapi tetap waspada.",
    "Jangan masukkan data pribadi kalau ragu dengan situsnya.",
  ],
};
