This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Backend pemeriksaan link

Pemrosesan mengikuti struktur pada `context/readme_cekdulu.md`:

- `src/data/daftar.js` berisi TLD berisiko, shortener, brand, dan whitelist.
- `src/data/langkah-aman.js` berisi langkah aman per tingkat risiko untuk tampilan.
- `src/lib/sanitize.js` membersihkan URL dan menyamarkan nomor, rekening, serta email di browser.
- `src/lib/rules/link.js` memeriksa HTTPS, IP/userinfo, punycode, subdomain, URL shortener, TLD berisiko, dan typosquatting.
- `src/lib/rules/pesan.js` memeriksa pola pesan dan aturan pengurang false positive.
- `src/lib/skor.js` memetakan skor ke label rendah, sedang, dan tinggi.
- `src/lib/analisis.js` menggabungkan temuan lokal dengan reputasi domain.
- `src/app/api/reputasi/route.js` memanggil RDAP dan Google Safe Browsing v4 secara paralel, dengan cache memori 6 jam (1 menit bila semua sumber gagal), timeout 3 detik per sumber, validasi domain, batas body 1 KB, dan pembatas laju.
- Halaman utama memakai `analisisPesan()`: sanitasi teks, aturan link/pesan, lalu reputasi domain, tanpa mengirim isi pesan ke server.

Buat `.env.local` untuk mengaktifkan Safe Browsing:

```env
SAFE_BROWSING_KEY=isi_api_key_google_safe_browsing
```

Tanpa key tersebut, hasil Safe Browsing dikembalikan sebagai `tidak_dapat_diverifikasi`; aplikasi tidak menganggap domain aman. Untuk pengujian lokal daftar domain yang diblokir dapat diatur melalui `PHISHING_DOMAINS` (pisahkan dengan koma).

Contoh request:

```bash
curl -X POST http://localhost:3000/api/reputasi \
  -H "Content-Type: application/json" \
  -d '{"domain":"example.com"}'
```

Endpoint hanya menerima nama domain, bukan URL lengkap, path, port, atau kredensial. Endpoint dibatasi 20 permintaan per menit per alamat IP dan menolak body di atas 1 KB; respons `429` menyertakan header `Retry-After`.

## Pengujian dan diagnostik

```bash
npm test
node --env-file=.env.local scripts/verify-safebrowsing.mjs
```

`npm test` menjalankan unit test untuk sanitasi, aturan link/pesan, dan pemetaan skor.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
