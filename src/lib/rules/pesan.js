const ATURAN = [
  { id: "urgensi", re: /segera|diblokir|dibekukan|hari ini|batas waktu/i, poin: 15, alasan: "Bahasa mendesak" },
  { id: "minta_data", re: /\b(otp|pin|password|kata sandi)\b/i, poin: 40, alasan: "Menyebut OTP, PIN, atau password" },
  { id: "hadiah", re: /selamat|undian|menang|hadiah/i, poin: 20, alasan: "Hadiah atau undian yang tidak diminta" },
  { id: "mengatasnamakan", re: /\b(bank|bca|bri|bni|mandiri|jne|j&t|pos indonesia|ojk|polisi)\b/i, poin: 10, alasan: "Mengatasnamakan bank, kurir, atau instansi" },
  { id: "apk", re: /\.apk\b|instal aplikasi|install aplikasi/i, poin: 35, alasan: "Mengajak memasang aplikasi atau file APK" },
  { id: "transfer", re: /transfer|biaya admin|kirim uang/i, poin: 25, alasan: "Meminta transfer uang" },
];

const PENGURANG = [
  { id: "peringatan_sah", re: /jangan (bagikan|berikan|beritahukan)/i, poin: -30, alasan: "Berisi peringatan agar tidak membagikan kode (ciri notifikasi sah)" },
];

// Memeriksa pola mencurigakan pada teks pesan yang sudah disamarkan.
export function periksaPesan(teks) {
  if (typeof teks !== "string") return [];
  return [...ATURAN, ...PENGURANG]
    .filter((aturan) => aturan.re.test(teks))
    .map(({ id, alasan, poin }) => ({ id, alasan, poin }));
}

// Mengambil URL bergaya http(s) dari teks pesan.
export function ambilUrl(teks) {
  if (typeof teks !== "string") return [];
  return teks.match(/https?:\/\/[^\s]+/gi) ?? [];
}
