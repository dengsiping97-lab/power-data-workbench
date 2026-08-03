const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const dataRoot = path.join(vaultRoot, "wiki", "行业", "公用事业", "数据库", "电价数据", "data");
const snapshotPath = path.join(siteRoot, "assets", "workbench-data.js");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell.replace(/\r$/, ""));
    rows.push(row);
  }
  const headers = rows.shift().map((value) => value.replace(/^\uFEFF/, ""));
  return rows
    .filter((values) => values.some((value) => value !== ""))
    .map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

function readCsv(name) {
  return parseCsv(fs.readFileSync(path.join(dataRoot, name), "utf8"));
}

function numberOrNull(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function percentOrNull(value) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  return numberOrNull(String(value).replace("%", "").replace("+", "").trim());
}

function shanghaiDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return Number(((current / previous - 1) * 100).toFixed(1));
}

function shiftMonth(month, offset) {
  const [year, monthNumber] = String(month).split("-").map(Number);
  const date = new Date(Date.UTC(year, monthNumber - 1 + offset, 1));
  return date.toISOString().slice(0, 7);
}

function daysInMonth(month) {
  const [year, monthNumber] = String(month).split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

function eachDate(start, end) {
  const dates = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

function priceToYuanMwh(row) {
  const raw = numberOrNull(row.value_raw);
  if (raw === null) return null;
  const unit = String(row.unit_raw || "");
  // 1 厘/kWh = 1 元/MWh；数值不变，只转换单位标签。
  if (unit.includes("厘/kWh")) return raw;
  if (unit.includes("元/kWh")) return raw * 1000;
  return raw;
}

function loadSnapshot() {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(snapshotPath, "utf8"), context, { filename: snapshotPath });
  return context.window.WORKBENCH_DATA;
}

const coalBenchmark = {
  安徽: 384.4, 福建: 393.2, 甘肃: 307.8, 广东: 453.0, 广西: 420.7, 贵州: 351.5,
  海南: 429.8, 河北南网: 364.4, 冀南: 364.4, 河南: 377.9, 黑龙江: 374.0, 湖北: 416.1,
  湖南: 450.0, 吉林: 373.1, 江苏: 391.0, 江西: 414.3, 辽宁: 374.9, 蒙东: 303.5,
  蒙西: 282.9, 呼包东: 282.9, 呼包西: 282.9, 宁夏: 259.5, 青海: 324.7, 山东: 394.9,
  山西: 332.0, 陕西: 354.5, 上海: 415.5, 四川: 401.2, 新疆: 250.0, 云南: 335.8,
  浙江: 415.3, 重庆: 396.4
};

const realtimeByKey = new Map();
const putRealtime = (row) => {
  const key = `${row.province}|${row.weekStart}`;
  const previous = realtimeByKey.get(key);
  if (!previous || row.priority >= previous.priority) realtimeByKey.set(key, row);
};

readCsv("现货易能_周实时_长.csv")
  .filter((row) => !["苏北", "苏南"].includes(row.province))
  .forEach((row) => putRealtime({
    province: row.province,
    weekStart: row.week_start,
    weekEnd: new Date(new Date(`${row.week_start}T00:00:00Z`).getTime() + 6 * 86400000).toISOString().slice(0, 10),
    spotAvg: numberOrNull(row.realtime_arith_yuan_mwh),
    spotYoy: null,
    source: "易能周度实时",
    priority: 1
  }));

const ifindRows = readCsv("现货iFind_周度.csv");
const ifindYoy = new Map();
ifindRows.forEach((row) => {
  const key = `${row.province}|${row.week_start}`;
  ifindYoy.set(key, percentOrNull(row.rt_yoy));
  const value = numberOrNull(row.rt_avg);
  if (value === null) return;
  putRealtime({
    province: row.province,
    isoYear: Number(row.iso_year),
    isoWeek: Number(row.iso_week),
    weekStart: row.week_start,
    weekEnd: row.week_end,
    spotAvg: value,
    spotYoy: percentOrNull(row.rt_yoy),
    source: "iFind实时均价",
    priority: 3
  });
});
const latestRegionalPriceYoyWeek = ifindRows
  .filter((row) => percentOrNull(row.da_yoy) !== null)
  .reduce((latest, row) => row.week_start > latest ? row.week_start : latest, "");
const regionalPriceYoyLatest = ifindRows
  .filter((row) => row.week_start === latestRegionalPriceYoyWeek && percentOrNull(row.da_yoy) !== null)
  .map((row) => ({
    province: row.province,
    isoYear: Number(row.iso_year),
    isoWeek: Number(row.iso_week),
    weekStart: row.week_start,
    weekEnd: row.week_end,
    dayAheadAvg: numberOrNull(row.da_avg),
    dayAheadYoy: percentOrNull(row.da_yoy),
    nDays: Number(row.n_days),
    source: "iFind日前均价"
  }))
  .sort((a, b) => Number(b.dayAheadYoy) - Number(a.dayAheadYoy));

readCsv("现货四川_日均价_周度.csv").forEach((row) => {
  const value = numberOrNull(row.avg);
  if (value === null) return;
  putRealtime({
    province: "四川",
    isoYear: Number(row.iso_year),
    isoWeek: Number(row.iso_week),
    weekStart: row.week_start,
    weekEnd: row.week_end,
    spotAvg: value,
    spotYoy: null,
    source: "四川现货日均价",
    priority: 3
  });
});

const realtimeGroups = new Map();
[...realtimeByKey.values()].forEach((row) => {
  if (!realtimeGroups.has(row.province)) realtimeGroups.set(row.province, []);
  realtimeGroups.get(row.province).push(row);
});

const spotWeeklyHistory = [];
realtimeGroups.forEach((rows, province) => {
  rows.sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  rows.forEach((row, index) => {
    const previous = rows[index + 1];
    const start = new Date(`${row.weekStart}T00:00:00Z`);
    const end = row.weekEnd || new Date(start.getTime() + 6 * 86400000).toISOString().slice(0, 10);
    spotWeeklyHistory.push({
      province,
      coalBenchmark: coalBenchmark[province] ?? null,
      isoYear: row.isoYear ?? Number(row.weekStart.slice(0, 4)),
      isoWeek: row.isoWeek ?? null,
      weekStart: row.weekStart,
      weekEnd: end,
      spotAvg: row.spotAvg,
      spotYoy: row.spotYoy ?? ifindYoy.get(`${province}|${row.weekStart}`) ?? null,
      spotWow: percentChange(row.spotAvg, previous?.spotAvg),
      source: row.source
    });
  });
});
spotWeeklyHistory.sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.weekStart.localeCompare(a.weekStart));

const spotWeeklyLatest = [...realtimeGroups.keys()]
  .map((province) => spotWeeklyHistory.find((row) => row.province === province))
  .sort((a, b) => b.weekEnd.localeCompare(a.weekEnd) || b.spotAvg - a.spotAvg);

const realtimeDailyByKey = new Map();
const putRealtimeDaily = (row) => {
  if (!row.date || !row.province || !Number.isFinite(row.spotAvg)) return;
  const key = `${row.province}|${row.date}`;
  const previous = realtimeDailyByKey.get(key);
  if (!previous || row.priority >= previous.priority) realtimeDailyByKey.set(key, row);
};

readCsv("现货实时_日度.csv").forEach((row) => putRealtimeDaily({
  date: row.date,
  province: row.province,
  spotAvg: priceToYuanMwh(row),
  source: `现货实时日度-${row.source || "公开源"}`,
  priority: 2
}));

readCsv("现货iFind_日度.csv").forEach((row) => putRealtimeDaily({
  date: row.date,
  province: row.province,
  spotAvg: numberOrNull(row.realtime),
  source: "iFind实时日度",
  priority: 3
}));

[
  ["现货四川_日均价_日度.csv", "四川", "price_yuan_mwh", "四川现货日度"],
  ["现货安徽_日度.csv", "安徽", "realtime_weighted", "安徽交易中心实时日度"],
  ["现货江苏_日度.csv", "江苏", "realtime_weighted", "江苏交易中心实时日度"],
  ["现货陕西_日度.csv", "陕西", "rt_all", "陕西交易中心实时整体日度"]
].forEach(([file, province, field, source]) => {
  readCsv(file).forEach((row) => putRealtimeDaily({
    date: row.date,
    province,
    spotAvg: numberOrNull(row[field]),
    source,
    priority: 4
  }));
});

const currentDate = shanghaiDate();
const currentMonth = currentDate.slice(0, 7);
const monthlySpotBuckets = new Map();
const getMonthlySpotBucket = (province, month) => {
  const key = `${province}|${month}`;
  if (!monthlySpotBuckets.has(key)) {
    monthlySpotBuckets.set(key, {
      province,
      month,
      values: new Map()
    });
  }
  return monthlySpotBuckets.get(key);
};

[...realtimeDailyByKey.values()].forEach((row) => {
  const bucket = getMonthlySpotBucket(row.province, row.date.slice(0, 7));
  bucket.values.set(row.date, {
    value: row.spotAvg,
    source: row.source,
    basis: "daily"
  });
});

spotWeeklyHistory.forEach((row) => {
  eachDate(row.weekStart, row.weekEnd).forEach((date) => {
    if (date > currentDate) return;
    const bucket = getMonthlySpotBucket(row.province, date.slice(0, 7));
    if (bucket.values.has(date)) return;
    bucket.values.set(date, {
      value: row.spotAvg,
      source: row.source,
      basis: "weekly"
    });
  });
});

const spotMonthlyHistory = [...monthlySpotBuckets.values()]
  .map((bucket) => {
    const observations = [...bucket.values.entries()].sort(([a], [b]) => a.localeCompare(b));
    const dailyDays = observations.filter(([, row]) => row.basis === "daily").length;
    const weeklyFallbackDays = observations.length - dailyDays;
    const expectedDays = bucket.month === currentMonth
      ? Math.min(Number(currentDate.slice(8, 10)), daysInMonth(bucket.month))
      : daysInMonth(bucket.month);
    const average = observations.length
      ? observations.reduce((sum, [, row]) => sum + row.value, 0) / observations.length
      : null;
    const sources = [...new Set(observations.map(([, row]) => row.source))];
    const calculationBasis = dailyDays && weeklyFallbackDays
      ? "日度优先、周度补缺"
      : dailyDays
        ? "日度均值"
        : "周度推算";
    return {
      province: bucket.province,
      month: bucket.month,
      market: "实时",
      coalBenchmark: coalBenchmark[bucket.province] ?? null,
      monthlyAvg: average === null ? null : Number(average.toFixed(2)),
      validDays: observations.length,
      expectedDays,
      coveragePct: expectedDays ? Number(Math.min(100, observations.length / expectedDays * 100).toFixed(1)) : null,
      dailyDays,
      weeklyFallbackDays,
      dataThrough: observations.at(-1)?.[0] || null,
      sources,
      calculationBasis,
      provisional: bucket.month === currentMonth || observations.length < expectedDays,
      method: "日度价格优先；缺失日期按覆盖该日的周均价补齐；跨月周按落入当月的实际天数拆分"
    };
  })
  .filter((row) => row.monthlyAvg !== null)
  .sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || a.month.localeCompare(b.month));

const spotMonthlyByKey = new Map(spotMonthlyHistory.map((row) => [`${row.province}|${row.month}`, row]));
spotMonthlyHistory.forEach((row) => {
  row.spotMom = percentChange(row.monthlyAvg, spotMonthlyByKey.get(`${row.province}|${shiftMonth(row.month, -1)}`)?.monthlyAvg);
  row.spotYoy = percentChange(row.monthlyAvg, spotMonthlyByKey.get(`${row.province}|${shiftMonth(row.month, -12)}`)?.monthlyAvg);
});
spotMonthlyHistory.sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.month.localeCompare(a.month));

const centralizedAuctionHistory = readCsv("集中竞价_月度.csv")
  .map((row) => ({
    month: row.month,
    province: row.province,
    weightedPrice: numberOrNull(row.weighted_price_yuan_mwh),
    volumeYiKwh: numberOrNull(row.volume_yi_kwh),
    volumeNeedsReview: row.province === "安徽" && row.month === "2026-05",
    source: "各省月度集中竞价公开数据"
  }))
  .sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || a.month.localeCompare(b.month));

const auctionByKey = new Map(centralizedAuctionHistory.map((row) => [`${row.province}|${row.month}`, row]));
centralizedAuctionHistory.forEach((row) => {
  row.priceMom = percentChange(row.weightedPrice, auctionByKey.get(`${row.province}|${shiftMonth(row.month, -1)}`)?.weightedPrice);
  row.priceYoy = percentChange(row.weightedPrice, auctionByKey.get(`${row.province}|${shiftMonth(row.month, -12)}`)?.weightedPrice);
});
centralizedAuctionHistory.sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.month.localeCompare(a.month));
const centralizedAuctionLatest = [...new Set(centralizedAuctionHistory.map((row) => row.province))]
  .map((province) => centralizedAuctionHistory.find((row) => row.province === province))
  .sort((a, b) => b.month.localeCompare(a.month) || a.province.localeCompare(b.province, "zh-Hans-CN"));

const systemFeeSource = readCsv("系统运行费折价_月度.csv");
const systemFeeMonths = [...new Set(systemFeeSource.map((row) => row.month).filter(Boolean))].sort();
const systemFeeProvinces = [...new Set(systemFeeSource.map((row) => row.province).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
const systemFeeSourceByKey = new Map();
systemFeeSource.forEach((row) => {
  const key = `${row.province}|${row.month}|${row.item}`;
  if (systemFeeSourceByKey.has(key)) throw new Error(`Duplicate system fee source row: ${key}`);
  systemFeeSourceByKey.set(key, numberOrNull(row.value_kwh));
});
const systemFeeYuanMwh = (province, month, item) => {
  const value = systemFeeSourceByKey.get(`${province}|${month}|${item}`);
  return value === null || value === undefined ? null : Number((value * 1000).toFixed(6));
};
const systemFeeHistory = systemFeeProvinces.flatMap((province) => systemFeeMonths.map((month) => ({
  province,
  month,
  total: systemFeeYuanMwh(province, month, "总值"),
  coalCapacity: systemFeeYuanMwh(province, month, "煤电容量电费"),
  ancillary: systemFeeYuanMwh(province, month, "辅助服务费用"),
  pumpedStorage: systemFeeYuanMwh(province, month, "抽蓄容量电费")
})));
const systemFeeComponents = [
  ...readCsv("系统运行费其他分项_公众号_202607.csv"),
  ...readCsv("系统运行费其他分项_公众号_202608.csv")
]
  .map((row) => ({
    month: row.month,
    province: row.province,
    gridScope: row.grid_scope,
    itemLevel: row.item_level,
    parentItem: row.parent_item || null,
    valueTier: row.value_tier || null,
    item: row.item_standard,
    value: numberOrNull(row.value_kwh) === null ? null : Number((numberOrNull(row.value_kwh) * 1000).toFixed(6)),
    sourceName: row.source_name,
    sourceUrl: row.source_url,
    evidenceFile: row.evidence_file,
    verificationStatus: row.verification_status,
    notes: row.notes || null
  }))
  .filter((row) => row.month && row.gridScope && row.item && row.value !== null)
  .sort((a, b) => b.month.localeCompare(a.month) || a.gridScope.localeCompare(b.gridScope, "zh-Hans-CN") || a.item.localeCompare(b.item, "zh-Hans-CN"));
const systemFeeComponentCoverage = [
  ...readCsv("系统运行费其他分项_公众号覆盖_202607.csv"),
  ...readCsv("系统运行费其他分项_公众号覆盖_202608.csv")
]
  .map((row) => ({
    month: row.month,
    province: row.province,
    gridScope: row.grid_scope,
    status: row.status,
    numericRows: Number(row.numeric_rows || 0),
    evidenceFile: row.evidence_file || null,
    notes: row.notes || null
  }));
const preferredSystemFeeComponentScope = {
  "河北": "河北南网",
  "内蒙古": "内蒙古电力集团",
  "广东": "广东电网"
};
const preferredSystemFeeComponentScopeByMonth = {
  "内蒙古|2026-08": "内蒙古东部电网"
};
systemFeeHistory.forEach((row) => {
  row.renewableMechanism = null;
  const provinceCoverage = systemFeeComponentCoverage.filter((item) => item.month === row.month && item.province === row.province);
  const preferredScope = preferredSystemFeeComponentScopeByMonth[`${row.province}|${row.month}`] || preferredSystemFeeComponentScope[row.province];
  const coverage = provinceCoverage.find((item) => item.gridScope === preferredScope) || provinceCoverage[0];
  row.componentScope = coverage?.gridScope || null;
  row.componentStatus = coverage?.status || null;
  row.componentCount = coverage?.numericRows || 0;
  if (!coverage || coverage.status === "NOT_PUBLISHED") return;
  const rows = systemFeeComponents.filter((item) => item.month === row.month && item.gridScope === coverage.gridScope && item.itemLevel === "component");
  const componentValue = (itemName) => rows.find((item) => item.item === itemName)?.value ?? null;
  if (row.ancillary === null) row.ancillary = componentValue("辅助服务费用");
  if (row.pumpedStorage === null) row.pumpedStorage = componentValue("抽水蓄能容量电费");
  if (row.coalCapacity === null) row.coalCapacity = componentValue("煤电容量电费") ?? componentValue("煤电及气电容量电费");
  row.renewableMechanism = componentValue("新能源机制差价");
});
const systemFeeByKey = new Map(systemFeeHistory.map((row) => [`${row.province}|${row.month}`, row]));
systemFeeHistory.forEach((row) => {
  row.totalWow = row.total === null ? null : percentChange(row.total, systemFeeByKey.get(`${row.province}|${shiftMonth(row.month, -1)}`)?.total);
  row.totalYoy = row.total === null ? null : percentChange(row.total, systemFeeByKey.get(`${row.province}|${shiftMonth(row.month, -12)}`)?.total);
});
systemFeeHistory.sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.month.localeCompare(a.month));

const dayAheadHistory = readCsv("现货电碳_日前_日度.csv")
  .map((row) => ({
    date: row.date,
    province: row.province,
    dayAheadAvg: numberOrNull(row.dayahead_arith_yuan_mwh),
    source: "电碳全国日前"
  }))
  .filter((row) => row.dayAheadAvg !== null)
  .sort((a, b) => b.date.localeCompare(a.date) || b.dayAheadAvg - a.dayAheadAvg);
const latestDayAheadDate = dayAheadHistory[0]?.date || null;
const dayAheadLatest = dayAheadHistory.filter((row) => row.date === latestDayAheadDate);

const additionalDayAheadRows = readCsv("现货日前_日度.csv")
  .map((row) => ({
    date: row.date,
    province: row.province,
    dayAheadAvg: priceToYuanMwh(row),
    source: row.source || "分省日前补充"
  }))
  .filter((row) => row.date && row.dayAheadAvg !== null);
const latestAdditionalDayAheadDate = additionalDayAheadRows.reduce(
  (latest, row) => row.date > latest ? row.date : latest,
  ""
);
const latestAdditionalDayAheadProvinceCount = new Set(
  additionalDayAheadRows.filter((row) => row.date === latestAdditionalDayAheadDate).map((row) => row.province)
).size;

const proxyPurchaseHistory = readCsv("代理购电_月度.csv")
  .map((row) => ({
    province: row.province,
    month: row.month,
    proxyPrice: numberOrNull(row.value_kwh) === null ? null : Number(row.value_kwh) * 1000,
    proxyWow: null
  }))
  .filter((row) => row.month && row.proxyPrice !== null);
const proxyByKey = new Map(proxyPurchaseHistory.map((row) => [`${row.province}|${row.month}`, row.proxyPrice]));
proxyPurchaseHistory.forEach((row) => {
  row.proxyWow = percentChange(row.proxyPrice, proxyByKey.get(`${row.province}|${shiftMonth(row.month, -1)}`));
});
proxyPurchaseHistory.sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.month.localeCompare(a.month));
const latestProxyMonth = proxyPurchaseHistory.reduce((latest, row) => row.month > latest ? row.month : latest, "");
const latestProxyProvinceCount = new Set(proxyPurchaseHistory.filter((row) => row.month === latestProxyMonth).map((row) => row.province)).size;
const proxyProvinceCount = new Set(proxyPurchaseHistory.map((row) => row.province)).size;
const proxyPurchaseLatest = [...new Set(proxyPurchaseHistory.map((row) => row.province))]
  .map((province) => proxyPurchaseHistory.find((row) => row.province === province))
  .sort((a, b) => b.month.localeCompare(a.month) || b.proxyPrice - a.proxyPrice);

const dayAheadWeeklyHistory = readCsv("现货电碳_日前_周度.csv")
  .map((row) => ({
    province: row.province,
    isoYear: Number(row.iso_year),
    isoWeek: Number(row.iso_week),
    weekStart: row.week_start,
    weekEnd: row.week_end,
    dayAheadAvg: numberOrNull(row.dayahead_avg),
    nDays: Number(row.n_days),
    source: "电碳全国日前"
  }))
  .filter((row) => row.dayAheadAvg !== null)
  .sort((a, b) => a.province.localeCompare(b.province, "zh-Hans-CN") || b.weekStart.localeCompare(a.weekStart));

const snapshot = loadSnapshot();
const publicCutoffMonth = snapshot.publicWindow?.cutoff ? String(snapshot.publicWindow.cutoff).slice(0, 7) : null;
const publishedSpotMonthlyHistory = publicCutoffMonth
  ? spotMonthlyHistory.filter((row) => row.month >= publicCutoffMonth)
  : spotMonthlyHistory;
const publishedCentralizedAuctionHistory = publicCutoffMonth
  ? centralizedAuctionHistory.filter((row) => row.month >= publicCutoffMonth)
  : centralizedAuctionHistory;
const publishedSystemFeeHistory = publicCutoffMonth
  ? systemFeeHistory.filter((row) => row.month >= publicCutoffMonth)
  : systemFeeHistory;
const latestSystemFeeMonth = systemFeeMonths.at(-1) || "";
const publishedSystemFeeLatest = publishedSystemFeeHistory
  .filter((row) => row.month === latestSystemFeeMonth)
  .sort((a, b) => {
    const aValid = a.total !== null && a.total !== undefined;
    const bValid = b.total !== null && b.total !== undefined;
    if (aValid !== bValid) return aValid ? -1 : 1;
    if (aValid && Number(b.total) !== Number(a.total)) return Number(b.total) - Number(a.total);
    return a.province.localeCompare(b.province, "zh-Hans-CN");
  });
const publishedCentralizedAuctionLatest = [...new Set(publishedCentralizedAuctionHistory.map((row) => row.province))]
  .map((province) => publishedCentralizedAuctionHistory.find((row) => row.province === province))
  .sort((a, b) => b.month.localeCompare(a.month) || a.province.localeCompare(b.province, "zh-Hans-CN"));
const existingDayAheadHistory = Array.isArray(snapshot.dayAheadDailyHistory) ? snapshot.dayAheadDailyHistory : [];
const existingDayAheadLatest = Array.isArray(snapshot.dayAheadDailyLatest) ? snapshot.dayAheadDailyLatest : [];
const existingDayAheadWeeklyHistory = Array.isArray(snapshot.dayAheadWeeklyHistory) ? snapshot.dayAheadWeeklyHistory : [];
const existingDayAheadDate = existingDayAheadHistory.reduce(
  (latest, row) => row?.date && row.date > latest ? row.date : latest,
  ""
);
const keepExistingDayAhead = existingDayAheadDate > (latestDayAheadDate || "");
const effectiveDayAheadDate = keepExistingDayAhead ? existingDayAheadDate : latestDayAheadDate;
const effectiveDayAheadHistory = keepExistingDayAhead ? existingDayAheadHistory : dayAheadHistory;
const effectiveDayAheadLatest = keepExistingDayAhead ? existingDayAheadLatest : dayAheadLatest;
const effectiveDayAheadWeeklyHistory = keepExistingDayAhead ? existingDayAheadWeeklyHistory : dayAheadWeeklyHistory;

snapshot.updatedAt = shanghaiDate();
snapshot.sourceNote = "本地研究工作台快照；现货实时、全国日前、代理购电与水电数据按各自口径维护。";
snapshot.freshness = {
  ...(snapshot.freshness || {}),
  spotWeekly: spotWeeklyLatest.reduce((latest, row) => row.weekEnd > latest ? row.weekEnd : latest, ""),
  spotMonthly: publishedSpotMonthlyHistory.reduce((latest, row) => row.month > latest ? row.month : latest, ""),
  centralizedAuctionMonthly: publishedCentralizedAuctionHistory.reduce((latest, row) => row.month > latest ? row.month : latest, ""),
  systemFeeMonthly: latestSystemFeeMonth,
  dayAheadDaily: effectiveDayAheadDate,
  dayAheadDailyProvinceCount: effectiveDayAheadLatest.length,
  dayAheadAdditional: latestAdditionalDayAheadDate,
  dayAheadAdditionalProvinceCount: latestAdditionalDayAheadProvinceCount,
  proxyMonthly: latestProxyMonth,
  proxyMonthlyProvinceCount: latestProxyProvinceCount,
  proxyProvinceCount
};
snapshot.spotWeeklyLatest = spotWeeklyLatest;
snapshot.spotWeeklyHistory = spotWeeklyHistory;
snapshot.spotMonthlyHistory = publishedSpotMonthlyHistory;
snapshot.centralizedAuctionLatest = publishedCentralizedAuctionLatest;
snapshot.centralizedAuctionHistory = publishedCentralizedAuctionHistory;
snapshot.systemFeeLatest = publishedSystemFeeLatest;
snapshot.systemFeeHistory = publishedSystemFeeHistory;
snapshot.systemFeeComponents = publicCutoffMonth
  ? systemFeeComponents.filter((row) => row.month >= publicCutoffMonth)
  : systemFeeComponents;
snapshot.systemFeeComponentCoverage = publicCutoffMonth
  ? systemFeeComponentCoverage.filter((row) => row.month >= publicCutoffMonth)
  : systemFeeComponentCoverage;
snapshot.dayAheadDailyLatest = effectiveDayAheadLatest;
snapshot.dayAheadDailyHistory = effectiveDayAheadHistory;
snapshot.dayAheadWeeklyHistory = effectiveDayAheadWeeklyHistory;
snapshot.regionalPriceYoyLatest = regionalPriceYoyLatest;
snapshot.proxyPurchaseHistory = publicCutoffMonth
  ? proxyPurchaseHistory.filter((row) => row.month >= publicCutoffMonth)
  : proxyPurchaseHistory;
snapshot.proxyPurchaseLatest = proxyPurchaseLatest;
if (snapshot.datasets?.p0) {
  const additions = [
    { module: "电价", name: "现货电碳_日前_日度.csv", grain: "省份-日", status: "已接入本地站点" },
    { module: "电价", name: "现货四川_日均价_周度.csv", grain: "省份-周", status: "已接入本地站点" },
    { module: "电价", name: "集中竞价_月度.csv", grain: "省份-月", status: "已接入本地站点" },
    { module: "电价", name: "月度现货均价（实时）", grain: "省份-月", status: "日度优先、周度补缺" }
  ];
  additions.forEach((entry) => {
    if (!snapshot.datasets.p0.some((row) => row.name === entry.name)) snapshot.datasets.p0.push(entry);
  });
}

fs.writeFileSync(snapshotPath, `window.WORKBENCH_DATA = ${JSON.stringify(snapshot, null, 4)};\n`, "utf8");
console.log(`Updated ${snapshotPath}`);
console.log(`Realtime: ${spotWeeklyLatest.length} provinces, latest ${snapshot.freshness.spotWeekly}`);
console.log(`Realtime monthly: ${publishedSpotMonthlyHistory.length} public rows, latest ${snapshot.freshness.spotMonthly}`);
console.log(`Centralized auction: ${publishedCentralizedAuctionHistory.length} public rows, latest ${snapshot.freshness.centralizedAuctionMonthly}`);
console.log(`System fee: ${publishedSystemFeeHistory.length} public rows, ${publishedSystemFeeLatest.filter((row) => row.total !== null).length}/${publishedSystemFeeLatest.length} totals in ${snapshot.freshness.systemFeeMonthly}`);
console.log(`System fee components: ${snapshot.systemFeeComponents.length} numeric rows across ${new Set(snapshot.systemFeeComponents.map((row) => row.gridScope)).size} grid scopes`);
console.log(`Day-ahead: ${effectiveDayAheadLatest.length} provinces, latest ${effectiveDayAheadDate}${keepExistingDayAhead ? " (kept newer site snapshot)" : ""}`);
console.log(`Day-ahead additional: ${latestAdditionalDayAheadProvinceCount} provinces, latest ${latestAdditionalDayAheadDate}`);
console.log(`Proxy purchase: ${proxyPurchaseLatest.length} provinces, latest ${latestProxyMonth}`);
