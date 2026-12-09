const FAQ = [
  [
    "Apa itu phishing?",
    "Phishing adalah penipuan online yang menyamar sebagai pihak tepercaya (bank, kurir, marketplace, bahkan temanmu) untuk memancing kamu memberikan data pribadi, password, atau kode OTP, biasanya lewat link atau file palsu.",
  ],
  [
    "Aku sudah terlanjur klik link mencurigakan, harus apa?",
    "Tutup halamannya dan jangan isi data apa pun. Kalau kamu sempat memasukkan password, segera ganti password akun itu dan aktifkan verifikasi dua langkah. Kalau yang diisi data bank atau kartu, hubungi bank lewat kontak resminya.",
  ],
  [
    "Aku sudah terlanjur memberikan kode OTP, bagaimana?",
    "Segera hubungi bank atau penyedia layanannya lewat aplikasi atau kontak resmi (bukan nomor dari pesan), minta akun atau kartu diblokir sementara, lalu ganti password. Semakin cepat, semakin kecil kemungkinan kerugian.",
  ],
  [
    "Bagaimana cara mengecek link tanpa membukanya?",
    "Salin link-nya (tekan lama di HP, atau klik kanan lalu salin alamat tautan di komputer), tempel di halaman utama CekDulu, lalu lihat hasilnya. Jangan klik dulu.",
  ],
  [
    "Apakah link berawalan https pasti aman?",
    "Tidak. Gembok atau https hanya berarti koneksinya terenkripsi, bukan berarti situsnya terpercaya. Penipu juga bisa memakai https, jadi tetap periksa nama domainnya.",
  ],
  [
    "Ke mana melaporkan penipuan?",
    "Laporkan ke bank atau e-wallet terkait lewat kontak resminya, laporkan akun penipu di platform tempat pesan itu masuk (misalnya fitur lapor di WhatsApp atau Instagram), dan ke pihak berwajib kalau sudah ada kerugian.",
  ],
  [
    "Apakah pesan yang aku tempel di CekDulu disimpan?",
    "Data sensitif seperti nomor dan rekening disamarkan di browser kamu. Yang dikirim ke server hanya nama domain untuk dicek reputasinya, tanpa isi pesan.",
  ],
  [
    "Apakah hasil CekDulu pasti benar?",
    "Tidak. Hasilnya hanya perkiraan berdasarkan ciri-ciri mencurigakan dan reputasi domain. Tetap gunakan kewaspadaanmu, dan kalau ragu, tanyakan langsung ke pihak resmi.",
  ],
];

export default function Faq() {
  return (
    <section id="faq" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold tracking-tight text-sb-dark">Pertanyaan yang sering diajukan</h2>
      <p className="mt-2 text-sm text-black/65">Klik pertanyaan untuk melihat jawabannya.</p>

      <div className="mt-6 space-y-3">
        {FAQ.map(([tanya, jawab]) => (
          <details key={tanya} className="group rounded-3xl bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold text-sb-dark [&::-webkit-details-marker]:hidden">
              {tanya}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sb-cream text-lg leading-none text-sb-green transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-black/65">{jawab}</p>
          </details>
        ))}
      </div>
    </section>
  );
}