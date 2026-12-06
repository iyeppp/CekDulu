import { describe, expect, it } from "vitest";
import { bersihkanUrl, samarkanPesan } from "@/lib/sanitize";

describe("bersihkanUrl", () => {
  it("menambahkan skema https saat input tanpa skema", () => {
    const result = bersihkanUrl("bca.co.id/login");
    expect(result.ok).toBe(true);
    expect(result.protokol).toBe("https:");
    expect(result.host).toBe("bca.co.id");
    expect(result.path).toBe("/login");
  });

  it("mendeteksi alamat IP", () => {
    const result = bersihkanUrl("http://192.168.1.10/masuk");
    expect(result.ok).toBe(true);
    expect(result.adalahIP).toBe(true);
  });

  it("mendeteksi userinfo pada URL", () => {
    const result = bersihkanUrl("https://user:pass@example.com/");
    expect(result.ok).toBe(true);
    expect(result.adaUserinfo).toBe(true);
  });

  it("menolak input kosong atau skema tidak didukung", () => {
    expect(bersihkanUrl("")).toEqual({ ok: false });
    expect(bersihkanUrl("ftp://example.com")).toEqual({ ok: false });
  });
});

describe("samarkanPesan", () => {
  it("menyamarkan nomor telepon, rekening, dan email", () => {
    const masked = samarkanPesan("Hubungi 081234567890, rekening 1234567890123, email budi@example.com");
    expect(masked).toContain("[NOMOR]");
    expect(masked).toContain("[REKENING]");
    expect(masked).toContain("[EMAIL]");
    expect(masked).not.toContain("081234567890");
    expect(masked).not.toContain("budi@example.com");
  });
});
