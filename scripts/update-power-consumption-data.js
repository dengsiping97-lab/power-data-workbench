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
  "中国用电量.md"
);
const workbenchPath = path.join(siteRoot, "assets", "workbench-data.js");

const numeric = (value) => {
  const cleaned = String(value || "").replace(/[+,%]/g, "").trim();
  if (!cleaned || cleaned === "—" || cleaned === "-") return null;
  const result = Number(cleaned);
  return Number.isFinite(result) ? result : null;
};

const cells = (line) => line
  .split("|")
  .slice(1, -1)
  .map((value) => value.trim().replace(/\*\*/g, ""));

const markdown = fs.readFileSync(sourcePath, "utf8");
const start = markdown.indexOf("## 主表：分产业用电量与同比");
const end = markdown.indexOf("## 最新累计用电结构");
if (start < 0 || end <= start) throw new Error("Power-consumption master table section is missing");

const rows = markdown.slice(start, end)
  .split(/\r?\n/)
  .filter((line) => /^\|\s*20\d{2}-\d{2}\s*\|/.test(line))
  .map(cells)
  .map((row) => ({
    month: row[0],
    total: numeric(row[1]),
    totalYoy: numeric(row[2]),
    primary: numeric(row[3]),
    primaryYoy: numeric(row[4]),
    secondary: numeric(row[5]),
    secondaryYoy: numeric(row[6]),
    tertiary: numeric(row[9]),
    tertiaryYoy: numeric(row[10]),
    residential: numeric(row[11]),
    residentialYoy: numeric(row[12])
  }))
  .sort((a, b) => b.month.localeCompare(a.month));

if (!rows.length) throw new Error("Power-consumption master table is empty");

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(workbenchPath, "utf8"), context, { filename: workbenchPath });
const workbench = context.window.WORKBENCH_DATA;
if (!workbench) throw new Error("Missing window.WORKBENCH_DATA");

workbench.powerConsumptionMonthly = rows;
fs.writeFileSync(
  workbenchPath,
  `window.WORKBENCH_DATA = ${JSON.stringify(workbench, null, 4)};\n`,
  "utf8"
);

console.log(JSON.stringify({
  source: path.relative(vaultRoot, sourcePath),
  latest: rows[0].month,
  earliest: rows.at(-1).month,
  rows: rows.length,
  industryYoyRows: rows.filter((row) =>
    ["primaryYoy", "secondaryYoy", "tertiaryYoy", "residentialYoy"]
      .some((field) => row[field] !== null)
  ).length
}, null, 2));
