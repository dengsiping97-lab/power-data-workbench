const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const defaultCanonicalPath = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u5468\u5ea6\u6d4b\u7b97.csv",
);
const workbenchPath = process.env.HYDRO_SITE_DATA_PATH || path.join(siteRoot, "assets", "workbench-data.js");
const bundledSourcePath = process.env.HYDRO_BUNDLED_SOURCE_PATH || path.join(siteRoot, "data", "hydro-company-weekly-source.csv");
const companiesPath = process.env.HYDRO_COMPANIES_HTML_PATH || path.join(siteRoot, "companies.html");
const canonicalSourcePath = process.env.HYDRO_CANONICAL_SOURCE_PATH === "-"
  ? null
  : (process.env.HYDRO_CANONICAL_SOURCE_PATH || defaultCanonicalPath);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha256 = (buffer) => crypto
  .createHash("sha256")
  .update(Buffer.from(buffer.toString("utf8").replace(/\r\n?/g, "\n"), "utf8"))
  .digest("hex");

function loadWindowValue(file, key) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""), context);
  assert(context.window[key], `Missing window.${key} in ${file}`);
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
  assert(headers?.length, "Hydro source CSV has no header");
  return rows.filter((r) => r.some((value) => value !== ""))
    .map((r) => Object.fromEntries(headers.map((header, index) => [header, r[index] ?? ""])));
}

const numberOrNull = (value) => {
  if (value === "" || value == null) return null;
  const parsed = Number(String(value).replace("%", ""));
  assert(Number.isFinite(parsed), `Invalid numeric value: ${value}`);
  return parsed;
};
const textOrEmpty = (value) => value == null ? "" : String(value);

function fromCsv(row) {
  return {
    company: textOrEmpty(row["\u516c\u53f8"]),
    week: textOrEmpty(row["\u5468"]),
    period: textOrEmpty(row["\u533a\u95f4"]),
    days: numberOrNull(row["\u6709\u6548\u5929\u6570"]),
    power: numberOrNull(row["\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u4f30\u7b97\u4ebfkWh"]),
    yoy: numberOrNull(row["\u540c\u6bd4%"]),
    wow: numberOrNull(row["\u73af\u6bd4(\u65e5\u5747)%"]),
    scope: textOrEmpty(row["\u53e3\u5f84"]),
    coverage: textOrEmpty(row["\u8986\u76d6\u5b8c\u6574\u6027"]),
    confidence: textOrEmpty(row["\u7f6e\u4fe1\u5ea6"]),
    method: textOrEmpty(row["\u65b9\u6cd5"]),
  };
}

function fromWebsite(row) {
  return {
    company: textOrEmpty(row?.company),
    week: textOrEmpty(row?.week),
    period: textOrEmpty(row?.period),
    days: numberOrNull(row?.days),
    power: numberOrNull(row?.power),
    yoy: numberOrNull(row?.yoy),
    wow: numberOrNull(row?.wow),
    scope: textOrEmpty(row?.scope),
    coverage: textOrEmpty(row?.coverage),
    confidence: textOrEmpty(row?.confidence),
    method: textOrEmpty(row?.method),
  };
}

const keyOf = (row) => `${row.company}\u0000${row.week}`;
const sorted = (rows) => [...rows].sort((a, b) => keyOf(a).localeCompare(keyOf(b), "zh-CN"));

function assertUnique(rows, label) {
  const seen = new Set();
  for (const row of rows) {
    const key = keyOf(row);
    assert(row.company && row.week, `${label}: company/week missing`);
    assert(!seen.has(key), `${label}: duplicate row ${row.company} ${row.week}`);
    seen.add(key);
  }
}

function assertRowsEqual(actualRows, expectedRows, label) {
  const actual = sorted(actualRows);
  const expected = sorted(expectedRows);
  assert(actual.length === expected.length, `${label}: row count differs (${actual.length} != ${expected.length})`);
  for (let index = 0; index < expected.length; index += 1) {
    const actualJson = JSON.stringify(actual[index]);
    const expectedJson = JSON.stringify(expected[index]);
    assert(actualJson === expectedJson, `${label}: row differs at ${expected[index].company} ${expected[index].week}\nexpected=${expectedJson}\nactual=${actualJson}`);
  }
}

assert(fs.existsSync(bundledSourcePath), `Bundled hydro source snapshot missing: ${bundledSourcePath}`);
const bundledBuffer = fs.readFileSync(bundledSourcePath);
const bundledHash = sha256(bundledBuffer);
const sourceRows = parseCsv(bundledBuffer.toString("utf8").replace(/^\uFEFF/, "")).map(fromCsv);
assertUnique(sourceRows, "bundled source");

if (canonicalSourcePath && fs.existsSync(canonicalSourcePath)) {
  const canonicalBuffer = fs.readFileSync(canonicalSourcePath);
  assert(sha256(canonicalBuffer) === bundledHash, "Obsidian canonical source differs from bundled website snapshot; regenerate website data from the source table");
}

const workbench = loadWindowValue(workbenchPath, "WORKBENCH_DATA");
const metadata = workbench.hydroCompanySource || {};
assert(metadata.authority === "Obsidian\u7edf\u4e00\u6e90\u8868", "Hydro source authority metadata is missing or invalid");
assert(metadata.snapshot === "data/hydro-company-weekly-source.csv", "Hydro source snapshot metadata is invalid");
assert(metadata.sha256 === bundledHash, "Hydro source SHA-256 differs from bundled source snapshot");
assert(metadata.rowCount === sourceRows.length, "Hydro source row-count metadata differs from bundled source snapshot");

const expectedHistory = sourceRows.filter((row) => row.power !== null);
const publishedHistory = (workbench.hydroCompanyWeeklyHistory || []).map(fromWebsite);
assertUnique(publishedHistory, "website history");
assertRowsEqual(publishedHistory, expectedHistory, "website chart history");
for (const row of publishedHistory) {
  assert(row.scope === "\u4e0a\u5e02\u516c\u53f8\u5b8c\u6574\u6c34\u7535\u53e3\u5f84", `${row.company} ${row.week}: non-company scope published`);
}

const listed = [
  "\u957f\u6c5f\u7535\u529b", "\u56fd\u6295\u7535\u529b", "\u56fd\u7535\u7535\u529b", "\u6842\u51a0\u7535\u529b",
  "\u534e\u80fd\u6c34\u7535", "\u6e56\u5317\u80fd\u6e90", "\u9ed4\u6e90\u7535\u529b", "\u4e2d\u56fd\u7535\u529b\uff08\u6c34\u7535\uff09",
];
const latestRows = (workbench.hydroCompanyWeeklyLatest || []).map(fromWebsite);
assert(latestRows.length === listed.length, "Listed-company latest coverage mismatch");
for (const company of listed) {
  const expected = sourceRows.filter((row) => row.company === company).sort((a, b) => a.week.localeCompare(b.week)).at(-1);
  const actual = latestRows.find((row) => row.company === company);
  assert(expected, `${company}: canonical source has no row`);
  assert(actual, `${company}: website latest row missing`);
  assertRowsEqual([actual], [expected], `${company} latest row`);
}
for (const row of latestRows.filter((item) => item.power === null)) {
  const represented = sourceRows.some((item) => keyOf(item) === keyOf(row) && item.power === null);
  assert(represented, `${row.company} ${row.week}: website latest missing state has no canonical source row`);
}

const companiesHtml = fs.readFileSync(companiesPath, "utf8");
assert(!publishedHistory.some((row) => ["\u96c5\u783b\u6c5f\u6c34\u7535", "\u56fd\u80fd\u5927\u6e21\u6cb3", "\u4e94\u51cc\u7535\u529b"].includes(row.company)), "Asset-platform row leaked as listed company");
assert(!companiesHtml.includes("companyWeeklyCharts"), "Hard-coded synthetic weekly series returned");
for (const name of ["\u96c5\u783b\u6c5f\u6c34\u7535", "\u56fd\u80fd\u5927\u6e21\u6cb3", "\u4e94\u51cc\u7535\u529b"]) {
  assert(!companiesHtml.includes(name), `Asset-platform name remains on company page: ${name}`);
}
const latestWeek = sourceRows.reduce((best, row) => row.week > best ? row.week : best, "");
const changjiang = publishedHistory.find((row) => row.company === "\u957f\u6c5f\u7535\u529b" && row.week === latestWeek);
assert(changjiang?.power > 0 && changjiang?.days === 7, `Changjiang ${latestWeek} full-scope seven-day power missing`);

const weeklyRelease = workbench.hydroWeeklyRelease;
assert(weeklyRelease, "Latest hydro weekly release is missing");
assert(["provisional", "final"].includes(weeklyRelease.status), "Latest hydro weekly release status is invalid");
assert(weeklyRelease.daysExpected === 7, "Latest hydro weekly release must use a seven-day natural week");
assert(weeklyRelease.daysCovered > 0 && weeklyRelease.daysCovered <= 7, "Latest hydro weekly release day coverage is invalid");
assert(weeklyRelease.missingDates.length === 7 - weeklyRelease.daysCovered, "Latest hydro weekly release missing-date count differs from day coverage");
assert(weeklyRelease.rows.length === weeklyRelease.stationCount && weeklyRelease.stationCount >= 12, "Latest hydro weekly release station coverage is invalid");
assert(weeklyRelease.rows.every((row) => row.isoYear === weeklyRelease.isoYear && row.isoWeek === weeklyRelease.isoWeek), "Latest hydro weekly release contains mixed weeks");
assert(weeklyRelease.rows.every((row) => row.daysCovered <= weeklyRelease.daysCovered), "Station coverage exceeds release coverage");
if (weeklyRelease.status === "provisional") {
  assert(weeklyRelease.daysCovered < 7 || weeklyRelease.missingDates.length > 0, "Provisional hydro release has no disclosed gap");
  assert(weeklyRelease.rows.every((row) => row.inflowYoy == null), "Partial-week hydro release must not compare against a full prior-year week");
}
if (weeklyRelease.status === "final") {
  assert(weeklyRelease.daysCovered >= 6, "Final hydro release has fewer than six effective days");
  assert(weeklyRelease.missingDates.length <= 1, "Final hydro release has more than one missing date");
  assert(
    ["accepted_6_of_7", "complete_7_of_7"].includes(weeklyRelease.coveragePolicy),
    "Final hydro release coverage policy is invalid"
  );
  assert(
    weeklyRelease.rows.every((row) => row.daysCovered >= 6),
    "Final hydro release contains a station with fewer than six effective days"
  );
}
assert(workbench.hydroWeeklyCompleteSample, "Latest complete hydro sample metadata is missing");
assert(workbench.hydroWeeklyCompleteSample.stationCount >= 12, "Latest complete hydro sample coverage is invalid");

console.log(JSON.stringify({
  status: "hydro lineage verified",
  sourceRows: sourceRows.length,
  sha256: bundledHash,
  canonicalCompared: Boolean(canonicalSourcePath && fs.existsSync(canonicalSourcePath)),
  weeklyRelease: {
    week: `${weeklyRelease.isoYear}-W${String(weeklyRelease.isoWeek).padStart(2, "0")}`,
    releaseStatus: weeklyRelease.status,
    daysCovered: weeklyRelease.daysCovered,
    stationCount: weeklyRelease.stationCount,
    missingDates: weeklyRelease.missingDates,
  },
}, null, 2));
