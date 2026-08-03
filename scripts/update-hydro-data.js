const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const workbenchPath = path.join(siteRoot, "assets", "workbench-data.js");
const bundledSourcePath = path.join(siteRoot, "data", "hydro-company-weekly-source.csv");
const canonicalSourcePath = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u5468\u5ea6\u6d4b\u7b97.csv",
);
const canonicalHourlyPath = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u96c5\u783b\u6c5f\u5927\u6e21\u6cb3_sczwfw_\u5c0f\u65f6.csv",
);
const canonicalWeeklyPath = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u6765\u6c34_\u5468\u5ea6.csv",
);
const normalizedSourceHash = (buffer) => crypto
  .createHash("sha256")
  .update(Buffer.from(buffer.toString("utf8").replace(/\r\n?/g, "\n"), "utf8"))
  .digest("hex");

function loadWindowValue(file, key) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""), context);
  if (!context.window[key]) throw new Error(`Missing window.${key} in ${file}`);
  return context.window[key];
}

function parseCsv(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false; else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift();
  if (!headers?.length) throw new Error("Canonical hydro source CSV has no header");
  return rows.filter((r) => r.some((value) => value !== ""))
    .map((r) => Object.fromEntries(headers.map((header, index) => [header, r[index] ?? ""])));
}

const numberOrNull = (value) => value === "" || value == null ? null : Number(String(value).replace("%", ""));

function normalizeSourceRow(row) {
  return {
    company: row["\u516c\u53f8"] || "",
    week: row["\u5468"] || "",
    period: row["\u533a\u95f4"] || "",
    days: numberOrNull(row["\u6709\u6548\u5929\u6570"]),
    power: numberOrNull(row["\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u4f30\u7b97\u4ebfkWh"]),
    yoy: numberOrNull(row["\u540c\u6bd4%"]),
    wow: numberOrNull(row["\u73af\u6bd4(\u65e5\u5747)%"]),
    scope: row["\u53e3\u5f84"] || "",
    coverage: row["\u8986\u76d6\u5b8c\u6574\u6027"] || "",
    confidence: row["\u7f6e\u4fe1\u5ea6"] || "",
    method: row["\u65b9\u6cd5"] || "",
  };
}

if (!fs.existsSync(canonicalSourcePath)) throw new Error(`Canonical hydro source missing: ${canonicalSourcePath}`);
const sourceBuffer = fs.readFileSync(canonicalSourcePath);
const sourceRows = parseCsv(sourceBuffer.toString("utf8").replace(/^\uFEFF/, "")).map(normalizeSourceRow);
const workbench = loadWindowValue(workbenchPath, "WORKBENCH_DATA");

if (!fs.existsSync(canonicalHourlyPath)) throw new Error(`Canonical hydro hourly source missing: ${canonicalHourlyPath}`);
const hourlyRows = parseCsv(fs.readFileSync(canonicalHourlyPath, "utf8").replace(/^\uFEFF/, ""));
const latestHourlyByStation = new Map();
for (const row of hourlyRows) {
  const current = latestHourlyByStation.get(row["\u7ad9\u540d"]);
  if (!current || row["\u65f6\u95f4"] > current["\u65f6\u95f4"]) latestHourlyByStation.set(row["\u7ad9\u540d"], row);
}
workbench.hydroHourlyLatest = [...latestHourlyByStation.values()]
  .map((row) => ({
    station: row["\u7ad9\u540d"],
    river: row["\u6cb3\u6d41"],
    time: row["\u65f6\u95f4"],
    inflow: numberOrNull(row["\u5165\u5e93m3s"]),
    outflow: numberOrNull(row["\u51fa\u5e93m3s"]),
    waterLevel: numberOrNull(row["\u6c34\u4f4dm"]),
  }))
  .sort((a, b) => b.time.localeCompare(a.time) || a.station.localeCompare(b.station, "zh-Hans-CN"));
const latestHourlyTime = workbench.hydroHourlyLatest.reduce((latest, row) => row.time > latest ? row.time : latest, "");
workbench.freshness = { ...(workbench.freshness || {}), hydroHourly: latestHourlyTime };

if (!fs.existsSync(canonicalWeeklyPath)) throw new Error(`Canonical hydro weekly source missing: ${canonicalWeeklyPath}`);
const weeklyRows = parseCsv(fs.readFileSync(canonicalWeeklyPath, "utf8").replace(/^\uFEFF/, ""));
const latestWeeklyKey = weeklyRows.reduce((latest, row) => {
  const key = Number(row.iso_year) * 100 + Number(row.iso_week);
  return key > latest ? key : latest;
}, 0);
const latestWeeklyYear = Math.floor(latestWeeklyKey / 100);
const latestWeeklyWeek = latestWeeklyKey % 100;
const priorWeeklyByStation = new Map(
  weeklyRows
    .filter((row) => Number(row.iso_year) === latestWeeklyYear - 1 && Number(row.iso_week) === latestWeeklyWeek)
    .map((row) => [row.station, row])
);
workbench.hydroInflowYoyHighlight = weeklyRows
  .filter((row) => Number(row.iso_year) === latestWeeklyYear && Number(row.iso_week) === latestWeeklyWeek)
  .map((row) => {
    const prior = priorWeeklyByStation.get(row.station);
    const currentInflow = numberOrNull(row["\u5165\u5e93"]);
    const priorInflow = numberOrNull(prior?.["\u5165\u5e93"]);
    const currentDays = numberOrNull(row["\u5165\u5e93_n"]);
    const priorDays = numberOrNull(prior?.["\u5165\u5e93_n"]);
    if (!(currentInflow > 0) || !(priorInflow > 0) || currentDays < 7 || priorDays < 7) return null;
    return {
      isoYear: latestWeeklyYear,
      isoWeek: latestWeeklyWeek,
      station: row.station,
      basin: row["\u6d41\u57df"],
      currentInflow,
      priorInflow,
      currentDays,
      priorDays,
      yoy: ((currentInflow / priorInflow) - 1) * 100,
      source: "\u6765\u6c34_\u5468\u5ea6.csv",
    };
  })
  .filter((row) => row && row.yoy > 0)
  .sort((a, b) => b.yoy - a.yoy)[0] || null;

const numericRows = sourceRows.filter((row) => row.power !== null && Number.isFinite(row.power));
const numericByKey = new Map(numericRows.map((row) => [`${row.company}\u0000${row.week}`, row]));
const orderedHistory = [];
for (const oldRow of workbench.hydroCompanyWeeklyHistory || []) {
  const key = `${oldRow.company}\u0000${oldRow.week}`;
  if (!numericByKey.has(key)) continue;
  orderedHistory.push(numericByKey.get(key));
  numericByKey.delete(key);
}
orderedHistory.push(...numericByKey.values());
delete workbench.hydroCompanyWeeklySourceRows;
workbench.hydroCompanyWeeklyHistory = orderedHistory;

const latestByCompany = new Map();
for (const row of sourceRows) {
  const current = latestByCompany.get(row.company);
  if (!current || row.week > current.week) latestByCompany.set(row.company, row);
}
const listedCompanies = [
  "\u957f\u6c5f\u7535\u529b", "\u56fd\u6295\u7535\u529b", "\u56fd\u7535\u7535\u529b", "\u6842\u51a0\u7535\u529b",
  "\u534e\u80fd\u6c34\u7535", "\u6e56\u5317\u80fd\u6e90", "\u9ed4\u6e90\u7535\u529b", "\u4e2d\u56fd\u7535\u529b\uff08\u6c34\u7535\uff09",
];
workbench.hydroCompanyWeeklyLatest = listedCompanies.map((company) => {
  const row = latestByCompany.get(company);
  if (!row) throw new Error(`Canonical hydro source has no row for ${company}`);
  return row;
});

const latestWeek = sourceRows.reduce((best, row) => row.week > best ? row.week : best, "");
workbench.freshness = { ...(workbench.freshness || {}), hydroCompanyWeekly: latestWeek };
workbench.hydroCompanySource = {
  authority: "Obsidian\u7edf\u4e00\u6e90\u8868",
  source: "wiki/\u884c\u4e1a/\u516c\u7528\u4e8b\u4e1a/\u6570\u636e\u5e93/\u6c34\u7535\u6570\u636e/data/\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u5468\u5ea6\u6d4b\u7b97.csv",
  snapshot: "data/hydro-company-weekly-source.csv",
  sha256: normalizedSourceHash(sourceBuffer),
  rowCount: sourceRows.length,
};

fs.mkdirSync(path.dirname(bundledSourcePath), { recursive: true });
const bundledSourceCurrent = fs.existsSync(bundledSourcePath) ? fs.readFileSync(bundledSourcePath) : null;
if (!bundledSourceCurrent || normalizedSourceHash(bundledSourceCurrent) !== normalizedSourceHash(sourceBuffer)) {
  fs.writeFileSync(bundledSourcePath, sourceBuffer);
}
fs.writeFileSync(workbenchPath, `window.WORKBENCH_DATA = ${JSON.stringify(workbench, null, 4)};\n`, "utf8");

console.log(JSON.stringify({
  status: "website hydro company data generated from canonical source",
  latestWeek,
  sourceRows: sourceRows.length,
  numericRows: workbench.hydroCompanyWeeklyHistory.length,
  latestHourlyTime,
  hourlyStations: workbench.hydroHourlyLatest.length,
  hydroInflowYoyHighlight: workbench.hydroInflowYoyHighlight,
  sha256: workbench.hydroCompanySource.sha256,
}, null, 2));
