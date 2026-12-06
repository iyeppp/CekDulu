import { describe, expect, it } from "vitest";
import { periksaLink } from "@/lib/rules/link";
import { bersihkanUrl } from "@/lib/sanitize";

const findingsFor = (input) => periksaLink(bersihkanUrl(input));

describe("periksaLink", () => {
  it("domain resmi hanya menghasilkan temuan whitelist", () => {
    const findings = findingsFor("https://bca.co.id/");
    expect(findings).toEqual([
      { id: "whitelist", alasan: "Domain termasuk daftar domain resmi", poin: -40 },
    ]);
  });

  it("subdomain yang meniru brand tidak dianggap aman", () => {
    const findings = findingsFor("https://bca.klik-login.xyz/");
    expect(findings.some((finding) => finding.id === "typosquatting")).toBe(true);
    expect(findings.some((finding) => finding.id === "whitelist")).toBe(false);
  });

  it("mendeteksi URL shortener", () => {
    const findings = findingsFor("https://bit.ly/abc");
    expect(findings.some((finding) => finding.id === "shortener")).toBe(true);
  });

  it("mendeteksi alamat IP dan koneksi tanpa HTTPS", () => {
    const findings = findingsFor("http://192.168.1.10/login");
    expect(findings.some((finding) => finding.id === "ip_atau_at")).toBe(true);
    expect(findings.some((finding) => finding.id === "tanpa_https")).toBe(true);
  });

  it("mendeteksi punycode", () => {
    const findings = findingsFor("https://xn--80ak6aa92e.com/");
    expect(findings.some((finding) => finding.id === "punycode")).toBe(true);
  });

  it("mendeteksi TLD berisiko", () => {
    const findings = findingsFor("https://contoh.xyz/");
    expect(findings.some((finding) => finding.id === "tld_atau_panjang")).toBe(true);
  });
});
