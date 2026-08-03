const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const workbenchPath = process.env.FRESHNESS_WORKBENCH_DATA_PATH
  ? path.resolve(process.env.FRESHNESS_WORKBENCH_DATA_PATH)
  : path.join(siteRoot, "assets", "workbench-data.js");
const homePath = process.env.FRESHNESS_HOME_DATA_PATH
  ? path.resolve(process.env.FRESHNESS_HOME_DATA_PATH)
  : path.join(siteRoot, "assets", "home-data.js");

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const loadWindowValue = (file, key) => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  return context.window[key];
};

const readSimpleCsv = (file) => {
  const lines = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const headers = lines.shift().split(",");
  return lines.map((line) => Object.fromEntries(line.split(",").map((value, index) => [headers[index], value])));
};

const maxOf = (rows, field) => rows.reduce((latest, row) => row[field] > latest ? row[field] : latest, "");
const dataPath = (...parts) => path.join(vaultRoot, "wiki", "行业", "公用事业", "数据库", ...parts);

const workbench = loadWindowValue(workbenchPath, "WORKBENCH_DATA");
const home = loadWindowValue(homePath, "WORKBENCH_DATA");
const hourlyRows = readSimpleCsv(dataPath("水电数据", "data", "雅砻江大渡河_sczwfw_小时.csv"));
const comparableDayAheadRows = readSimpleCsv(dataPath("电价数据", "data", "现货电碳_日前_日度.csv"));
const additionalDayAheadRows = readSimpleCsv(dataPath("电价数据", "data", "现货日前_日度.csv"));
const proxyRows = readSimpleCsv(dataPath("电价数据", "data", "代理购电_月度.csv"));
const weeklyHydroRows = readSimpleCsv(dataPath("水电数据", "data", "来水_周度.csv"));

const canonical = {
  hydroHourly: maxOf(hourlyRows, "时间"),
  dayAheadComparable: maxOf(comparableDayAheadRows, "date"),
  dayAheadAdditional: maxOf(additionalDayAheadRows, "date"),
  proxyMonth: maxOf(proxyRows, "month")
};
canonical.dayAheadComparableProvinceCount = new Set(comparableDayAheadRows.filter((row) => row.date === canonical.dayAheadComparable).map((row) => row.province)).size;
canonical.dayAheadAdditionalProvinceCount = new Set(additionalDayAheadRows.filter((row) => row.date === canonical.dayAheadAdditional).map((row) => row.province)).size;
canonical.proxyMonthProvinceCount = new Set(proxyRows.filter((row) => row.month === canonical.proxyMonth).map((row) => row.province)).size;

assert(workbench.freshness?.hydroHourly === canonical.hydroHourly, "BLOCKED_STALE_HOME: hourly hydro does not match canonical maximum time");
assert(workbench.freshness?.dayAheadDaily === canonical.dayAheadComparable, "BLOCKED_STALE_HOME: comparable day-ahead date is stale");
assert(workbench.freshness?.dayAheadDailyProvinceCount === canonical.dayAheadComparableProvinceCount, "BLOCKED_SCOPE_MISMATCH: comparable day-ahead coverage is wrong");
assert(workbench.freshness?.dayAheadAdditional === canonical.dayAheadAdditional, "BLOCKED_STALE_HOME: additional day-ahead date is stale");
assert(workbench.freshness?.dayAheadAdditionalProvinceCount === canonical.dayAheadAdditionalProvinceCount, "BLOCKED_SCOPE_MISMATCH: additional day-ahead coverage is wrong");
assert(workbench.freshness?.proxyMonthly === canonical.proxyMonth, "BLOCKED_STALE_HOME: proxy-purchase month is stale");
assert(workbench.freshness?.proxyMonthlyProvinceCount === canonical.proxyMonthProvinceCount, "BLOCKED_SCOPE_MISMATCH: proxy-purchase coverage is wrong");

for (const field of ["hydroHourly", "dayAheadDaily", "dayAheadDailyProvinceCount", "dayAheadAdditional", "dayAheadAdditionalProvinceCount", "proxyMonthly", "proxyMonthlyProvinceCount"]) {
  assert(home.freshness?.[field] === workbench.freshness?.[field], `BLOCKED_HOME_NOT_REBUILT: home freshness field ${field} differs from workbench`);
}
assert(home.updatedAt === workbench.updatedAt, "BLOCKED_HOME_NOT_REBUILT: home updatedAt differs from workbench");
assert(fs.statSync(homePath).mtimeMs >= fs.statSync(workbenchPath).mtimeMs, "BLOCKED_HOME_NOT_REBUILT: home-data.js is older than workbench-data.js");
assert(maxOf(home.hydroHourlyLatest || [], "time") === canonical.hydroHourly, "BLOCKED_STALE_HOME: homepage hourly rows are stale");
assert((home.proxyPurchaseLatest || []).some((row) => row.month === canonical.proxyMonth), "BLOCKED_STALE_HOME: homepage proxy rows omit latest month");

const highlight = home.hydroInflowYoyHighlight;
assert(highlight, "BLOCKED_HOME_SIGNAL: hydro inflow YoY highlight missing");
const highlightCurrent = weeklyHydroRows.find((row) => row.station === highlight.station && Number(row.iso_year) === Number(highlight.isoYear) && Number(row.iso_week) === Number(highlight.isoWeek));
const highlightPrior = weeklyHydroRows.find((row) => row.station === highlight.station && Number(row.iso_year) === Number(highlight.isoYear) - 1 && Number(row.iso_week) === Number(highlight.isoWeek));
assert(Number(highlightCurrent?.["入库_n"]) >= 7 && Number(highlightPrior?.["入库_n"]) >= 7, "BLOCKED_HOME_SIGNAL: hydro YoY highlight lacks two complete samples");
assert(Number(highlightCurrent?.["入库"]) > 0 && Number(highlightPrior?.["入库"]) > 0 && Number(highlight.yoy) > 0, "BLOCKED_HOME_SIGNAL: hydro YoY highlight is not a valid positive comparison");

for (const file of ["verify-home-freshness.js", "verify-public-site.js", "verify-price-release.js"]) {
  const source = fs.readFileSync(path.join(siteRoot, "scripts", file), "utf8");
  assert(!/if\s*\(false\)/.test(source), `BLOCKED_DISABLED_TEST: ${file} contains a disabled test block`);
}

console.log("Homepage freshness verification passed", canonical);
