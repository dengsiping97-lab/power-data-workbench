const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const siteRoot = path.resolve(__dirname, "..");
const vaultRoot = path.resolve(siteRoot, "..", "..");
const sourceScript = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "scripts",
  "company_weekly_full_scope.py",
);
const sourceCsv = path.join(
  vaultRoot,
  "wiki",
  "\u884c\u4e1a",
  "\u516c\u7528\u4e8b\u4e1a",
  "\u6570\u636e\u5e93",
  "\u6c34\u7535\u6570\u636e",
  "data",
  "\u4e0a\u5e02\u516c\u53f8\u6c34\u7535\u5468\u5ea6\u6d4b\u7b97.csv",
);

if (!fs.existsSync(sourceScript)) throw new Error(`Canonical source generator not found: ${sourceScript}`);
if (!fs.existsSync(sourceCsv)) throw new Error(`Canonical source table not found: ${sourceCsv}`);

const python = process.env.HYDRO_PYTHON || (process.platform === "win32" ? "C:\\Python314\\python.exe" : "python3");
const args = [sourceScript];
if (process.env.HYDRO_REFRESH_EXISTING === "1") args.push("--refresh-existing");

if (process.argv.includes("--check")) {
  console.log(JSON.stringify({ status: "hydro source entry verified", python, sourceScript, sourceCsv }, null, 2));
  process.exit(0);
}

const env = { ...process.env };
if (process.platform === "win32" && !env.PYTHONPATH) env.PYTHONPATH = "C:\\Users\\Public\\hydro_pylibs";
const result = spawnSync(python, args, { cwd: path.dirname(sourceScript), env, stdio: "inherit" });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);

console.log(JSON.stringify({ status: "canonical hydro source updated", sourceCsv }));
