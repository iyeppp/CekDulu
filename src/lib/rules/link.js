import { parse } from "tldts";
import { BRAND, SHORTENER, TLD_BERISIKO, WHITELIST } from "../../data/daftar";

// Menghitung jarak edit (Levenshtein) untuk mendeteksi nama yang hampir sama.
function hitungJarakEdit(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

// Memeriksa ciri mencurigakan pada URL yang sudah dibersihkan.
export function periksaLink(url) {
  const temuan = [];
  const hasilParse = parse(url.host);
  const domain = hasilParse.domain ?? url.host;

  // Domain resmi langsung dianggap aman dan mendapat pengurang skor.
  if (WHITELIST.includes(domain)) {
    return [{ id: "whitelist", alasan: "Domain termasuk daftar domain resmi", poin: -40 }];
  }

  if (url.adalahIP || url.adaUserinfo) {
    temuan.push({ id: "ip_atau_at", alasan: "Alamat berupa IP atau memuat tanda @", poin: 30 });
  }
  if (url.protokol !== "https:") {
    temuan.push({ id: "tanpa_https", alasan: "Tidak memakai HTTPS", poin: 10 });
  }
  if (hasilParse.subdomain && hasilParse.subdomain.split(".").length >= 2) {
    temuan.push({ id: "subdomain_berlapis", alasan: "Subdomain berlapis (bisa menyamarkan domain asli)", poin: 15 });
  }
  if (url.host.includes("xn--")) {
    temuan.push({ id: "punycode", alasan: "Memakai punycode (karakter mirip)", poin: 25 });
  }
  if ((hasilParse.publicSuffix && TLD_BERISIKO.includes(hasilParse.publicSuffix)) || url.panjang > 75) {
    temuan.push({ id: "tld_atau_panjang", alasan: "TLD yang sering disalahgunakan atau URL sangat panjang", poin: 10 });
  }
  if (SHORTENER.includes(domain)) {
    temuan.push({ id: "shortener", alasan: "Link dipendekkan, tujuan asli tersembunyi", poin: 10 });
  }

  const label = hasilParse.domainWithoutSuffix ?? "";
  for (const brand of BRAND) {
    if (url.host.includes(brand.nama) || hitungJarakEdit(label, brand.nama) <= 1) {
      temuan.push({ id: "typosquatting", alasan: `Menyerupai brand "${brand.nama}" tetapi bukan domain resminya`, poin: 35 });
      break;
    }
  }

  return temuan;
}
