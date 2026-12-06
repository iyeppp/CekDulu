import { describe, expect, it } from "vitest";
import { labelDariSkor } from "@/lib/skor";

describe("labelDariSkor", () => {
  it.each([
    [0, "rendah"],
    [29, "rendah"],
    [30, "sedang"],
    [59, "sedang"],
    [60, "tinggi"],
    [100, "tinggi"],
  ])("skor %i dipetakan ke %s", (score, label) => {
    expect(labelDariSkor(score)).toBe(label);
  });
});
