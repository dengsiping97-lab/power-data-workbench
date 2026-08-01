const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const snapshotPath = path.join(siteRoot, "assets", "workbench-data.js");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const dataRoot = path.join(vaultRoot, "wiki", "行业", "公用事业", "数据库", "电价数据", "data");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(snapshotPath, "utf8"), context, { filename: snapshotPath });
const data = context.window.WORKBENCH_DATA;

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const parseSimpleCsv = (name) => {
  const lines = fs.readFileSync(path.join(dataRoot, name), "utf8").trim().split(/\r?\n/);
  const headers = lines.shift().replace(/^\uFEFF/, "").split(",");
  return lines.map((line) => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
};

const shanghaiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).format(new Date());
const latestSpotWeekEnd = data.spotWeeklyLatest.reduce(
  (latest, row) => row.weekEnd > latest ? row.weekEnd : latest,
  ""
);
const latestSpotWeekStart = data.spotWeeklyLatest.reduce(
  (latest, row) => row.weekStart > latest ? row.weekStart : latest,
  ""
);
const latestDayAheadDate = data.dayAheadDailyHistory.reduce(
  (latest, row) => row.date > latest ? row.date : latest,
  ""
);
assert(data.updatedAt === shanghaiDate, "price snapshot updatedAt mismatch");
assert(data.freshness?.spotWeekly === latestSpotWeekEnd, "spot freshness mismatch");
assert(data.freshness?.dayAheadDaily === latestDayAheadDate, "day-ahead freshness mismatch");
assert(data.freshness?.spotMonthly === "2026-07", "spot monthly freshness mismatch");
assert(data.freshness?.centralizedAuctionMonthly === "2026-07", "auction monthly freshness mismatch");
assert(data.spotWeeklyLatest?.length === 31, "latest realtime province count mismatch");

const latestHistoryRows = data.spotWeeklyHistory.filter((row) => row.weekStart === latestSpotWeekStart);
assert(latestHistoryRows.length === data.spotWeeklyLatest.length, "latest realtime history is incomplete");
data.spotWeeklyLatest.forEach((latestRow) => {
  const historyRow = latestHistoryRows.find((row) => row.province === latestRow.province);
  assert(historyRow?.spotAvg === latestRow.spotAvg, `${latestRow.province} latest realtime mismatch`);
});
assert(latestDayAheadDate === data.freshness?.dayAheadDaily, "day-ahead history latest date mismatch");

if (false) {
const latestByProvince = Object.fromEntries(data.spotWeeklyLatest.map((row) => [row.province, row]));
[
  ["上海", 484],
  ["河南", 438],
  ["湖北", 233],
  ["湖南", 296]
].forEach(([province, value]) => {
  assert(latestByProvince[province]?.spotAvg === value, `${province} latest realtime mismatch`);
});

const week713 = data.spotWeeklyHistory.filter((row) => row.weekStart === "2026-07-13");
const week706 = data.spotWeeklyHistory.filter((row) => row.weekStart === "2026-07-06");
assert(week713.length === 31, "2026-07-13 realtime week incomplete");
assert(week706.length === 31, "2026-07-06 realtime week incomplete");
assert(
  data.dayAheadDailyHistory.reduce((latest, row) => row.date > latest ? row.date : latest, "") === "2026-07-25",
  "day-ahead history latest date mismatch"
);
}
assert(data.regionalPriceYoyLatest?.length === 3, "regional price YoY sample count mismatch");
assert(
  data.regionalPriceYoyLatest.some((row) => row.province === "山东" && row.dayAheadYoy === 40.2) &&
    data.regionalPriceYoyLatest.some((row) => row.province === "广东" && row.dayAheadYoy === 4.5) &&
    data.regionalPriceYoyLatest.some((row) => row.province === "山西" && row.dayAheadYoy === -19.3),
  "regional price YoY values mismatch"
);
assert(data.hydroCompanySource?.rowCount === 188, "existing hydro snapshot fields were not preserved");

const indexHtml = fs.readFileSync(path.join(siteRoot, "index.html"), "utf8");
const priceHtml = fs.readFileSync(path.join(siteRoot, "price.html"), "utf8");
const appJs = fs.readFileSync(path.join(siteRoot, "assets", "app.js"), "utf8");
const updatePriceJs = fs.readFileSync(path.join(siteRoot, "scripts", "update-price-data.js"), "utf8");
assert(indexHtml.includes('id="weekly-brief-title"'), "homepage weekly brief missing");
assert(indexHtml.includes('id="watch-price"'), "homepage price watch missing");
assert(/id="metric-spot">[0-9.]+/.test(indexHtml), "homepage price fallback missing");
const indexCacheVersion = indexHtml.match(/workbench-data\.js\?v=([^"]+)/)?.[1];
const priceCacheVersion = priceHtml.match(/workbench-data\.js\?v=([^"]+)/)?.[1];
assert(indexCacheVersion, "homepage workbench data cache version missing");
assert(priceCacheVersion, "price page workbench data cache version missing");
assert(indexCacheVersion === priceCacheVersion, "workbench data cache versions differ across pages");
[
  'id="price-grain-weekly"',
  'id="price-grain-monthly"',
  'id="price-monthly-spot"',
  'id="price-monthly-auction"',
  'id="price-monthly-detail"'
].forEach((needle) => assert(priceHtml.includes(needle), `price page control missing: ${needle}`));
assert(appJs.includes('key: "spotMonthlyHistory"'), "spot monthly range mapping missing");
assert(appJs.includes('key: "centralizedAuctionHistory"'), "auction monthly range mapping missing");
assert(!updatePriceJs.includes("现货分电源_月度.csv"), "split-generation spot source must not be imported");
assert(!updatePriceJs.includes("rt_fire") && !updatePriceJs.includes("rt_wind") && !updatePriceJs.includes("rt_solar"), "split-generation fields must not be imported");

assert(Array.isArray(data.spotMonthlyHistory) && data.spotMonthlyHistory.length > 200, "spot monthly history missing");
assert(new Set(data.spotMonthlyHistory.map((row) => row.province)).size === 31, "spot monthly province count mismatch");
assert(
  new Set(data.spotMonthlyHistory.map((row) => `${row.province}|${row.month}`)).size === data.spotMonthlyHistory.length,
  "spot monthly province-month duplicate"
);
const guangdongSpotJuly = data.spotMonthlyHistory.find((row) => row.province === "广东" && row.month === "2026-07");
assert(guangdongSpotJuly?.calculationBasis === "日度均值", "Guangdong July spot basis mismatch");
assert(guangdongSpotJuly?.provisional === true && guangdongSpotJuly.validDays < guangdongSpotJuly.expectedDays, "Guangdong July spot should be provisional");
const jiangsuSpotJuly = data.spotMonthlyHistory.find((row) => row.province === "江苏" && row.month === "2026-07");
assert(jiangsuSpotJuly?.calculationBasis === "周度推算", "Jiangsu July spot basis mismatch");

const auctionSource = parseSimpleCsv("集中竞价_月度.csv");
const publicCutoffMonth = String(data.publicWindow?.cutoff || "").slice(0, 7);
const publicAuctionSource = auctionSource.filter((row) => !publicCutoffMonth || row.month >= publicCutoffMonth);
assert(data.centralizedAuctionHistory?.length === publicAuctionSource.length, "auction public-window row count mismatch");
assert(new Set(data.centralizedAuctionHistory.map((row) => row.province)).size === 8, "auction public-window province count mismatch");
assert(
  new Set(data.centralizedAuctionHistory.map((row) => `${row.province}|${row.month}`)).size === data.centralizedAuctionHistory.length,
  "auction province-month duplicate"
);
assert(data.centralizedAuctionHistory.filter((row) => row.weightedPrice === null).length === 0, "auction public window contains unexpected missing price");
assert(
  data.centralizedAuctionHistory.some((row) => row.province === "广东" && row.month === "2026-07" && row.weightedPrice === 487.77 && row.volumeYiKwh === 9.12),
  "Guangdong July auction mismatch"
);
assert(
  data.centralizedAuctionHistory.some((row) => row.province === "安徽" && row.month === "2026-05" && row.volumeNeedsReview === true),
  "Anhui auction volume review flag missing"
);

const latestSpotAverage = data.spotWeeklyLatest.reduce((sum, row) => sum + row.spotAvg, 0) / data.spotWeeklyLatest.length;
console.log("Price release verification passed", {
  updatedAt: data.updatedAt,
  spotWeekly: data.freshness.spotWeekly,
  dayAheadDaily: data.freshness.dayAheadDaily,
  latestProvinces: data.spotWeeklyLatest.length,
  latestSpotWeekStart,
  latestHistoryRows: latestHistoryRows.length,
  latestSpotAverage: Number(latestSpotAverage.toFixed(1)),
  spotMonthlyRows: data.spotMonthlyHistory.length,
  auctionMonthlyRows: data.centralizedAuctionHistory.length,
  dayAheadLatestRows: data.dayAheadDailyLatest.length,
  hydroCompanyRows: data.hydroCompanySource.rowCount
});
