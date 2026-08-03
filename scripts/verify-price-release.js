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

const csvNumberOrNull = (value) => String(value ?? "").trim() === "" ? null : Number(value);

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
const canonicalDayAheadRows = parseSimpleCsv("现货日前_日度.csv");
const canonicalDayAheadMax = canonicalDayAheadRows.reduce((latest, row) => row.date > latest ? row.date : latest, "");
const canonicalDayAheadMaxProvinceCount = new Set(canonicalDayAheadRows.filter((row) => row.date === canonicalDayAheadMax).map((row) => row.province)).size;
const canonicalProxyRows = parseSimpleCsv("代理购电_月度.csv");
const canonicalProxyMax = canonicalProxyRows.reduce((latest, row) => row.month > latest ? row.month : latest, "");
const canonicalProxyMaxProvinceCount = new Set(canonicalProxyRows.filter((row) => row.month === canonicalProxyMax).map((row) => row.province)).size;
assert(data.updatedAt === shanghaiDate, "price snapshot updatedAt mismatch");
assert(data.freshness?.spotWeekly === latestSpotWeekEnd, "spot freshness mismatch");
assert(data.freshness?.dayAheadDaily === latestDayAheadDate, "day-ahead freshness mismatch");
assert(data.freshness?.dayAheadAdditional === canonicalDayAheadMax, "additional day-ahead freshness is stale against canonical source");
assert(data.freshness?.dayAheadAdditionalProvinceCount === canonicalDayAheadMaxProvinceCount, "additional day-ahead coverage mismatch");
assert(data.freshness?.proxyMonthly === canonicalProxyMax, "proxy-purchase freshness is stale against canonical source");
assert(data.freshness?.proxyMonthlyProvinceCount === canonicalProxyMaxProvinceCount, "proxy-purchase latest-month coverage mismatch");
assert(data.freshness?.spotMonthly === shanghaiDate.slice(0, 7), "spot monthly freshness mismatch");
assert(data.freshness?.centralizedAuctionMonthly >= "2026-08", "auction monthly freshness mismatch");
assert(data.spotWeeklyLatest?.length === 31, "latest realtime province count mismatch");

const latestHistoryRows = data.spotWeeklyHistory.filter((row) => row.weekStart === latestSpotWeekStart);
assert(latestHistoryRows.length === data.spotWeeklyLatest.length, "latest realtime history is incomplete");
data.spotWeeklyLatest.forEach((latestRow) => {
  const historyRow = latestHistoryRows.find((row) => row.province === latestRow.province);
  assert(historyRow?.spotAvg === latestRow.spotAvg, `${latestRow.province} latest realtime mismatch`);
});
assert(latestDayAheadDate === data.freshness?.dayAheadDaily, "day-ahead history latest date mismatch");

assert(data.regionalPriceYoyLatest?.length === 3, "regional price YoY sample count mismatch");
assert(
  data.regionalPriceYoyLatest.some((row) => row.province === "山东" && row.dayAheadYoy === 40.2) &&
    data.regionalPriceYoyLatest.some((row) => row.province === "广东" && row.dayAheadYoy === 4.5) &&
    data.regionalPriceYoyLatest.some((row) => row.province === "山西" && row.dayAheadYoy === -19.3),
  "regional price YoY values mismatch"
);
assert(data.hydroCompanySource?.rowCount === 196, "existing hydro snapshot fields were not preserved");

const indexHtml = fs.readFileSync(path.join(siteRoot, "index.html"), "utf8");
const priceHtml = fs.readFileSync(path.join(siteRoot, "price.html"), "utf8");
const appJs = fs.readFileSync(path.join(siteRoot, "assets", "app.js"), "utf8");
const updatePriceJs = fs.readFileSync(path.join(siteRoot, "scripts", "update-price-data.js"), "utf8");
assert(indexHtml.includes('id="weekly-brief-title"'), "homepage weekly brief missing");
assert(indexHtml.includes('id="watch-price"'), "homepage price watch missing");
assert(/id="metric-spot">[0-9.]+/.test(indexHtml), "homepage price fallback missing");
const indexCacheVersion = indexHtml.match(/home-data\.js\?v=([^"]+)/)?.[1];
const priceCacheVersion = priceHtml.match(/workbench-data\.js\?v=([^"]+)/)?.[1];
assert(indexCacheVersion, "homepage lightweight data cache version missing");
assert(priceCacheVersion, "price page workbench data cache version missing");
assert(indexCacheVersion === priceCacheVersion, "stability cache versions differ across pages");
[
  'id="price-grain-weekly"',
  'id="price-grain-monthly"',
  'id="price-monthly-spot"',
  'id="price-monthly-auction"',
  'id="price-monthly-detail"',
  'id="proxy-ranking-month"',
  'id="proxy-ranking-body"',
  'id="system-fee-ranking-month"',
  'id="system-fee-ranking-body"',
  'id="system-fee-component-scope"',
  'id="system-fee-component-body"'
].forEach((needle) => assert(priceHtml.includes(needle), `price page control missing: ${needle}`));
assert(appJs.includes('renderProxyRanking'), "proxy purchase ranking renderer missing");
assert(appJs.includes('renderSystemFeeRanking'), "system fee ranking renderer missing");
assert(appJs.includes('renderSystemFeeComponents'), "system fee component renderer missing");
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
assert(guangdongSpotJuly?.provisional === false && guangdongSpotJuly.validDays === guangdongSpotJuly.expectedDays, "Guangdong July spot should be complete");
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
const auctionPublishedByKey = new Map(data.centralizedAuctionHistory.map((row) => [`${row.province}|${row.month}`, row]));
publicAuctionSource.forEach((row) => {
  const published = auctionPublishedByKey.get(`${row.province}|${row.month}`);
  assert(published, `auction row missing: ${row.province}|${row.month}`);
  assert(published.weightedPrice === csvNumberOrNull(row.weighted_price_yuan_mwh), `auction price mismatch: ${row.province}|${row.month}`);
  assert(published.volumeYiKwh === csvNumberOrNull(row.volume_yi_kwh), `auction volume mismatch: ${row.province}|${row.month}`);
});
assert(data.centralizedAuctionHistory.some((row) => row.province === "江苏" && row.month === "2026-08"), "Jiangsu August auction missing");
assert(data.centralizedAuctionHistory.some((row) => row.province === "广东" && row.month === "2026-08"), "Guangdong August auction missing");
assert(
  data.centralizedAuctionHistory.some((row) => row.province === "安徽" && row.month === "2026-05" && row.volumeNeedsReview === true),
  "Anhui auction volume review flag missing"
);

const systemFeeSource = parseSimpleCsv("系统运行费折价_月度.csv");
const latestSystemFeeMonth = systemFeeSource.reduce((latest, row) => row.month > latest ? row.month : latest, "");
const systemFeeProvinces = [...new Set(systemFeeSource.map((row) => row.province))];
const publicSystemFeeMonths = [...new Set(systemFeeSource
  .filter((row) => !publicCutoffMonth || row.month >= publicCutoffMonth)
  .map((row) => row.month))];
assert(data.freshness?.systemFeeMonthly === latestSystemFeeMonth, "system fee freshness mismatch");
assert(data.systemFeeHistory?.length === systemFeeProvinces.length * publicSystemFeeMonths.length, "system fee public grid is incomplete");
assert(
  new Set(data.systemFeeHistory.map((row) => `${row.province}|${row.month}`)).size === data.systemFeeHistory.length,
  "system fee province-month duplicate"
);
const systemFeePublishedByKey = new Map(data.systemFeeHistory.map((row) => [`${row.province}|${row.month}`, row]));
const systemFeeFieldByItem = {
  "总值": "total",
  "煤电容量电费": "coalCapacity",
  "辅助服务费用": "ancillary",
  "抽蓄容量电费": "pumpedStorage"
};
systemFeeSource
  .filter((row) => !publicCutoffMonth || row.month >= publicCutoffMonth)
  .forEach((row) => {
    const published = systemFeePublishedByKey.get(`${row.province}|${row.month}`);
    const field = systemFeeFieldByItem[row.item];
    const expected = csvNumberOrNull(row.value_kwh);
    assert(published && field, `system fee source mapping missing: ${row.province}|${row.month}|${row.item}`);
    assert(published[field] === Number((expected * 1000).toFixed(6)), `system fee value mismatch: ${row.province}|${row.month}|${row.item}`);
  });
const latestSystemFeeRows = data.systemFeeHistory.filter((row) => row.month === latestSystemFeeMonth);
const latestSystemFeeTotalCount = systemFeeSource.filter((row) => row.month === latestSystemFeeMonth && row.item === "总值").length;
assert(data.systemFeeLatest?.length === systemFeeProvinces.length, "system fee latest province coverage mismatch");
assert(latestSystemFeeRows.filter((row) => row.total !== null).length === latestSystemFeeTotalCount, "system fee latest total count mismatch");
assert(systemFeePublishedByKey.get("内蒙古|2026-07")?.total === 40.4, "Inner Mongolia July system fee total missing");
assert(systemFeePublishedByKey.get("内蒙古|2026-07")?.coalCapacity === 20.2, "Inner Mongolia July coal-capacity fee missing");
assert(systemFeePublishedByKey.get("甘肃|2026-08")?.totalYoy === null, "missing system fee total must not produce YoY");
assert(systemFeePublishedByKey.get("安徽|2026-07")?.ancillary === 0, "Anhui July ancillary fee was not backfilled from the grid table");
assert(systemFeePublishedByKey.get("安徽|2026-07")?.pumpedStorage === 6.7, "Anhui July pumped-storage fee was not backfilled from the grid table");
assert(systemFeePublishedByKey.get("辽宁|2026-07")?.ancillary === 0.628, "Liaoning July ancillary fee was not backfilled from the grid table");
assert(systemFeePublishedByKey.get("辽宁|2026-07")?.componentCount === 15, "Liaoning July full-component link metadata missing");
assert(systemFeePublishedByKey.get("安徽|2026-07")?.renewableMechanism === 110.8, "Anhui July renewable mechanism price missing");
assert(systemFeePublishedByKey.get("辽宁|2026-07")?.renewableMechanism === 74.722, "Liaoning July renewable mechanism price missing");
assert(!systemFeePublishedByKey.has("浙江|2026-07"), "Zhejiang must remain outside the unified province total grid because it only discloses tiered values");
const julySystemFeeComponents = data.systemFeeComponents.filter((row) => row.month === "2026-07");
const augustSystemFeeComponents = data.systemFeeComponents.filter((row) => row.month === "2026-08");
const julySystemFeeCoverage = data.systemFeeComponentCoverage.filter((row) => row.month === "2026-07");
const augustSystemFeeCoverage = data.systemFeeComponentCoverage.filter((row) => row.month === "2026-08");
assert(julySystemFeeComponents.length === 248, "July system fee component row count mismatch");
assert(new Set(julySystemFeeComponents.map((row) => row.gridScope)).size === 30, "July system fee component grid-scope count mismatch");
assert(julySystemFeeCoverage.length === 33, "July system fee component coverage count mismatch");
assert(julySystemFeeCoverage.filter((row) => row.status === "NOT_PUBLISHED").length === 3, "July unpublished system fee region count mismatch");
assert(augustSystemFeeComponents.length === 233, "August system fee component row count mismatch");
assert(new Set(augustSystemFeeComponents.map((row) => row.gridScope)).size === 27, "August system fee component grid-scope count mismatch");
assert(augustSystemFeeCoverage.length === 33, "August system fee component coverage count mismatch");
assert(augustSystemFeeCoverage.filter((row) => row.status === "NOT_PUBLISHED").length === 6, "August unpublished system fee region count mismatch");
assert(systemFeePublishedByKey.get("安徽|2026-08")?.componentCount === 12, "Anhui August full-component link metadata missing");
assert(systemFeePublishedByKey.get("安徽|2026-08")?.renewableMechanism === 54, "Anhui August renewable mechanism price missing");
assert(systemFeePublishedByKey.get("内蒙古|2026-08")?.componentScope === "内蒙古东部电网", "August Inner Mongolia component scope mismatch");
assert(augustSystemFeeCoverage.find((row) => row.gridScope === "天津电网")?.status === "REVIEW_CHECKSUM", "Tianjin August checksum review status missing");
assert(data.systemFeeComponents.some((row) => row.gridScope === "内蒙古东部电网" && row.item === "系统运行费总值" && row.value === 79.326), "East Inner Mongolia system fee detail missing");
assert(data.systemFeeComponents.some((row) => row.gridScope === "浙江电网" && row.itemLevel === "total_tier"), "Zhejiang tiered system fee detail missing");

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
  systemFeeMonth: data.freshness.systemFeeMonthly,
  systemFeeLatestTotals: latestSystemFeeRows.filter((row) => row.total !== null).length,
  dayAheadLatestRows: data.dayAheadDailyLatest.length,
  hydroCompanyRows: data.hydroCompanySource.rowCount
});
