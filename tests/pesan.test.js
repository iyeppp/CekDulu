import { describe, expect, it } from "vitest";
import { ambilUrl, periksaPesan } from "@/lib/rules/pesan";

const totalPoin = (text) => periksaPesan(text).reduce((total, finding) => total + finding.poin, 0);

describe("periksaPesan", () => {
  it("notifikasi OTP sah tidak berisiko tinggi", () => {
    const text = "Jangan bagikan kode OTP ini kepada siapa pun.";
    expect(totalPoin(text)).toBeLessThan(60);
    expect(periksaPesan(text).some((finding) => finding.id === "peringatan_sah")).toBe(true);
  });

  it("pesan mendesak yang meminta OTP berisiko", () => {
    const text = "Akun Anda diblokir. Segera kirim OTP sekarang.";
    expect(totalPoin(text)).toBeGreaterThanOrEqual(30);
  });

  it("mendeteksi permintaan transfer dan pemasangan APK", () => {
    const findings = periksaPesan("Transfer biaya admin lalu instal aplikasi dari file APK ini.");
    expect(findings.some((finding) => finding.id === "transfer")).toBe(true);
    expect(findings.some((finding) => finding.id === "apk")).toBe(true);
  });

  it("mengambil URL dari teks pesan", () => {
    expect(ambilUrl("Klik https://contoh.com/klaim sekarang")).toEqual(["https://contoh.com/klaim"]);
  });
});
