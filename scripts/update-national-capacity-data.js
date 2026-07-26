const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const sourcePath = path.join(
  vaultRoot,
  "wiki",
  "行业",
  "公用事业",
  "数据库",
  "电力数据",
  "中国装机容量.md"
);
const workbenchPath = path.join(siteRoot, "assets", "workbench-data.js");

const readWorkbench = () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(workbenchPath, "utf8"), context, { filename: workbenchPath });
  if (!context.window.WORKBENCH_DATA) throw new Error("Missing window.WORKBENCH_DATA");
  return context.window.WORKBENCH_DATA;
};

const section = (markdown, start, end) => {
  const startIndex = markdown.indexOf(start);
  const endIndex = markdown.indexOf(end);
  if (startIndex < 0 || endIndex < 0 || endIndex <= startIndex) {
    throw new Error(`Missing capacity section: ${start} -> ${end}`);
  }
  return markdown.slice(startIndex, endIndex);
};

const cells = (line) => line
  .split("|")
  .slice(1, -1)
  .map((value) => value.trim().replace(/\*\*/g, ""));

const numeric = (value) => {
  const cleaned = String(value || "").replace(/[+,%]/g, "").trim();
  if (!cleaned || cleaned === "—" || cleaned === "-") return null;
  const result = Number(cleaned);
  return Number.isFinite(result) ? result : null;
};

const tableRows = (text) => text
  .split(/\r?\n/)
  .filter((line) => /^\|\s*20\d{2}-\d{2}\s*\|/.test(line))
  .map(cells);

const markdown = fs.readFileSync(sourcePath, "utf8");
const capacityRows = tableRows(section(markdown, "## 表 1", "## 表 2")).map((row) => ({
  month: row[0],
  hydro: numeric(row[1]),
  thermal: numeric(row[2]),
  nuclear: numeric(row[3]),
  wind: numeric(row[4]),
  solar: numeric(row[5]),
  total: numeric(row[6]),
  totalYoy: numeric(row[7]),
  hydroYoy: numeric(row[8]),
  thermalYoy: numeric(row[9]),
  nuclearYoy: numeric(row[10]),
  windYoy: numeric(row[11]),
  solarYoy: numeric(row[12])
}));
const additionRows = tableRows(section(markdown, "## 表 2", "## 表 3")).map((row) => ({
  month: row[0],
  hydro: numeric(row[1]),
  thermal: numeric(row[2]),
  nuclear: numeric(row[3]),
  wind: numeric(row[4]),
  solar: numeric(row[5]),
  total: numeric(row[6])
}));

if (!capacityRows.length || !additionRows.length) throw new Error("Capacity master tables are empty");
const sourceLatest = capacityRows.map((row) => row.month).sort().at(-1);
const additionLatest = additionRows.map((row) => row.month).sort().at(-1);
if (sourceLatest !== additionLatest) {
  throw new Error(`Capacity and addition periods differ: ${sourceLatest} vs ${additionLatest}`);
}

const mergeByMonth = (existing, incoming) => {
  const merged = new Map((existing || []).map((row) => [row.month, row]));
  for (const row of incoming) merged.set(row.month, row);
  return [...merged.values()].sort((a, b) => b.month.localeCompare(a.month));
};

const workbench = readWorkbench();
workbench.installedCapacityMonthly = mergeByMonth(workbench.installedCapacityMonthly, capacityRows);
workbench.installedCapacityAdditions = mergeByMonth(workbench.installedCapacityAdditions, additionRows);

const siteLatest = workbench.installedCapacityMonthly[0]?.month;
if (siteLatest !== sourceLatest) {
  throw new Error(`Capacity sync failed: site ${siteLatest}, source ${sourceLatest}`);
}

fs.writeFileSync(
  workbenchPath,
  `window.WORKBENCH_DATA = ${JSON.stringify(workbench, null, 4)};\n`,
  "utf8"
);

console.log(JSON.stringify({
  source: path.relative(vaultRoot, sourcePath),
  latest: sourceLatest,
  capacityRows: workbench.installedCapacityMonthly.length,
  additionRows: workbench.installedCapacityAdditions.length
}, null, 2));
