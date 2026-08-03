const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const scriptPath = path.join(root, "scripts", "update-hydro-weekly-release.js");
const assert = (condition, message) => { if (!condition) throw new Error(message); };

function buildHourlyFixture() {
  const headers = [
    "\u6cb3\u6d41",
    "\u7ad9\u540d",
    "\u6765\u6e90",
    "\u65f6\u95f4",
    "\u5165\u5e93m3s",
    "\u51fa\u5e93m3s",
    "\u6c34\u4f4dm",
  ];
  const dates = [
    "2026-07-20",
    "2026-07-21",
    "2026-07-22",
    "2026-07-23",
    "2026-07-25",
    "2026-07-26",
  ];
  const rows = [headers.join(",")];
  for (let stationIndex = 1; stationIndex <= 15; stationIndex += 1) {
    for (const [dateIndex, date] of dates.entries()) {
      rows.push([
        `\u6d4b\u8bd5\u6d41\u57df${Math.ceil(stationIndex / 5)}`,
        `\u6d4b\u8bd5\u7ad9${String(stationIndex).padStart(2, "0")}`,
        "fixture",
        `${date} 12:00:00`,
        900 + (stationIndex * 10) + dateIndex,
        800 + (stationIndex * 10) + dateIndex,
        100 + (stationIndex / 10),
      ].join(","));
    }
  }
  return `${rows.join("\n")}\n`;
}

function loadWorkbench(file) {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), context);
  return context.window.WORKBENCH_DATA;
}

function runRelease(workbenchPath, hourlyPath, releaseDate) {
  const result = spawnSync(process.execPath, [scriptPath], {
    encoding: "utf8",
    env: {
      ...process.env,
      HYDRO_SITE_DATA_PATH: workbenchPath,
      HYDRO_HOURLY_SOURCE_PATH: hourlyPath,
      HYDRO_RELEASE_DATE: releaseDate,
    },
  });
  assert(result.status === 0, result.stderr || result.stdout || `release generator exited ${result.status}`);
  return loadWorkbench(workbenchPath).hydroWeeklyRelease;
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "hydro-weekly-release-"));
try {
  const tempWorkbench = path.join(tempRoot, "workbench-data.js");
  const tempHourly = path.join(tempRoot, "hourly.csv");
  fs.copyFileSync(path.join(root, "assets", "workbench-data.js"), tempWorkbench);
  fs.writeFileSync(tempHourly, buildHourlyFixture(), "utf8");

  const sunday = runRelease(tempWorkbench, tempHourly, "2026-07-26");
  assert(sunday.isoWeek === 30 && sunday.status === "provisional", "Sunday must publish W30 as provisional");
  assert(sunday.daysCovered === 6 && sunday.missingDates.includes("2026-07-24"), "Sunday gap disclosure mismatch");

  const mondaySixDay = runRelease(tempWorkbench, tempHourly, "2026-07-27");
  assert(mondaySixDay.isoWeek === 30 && mondaySixDay.status === "final", "Monday must finalize a six-day W30 sample");
  assert(mondaySixDay.coveragePolicy === "accepted_6_of_7", "Six-day final coverage policy mismatch");
  assert(mondaySixDay.daysCovered === 6 && mondaySixDay.missingDates.includes("2026-07-24"), "Six-day final gap disclosure mismatch");

  const lines = fs.readFileSync(tempHourly, "utf8").replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  const latestByStation = new Map();
  for (const line of lines.slice(1)) {
    const cells = line.split(",");
    if (cells[3]?.startsWith("2026-07-23")) latestByStation.set(cells[1], cells);
  }
  assert(latestByStation.size === 15, `Synthetic backfill station coverage mismatch: ${latestByStation.size}`);
  const backfill = [...latestByStation.values()].map((cells) => {
    const copy = [...cells];
    copy[3] = "2026-07-24 12:00:00";
    return copy.join(",");
  });
  fs.writeFileSync(tempHourly, `${lines.join("\n")}\n${backfill.join("\n")}\n`, "utf8");

  const mondayFull = runRelease(tempWorkbench, tempHourly, "2026-07-27");
  assert(mondayFull.isoWeek === 30 && mondayFull.status === "final", "Monday must keep a fully covered W30 final");
  assert(mondayFull.coveragePolicy === "complete_7_of_7", "Seven-day final coverage policy mismatch");
  assert(mondayFull.daysCovered === 7 && mondayFull.missingDates.length === 0, "Monday full-week coverage mismatch");
  console.log("Hydro Sunday provisional / Monday six-day or seven-day final transition passed.");
} finally {
  try {
    fs.rmSync(tempRoot, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch (error) {
    console.warn(`Hydro test passed but temporary directory cleanup was deferred: ${error.code || error.message}`);
  }
}
