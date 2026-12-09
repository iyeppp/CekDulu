"use client";

import { useState } from "react";

const SOAL = [
  {
    pesan:
      "[BANK] Akun Anda terdeteksi aktivitas mencurigakan dan akan diblokir hari ini. Verifikasi sekarang di http://bank-verifikasi.top/login atau saldo Anda dibekukan.",
    phishing: true,
    penjelasan:
      "Ada ancaman batas waktu, domain .top yang bukan milik bank, dan kamu disuruh login lewat link. Bank resmi tidak memblokir akun lewat pesan berisi link.",
  },
  {
    pesan:
      "Kode OTP Anda 482913 untuk login. Berlaku 5 menit. Jangan berikan kode ini kepada siapa pun, termasuk pihak bank.",
    phishing: false,
    penjelasan:
      "Ini notifikasi OTP biasa: tidak ada link, tidak meminta kamu melakukan apa pun, dan justru mengingatkan agar kode dirahasiakan. Syaratnya, kamu memang sedang login. Kalau tidak sedang login tapi OTP datang, segera ganti password dan jangan berikan kodenya ke siapa pun.",
  },
  {
    pesan:
      "Hai, boleh minta tolong sebentar? Aku ikut lomba foto, tolong vote aku di sini ya: tinyurl.com/vote-aku-yuk. Kirim screenshot kalau sudah.",
    phishing: true,
    penjelasan:
      "Ini modus vote scam yang sering datang dari akun teman yang sudah diretas. Link pendek menyembunyikan tujuan sebenarnya, dan permintaan screenshot dipakai agar kamu benar-benar membuka dan mengikuti prosesnya. Tanyakan dulu ke temanmu lewat jalur lain sebelum klik.",
  },
  {
    pesan:
      "Pesanan #A1042 sudah dikirim dan diperkirakan tiba besok. Kamu bisa melacak paketnya langsung di aplikasi toko tempat kamu belanja.",
    phishing: false,
    penjelasan:
      "Pesan ini hanya memberi kabar, tidak meminta data, tidak mengancam, dan mengarahkan kamu ke aplikasi resmi, bukan ke link asing. Tetap pastikan kamu memang sedang memesan sesuatu.",
  },
  {
    pesan:
      "Surat tilang elektronik atas kendaraan Anda telah terbit. Unduh bukti pelanggaran di sini: tilang-online-cek.apk",
    phishing: true,
    penjelasan:
      "File .apk yang dikirim lewat chat adalah aplikasi yang bisa mencuri data atau mengambil alih HP. Instansi resmi tidak mengirim bukti tilang berupa file aplikasi. Jangan dipasang.",
  },
  {
    pesan:
      "Pengingat: tagihan listrik bulan ini jatuh tempo tanggal 20. Kamu bisa bayar lewat aplikasi atau loket resmi yang biasa kamu pakai.",
    phishing: false,
    penjelasan:
      "Isinya hanya pengingat, tanpa link dan tanpa permintaan data. Untuk lebih aman, cek tagihan lewat aplikasi resmi milikmu sendiri, bukan lewat pesan.",
  },
  {
    pesan:
      "SELAMAT! Nomor Anda terpilih sebagai pemenang undian Rp50.000.000. Hubungi admin di WhatsApp 08xx-xxxx-xxxx dan siapkan biaya administrasi Rp500.000 untuk pencairan.",
    phishing: true,
    penjelasan:
      "Undian yang tidak pernah kamu ikuti dan permintaan transfer 'biaya administrasi' adalah ciri penipuan hadiah. Hadiah asli tidak meminta kamu membayar lebih dulu.",
  },
];

export default function Kuis() {
  const [index, setIndex] = useState(0);
  const [jawaban, setJawaban] = useState(null); // true = user menebak phishing
  const [skor, setSkor] = useState(0);
  const [selesai, setSelesai] = useState(false);

  const soal = SOAL[index];
  const sudahJawab = jawaban !== null;
  const benar = sudahJawab && jawaban === soal.phishing;
  const terakhir = index + 1 >= SOAL.length;

  function pilih(tebakPhishing) {
    if (sudahJawab) return;
    setJawaban(tebakPhishing);
    if (tebakPhishing === soal.phishing) setSkor((s) => s + 1);
  }

  function lanjut() {
    if (terakhir) {
      setSelesai(true);
      return;
    }
    setIndex(index + 1);
    setJawaban(null);
  }

  function ulangi() {
    setIndex(0);
    setJawaban(null);
    setSkor(0);
    setSelesai(false);
  }

  function kelasTombol(tebak) {
    const dasar = "rounded-full border-2 px-5 py-2.5 font-semibold transition disabled:cursor-not-allowed";
    if (!sudahJawab) return `${dasar} border-sb-green text-sb-green hover:bg-sb-green hover:text-white`;
    if (tebak === soal.phishing) return `${dasar} border-sb-green bg-sb-green text-white`;
    if (tebak === jawaban) return `${dasar} border-red-700 bg-red-50 text-red-700`;
    return `${dasar} border-black/10 text-black/35`;
  }

  return (
    <section id="kuis" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold tracking-tight text-sb-dark">Kuis: phishing atau bukan?</h2>
      <p className="mt-2 text-sm text-black/65">
        Baca pesannya, lalu tebak. Penjelasan muncul setelah kamu menjawab.
      </p>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm md:p-8">
        {selesai ? (
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-sb-gold">Hasil</p>
            <p className="mt-2 text-5xl font-bold text-sb-dark">
              {skor}/{SOAL.length}
            </p>
            <p className="mt-3 text-black/65">
              {skor === SOAL.length
                ? "Sempurna! Kamu jeli membedakan pesan penipuan."
                : skor >= SOAL.length / 2
                  ? "Lumayan! Baca lagi poin-poin di atas untuk lebih jeli."
                  : "Masih perlu belajar. Baca lagi poin-poin di atas, lalu coba ulang."}
            </p>
            <button
              onClick={ulangi}
              className="mt-6 rounded-full bg-sb-accent px-7 py-2.5 font-semibold text-white transition hover:bg-sb-green active:scale-95"
            >
              Ulangi kuis
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-sm text-black/55">
              <span>
                Soal {index + 1} dari {SOAL.length}
              </span>
              <span>Skor: {skor}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sb-cream">
              <div
                className="h-full rounded-full bg-sb-green transition-all"
                style={{ width: `${((index + (sudahJawab ? 1 : 0)) / SOAL.length) * 100}%` }}
              />
            </div>

            <div className="mt-6 rounded-2xl bg-sb-cream p-5">
              <p className="text-base leading-relaxed text-sb-dark">{soal.pesan}</p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button onClick={() => pilih(true)} disabled={sudahJawab} className={kelasTombol(true)}>
                Phishing
              </button>
              <button onClick={() => pilih(false)} disabled={sudahJawab} className={kelasTombol(false)}>
                Aman
              </button>
            </div>

            {sudahJawab && (
              <div
                aria-live="polite"
                className={`mt-5 rounded-2xl border p-5 ${
                  benar ? "border-sb-green/30 bg-sb-green/5" : "border-red-300 bg-red-50"
                }`}
              >
                <p className="font-bold text-sb-dark">
                  {benar ? "Benar!" : "Kurang tepat."} Pesan ini {soal.phishing ? "phishing." : "aman."}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-black/70">{soal.penjelasan}</p>
                <button
                  onClick={lanjut}
                  className="mt-4 rounded-full bg-sb-accent px-6 py-2 text-sm font-semibold text-white transition hover:bg-sb-green active:scale-95"
                >
                  {terakhir ? "Lihat hasil" : "Soal berikutnya"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}