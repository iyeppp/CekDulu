export const TLD_BERISIKO = ["xyz", "top", "click", "icu", "buzz", "site", "cfd", "sbs"];

export const SHORTENER = ["bit.ly", "tinyurl.com", "cutt.ly", "s.id", "t.co", "rebrand.ly", "is.gd"];

export const BRAND = [
  { nama: "bca", resmi: ["bca.co.id", "klikbca.com"] },
  { nama: "bri", resmi: ["bri.co.id"] },
  { nama: "bni", resmi: ["bni.co.id"] },
  { nama: "mandiri", resmi: ["bankmandiri.co.id"] },
  { nama: "jne", resmi: ["jne.co.id"] },
  { nama: "shopee", resmi: ["shopee.co.id"] },
  { nama: "tokopedia", resmi: ["tokopedia.com"] },
];

export const WHITELIST = BRAND.flatMap((brand) => brand.resmi);
