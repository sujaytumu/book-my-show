// Runs before every build (Vercel included): saves the current movie list next to the site as /movies-snapshot.json.
// The app shows it on the very first open while the (free, sleeping) backend wakes up, instead of grey skeleton cards.
// It never fails the build: if the server does not answer in time, the site is built without a snapshot.
import fs from "node:fs";

const out = new URL("../public/movies-snapshot.json", import.meta.url);
if (fs.existsSync(out)) {
  console.log("[snapshot] already present, keeping it");
  process.exit(0);
}
const api = (process.env.VITE_API_URL || "https://book-my-show-api-qx31.onrender.com/api").replace(/\/$/, "");
for (let i = 1; i <= 3; i++) {
  try {
    const res = await fetch(api + "/movies", { signal: AbortSignal.timeout(75000) });
    const data = res.ok ? await res.json() : null;
    if (Array.isArray(data) && data.length) {
      fs.mkdirSync(new URL("../public/", import.meta.url), { recursive: true });
      fs.writeFileSync(out, JSON.stringify(data));
      console.log(`[snapshot] saved ${data.length} movies`);
      process.exit(0);
    }
  } catch (e) {
    console.log(`[snapshot] attempt ${i} failed: ${e.message}`);
  }
  await new Promise((r) => setTimeout(r, 5000));
}
console.log("[snapshot] no snapshot this time; building without it");
process.exit(0);
