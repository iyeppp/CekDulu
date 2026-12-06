// Diagnostik manual: node --env-file=.env.local scripts/verify-safebrowsing.mjs
const key = process.env.SAFE_BROWSING_KEY;
if (!key) {
  console.error("SAFE_BROWSING_KEY belum diisi.");
  process.exit(1);
}

const BAD_URL = "http://testsafebrowsing.appspot.com/s/malware.html";
const SAFE_URL = "https://example.com/";

async function probe(label, url, options = {}) {
  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
    const body = await response.text();
    console.log(`[${label}] status=${response.status} body=${body.slice(0, 400)}`);
  } catch (error) {
    console.log(`[${label}] ERROR ${error.name}: ${error.message}`);
  }
}

const discovery = await fetch(
  `https://safebrowsing.googleapis.com/$discovery/rest?version=v4&key=${encodeURIComponent(key)}`,
  { signal: AbortSignal.timeout(8000) },
);
console.log(`[discovery v4] status=${discovery.status}`);

const v4Body = (target) => ({
  client: { clientId: "cekdulu-diagnostic", clientVersion: "1.0.0" },
  threatInfo: {
    threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
    platformTypes: ["ANY_PLATFORM"],
    threatEntryTypes: ["URL"],
    threatEntries: [{ url: target }],
  },
});

await probe("v4 bad", `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(v4Body(BAD_URL)),
});

await probe("v4 safe", `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(v4Body(SAFE_URL)),
});

await probe(
  "v5alpha1 GET safe",
  `https://safebrowsing.googleapis.com/v5alpha1/urls:search?key=${encodeURIComponent(key)}&urls=${encodeURIComponent(SAFE_URL)}`,
);
