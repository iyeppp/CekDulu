// Langkah 2: bersihkan & samarkan data sensitif (jalan di browser)
export function sanitize(text) {
  return text
    .replace(/(?:\+62|62|0)8\d{8,11}/g, "[NOMOR]")
    .replace(/\b\d{10,16}\b/g, "[REKENING]")
    .replace(/([?&](?:token|key|auth|session|sid)=)[^&\s]+/gi, "$1[TOKEN]");
}

export function extractDomains(text) {
  const re = /(?:https?:\/\/|www\.)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?=[\/?#:\s]|$)/gi;
  const found = new Set();
  for (const m of text.matchAll(re)) found.add(m[1].toLowerCase());
  return [...found].slice(0, 3);
}

const BRANDS = "bca|bri|bni|mandiri|dana|ovo|gopay|shopee|tokopedia|gojek|bpjs|pln|jne|telkomsel";

// Langkah 3: deteksi ciri mencurigakan (aturan + poin)
const RULES = [
  { re: /otp|\bpin\b|password|kata sandi|cvv|kode verifikasi/i, pts: 25, why: "Meminta data rahasia seperti OTP, PIN, atau kata sandi." },
  { re: /segera|darurat|diblokir|ditutup|hangus|24 jam|batas waktu/i, pts: 15, why: "Memakai bahasa mendesak supaya kamu panik dan buru-buru." },
  { re: /hadiah|menang|undian|selamat anda|bonus|gratis/i, pts: 15, why: "Menjanjikan hadiah atau keuntungan yang terlalu bagus." },
  { re: /bit\.ly|tinyurl|s\.id|cutt\.ly|t\.ly|shorturl/i, pts: 20, why: "Memakai link pendek yang menyembunyikan tujuan asli." },
  { re: /\.(xyz|top|click|icu|site|online|vip|shop)\b/i, pts: 15, why: "Domain memakai akhiran murah yang sering dipakai penipu." },
  { re: new RegExp(`(${BRANDS})[a-z0-9]*-|-[a-z0-9]*(${BRANDS})`, "i"), pts: 25, why: "Nama domain meniru merek terkenal (ada tanda hubung tambahan)." },
  { re: /https?:\/\/\d+\.\d+\.\d+\.\d+/i, pts: 25, why: "Link memakai alamat IP, bukan nama situs." },
  { re: /\.apk\b/i, pts: 30, why: "Meminta kamu memasang file APK dari luar toko aplikasi." },
  { re: /http:\/\//i, pts: 10, why: "Link tidak memakai HTTPS." },
];

// Langkah 5: gabungkan skor (domain = hasil dari /api/check-domain, boleh null)
export function scoreMessage(text, domain) {
  let score = 0;
  const reasons = [];
  for (const r of RULES) if (r.re.test(text)) { score += r.pts; reasons.push(r.why); }

  if (domain?.inLocalDb) { score += 60; reasons.push("Domain ada di daftar link phishing yang kami simpan."); }
  if (domain?.safeBrowsing === "UNSAFE") { score += 60; reasons.push("Google Safe Browsing menandai domain ini berbahaya."); }
  if (typeof domain?.domainAgeDays === "number") {
    if (domain.domainAgeDays < 30) { score += 25; reasons.push(`Domain baru dibuat sekitar ${domain.domainAgeDays} hari lalu.`); }
    else if (domain.domainAgeDays < 180) { score += 10; reasons.push("Domain masih relatif baru (kurang dari 6 bulan)."); }
  }

  score = Math.min(score, 100);
  const level = score >= 55 ? "tinggi" : score >= 25 ? "sedang" : "rendah";
  return { score, level, reasons };
}

export const SAFE_STEPS = {
  tinggi: ["Jangan klik link dan jangan balas pesan ini.", "Jangan pernah membagikan OTP, PIN, atau kata sandi.", "Hubungi pihak resmi lewat aplikasi atau nomor di situs aslinya.", "Blokir pengirim dan laporkan ke platform tempat pesan masuk."],
  sedang: ["Jangan klik dulu. Buka situs resminya langsung lewat browser.", "Cek ulang pengirim lewat jalur lain.", "Kalau ragu, tanya orang yang kamu percaya."],
  rendah: ["Tidak ada ciri kuat yang mencurigakan, tapi tetap waspada.", "Jangan masukkan data pribadi kalau ragu dengan situsnya."],
};