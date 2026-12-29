// Maskot ReyLand memakan kotak kontribusi GitHub. Jalan: GITHUB_TOKEN=... node .github/robot.mjs <akun> <keluaran.svg>
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [akun = "techreyy", keluar = "dist/robot.svg"] = process.argv.slice(2);
const r = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify({ query: "query($a:String!){user(login:$a){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{weekday contributionCount contributionLevel}}}}}}", variables: { a: akun } }) });
const kal = (await r.json()).data?.user?.contributionsCollection?.contributionCalendar; if (!kal) throw new Error(`Data kontribusi tidak terbaca (${r.status})`);

const J = 16, K = 12, KIRI = 34, ATAS = 34, KOSONG = "#16262D", WARNA = { NONE: KOSONG, FIRST_QUARTILE: "#0F5562", SECOND_QUARTILE: "#148093", THIRD_QUARTILE: "#2BB3C8", FOURTH_QUARTILE: "#7CF7FF" }, HITAM = "#07090D", CYAN = "#7CF7FF";
const kolom = kal.weeks.length, W = KIRI * 2 + kolom * J, H = ATAS + 7 * J + 40, BARIS = 5.2, TURUN = 0.45, AKHIR = 3, T = 7 * BARIS + 6 * TURUN + AKHIR;
const n = (x) => String(+x.toFixed(4)), kt = (a) => a.map((x) => n(Math.min(1, x / T))).join(";"), x0 = KIRI - 14, x1 = W - KIRI + 10, mulai = (b) => b * (BARIS + TURUN), yB = (b) => ATAS + b * J + K / 2;
const anim = (attr, nilai, waktu, lain = "") => `<animate attributeName="${attr}" values="${nilai.join(";")}" keyTimes="${kt(waktu)}" dur="${T}s" repeatCount="indefinite"${lain}/>`;
const geser = (nilai, waktu) => `<animateTransform attributeName="transform" type="translate" values="${nilai.join(";")}" keyTimes="${kt(waktu)}" dur="${T}s" repeatCount="indefinite"/>`;

const perBaris = Array(7).fill(0); let sel = "";
kal.weeks.forEach((m, i) => m.contributionDays.forEach((h) => {
  const b = h.weekday, x = KIRI + i * J, y = ATAS + b * J, isi = WARNA[h.contributionLevel] ?? KOSONG; perBaris[b] += h.contributionCount;
  if (!h.contributionCount) { sel += `<rect x="${x}" y="${y}" width="${K}" height="${K}" rx="3" fill="${KOSONG}"/>`; return; }
  const p = (x + K / 2 - x0) / (x1 - x0), t = mulai(b) + (b % 2 ? 1 - p : p) * BARIS;
  sel += `<rect x="${x}" y="${y}" width="${K}" height="${K}" rx="3" fill="${isi}">${anim("fill", [isi, isi, KOSONG, KOSONG, isi], [0, t, t + 0.12, T - 0.6, T])}</rect>`;
}));

// Jalan bolak-balik per baris; badan memanjang sesuai jumlah yang sudah dimakan.
const pos = [], wk = [], lebar = [], wl = [], arah = [], wa = []; let makan = 0; const L0 = 30, L1 = 74, L = () => n(L0 + ((L1 - L0) * makan) / Math.max(1, kal.totalContributions));
for (let b = 0; b < 7; b++) { const [a, z] = b % 2 ? [x1, x0] : [x0, x1], t = mulai(b); pos.push(`${a} ${yB(b)}`, `${z} ${yB(b)}`); wk.push(t, t + BARIS); lebar.push(L()); makan += perBaris[b]; lebar.push(L()); wl.push(t, t + BARIS); arah.push(`${b % 2 ? -5 : 5} 0`, `${b % 2 ? -5 : 5} 0`); wa.push(t, t + BARIS); }
pos.push(pos.at(-1), `${x0} ${yB(0)}`); wk.push(T - 0.6, T); lebar.push(lebar.at(-1), String(L0)); wl.push(T - 0.6, T); arah.push("0 0", "5 0"); wa.push(T - 0.6, T);
const kaki = (s) => `<g transform="translate(${s * 5.5} 9)"><g><path d="M0 0V6" stroke="${CYAN}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 0V6" stroke="${HITAM}" stroke-width="2.8" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="${s * 24};${-s * 24};${s * 24}" dur=".42s" repeatCount="indefinite"/></g></g>`;
const tangan = (s) => `<g>${geser(lebar.map((l) => `${n((s * l) / 2)} 0`), wl)}<g><path d="M0 1L${s * 5} 6" stroke="${CYAN}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 1L${s * 5} 6" stroke="${HITAM}" stroke-width="2.8" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-14;14;-14" dur=".42s" repeatCount="indefinite"/></g></g>`;
const mata = (s) => `<rect x="${s * 5 - 2.4}" y="-5.5" width="4.8" height="10" rx="2.4" fill="${CYAN}"><animate attributeName="height" values="10;10;1.4;10;10" keyTimes="0;.9;.94;.98;1" dur="3.4s" repeatCount="indefinite"/><animate attributeName="y" values="-5.5;-5.5;-1.2;-5.5;-5.5" keyTimes="0;.9;.94;.98;1" dur="3.4s" repeatCount="indefinite"/></rect>`;
const robot = `<g transform="translate(${x0} ${yB(0)})">${geser(pos, wk)}<g transform="translate(0 -5)">${kaki(-1)}${kaki(1)}<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.4;0 0" dur=".21s" repeatCount="indefinite"/>${tangan(-1)}${tangan(1)}<rect x="${-L0 / 2}" y="-11" width="${L0}" height="22" rx="11" fill="${HITAM}" stroke="${CYAN}" stroke-width="1.3">${anim("x", lebar.map((l) => n(-l / 2)), wl)}${anim("width", lebar, wl)}</rect><g>${geser(arah, wa)}${mata(-1)}${mata(1)}</g></g></g></g>`;
mkdirSync(dirname(keluar), { recursive: true });
writeFileSync(keluar, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Maskot ReyLand memakan ${kal.totalContributions} kontribusi GitHub"><rect width="${W}" height="${H}" rx="14" fill="#08161C"/>${sel}${robot}<text x="${KIRI}" y="${H - 13}" font-family="'Segoe UI',Ubuntu,Helvetica,Arial,sans-serif" font-size="13" font-weight="600" fill="#9CC3CC">${kal.totalContributions.toLocaleString("id-ID")} kontribusi setahun terakhir</text></svg>\n`);
console.log(keluar, kolom, "minggu", kal.totalContributions, "kontribusi", `${T.toFixed(1)} dtk`);
