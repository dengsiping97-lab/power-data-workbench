const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const siteRoot = path.resolve(__dirname, "..");
const verifier = path.join(__dirname, "verify-hydro-release.js");
const source = path.join(siteRoot, "data", "hydro-company-weekly-source.csv");
const siteData = path.join(siteRoot, "assets", "workbench-data.js");
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "hydro-lineage-"));

function run(overrides = {}) {
  return spawnSync(process.execPath, [verifier], {
    cwd: siteRoot,
    encoding: "utf8",
    env: { ...process.env, HYDRO_CANONICAL_SOURCE_PATH: "-", ...overrides },
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  const clean = run();
  assert(clean.status === 0, `Clean lineage verification failed:\n${clean.stdout}\n${clean.stderr}`);

  const tamperedSource = path.join(tempRoot, "tampered-source.csv");
  fs.writeFileSync(tamperedSource, Buffer.concat([fs.readFileSync(source), Buffer.from("\n")]));
  const sourceResult = run({ HYDRO_BUNDLED_SOURCE_PATH: tamperedSource });
  assert(sourceResult.status !== 0, "Tampered source snapshot incorrectly passed verification");

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(siteData, "utf8").replace(/^\uFEFF/, ""), context);
  const rows = context.window.WORKBENCH_DATA.hydroCompanyWeeklyHistory;
  assert(rows?.length, "Hydro history rows missing from website data");
  rows[0].method = `${rows[0].method || ""} [tampered]`;
  const tamperedSiteData = path.join(tempRoot, "tampered-workbench-data.js");
  fs.writeFileSync(tamperedSiteData, `window.WORKBENCH_DATA = ${JSON.stringify(context.window.WORKBENCH_DATA, null, 4)};\n`, "utf8");
  const siteResult = run({ HYDRO_SITE_DATA_PATH: tamperedSiteData });
  assert(siteResult.status !== 0, "Tampered website row incorrectly passed verification");

  console.log(JSON.stringify({ status: "hydro lineage tamper tests passed", cases: 2 }, null, 2));
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
