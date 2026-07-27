const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const workbenchPath = process.env.HYDRO_SITE_DATA_PATH || path.join(siteRoot, "assets", "workbench-data.js");
const hourlyPath = process.env.HYDRO_HOURLY_SOURCE_PATH || path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u96c5\u783b\u6c5f\u5927\u6e21\u6cb3_sczwfw_\u5c0f\u65f6.csv",
);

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
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const headers = rows.shift();
  if (!headers?.length) throw new Error("Hourly hydrology CSV has no header");
  return rows.filter((item) => item.some((value) => value !== ""))
    .map((item) => Object.fromEntries(headers.map((header, index) => [header, item[index] ?? ""])));
}

const pad = (value) => String(value).padStart(2, "0");
const dateText = (value) => `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`;
const addDays = (value, days) => {
  const next = new Date(value);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
};
const parseDate = (value) => {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const isoParts = (value) => {
  const source = parseDate(value);
  const weekday = source.getUTCDay() || 7;
  const monday = addDays(source, 1 - weekday);
  const thursday = addDays(monday, 3);
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((thursday - yearStart) / 86400000) + 1) / 7);
  return {
    isoYear: thursday.getUTCFullYear(),
    isoWeek: week,
    weekStart: dateText(monday),
    weekEnd: dateText(addDays(monday, 6)),
  };
};
const average = (values) => values.length
  ? values.reduce((sum, value) => sum + value, 0) / values.length
  : null;
const round = (value, digits = 2) => value == null ? null : Number(value.toFixed(digits));
const numberOrNull = (value) => {
  if (value === "" || value == null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const FINAL_MIN_DAYS = 6;
const FINAL_MAX_MISSING_DAYS = 1;

function aggregateWeek(sourceRows, target) {
  const rows = sourceRows.filter((row) => {
    const parts = isoParts(row["\u65f6\u95f4"]);
    return parts.isoYear === target.isoYear && parts.isoWeek === target.isoWeek;
  });
  const allDates = [...new Set(rows.map((row) => row["\u65f6\u95f4"].slice(0, 10)))].sort();
  const expectedDates = Array.from({ length: 7 }, (_, index) => dateText(addDays(parseDate(target.weekStart), index)));
  const missingDates = expectedDates.filter((date) => !allDates.includes(date));
  const latestTime = rows.map((row) => row["\u65f6\u95f4"]).sort().at(-1) || "";
  const byStationDay = new Map();
  for (const row of rows) {
    const station = row["\u7ad9\u540d"];
    const day = row["\u65f6\u95f4"].slice(0, 10);
    const key = `${station}\u0000${day}`;
    if (!byStationDay.has(key)) {
      byStationDay.set(key, { station, river: row["\u6cb3\u6d41"], day, inflow: [], outflow: [], waterLevel: [] });
    }
    const bucket = byStationDay.get(key);
    const inflow = numberOrNull(row["\u5165\u5e93m3s"]);
    const outflow = numberOrNull(row["\u51fa\u5e93m3s"]);
    const waterLevel = numberOrNull(row["\u6c34\u4f4dm"]);
    if (inflow != null) bucket.inflow.push(inflow);
    if (outflow != null) bucket.outflow.push(outflow);
    if (waterLevel != null) bucket.waterLevel.push(waterLevel);
  }
  const stationDays = new Map();
  for (const bucket of byStationDay.values()) {
    if (!stationDays.has(bucket.station)) stationDays.set(bucket.station, []);
    stationDays.get(bucket.station).push({
      river: bucket.river,
      day: bucket.day,
      inflow: average(bucket.inflow),
      outflow: average(bucket.outflow),
      waterLevel: average(bucket.waterLevel),
    });
  }
  const stationRows = [...stationDays.entries()].map(([station, days]) => {
    const dates = days.map((row) => row.day).sort();
    return {
      station,
      basin: days[0].river,
      isoYear: target.isoYear,
      isoWeek: target.isoWeek,
      weekStart: target.weekStart,
      weekEnd: target.weekEnd,
      inflow: round(average(days.map((row) => row.inflow).filter((value) => value != null)), 0),
      priorYearInflow: null,
      inflowYoy: null,
      outflow: round(average(days.map((row) => row.outflow).filter((value) => value != null)), 0),
      waterLevel: round(average(days.map((row) => row.waterLevel).filter((value) => value != null)), 2),
      daysCovered: dates.length,
      daysExpected: 7,
      dataThrough: dates.at(-1),
      dataThroughTime: latestTime,
      missingDates: expectedDates.filter((date) => !dates.includes(date)),
      provisional: true,
    };
  }).sort((a, b) => a.basin.localeCompare(b.basin, "zh-CN") || a.station.localeCompare(b.station, "zh-CN"));
  return { allDates, expectedDates, missingDates, latestTime, stationRows };
}

if (!fs.existsSync(hourlyPath)) throw new Error(`Hourly hydrology source missing: ${hourlyPath}`);
const sourceRows = parseCsv(fs.readFileSync(hourlyPath, "utf8").replace(/^\uFEFF/, ""));
const latestTime = sourceRows.map((row) => row["\u65f6\u95f4"]).sort().at(-1);
if (!latestTime) throw new Error("Hourly hydrology source has no timestamp");

const latestParts = isoParts(latestTime);
const today = process.env.HYDRO_RELEASE_DATE
  ? parseDate(process.env.HYDRO_RELEASE_DATE)
  : new Date();
const weekdayLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Shanghai",
  weekday: "short",
}).format(today);
const beijingWeekday = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[weekdayLabel];
if (!beijingWeekday) throw new Error(`Unsupported weekday label: ${weekdayLabel}`);
const releaseDate = process.env.HYDRO_RELEASE_DATE || new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(today);
const currentParts = isoParts(releaseDate);
const sourceAlreadyEnteredCurrentWeek = latestParts.isoYear === currentParts.isoYear
  && latestParts.isoWeek === currentParts.isoWeek
  && beijingWeekday !== 7;
const releaseParts = sourceAlreadyEnteredCurrentWeek
  ? isoParts(dateText(addDays(parseDate(latestParts.weekStart), -1)))
  : latestParts;
const release = aggregateWeek(sourceRows, releaseParts);
if (!release.stationRows.length) throw new Error(`No hourly hydrology rows for ${releaseParts.isoYear}-W${releaseParts.isoWeek}`);

const allWeeks = [...new Set(sourceRows.map((row) => {
  const parts = isoParts(row["\u65f6\u95f4"]);
  return `${parts.isoYear}-W${pad(parts.isoWeek)}`;
}))].sort();
let latestComplete = null;
for (const week of allWeeks) {
  const [yearText, weekText] = week.split("-W");
  const monday = dateText(addDays(new Date(Date.UTC(Number(yearText), 0, 4)), 1 - (new Date(Date.UTC(Number(yearText), 0, 4)).getUTCDay() || 7) + ((Number(weekText) - 1) * 7)));
  const candidate = aggregateWeek(sourceRows, { isoYear: Number(yearText), isoWeek: Number(weekText), weekStart: monday, weekEnd: dateText(addDays(parseDate(monday), 6)) });
  const stationComplete = candidate.stationRows.length >= 12
    && candidate.stationRows.every((row) => row.daysCovered >= FINAL_MIN_DAYS);
  const acceptedCoverage = candidate.allDates.length >= FINAL_MIN_DAYS
    && candidate.missingDates.length <= FINAL_MAX_MISSING_DAYS;
  if (acceptedCoverage && stationComplete) {
    latestComplete = {
      isoYear: Number(yearText),
      isoWeek: Number(weekText),
      weekStart: monday,
      weekEnd: dateText(addDays(parseDate(monday), 6)),
      stationCount: candidate.stationRows.length,
    };
  }
}

const acceptedFinalCoverage = release.allDates.length >= FINAL_MIN_DAYS
  && release.missingDates.length <= FINAL_MAX_MISSING_DAYS
  && release.stationRows.every((row) => row.daysCovered >= FINAL_MIN_DAYS);
const status = acceptedFinalCoverage
  && beijingWeekday !== 7
  ? "final"
  : "provisional";
release.stationRows.forEach((row) => {
  row.provisional = status !== "final";
  row.coverageGap = row.missingDates.length > 0;
});

const workbench = loadWindowValue(workbenchPath, "WORKBENCH_DATA");
workbench.hydroWeeklyRelease = {
  isoYear: releaseParts.isoYear,
  isoWeek: releaseParts.isoWeek,
  weekStart: releaseParts.weekStart,
  weekEnd: releaseParts.weekEnd,
  dataThrough: release.allDates.at(-1),
  dataThroughTime: release.latestTime,
  daysCovered: release.allDates.length,
  daysExpected: 7,
  missingDates: release.missingDates,
  stationCount: release.stationRows.length,
  status,
  statusLabel: status === "final"
    ? (release.missingDates.length ? "\u5468\u5ea6\u7ec8\u503c\uff086\u65e5\u6709\u6548\u6837\u672c\uff09" : "\u5b8c\u6574\u5468\u7ec8\u503c")
    : "\u5f53\u5468\u4e34\u65f6\u503c",
  coveragePolicy: status === "final" && release.missingDates.length
    ? "accepted_6_of_7"
    : (status === "final" ? "complete_7_of_7" : "in_progress"),
  source: "sczwfw\u56db\u5ddd\u6c34\u60c5\u5c0f\u65f6\u6863\u6848",
  scope: "\u96c5\u783b\u6c5f\u3001\u5927\u6e21\u6cb3\u3001\u91d1\u6c99\u6c5f\u4e0b\u6e38\u5c0f\u65f6\u6837\u672c",
  rows: release.stationRows,
};
workbench.hydroWeeklyCompleteSample = latestComplete;
workbench.freshness = {
  ...(workbench.freshness || {}),
  hydroLatestAvailable: `${releaseParts.isoYear}-W${pad(releaseParts.isoWeek)} ${status}`,
  hydroLatestAvailableThrough: release.latestTime,
  hydroCompleteSample: latestComplete ? `${latestComplete.isoYear}-W${pad(latestComplete.isoWeek)}` : null,
};
fs.writeFileSync(workbenchPath, `window.WORKBENCH_DATA = ${JSON.stringify(workbench, null, 4)};\n`, "utf8");

console.log(JSON.stringify({
  status: "hydro weekly release generated",
  releaseWeek: `${releaseParts.isoYear}-W${pad(releaseParts.isoWeek)}`,
  releaseStatus: status,
  dataThrough: release.latestTime,
  daysCovered: release.allDates.length,
  missingDates: release.missingDates,
  stationCount: release.stationRows.length,
  latestComplete,
}, null, 2));
