const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const databaseRoot = path.join(
  vaultRoot,
  "wiki",
  "行业",
  "公用事业",
  "数据库",
  "电力数据"
);
const workbenchPath = path.join(siteRoot, "assets", "workbench-data.js");

const numeric = (value) => {
  const cleaned = String(value || "").replace(/[,*+%]/g, "").trim();
  if (!cleaned || cleaned === "—" || cleaned === "-") return null;
  const result = Number(cleaned);
  return Number.isFinite(result) ? result : null;
};

const tableRows = (markdown, startHeading, endHeading) => {
  const start = markdown.indexOf(startHeading);
  const end = markdown.indexOf(endHeading, start + startHeading.length);
  if (start < 0 || end <= start) throw new Error(`Markdown table section missing: ${startHeading}`);
  return markdown.slice(start, end)
    .split(/\r?\n/)
    .filter((line) => /^\|\s*20\d{2}-/.test(line))
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
};

const latestMonthlyReport = fs.readdirSync(databaseRoot)
  .map((name) => ({ name, match: name.match(/^中国电力月报_(\d{4}-\d{2})\.md$/) }))
  .filter((item) => item.match)
  .sort((a, b) => b.match[1].localeCompare(a.match[1]))[0];

if (!latestMonthlyReport) throw new Error("No national monthly power report found");

const period = latestMonthlyReport.match[1];
const [year, month] = period.split("-").map(Number);
const reportPath = path.join(databaseRoot, latestMonthlyReport.name);
const report = fs.readFileSync(reportPath, "utf8");
const updatedAt = report.match(/^updated:\s*(\d{4}-\d{2}-\d{2})/m)?.[1] || period;
const consumptionSourcePath = path.join(databaseRoot, "中国用电量.md");
const consumptionSource = fs.readFileSync(consumptionSourcePath, "utf8");
const generationSourcePath = path.join(databaseRoot, "中国发电量.md");
const generationSource = fs.readFileSync(generationSourcePath, "utf8");
const officialConsumptionHistory = new Map(
  tableRows(consumptionSource, "## 历史累计用电结构与同比（官方披露）", "## 最新单月用电结构")
    .map((row) => [row[0], {
      total: numeric(row[1]),
      totalYoy: numeric(row[2]),
      primary: numeric(row[3]),
      primaryYoy: numeric(row[4]),
      secondary: numeric(row[5]),
      secondaryYoy: numeric(row[6]),
      tertiary: numeric(row[7]),
      tertiaryYoy: numeric(row[8]),
      residential: numeric(row[9]),
      residentialYoy: numeric(row[10]),
      yoySource: "official"
    }])
);
const officialGenerationHistory = new Map(
  tableRows(generationSource, "## 累计规上工业发电量与同比（官方披露）", "## 关键观察")
    .map((row) => [row[0], {
      generation: numeric(row[1]),
      generationYoy: numeric(row[2]),
      generationYoySource: "official"
    }])
);
const generationMonthlyRows = tableRows(generationSource, "## 主表（单月，亿千瓦时；同比单位 %）", "## 累计规上工业发电量与同比（官方披露）")
  .map((row) => ({
    month: row[0],
    total: numeric(row[1]),
    totalYoy: numeric(row[2]),
    thermalYoy: numeric(row[3]),
    hydroYoy: numeric(row[4]),
    nuclearYoy: numeric(row[5]),
    windYoy: numeric(row[6]),
    solarYoy: numeric(row[7])
  }))
  .sort((a, b) => b.month.localeCompare(a.month));

const cumulativeMatch = report.match(
  /\*\*累计\*\*：1-(\d+)\s*月规上工业发电量\s*\*\*([\d,]+)\s*亿千瓦时\*\*（([+-]?[\d.]+)%），全社会用电量\s*\*\*([\d,]+)\s*亿千瓦时\*\*（([+-]?[\d.]+)%）/
);
if (!cumulativeMatch) throw new Error(`Cumulative power summary missing in ${latestMonthlyReport.name}`);

const capacityMatch = report.match(
  /\|\s*全国总装机\s*\|\s*([\d,]+)\s*\|\s*([+-]?[\d.]+)%\s*\|\s*([\d,]+)\s*\|/
);
if (!capacityMatch) throw new Error(`Capacity summary missing in ${latestMonthlyReport.name}`);

const generationSection = report.split("## 二、发电量")[1]?.split("## 三、用电量")[0] || "";
const generationMatch = generationSection.match(
  /\|\s*总发电量\s*\|\s*([\d,]+)\s*\|\s*([+-]?[\d.]+)%\s*\|/
);
if (!generationMatch) throw new Error(`Monthly generation summary missing in ${latestMonthlyReport.name}`);

const consumptionSection = report.split("## 三、用电量")[1]?.split("## 四、投资含义")[0] || "";
const consumptionMatch = consumptionSection.match(
  /\|\s*全社会\s*\|\s*([\d,]+)\s*\|\s*([+-]?[\d.]+)%\s*\|/
);
if (!consumptionMatch) throw new Error(`Monthly consumption summary missing in ${latestMonthlyReport.name}`);

const additionReportName = `${year}年1-${month}月分电源装机分析.md`;
const additionReportPath = path.join(databaseRoot, additionReportName);
if (!fs.existsSync(additionReportPath)) {
  throw new Error(`Cumulative capacity-addition report missing: ${additionReportName}`);
}
const additionReport = fs.readFileSync(additionReportPath, "utf8");
const cumulativeAdditionMatch = additionReport.match(
  /\|\s*全国合计\s*\|\s*\*{0,2}([\d.]+)\*{0,2}\s*\|\s*\*{0,2}([+-]?[\d.]+)%\*{0,2}\s*\|/
);
if (!cumulativeAdditionMatch) {
  throw new Error(`Cumulative capacity additions missing in ${additionReportName}`);
}

const cumulativeConsumptionLine = consumptionSource
  .split(/\r?\n/)
  .find((line) => line.startsWith(`| ${year}-01~${String(month).padStart(2, "0")} |`));
if (!cumulativeConsumptionLine) {
  throw new Error(`Cumulative consumption structure missing for ${period}`);
}
const cumulativeConsumptionCells = cumulativeConsumptionLine
  .split("|")
  .slice(1, -1)
  .map((cell) => cell.trim());
const sectorCell = (value) => ({
  value: numeric(String(value).match(/^[\d,]+/)?.[0]),
  yoy: numeric(String(value).match(/同比\s*([+-]?[\d.]+)%/)?.[1])
});
const primaryCumulative = sectorCell(cumulativeConsumptionCells[2]);
const secondaryCumulative = sectorCell(cumulativeConsumptionCells[3]);
const tertiaryCumulative = sectorCell(cumulativeConsumptionCells[4]);
const residentialCumulative = sectorCell(cumulativeConsumptionCells[5]);

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(workbenchPath, "utf8"), context, { filename: workbenchPath });
const workbench = context.window.WORKBENCH_DATA;
if (!workbench) throw new Error("Missing window.WORKBENCH_DATA");
workbench.powerGenerationMonthly = generationMonthlyRows;

workbench.nationalPowerOverview = {
  period,
  updatedAt,
  cumulative: {
    period: `${year}-01~${String(cumulativeMatch[1]).padStart(2, "0")}`,
    consumption: numeric(cumulativeMatch[4]),
    consumptionYoy: numeric(cumulativeMatch[5]),
    generation: numeric(cumulativeMatch[2]),
    generationYoy: numeric(cumulativeMatch[3]),
    capacity: numeric(capacityMatch[1]),
    capacityYoy: numeric(capacityMatch[2]),
    additionsGw: numeric(cumulativeAdditionMatch[1]),
    additionsYoy: numeric(cumulativeAdditionMatch[2]),
    primary: primaryCumulative.value,
    primaryYoy: primaryCumulative.yoy,
    secondary: secondaryCumulative.value,
    secondaryYoy: secondaryCumulative.yoy,
    tertiary: tertiaryCumulative.value,
    tertiaryYoy: tertiaryCumulative.yoy,
    residential: residentialCumulative.value,
    residentialYoy: residentialCumulative.yoy
  },
  monthly: {
    period,
    consumption: numeric(consumptionMatch[1]),
    consumptionYoy: numeric(consumptionMatch[2]),
    generation: numeric(generationMatch[1]),
    generationYoy: numeric(generationMatch[2]),
    capacity: numeric(capacityMatch[1]),
    capacityYoy: numeric(capacityMatch[2]),
    additionsGw: numeric(capacityMatch[3]) / 100
  },
  sources: [
    path.relative(vaultRoot, reportPath).replace(/\\/g, "/"),
    path.relative(vaultRoot, additionReportPath).replace(/\\/g, "/"),
    path.relative(vaultRoot, consumptionSourcePath).replace(/\\/g, "/"),
    path.relative(vaultRoot, generationSourcePath).replace(/\\/g, "/")
  ]
};

const monthEnd = (value) => {
  const match = String(value || "").match(/^(\d{4})-(?:\d{2}~)?(\d{2})$/);
  return match ? { year: Number(match[1]), month: Number(match[2]), key: `${match[1]}-${match[2]}` } : null;
};
const generationHistory = [];
const generationRowsByYear = new Map();
for (const row of workbench.powerGenerationMonthly || []) {
  const parsed = monthEnd(row.month);
  if (!parsed || !Number.isFinite(Number(row.total))) continue;
  if (!generationRowsByYear.has(parsed.year)) generationRowsByYear.set(parsed.year, []);
  generationRowsByYear.get(parsed.year).push({ ...row, parsed });
}
for (const [rowYear, rows] of generationRowsByYear) {
  rows.sort((a, b) => a.parsed.month - b.parsed.month);
  let running = 0;
  if (rowYear === year && rows[0]?.parsed.month > 2) {
    const laterTotal = rows.reduce((sum, row) => sum + Number(row.total || 0), 0);
    running = Number(workbench.nationalPowerOverview.cumulative.generation) - laterTotal;
    generationHistory.push({ month: `${rowYear}-02`, generation: running });
  }
  for (const row of rows) {
    running += Number(row.total || 0);
    generationHistory.push({ month: row.parsed.key, generation: running });
  }
}
const generationLookup = new Map(generationHistory.map((row) => [row.month, row]));
for (const row of generationHistory) {
  const parsed = monthEnd(row.month);
  const prior = generationLookup.get(`${parsed.year - 1}-${String(parsed.month).padStart(2, "0")}`);
  row.generationYoy = prior?.generation
    ? +((row.generation / prior.generation - 1) * 100).toFixed(1)
    : null;
  row.generationYoySource = row.generationYoy === null ? null : "calculated";
  if (officialGenerationHistory.has(row.month)) Object.assign(row, officialGenerationHistory.get(row.month));
}
const latestGenerationHistory = generationLookup.get(period);
if (latestGenerationHistory) {
  latestGenerationHistory.generation = workbench.nationalPowerOverview.cumulative.generation;
  latestGenerationHistory.generationYoy = workbench.nationalPowerOverview.cumulative.generationYoy;
  latestGenerationHistory.generationYoySource = "official";
}

const consumptionHistory = (workbench.powerConsumptionCumulativeWind || [])
  .filter((row) => row.month && Number.isFinite(Number(row.total)))
  .map((row) => ({ ...row }));
const consumptionLookup = new Map(consumptionHistory.map((row) => [row.month, row]));
const sectorFields = ["total", "primary", "secondary", "tertiary", "residential"];
for (const row of consumptionHistory) {
  const parsed = monthEnd(row.month);
  const prior = consumptionLookup.get(`${parsed.year - 1}-${String(parsed.month).padStart(2, "0")}`);
  for (const field of sectorFields) {
    row[`${field}Yoy`] = prior?.[field]
      ? +((Number(row[field]) / Number(prior[field]) - 1) * 100).toFixed(1)
      : null;
  }
  row.yoySource = sectorFields.some((field) => row[`${field}Yoy`] !== null) ? "calculated" : null;
  if (officialConsumptionHistory.has(row.month)) Object.assign(row, officialConsumptionHistory.get(row.month));
}
workbench.powerConsumptionCumulativeWind = consumptionHistory.slice().sort((a, b) => b.month.localeCompare(a.month));
const latestConsumptionHistory = consumptionLookup.get(period);
if (latestConsumptionHistory) {
  const official = workbench.nationalPowerOverview.cumulative;
  for (const field of sectorFields) {
    latestConsumptionHistory[field] = official[field === "total" ? "consumption" : field];
    latestConsumptionHistory[`${field}Yoy`] = official[field === "total" ? "consumptionYoy" : `${field}Yoy`];
  }
  latestConsumptionHistory.yoySource = "official";
}

const capacityLookup = new Map((workbench.installedCapacityMonthly || []).map((row) => [row.month, row]));
const capacityFields = ["total", "hydro", "thermal", "nuclear", "wind", "solar"];
workbench.nationalPowerCumulativeHistory = consumptionHistory
  .map((consumptionRow) => {
    const parsed = monthEnd(consumptionRow.month);
    const generationRow = generationLookup.get(consumptionRow.month) || {};
    const capacityRow = capacityLookup.get(consumptionRow.month) || {};
    const baseCapacity = capacityLookup.get(`${parsed.year - 1}-12`) || {};
    const result = {
      month: consumptionRow.month,
      consumption: consumptionRow.total,
      consumptionYoy: consumptionRow.totalYoy,
      primary: consumptionRow.primary,
      primaryYoy: consumptionRow.primaryYoy,
      secondary: consumptionRow.secondary,
      secondaryYoy: consumptionRow.secondaryYoy,
      tertiary: consumptionRow.tertiary,
      tertiaryYoy: consumptionRow.tertiaryYoy,
      residential: consumptionRow.residential,
      residentialYoy: consumptionRow.residentialYoy,
      generation: generationRow.generation ?? null,
      generationYoy: generationRow.generationYoy ?? null,
      generationYoySource: generationRow.generationYoySource ?? null,
      consumptionYoySource: consumptionRow.yoySource ?? null,
      capacity: capacityRow.total ?? null,
      capacityYoy: capacityRow.totalYoy ?? null
    };
    for (const field of capacityFields) {
      result[`${field}NetAdditionGw`] = Number.isFinite(Number(capacityRow[field]))
        && Number.isFinite(Number(baseCapacity[field]))
        ? +((Number(capacityRow[field]) - Number(baseCapacity[field])) / 100).toFixed(2)
        : null;
    }
    return result;
  })
  .sort((a, b) => a.month.localeCompare(b.month));

fs.writeFileSync(
  workbenchPath,
  `window.WORKBENCH_DATA = ${JSON.stringify(workbench, null, 4)};\n`,
  "utf8"
);

console.log(JSON.stringify(workbench.nationalPowerOverview, null, 2));
