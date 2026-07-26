const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const sourcePath = path.resolve(
  root,
  "..",
  "..",
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u96c5\u783b\u6c5f\u5927\u6e21\u6cb3_sczwfw_\u5c0f\u65f6.csv",
);
const scriptPath = path.join(root, "scripts", "update-hydro-weekly-release.js");
const assert = (condition, message) => { if (!condition) throw new Error(message); };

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
  fs.copyFileSync(sourcePath, tempHourly);

  const sunday = runRelease(tempWorkbench, tempHourly, "2026-07-26");
  assert(sunday.isoWeek === 30 && sunday.status === "provisional", "Sunday must publish W30 as provisional");
  assert(sunday.daysCovered === 6 && sunday.missingDates.includes("2026-07-24"), "Sunday gap disclosure mismatch");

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

  const monday = runRelease(tempWorkbench, tempHourly, "2026-07-27");
  assert(monday.isoWeek === 30 && monday.status === "final", "Monday must promote a fully covered W30 to final");
  assert(monday.daysCovered === 7 && monday.missingDates.length === 0, "Monday final-week coverage mismatch");
  console.log("Hydro Sunday provisional / Monday final transition passed.");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
