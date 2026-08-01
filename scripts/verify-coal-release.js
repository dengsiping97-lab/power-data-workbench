const fs = require("fs");
const path = require("path");
const vm = require("vm");

const siteRoot = path.resolve(__dirname, "..");
const dataPath = path.join(siteRoot, "assets", "coal-data.js");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(dataPath, "utf8"), context, { filename: dataPath });
const data = context.window.COAL_DATA;

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(data?.source?.indexId === "S5101377", "Wind coal index mismatch");
assert(data.coverage?.firstDate === "2020-01-02", "coal first date mismatch");
assert(data.coverage?.lastDate === "2026-07-31", "coal last date mismatch");
assert(data.coverage?.rowCount === 1611, "coal row count mismatch");
assert(data.latest?.price === 825, "coal latest price mismatch");
assert(Math.round(data.latest?.ytdAverage) === 777, "coal YTD average mismatch");
assert(data.periodTable?.length === 5, "coal period table incomplete");
assert(data.seasonality?.categories?.length === 366, "coal seasonality calendar mismatch");
assert(data.seasonality?.series?.length === 7, "coal seasonality series mismatch");
assert(data.seasonality.series.at(-1).values.filter((value) => value !== null).length < 366, "2026 series was incorrectly extended");
assert(data.weeklySeasonality?.categories?.length === 53, "coal weekly seasonality calendar mismatch");
assert(data.weeklySeasonality?.series?.length === 7, "coal weekly seasonality series mismatch");
assert(data.source?.supplement?.observations === 115, "2021 supplemental source count mismatch");
assert(data.source?.supplement?.startDate === "2021-07-09", "2021 supplemental start date mismatch");
assert(data.source?.supplement?.endDate === "2021-12-22", "2021 supplemental end date mismatch");
assert(data.qualityFlags?.some((flag) => flag.type === "sourceReplacement"), "2021 source replacement was not disclosed");
assert(!data.qualityFlags?.some((flag) => flag.year === 2021 && flag.value === 993), "2021 frozen Wind run remains in release data");
assert(data.daily?.find((row) => row[0] === "2021-07-09")?.[1] === 982.5, "2021 supplemental first value mismatch");
assert(data.daily?.find((row) => row[0] === "2021-12-22")?.[1] === 1000, "2021 supplemental last value mismatch");
const q3 = data.periodTable.find((row) => row.period === "Q3");
const q4 = data.periodTable.find((row) => row.period === "Q4");
const annual = data.periodTable.find((row) => row.period === "YTD");
assert(q3?.values?.[2021] === 1159.21, "2021 Q3 average mismatch after scoped replacement");
assert(q4?.values?.[2021] === 1345.44, "2021 Q4 average mismatch after scoped replacement");
assert(annual?.values?.[2021] === 1030.83, "2021 annual average mismatch after scoped replacement");
assert(data.modules?.every((module) => module.status === "待接入"), "missing-data modules must remain explicit");

const html = fs.readFileSync(path.join(siteRoot, "coal.html"), "utf8");
const script = fs.readFileSync(path.join(siteRoot, "assets", "coal.js"), "utf8");
assert(html.includes('id="coal-average-table"'), "coal average table missing");
assert(html.includes('id="coal-seasonality-chart"'), "coal chart container missing");
assert(html.includes("assets/coal-data.js"), "coal data asset missing from page");
assert(html.includes("assets/coal.js"), "coal page script missing");
assert(!html.includes("coal-source-pill"), "coal source pill should be hidden");
assert(!html.includes("Wind") && !html.includes("华源"), "coal source names should not appear in page markup");
assert(html.includes("coal-quality-note"), "coal correction note missing");
assert(html.includes("coal-data-note"), "coal data coverage note missing");
assert(script.includes("window.COAL_DATA"), "coal renderer does not use generated data");
assert(script.includes("数据修正："), "coal correction note should be retained");
assert(script.includes("注：全序列覆盖"), "coal data coverage note should be retained");
assert(!script.includes("注：主数据来源"), "coal chart source note should not be rendered");
assert(!script.includes("华源煤炭") && !script.includes("Wind EDB") && !script.includes("Wind S5101377"), "coal source names should not be rendered");
assert(script.includes("connectNulls: false"), "coal chart must not extend missing current-year data");
[
  "#999999",
  "#56B4E9",
  "#0072B2",
  "#E69F00",
  "#009E73",
  "#CC79A7",
  "#D55E00"
].forEach((color) => assert(script.includes(color), `coal colorblind palette missing ${color}`));
assert(html.includes("20260726-colorblind-b-1"), "coal color palette cache version mismatch");

console.log("Coal release verification passed", {
  coverage: data.coverage,
  latest: data.latest,
  modules: data.modules.map((module) => `${module.name}:${module.status}`)
});
