// Membersihkan URL dan mengambil host, path, serta ciri keamanannya.
export function bersihkanUrl(input) {
  if (typeof input !== "string") return { ok: false };

  const teks = input.trim();
  if (!teks) return { ok: false };
  const lengkap = /^[a-z][a-z0-9+.-]*:\/\//i.test(teks) ? teks : `https://${teks}`;

  try {
    const url = new URL(lengkap);
    const host = url.hostname.toLowerCase();
    if (!host || (url.protocol !== "http:" && url.protocol !== "https:")) return { ok: false };

    return {
      ok: true,
      protokol: url.protocol,
      host,
      path: url.pathname,
      adaUserinfo: url.username !== "" || url.password !== "",
      adalahIP: /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host),
      panjang: teks.length,
    };
  } catch {
    return { ok: false };
  }
}

// Menyamarkan nomor telepon, rekening, dan email sebelum teks dianalisis.
export function samarkanPesan(teks) {
  if (typeof teks !== "string") return "";

  return teks
    .replace(/(\+62|62|0)8\d{8,11}/g, "[NOMOR]")
    .replace(/\b\d{10,16}\b/g, "[REKENING]")
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, "[EMAIL]");
}
