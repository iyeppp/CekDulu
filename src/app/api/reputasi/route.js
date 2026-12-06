import { NextResponse } from "next/server";
import { parse } from "tldts";

export const maxDuration = 10;

const POLA_LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/i;
const PANJANG_MAKS = 253;
const TTL = 6 * 60 * 60 * 1000;
const TTL_ULANG = 60 * 1000;
const WAKTU_MAKS = 3000;
const BATAS_BODY = 1024;
const cache = new Map();
const jendela = new Map();
const GAGAL = { status: "tidak_dapat_diverifikasi" };

// Merapikan dan memvalidasi nama domain dari body permintaan.
function rapikanDomain(nilai) {
  if (typeof nilai !== "string") return null;

  const domain = nilai.trim().toLowerCase().replace(/\.$/, "");
  if (!domain || domain.length > PANJANG_MAKS) return null;

  const label = domain.split(".");
  if (label.length < 2) return null;
  if (label.some((bagian) => !POLA_LABEL.test(bagian))) return null;
  if (/^\d+$/.test(label.at(-1))) return null;

  return domain;
}

// Mengambil daftar domain blokir dari environment.
function daftarDomainDiblokir() {
  return (process.env.PHISHING_DOMAINS || "")
    .split(",")
    .map((entri) => rapikanDomain(entri))
    .filter(Boolean);
}

// Mengecek domain atau subdomain terhadap daftar blokir lokal.
function domainDiblokir(domain) {
  const daftar = daftarDomainDiblokir();
  return daftar.includes(domain) || daftar.some((entri) => domain.endsWith(`.${entri}`));
}

// Mengambil umur domain dalam hari dari RDAP.
async function umurDomain(domain) {
  try {
    const respons = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      signal: AbortSignal.timeout(WAKTU_MAKS),
      cache: "no-store",
      headers: {
        Accept: "application/rdap+json, application/json",
        "User-Agent": "CekDulu/1.0 (domain reputation checker)",
      },
    });
    if (!respons.ok) return GAGAL;

    const data = await respons.json();
    const pendaftaran = data.events?.find((peristiwa) => peristiwa.eventAction === "registration");
    if (!pendaftaran?.eventDate) return GAGAL;

    const waktuDaftar = new Date(pendaftaran.eventDate).getTime();
    const hari = Math.floor((Date.now() - waktuDaftar) / 86_400_000);
    if (!Number.isFinite(hari) || hari < 0) return GAGAL;

    return { status: "ok", hari };
  } catch {
    return GAGAL;
  }
}

// Mengecek domain ke Google Safe Browsing v4.
async function cekSafeBrowsing(domain) {
  const kunci = process.env.SAFE_BROWSING_KEY;
  if (!kunci) return GAGAL;

  try {
    const respons = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(kunci)}`,
      {
        method: "POST",
        signal: AbortSignal.timeout(WAKTU_MAKS),
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          client: { clientId: "cekdulu", clientVersion: "1.0.0" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url: `https://${domain}/` }, { url: `http://${domain}/` }],
          },
        }),
      },
    );
    if (!respons.ok) return GAGAL;

    const data = await respons.json();
    return {
      status: "ok",
      terdaftar: Array.isArray(data.matches) && data.matches.length > 0,
    };
  } catch {
    return GAGAL;
  }
}

// Mengambil reputasi domain dengan cache di memori.
async function ambilReputasiDomain(domain) {
  const tersimpan = cache.get(domain);
  let reputasi;

  if (tersimpan && Date.now() - tersimpan.waktu < tersimpan.ttl) {
    reputasi = tersimpan.nilai;
  } else {
    const domainInduk = parse(domain).domain ?? domain;
    const [umur, safeBrowsing] = await Promise.all([
      umurDomain(domainInduk),
      cekSafeBrowsing(domain),
    ]);
    reputasi = { umur, safeBrowsing };

    const gagal = umur.status !== "ok" && safeBrowsing.status !== "ok";
    cache.set(domain, {
      waktu: Date.now(),
      ttl: gagal ? TTL_ULANG : TTL,
      nilai: reputasi,
    });
  }

  return { ...reputasi, inLocalDb: domainDiblokir(domain) };
}

// Membatasi jumlah permintaan per pengirim agar endpoint tidak disalahgunakan.
function batasiPermintaan(identitas, { batas = 20, jendelaMs = 60_000 } = {}) {
  const sekarang = Date.now();
  let catatan = jendela.get(identitas);

  if (!catatan || sekarang >= catatan.reset) {
    catatan = { jumlah: 0, reset: sekarang + jendelaMs };
    jendela.set(identitas, catatan);
  }
  catatan.jumlah += 1;

  if (jendela.size > 5000) {
    for (const [kunci, nilai] of jendela) if (sekarang >= nilai.reset) jendela.delete(kunci);
  }

  return {
    boleh: catatan.jumlah <= batas,
    tungguDetik: Math.max(1, Math.ceil((catatan.reset - sekarang) / 1000)),
  };
}

// Menentukan identitas pengirim dari header proxy.
function identitasPengirim(request) {
  const diteruskan = request.headers.get("x-forwarded-for");
  return diteruskan?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "tidak-diketahui";
}

// Menangani permintaan pengecekan reputasi domain.
export async function POST(request) {
  const batas = batasiPermintaan(identitasPengirim(request));
  if (!batas.boleh) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": String(batas.tungguDetik) } },
    );
  }

  const mentah = await request.text();
  if (new TextEncoder().encode(mentah).length > BATAS_BODY) {
    return NextResponse.json({ error: "Body terlalu besar." }, { status: 413 });
  }

  let body;
  try {
    body = JSON.parse(mentah);
  } catch {
    return NextResponse.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }

  const domain = rapikanDomain(body?.domain);
  if (!domain) {
    return NextResponse.json({ error: "Domain tidak valid" }, { status: 400 });
  }

  const reputasi = await ambilReputasiDomain(domain);
  return NextResponse.json(reputasi, { headers: { "Cache-Control": "no-store" } });
}

// Menolak metode GET dan mengarahkan ke POST.
export function GET() {
  return NextResponse.json(
    { error: "Gunakan POST dengan body { domain }." },
    { status: 405, headers: { Allow: "POST" } },
  );
}
