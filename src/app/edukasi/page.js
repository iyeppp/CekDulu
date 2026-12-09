import Image from "next/image";
import Link from "next/link";
import Kuis from "./Kuis";
import Faq from "./Faq";

export const metadata = {
  title: "Edukasi - CekDulu",
  description: "Cara mengenali link phishing dan pesan penipuan online.",
};

const TIPS = [
  [
    "Periksa alamat link dengan teliti",
    "Penipu sering memakai domain yang mirip aslinya, misalnya bca-promo.xyz atau bri-klaim.top. Perhatikan ejaan dan ekstensi domain. Link resmi bank atau instansi tidak memakai alamat aneh.",
  ],
  [
    "Waspada link pendek",
    "Link seperti bit.ly atau tinyurl menyembunyikan tujuan sebenarnya. Jangan klik sebelum kamu tahu ke mana link itu mengarah.",
  ],
  [
    "Pesan yang memancing panik atau terburu-buru",
    "Kalimat seperti \"akun Anda akan diblokir hari ini\" atau \"segera konfirmasi dalam 1 jam\" dipakai agar kamu bertindak tanpa berpikir.",
  ],
  [
    "Hadiah atau undian yang tidak pernah kamu ikuti",
    "Kamu tidak mungkin menang undian yang tidak pernah kamu ikuti. Pesan hadiah, bantuan, atau cashback mendadak hampir selalu penipuan.",
  ],
  [
    "Permintaan data pribadi atau rahasia",
    "Bank, e-wallet, dan marketplace resmi tidak pernah meminta OTP, PIN, CVV, atau password lewat chat, telepon, maupun link.",
  ],
  [
    "Pengirim tidak dikenal atau mengaku pihak resmi",
    "Nomor pribadi yang mengaku dari bank, kurir, atau instansi patut dicurigai. Cek langsung lewat aplikasi atau kontak resmi, bukan lewat nomor di pesan.",
  ],
  [
    "Tata bahasa dan tampilan yang janggal",
    "Salah ketik, kalimat kaku, logo buram, atau halaman login yang sedikit berbeda dari aslinya bisa jadi tanda halaman palsu.",
  ],
  [
    "Lampiran atau file yang tidak diminta",
    "File seperti .apk, .zip, atau dokumen yang dikirim tiba-tiba (misalnya \"surat tilang\" atau \"undangan digital\") bisa berisi malware. Jangan dipasang atau dibuka.",
  ],
  [
    "Cek dulu sebelum klik",
    "Kalau ragu, tempel link atau pesannya di halaman utama CekDulu untuk melihat seberapa mencurigakan. Lebih baik cek sebentar daripada menyesal.",
  ],
];

const CONTOH = [
  { src: "/edukasi/contoh-1.jpeg", judul: "Contoh pesan 1", ket: "" },
  { src: "/edukasi/contoh-2.jpeg", judul: "Contoh pesan 2", ket: "" },
  { src: "/edukasi/contoh-3.jpeg", judul: "Contoh pesan 3", ket: "" },
  { src: "/edukasi/contoh-4.jpeg", judul: "Contoh pesan 4", ket: "" },
  { src: "/edukasi/contoh-5.jpeg", judul: "Contoh pesan 5", ket: "" },
  { src: "/edukasi/contoh-6.jpeg", judul: "Contoh pesan 6", ket: "" },
  { src: "/edukasi/contoh-7.jpeg", judul: "Contoh pesan 7", ket: "" },
  { src: "/edukasi/contoh-8.jpeg", judul: "Contoh pesan 8", ket: "" },
];

const NAVIGASI = [
  ["#contoh", "Lihat contoh link dan pesan phishing"],
  ["#kuis", "Kuis"],
  ["#faq", "Pertanyaan yang sering diajukan"],
];

export default function EdukasiPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-sb-dark">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sb-green text-white">C</span>
            CekDulu
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-sb-dark md:flex">
            <Link href="/#cek" className="hover:text-sb-green">Cek</Link>
            <Link href="/#cara-kerja" className="hover:text-sb-green">Cara kerja</Link>
            <Link href="/#privasi" className="hover:text-sb-green">Privasi</Link>
            <Link href="/edukasi" className="text-sb-green">Edukasi</Link>
          </nav>
          <Link
            href="/#cek"
            className="rounded-full border border-sb-green px-4 py-1.5 text-sm font-semibold text-sb-green transition hover:bg-sb-green hover:text-white"
          >
            Cek sekarang
          </Link>
        </div>
      </header>

      <main>
        <section className="bg-sb-dark px-5 py-16 text-white md:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sb-gold">Edukasi</p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
                Kenali tanda-tanda phishing.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/80">
                Ciri-ciri umum link phishing dan pesan penipuan online. Ingat poin-poin ini supaya kamu tidak mudah tertipu.
              </p>
            </div>

            <nav aria-label="Navigasi halaman edukasi" className="rounded-3xl bg-white p-4 text-sb-dark shadow-2xl">
              <p className="px-3 pb-2 pt-1 text-sm font-semibold text-black/55">Langsung ke bagian</p>
              <ul className="space-y-1">
                {NAVIGASI.map(([href, label], i) => (
                  <li key={href}>
                    <a
                      href={href}
                      className="group flex items-center gap-4 rounded-2xl p-3 transition hover:bg-sb-cream"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sb-green font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="flex-1 font-semibold">{label}</span>
                      <span className="text-sb-green transition-transform group-hover:translate-x-1">→</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        <section className="bg-sb-cream px-5 py-14 md:py-16">
          <div className="mx-auto max-w-4xl">
            <ol className="space-y-4">
              {TIPS.map(([judul, isi], i) => (
                <li key={judul} className="flex items-start gap-4 rounded-3xl bg-white p-6 shadow-sm">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sb-green font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-sb-dark">{judul}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-black/65">{isi}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div id="contoh" className="mt-14 scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight text-sb-dark">Contoh pesan phishing</h2>
              <p className="mt-2 text-sm text-black/65">
                Beberapa contoh pesan penipuan yang sering beredar. Perhatikan ciri-ciri yang sudah dibahas di atas.
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {CONTOH.map((c) => (
                  <figure key={c.src} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                    <div className="relative aspect-[3/4] w-full bg-sb-cream">
                      <Image
                        src={c.src}
                        alt={c.judul}
                        fill
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 100vw"
                        className="object-contain"
                      />
                    </div>
                    <figcaption className="p-4">
                      <h3 className="font-bold text-sb-dark">{c.judul}</h3>
                      {c.ket && <p className="mt-1 text-sm text-black/65">{c.ket}</p>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <Kuis />
            <Faq />

            <p className="mt-10 text-center text-sm text-black/65">
              Masih ragu dengan link/pesan yang kamu terima?{" "}
              <Link href="/#cek" className="font-semibold text-sb-green hover:underline">
                Cek sekarang!
              </Link>
            </p>
          </div>
        </section>
      </main>

      <footer className="bg-sb-dark px-5 py-8 text-center text-sm text-white/70">
        CekDulu. Hasil hanya perkiraan, tetap gunakan kewaspadaanmu.
      </footer>
    </>
  );
}