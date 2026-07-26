const fs = require("fs");
const path = require("path");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const sourcePath = path.join(
  vaultRoot,
  "wiki",
  "行业",
  "公用事业",
  "数据库",
  "煤价数据",
  "data",
  "Wind_秦皇岛港_Q5500_山西产_日度.csv"
);
const supplementalSourcePath = path.join(
  vaultRoot,
  "wiki",
  "行业",
  "公用事业",
  "数据库",
  "煤价数据",
  "data",
  "source",
  "华源煤炭_秦港Q5500_2021异常区间补充_日度.csv"
);
const outputPath = path.join(siteRoot, "assets", "coal-data.js");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
    } else if (character === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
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

function average(values) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  return Number((valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(2));
}

function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return Number(((current / previous - 1) * 100).toFixed(1));
}

function addDays(dateText, days) {
  const date = new Date(`${dateText}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function makeCalendarCategories() {
  const categories = [];
  const start = new Date(Date.UTC(2024, 0, 1));
  for (let dayIndex = 0; dayIndex < 366; dayIndex += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + dayIndex);
    categories.push(date.toISOString().slice(5, 10));
  }
  return categories;
}

function makeWeeklyCategories() {
  const categories = [];
  const start = new Date(Date.UTC(2024, 0, 1));
  for (let weekIndex = 0; weekIndex < 53; weekIndex += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + weekIndex * 7);
    categories.push(date.toISOString().slice(5, 10));
  }
  return categories;
}

const windRows = parseCsv(fs.readFileSync(sourcePath, "utf8"))
  .map((row) => ({ date: row.date, price: Number(row.price_yuan_t) }))
  .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && Number.isFinite(row.price))
  .sort((a, b) => a.date.localeCompare(b.date));

if (!windRows.length) throw new Error(`Wind coal source is empty: ${sourcePath}`);

const duplicateDates = windRows.filter((row, index) => index > 0 && row.date === windRows[index - 1].date);
if (duplicateDates.length) throw new Error(`Wind coal source has duplicate dates: ${duplicateDates[0].date}`);

const supplementalRows = parseCsv(fs.readFileSync(supplementalSourcePath, "utf8"))
  .map((row) => ({
    date: row.date,
    price: Number(row.price_yuan_t),
    source: row.source,
    sourceFile: row.source_file,
    sourceSheet: row.source_sheet,
    sourceCell: row.source_cell,
    metricName: row.metric_name
  }))
  .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && Number.isFinite(row.price))
  .sort((a, b) => a.date.localeCompare(b.date));

if (supplementalRows.length !== 115) throw new Error(`Expected 115 supplemental rows, received ${supplementalRows.length}`);
if (supplementalRows[0].date !== "2021-07-09" || supplementalRows.at(-1).date !== "2021-12-22") {
  throw new Error(`Supplemental coverage mismatch: ${supplementalRows[0].date} to ${supplementalRows.at(-1).date}`);
}
const supplementalDuplicateDates = supplementalRows.filter((row, index) => index > 0 && row.date === supplementalRows[index - 1].date);
if (supplementalDuplicateDates.length) throw new Error(`Supplemental source has duplicate dates: ${supplementalDuplicateDates[0].date}`);

const windByDate = new Map(windRows.map((row) => [row.date, row]));
supplementalRows.forEach((row) => {
  const windRow = windByDate.get(row.date);
  if (!windRow) throw new Error(`Supplemental date does not exist in Wind source: ${row.date}`);
  if (windRow.price !== 993) throw new Error(`Expected frozen Wind value 993 on ${row.date}, received ${windRow.price}`);
});
const supplementalByDate = new Map(supplementalRows.map((row) => [row.date, row]));
const rawRows = windRows.map((row) => supplementalByDate.get(row.date) || { ...row, source: "Wind EDB" });

const years = [...new Set(rawRows.map((row) => Number(row.date.slice(0, 4))))];
const rowsByYear = new Map(years.map((year) => [year, rawRows.filter((row) => Number(row.date.slice(0, 4)) === year)]));
const quarterLabels = ["Q1均价", "Q2均价", "Q3均价", "Q4均价"];
const periodTable = quarterLabels.map((label, quarterIndex) => ({
  label,
  period: `Q${quarterIndex + 1}`,
  values: Object.fromEntries(years.map((year) => {
    const values = rowsByYear.get(year)
      .filter((row) => Math.floor((Number(row.date.slice(5, 7)) - 1) / 3) === quarterIndex)
      .map((row) => row.price);
    return [year, average(values)];
  }))
}));
periodTable.push({
  label: "全年/YTD均价",
  period: "YTD",
  values: Object.fromEntries(years.map((year) => [year, average(rowsByYear.get(year).map((row) => row.price))]))
});

const categories = makeCalendarCategories();
const seasonality = years.map((year) => {
  const yearRows = rowsByYear.get(year);
  const valuesByDate = new Map(yearRows.map((row) => [row.date, row.price]));
  const firstDate = yearRows[0].date;
  const lastDate = yearRows.at(-1).date;
  let lastValue = null;
  const values = categories.map((monthDay) => {
    const [month, day] = monthDay.split("-").map(Number);
    const candidate = new Date(Date.UTC(year, month - 1, day));
    const isValidDate = candidate.getUTCFullYear() === year
      && candidate.getUTCMonth() === month - 1
      && candidate.getUTCDate() === day;
    if (!isValidDate) return lastValue;
    const dateText = `${year}-${monthDay}`;
    if (dateText < firstDate || dateText > lastDate) return null;
    if (valuesByDate.has(dateText)) lastValue = valuesByDate.get(dateText);
    return lastValue;
  });
  return { year, firstDate, lastDate, values };
});

const weeklyCategories = makeWeeklyCategories();
const weeklySeasonality = years.map((year) => {
  const yearRows = rowsByYear.get(year);
  const firstDate = yearRows[0].date;
  const lastDate = yearRows.at(-1).date;
  let lastValue = null;
  const values = weeklyCategories.map((monthDay) => {
    const [month, day] = monthDay.split("-").map(Number);
    const candidate = new Date(Date.UTC(year, month - 1, day));
    const isValidDate = candidate.getUTCFullYear() === year
      && candidate.getUTCMonth() === month - 1
      && candidate.getUTCDate() === day;
    if (!isValidDate) return lastValue;
    const startDate = `${year}-${monthDay}`;
    if (startDate < firstDate || startDate > lastDate) return null;
    const endDate = addDays(startDate, 6);
    const windowAverage = average(yearRows
      .filter((row) => row.date >= startDate && row.date <= endDate)
      .map((row) => row.price));
    if (windowAverage !== null) lastValue = windowAverage;
    return lastValue;
  });
  return { year, firstDate, lastDate, values };
});

const qualityFlags = [];
rowsByYear.forEach((yearRows, year) => {
  let startIndex = 0;
  for (let index = 1; index <= yearRows.length; index += 1) {
    if (index < yearRows.length && yearRows[index].price === yearRows[startIndex].price) continue;
    const run = yearRows.slice(startIndex, index);
    const durationDays = Math.round((new Date(`${run.at(-1).date}T00:00:00Z`) - new Date(`${run[0].date}T00:00:00Z`)) / 86400000) + 1;
    if (run.length >= 20 && durationDays >= 60) {
      qualityFlags.push({
        type: "longFlatRun",
        year,
        startDate: run[0].date,
        endDate: run.at(-1).date,
        value: run[0].price,
        observations: run.length,
        durationDays,
        note: "Wind原始序列连续同价，水平段不是绘图错误"
      });
    }
    startIndex = index;
  }
});
qualityFlags.push({
  type: "sourceReplacement",
  startDate: supplementalRows[0].date,
  endDate: supplementalRows.at(-1).date,
  observations: supplementalRows.length,
  originalSource: "Wind EDB S5101377",
  replacementSource: "华源煤炭补充工作簿",
  metricName: supplementalRows[0].metricName,
  note: "原Wind序列在该区间冻结为993元/吨，网站按用户提供的同口径工作簿逐日替换"
});

const latest = rawRows.at(-1);
const comparisonDate = addDays(latest.date, -30);
const monthAgo = [...rawRows].reverse().find((row) => row.date <= comparisonDate) || rawRows[0];
const previousYearDate = `${Number(latest.date.slice(0, 4)) - 1}-${latest.date.slice(5)}`;
const yearAgo = [...rawRows].reverse().find((row) => row.date <= previousYearDate) || null;
const currentYear = Number(latest.date.slice(0, 4));

const output = {
  updatedAt: new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date()),
  source: {
    provider: "Wind EDB + 华源煤炭补充工作簿",
    indexId: "S5101377",
    metricName: "秦皇岛港Q5500平仓价网站主序列",
    unit: "元/吨",
    frequency: "日度",
    primary: {
      provider: "Wind EDB",
      indexId: "S5101377",
      metricName: "中国:秦皇岛港:平仓价:动力末煤(Q5500,山西产)",
      file: "wiki/行业/公用事业/数据库/煤价数据/data/Wind_秦皇岛港_Q5500_山西产_日度.csv"
    },
    supplement: {
      provider: "华源煤炭",
      metricName: supplementalRows[0].metricName,
      startDate: supplementalRows[0].date,
      endDate: supplementalRows.at(-1).date,
      observations: supplementalRows.length,
      file: "wiki/行业/公用事业/数据库/煤价数据/data/source/华源煤炭_秦港Q5500_2021异常区间补充.xlsx",
      extractedFile: "wiki/行业/公用事业/数据库/煤价数据/data/source/华源煤炭_秦港Q5500_2021异常区间补充_日度.csv"
    }
  },
  coverage: {
    firstDate: rawRows[0].date,
    lastDate: latest.date,
    rowCount: rawRows.length,
    years
  },
  latest: {
    date: latest.date,
    price: latest.price,
    monthAgoDate: monthAgo.date,
    monthAgoPrice: monthAgo.price,
    monthChangePct: percentChange(latest.price, monthAgo.price),
    yearAgoDate: yearAgo?.date || null,
    yearAgoPrice: yearAgo?.price ?? null,
    yearChangePct: yearAgo ? percentChange(latest.price, yearAgo.price) : null,
    ytdAverage: periodTable.at(-1).values[currentYear]
  },
  periodTable,
  seasonality: { categories, series: seasonality },
  weeklySeasonality: { categories: weeklyCategories, series: weeklySeasonality },
  qualityFlags,
  daily: rawRows.map((row) => [row.date, row.price]),
  modules: [
    { key: "portInventory", name: "港口库存", cadence: "日度/周度", fields: ["秦皇岛港库存", "环渤海重点港库存", "同比", "历史分位"], status: "待接入" },
    { key: "coastalPlant", name: "沿海电厂", cadence: "日度", fields: ["日耗", "库存", "可用天数"], status: "待接入" },
    { key: "rawCoalOutput", name: "原煤产量", cadence: "月度", fields: ["全国原煤产量", "累计同比", "主产区产量"], status: "待接入" },
    { key: "coalImports", name: "煤炭进口", cadence: "月度", fields: ["进口量", "累计同比", "来源国结构", "进口窗口"], status: "待接入" }
  ]
};

fs.writeFileSync(outputPath, `window.COAL_DATA = ${JSON.stringify(output, null, 2)};\n`, "utf8");
console.log("Coal data updated", {
  outputPath,
  rows: rawRows.length,
  coverage: `${rawRows[0].date} to ${latest.date}`,
  latest: latest.price,
  ytdAverage: output.latest.ytdAverage
});
