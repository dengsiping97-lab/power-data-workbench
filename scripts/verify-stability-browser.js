const fs = require("fs");
const http = require("http");
const path = require("path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const gateSource = fs.readFileSync(path.join(root, "assets", "access-gate.js"), "utf8");
const sessionKey = gateSource.match(/SESSION_KEY\s*=\s*"([^"]+)"/)?.[1];
const passwordHash = gateSource.match(/PASSWORD_HASH\s*=\s*"([^"]+)"/)?.[1];
const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\//, "");
  const file = path.resolve(root, relative);
  if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end("not found");
    return;
  }
  const send = () => {
    response.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(file).pipe(response);
  };
  if (relative === "assets/home-data.js") setTimeout(send, 900);
  else send();
});

(async () => {
  assert(sessionKey && passwordHash, "access session constants missing");
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });

  const publicPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const publicRequests = [];
  publicPage.on("request", (request) => publicRequests.push(new URL(request.url()).pathname));
  await publicPage.goto(`${base}/index.html?verify-access-gate=1`, { waitUntil: "domcontentloaded" });
  await publicPage.waitForTimeout(500);
  assert(await publicPage.locator("#access-gate").isVisible(), "public access gate is not visible");
  assert(!publicRequests.includes("/assets/home-data.js"), "homepage data requested before access was granted");
  assert(!publicRequests.includes("/assets/vendor/echarts.min.js"), "ECharts requested before access was granted");
  await publicPage.evaluate(([key, value]) => sessionStorage.setItem(key, value), [sessionKey, passwordHash]);
  await publicPage.reload({ waitUntil: "domcontentloaded" });
  await publicPage.locator("#site-loading").waitFor({ state: "visible" });
  await publicPage.waitForFunction(() => window.__POWER_WORKBENCH_DEFERRED_READY__ === true, null, { timeout: 15000 });
  assert(await publicPage.locator("#metric-hydro-signal").textContent() !== "加载中", "desktop homepage did not render after delayed loading");

  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobilePage.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [sessionKey, passwordHash]);
  await mobilePage.goto(`${base}/index.html?verify-access-gate=1`, { waitUntil: "domcontentloaded" });
  await mobilePage.waitForFunction(() => window.__POWER_WORKBENCH_DEFERRED_READY__ === true, null, { timeout: 15000 });
  assert(await mobilePage.locator("#metric-hydro-signal").isVisible(), "mobile homepage metric is not visible");

  const dataFailure = await browser.newPage();
  await dataFailure.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [sessionKey, passwordHash]);
  await dataFailure.route("**/assets/home-data.js*", (route) => route.abort());
  await dataFailure.goto(`${base}/index.html?verify-access-gate=1`, { waitUntil: "domcontentloaded" });
  await dataFailure.locator("#site-loading.is-error").waitFor({ state: "visible", timeout: 10000 });
  assert(await dataFailure.locator("[data-loading-retry]").isVisible(), "generic resource failure has no retry button");

  const chartFailure = await browser.newPage();
  await chartFailure.addInitScript(([key, value]) => sessionStorage.setItem(key, value), [sessionKey, passwordHash]);
  await chartFailure.route("**/assets/vendor/echarts.min.js*", (route) => route.abort());
  await chartFailure.goto(`${base}/index.html?verify-access-gate=1`, { waitUntil: "domcontentloaded" });
  await chartFailure.locator("#echarts-load-error").waitFor({ state: "visible", timeout: 15000 });
  assert(await chartFailure.locator("#metric-hydro-signal").isVisible(), "text dashboard disappeared when charts failed");

  await browser.close();
  server.close();
  console.log("Stability browser verification passed: gated, delayed, mobile, data-failure, and chart-failure flows.");
})().catch((error) => {
  server.close();
  console.error(error);
  process.exit(1);
});
