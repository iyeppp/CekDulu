// Memetakan total poin ke label risiko: 0-29 rendah, 30-59 sedang, 60+ tinggi.
export function labelDariSkor(skor) {
  if (skor >= 60) return "tinggi";
  if (skor >= 30) return "sedang";
  return "rendah";
}
