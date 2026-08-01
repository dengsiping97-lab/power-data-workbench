const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const htmlFiles = fs.readdirSync(root).filter((name) => name.endsWith(".html"));
const expectedChartPages = [
  "coal.html", "companies.html", "company-generation.html", "consumption.html",
  "hydro.html", "index.html", "power.html", "price.html", "weather.html"
];

htmlFiles.forEach((name) => {
  const html = fs.readFileSync(path.join(root, name), "utf8");
  assert(!html.includes("cdn.jsdelivr.net"), `${name} still references jsDelivr`);
  assert(html.includes("assets/access-gate.css?v=20260801-stability-1"), `${name} access CSS version mismatch`);
  assert(html.includes("assets/access-gate.js?v=20260801-stability-1"), `${name} access gate version mismatch`);
  const directRuntime = [...html.matchAll(/<script[^>]*\ssrc="assets\/([^"]+)"/g)]
    .map((match) => match[1])
    .filter((value) => !value.startsWith("access-gate.js"));
  assert(!directRuntime.length, `${name} loads runtime scripts before access: ${directRuntime.join(", ")}`);
});

expectedChartPages.forEach((name) => {
  const html = fs.readFileSync(path.join(root, name), "utf8");
  assert(html.includes('data-access-src="assets/echarts-loader.js'), `${name} missing deferred ECharts loader`);
});

const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert(index.includes('data-access-src="assets/home-data.js'), "homepage does not use the lightweight bundle");
assert(!index.includes('data-access-src="assets/workbench-data.js'), "homepage still loads the full workbench bundle");
assert(!index.includes('data-access-src="assets/consumption-data.js'), "homepage still loads the full consumption bundle");

const gateSource = fs.readFileSync(path.join(root, "assets", "access-gate.js"), "utf8");
const loaderSource = fs.readFileSync(path.join(root, "assets", "echarts-loader.js"), "utf8");
const appSource = fs.readFileSync(path.join(root, "assets", "app.js"), "utf8");
const consumptionSource = fs.readFileSync(path.join(root, "assets", "consumption.js"), "utf8");
const vendorPath = path.join(root, "assets", "vendor", "echarts.min.js");

assert(gateSource.includes("new MutationObserver"), "access gate does not mount independently");
assert(gateSource.includes('location.protocol === "file:"'), "local file preview bypass is missing");
assert(gateSource.includes('has("verify-access-gate")'), "forced gate verification switch is missing");
assert(gateSource.includes('querySelectorAll("script[data-access-src], script[data-access-script]")'), "deferred script discovery is missing");
assert(gateSource.includes("for (const script of scripts) await loadDeferredScript(script)"), "deferred scripts are not sequential");
assert(gateSource.includes("data-loading-retry"), "generic loading retry UI is missing");
assert(gateSource.includes("__POWER_WORKBENCH_DEFERRED_READY__"), "deferred ready state is missing");
assert(!loaderSource.includes("cdn.jsdelivr.net"), "ECharts loader still uses jsDelivr");
assert(loaderSource.includes("assets/vendor/echarts.min.js"), "ECharts loader does not use the local vendor file");
assert(loaderSource.includes("runtime-error-banner"), "ECharts failure banner is missing");
assert(fs.existsSync(vendorPath) && fs.statSync(vendorPath).size > 1_000_000, "local ECharts vendor file is missing or incomplete");
assert(appSource.includes("document.readyState"), "main app cannot initialize after deferred loading");
assert(consumptionSource.includes("document.readyState"), "consumption app cannot initialize after deferred loading");

const homePath = path.join(root, "assets", "home-data.js");
assert(fs.existsSync(homePath), "homepage data bundle has not been generated");
assert(fs.statSync(homePath).size < 150_000, `homepage data bundle is too large: ${fs.statSync(homePath).size}`);

console.log(`Access loading verification passed: ${htmlFiles.length} gated pages, ${expectedChartPages.length} local-chart pages.`);
