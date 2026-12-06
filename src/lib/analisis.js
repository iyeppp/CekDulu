import { ambilUrl, periksaPesan } from "./rules/pesan";
import { periksaLink } from "./rules/link";
import { bersihkanUrl, samarkanPesan } from "./sanitize";
import { labelDariSkor } from "./skor";

// Mengambil reputasi domain dari API internal. Hanya nama domain yang dikirim.
async function ambilReputasi(domain) {
  try {
    const respons = await fetch("/api/reputasi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain }),
    });
    return respons.ok ? await respons.json() : null;
  } catch {
    return null;
  }
}

// Menggabungkan semua temuan menjadi skor, label, dan daftar sumber yang belum terverifikasi.
function rangkum(temuan, belumTerverifikasi) {
  const skor = Math.min(100, Math.max(0, temuan.reduce((total, item) => total + item.poin, 0)));
  return {
    skor,
    label: labelDariSkor(skor),
    temuan,
    belumTerverifikasi: [...new Set(belumTerverifikasi)],
  };
}

// Menganalisis satu link: aturan lokal ditambah reputasi domain.
export async function analisisLink(input) {
  const bersih = bersihkanUrl(input);
  if (!bersih.ok) return { error: "Format link tidak dikenali" };

  const temuan = periksaLink(bersih);
  const belumTerverifikasi = [];
  let reputasi = null;

  // Alamat IP tidak dikirim ke layanan reputasi karena bukan nama domain.
  if (!bersih.adalahIP) {
    reputasi = await ambilReputasi(bersih.host);

    if (reputasi?.inLocalDb) {
      temuan.push({ id: "daftar_lokal", alasan: "Domain ada di daftar phishing yang kami simpan", poin: 60 });
    }

    if (reputasi?.safeBrowsing?.status === "ok") {
      if (reputasi.safeBrowsing.terdaftar) {
        temuan.push({ id: "safebrowsing", alasan: "Terdaftar di daftar ancaman Google Safe Browsing", poin: 60 });
      }
    } else {
      belumTerverifikasi.push("Safe Browsing");
    }

    if (reputasi?.umur?.status === "ok") {
      if (reputasi.umur.hari < 30) {
        temuan.push({ id: "domain_baru", alasan: `Domain baru terdaftar (${reputasi.umur.hari} hari)`, poin: 25 });
      }
    } else {
      belumTerverifikasi.push("Umur domain");
    }
  }

  return { ...rangkum(temuan, belumTerverifikasi), link: bersih, reputasi };
}

// Menganalisis pesan: samarkan data pribadi, periksa pola, lalu periksa setiap link.
export async function analisisPesan(teksAsli) {
  const teksAman = samarkanPesan(teksAsli);
  const temuan = periksaPesan(teksAman);
  const belumTerverifikasi = [];
  const hasilDomain = [];

  for (const url of ambilUrl(teksAman)) {
    const hasil = await analisisLink(url);
    if (!hasil.error) {
      temuan.push(...hasil.temuan);
      belumTerverifikasi.push(...hasil.belumTerverifikasi);
      hasilDomain.push({ domain: hasil.link.host, reputasi: hasil.reputasi });
    }
  }

  return { ...rangkum(temuan, belumTerverifikasi), hasilDomain };
}
