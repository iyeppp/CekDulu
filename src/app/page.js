"use client";

import { useEffect, useRef, useState } from "react";
import { LANGKAH_AMAN } from "../data/langkah-aman";
import { analisisPesan } from "../lib/analisis";

const LEVEL = {
  rendah: { label: "Risiko rendah", chip: "bg-sb-green text-white", ring: "#00754a" },
  sedang: { label: "Risiko sedang", chip: "bg-sb-gold text-sb-dark", ring: "#cba258" },
  tinggi: { label: "Risiko tinggi", chip: "bg-red-700 text-white", ring: "#b91c1c" },
};

const STEPS = [
  ["Tempel", "Link atau pesan yang bikin kamu ragu. Tanpa akun, tanpa login."],
  ["Samarkan", "Nomor, rekening, dan token disamarkan di browser kamu."],
  ["Periksa", "Ciri mencurigakan dan reputasi domain dicek."],
  ["Lihat hasil", "Skor risiko, alasan, dan langkah aman."],
];

const PROGRESS = ["Menyamarkan data sensitif", "Mencari ciri mencurigakan", "Cek reputasi domain", "Menghitung skor risiko"];

const STATUS = {
  safe: { icon: "✓", box: "border-sb-green/30 bg-sb-green/5", dot: "bg-sb-green text-white" },
  warn: { icon: "!", box: "border-sb-gold/50 bg-sb-gold/10", dot: "bg-sb-gold text-sb-dark" },
  danger: { icon: "✕", box: "border-red-300 bg-red-50", dot: "bg-red-700 text-white" },
  unknown: { icon: "?", box: "border-black/10 bg-black/[.03]", dot: "bg-black/30 text-white" },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function formatAge(days) {
  if (days < 60) return `${days} hari`;
  if (days < 730) return `${Math.round(days / 30)} bulan`;
  return `${Math.floor(days / 365)} tahun`;
}

function methodCards(d) {
  const age = d?.domainAgeDays;
  const db = !d ? ["unknown", "Belum bisa dicek."] : d.inLocalDb ? ["danger", "Domain ada di daftar phishing kami."] : ["safe", "Tidak ditemukan di daftar kami."];
  const rdap = typeof age !== "number" ? ["unknown", "Umur domain tidak bisa dicek."]
    : age < 30 ? ["danger", `Baru dibuat ${formatAge(age)} lalu.`]
    : age < 180 ? ["warn", `Masih baru, dibuat ${formatAge(age)} lalu.`]
    : ["safe", `Sudah berumur ${formatAge(age)}.`];
  const sb = d?.safeBrowsing == null ? ["unknown", "Belum bisa dicek."]
    : d.safeBrowsing === "UNSAFE" ? ["danger", "Google menandai domain ini berbahaya."]
    : ["safe", "Tidak ditandai berbahaya oleh Google."];
  return [
    { title: "Database lokal", status: db[0], text: db[1] },
    { title: "Umur domain (RDAP)", status: rdap[0], text: rdap[1] },
    { title: "Google Safe Browsing", status: sb[0], text: sb[1] },
  ];
}

function gabungReputasi(daftar) {
  const diperiksa = (daftar ?? []).filter((entri) => entri.reputasi);
  if (!diperiksa.length) return null;

  const umur = diperiksa
    .map((entri) => (entri.reputasi.umur.status === "ok" ? entri.reputasi.umur.hari : null))
    .filter((hari) => typeof hari === "number");
  const berbahaya = diperiksa.some(
    (entri) => entri.reputasi.safeBrowsing.status === "ok" && entri.reputasi.safeBrowsing.terdaftar,
  );
  const adaSafeBrowsing = diperiksa.some((entri) => entri.reputasi.safeBrowsing.status === "ok");

  return {
    inLocalDb: diperiksa.some((entri) => entri.reputasi.inLocalDb),
    safeBrowsing: berbahaya ? "UNSAFE" : adaSafeBrowsing ? "SAFE" : null,
    domainAgeDays: umur.length ? Math.min(...umur) : null,
  };
}

function ScoreRing({ score, color }) {
  const r = 52, c = 2 * Math.PI * r;
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, t0;
    const tick = (t) => {
      t0 ??= t;
      const p = Math.min((t - t0) / 900, 1);
      setV(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={`Skor ${score} dari 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#f2f0eb" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} transform="rotate(-90 60 60)" />
      <text x="60" y="68" textAnchor="middle" className="fill-sb-dark text-3xl font-bold">{v}</text>
    </svg>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState(null);
  const progressRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (loading) progressRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loading]);
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  async function handleCheck() {
    if (!input.trim() || loading) return;
    setResult(null);
    setStage(0);
    setLoading(true);
    const analysisPromise = analisisPesan(input);
    await sleep(700);
    setStage(1);
    await sleep(700);
    setStage(2);
    const [analysis] = await Promise.all([analysisPromise, sleep(700)]);
    setStage(3);
    await sleep(600);
    setResult({
      id: Date.now(),
      score: analysis.skor,
      level: analysis.label,
      reasons: [...new Set(analysis.temuan.map((temuan) => temuan.alasan))],
      domains: [...new Set(analysis.hasilDomain.map((entri) => entri.domain))],
      domain: gabungReputasi(analysis.hasilDomain),
      serverOk: analysis.belumTerverifikasi.length === 0,
    });
    setLoading(false);
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#" className="flex items-center gap-2 text-lg font-bold text-sb-dark">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sb-green text-white">C</span>
            CekDulu
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-sb-dark md:flex">
            <a href="#cek" className="hover:text-sb-green">Cek</a>
            <a href="#cara-kerja" className="hover:text-sb-green">Cara kerja</a>
            <a href="#privasi" className="hover:text-sb-green">Privasi</a>
            <a href="/edukasi" className="hover:text-sb-green">Edukasi</a>
          </nav>
          <a href="#cek" className="rounded-full border border-sb-green px-4 py-1.5 text-sm font-semibold text-sb-green transition hover:bg-sb-green hover:text-white">
            Cek sekarang
          </a>
        </div>
      </header>

      <main>
        <section id="cek" className="bg-sb-dark px-5 py-16 text-white md:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sb-gold">Anti penipuan online</p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">Cek dulu, baru klik.</h1>
              <p className="mt-5 max-w-md text-lg text-white/80">
                Dapat link atau pesan aneh? Tempel di sini dan lihat seberapa mencurigakan. Gratis, tanpa akun.
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 text-sb-dark shadow-2xl">
              <label htmlFor="msg" className="mb-2 block text-sm font-semibold">Tempel link atau pesan</label>
              <textarea id="msg" rows={5} value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Contoh: Selamat! Anda menang hadiah. Klik http://bca-promo.xyz/klaim segera"
                className="w-full resize-none rounded-2xl border border-black/15 bg-sb-cream/50 p-4 text-base outline-none focus:border-sb-green focus:ring-2 focus:ring-sb-green/30" />
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-black/55">Data sensitif disamarkan sebelum diproses.</p>
                <button onClick={handleCheck} disabled={!input.trim() || loading}
                  className="rounded-full bg-sb-accent px-7 py-2.5 font-semibold text-white transition hover:bg-sb-green active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
                  {loading ? "Memeriksa..." : "Cek sekarang"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {loading && (
          <section ref={progressRef} className="bg-sb-cream px-5 py-14" aria-live="polite">
            <div className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-lg">
              <h2 className="mb-4 text-lg font-bold text-sb-dark">Sedang memeriksa...</h2>
              <ul className="space-y-3">
                {PROGRESS.map((label, i) => (
                  <li key={label} className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${i > stage ? "opacity-30" : ""}`}>
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i < stage ? "bg-sb-green text-white" : "border-2 border-sb-green"}`}>
                      {i < stage ? "✓" : i === stage ? <span className="h-2 w-2 animate-pulse rounded-full bg-sb-green" /> : null}
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {result && (
          <section ref={resultRef} className="bg-sb-cream px-5 py-14" aria-live="polite">
            <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-lg md:p-10">
              <div className="flex flex-col items-center gap-6 md:flex-row md:items-center">
                <ScoreRing key={result.id} score={result.score} color={LEVEL[result.level].ring} />
                <div className="text-center md:text-left">
                  <span className={`inline-block rounded-full px-4 py-1 text-sm font-bold ${LEVEL[result.level].chip}`}>
                    {LEVEL[result.level].label}
                  </span>
                  <h2 className="mt-3 text-2xl font-bold text-sb-dark">
                    {result.level === "tinggi" ? "Sangat mungkin penipuan." : result.level === "sedang" ? "Ada tanda yang perlu diwaspadai." : "Belum ada tanda kuat penipuan."}
                  </h2>
                  {result.domains.length > 0 && (
                    <p className="mt-1 text-sm text-black/60">Domain diperiksa: {result.domains.join(", ")}</p>
                  )}
                  {!result.serverOk && (
                    <p className="mt-1 text-sm text-black/60">Cek reputasi domain sedang tidak tersedia, hasil hanya dari analisis pesan.</p>
                  )}
                </div>
              </div>

              {result.domains.length > 0 && (
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {methodCards(result.domain).map((m) => (
                    <div key={m.title} className={`rounded-2xl border p-4 ${STATUS[m.status].box}`}>
                      <div className="flex items-center gap-2">
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${STATUS[m.status].dot}`}>{STATUS[m.status].icon}</span>
                        <h3 className="text-sm font-bold text-sb-dark">{m.title}</h3>
                      </div>
                      <p className="mt-2 text-sm text-black/70">{m.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-3 font-bold text-sb-dark">Alasan</h3>
                  {result.reasons.length ? (
                    <ul className="space-y-2 text-sm">
                      {result.reasons.map((r) => (
                        <li key={r} className="flex gap-2"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sb-gold" />{r}</li>
                      ))}
                    </ul>
                  ) : <p className="text-sm text-black/60">Tidak ada ciri mencurigakan yang terdeteksi.</p>}
                </div>
                <div className="rounded-2xl bg-sb-cream p-5">
                  <h3 className="mb-3 font-bold text-sb-dark">Langkah aman</h3>
                  <ol className="list-decimal space-y-2 pl-5 text-sm">
                    {LANGKAH_AMAN[result.level].map((s) => <li key={s}>{s}</li>)}
                  </ol>
                </div>
              </div>
            </div>
          </section>
        )}

        <section id="cara-kerja" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold tracking-tight text-sb-dark md:text-4xl">Cara kerja</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([t, d], i) => (
                <div key={t} className="rounded-3xl bg-sb-cream p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-sb-green font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-bold text-sb-dark">{t}</h3>
                  <p className="mt-1 text-sm text-black/65">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="privasi" className="bg-sb-green px-5 py-16 text-white">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Privasimu tetap di tanganmu.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/85">
              Pesan dibersihkan dan dianalisis di browser. Yang dikirim ke server hanya nama domain untuk dicek reputasinya, tanpa isi pesan, nomor, atau rekening.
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