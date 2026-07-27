const fs = require("fs");
const http = require("http");
const path = require("path");
const vm = require("vm");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png" };
const gateSource = fs.readFileSync(path.join(root, "assets", "access-gate.js"), "utf8");
const sessionKey = gateSource.match(/SESSION_KEY\s*=\s*"([^"]+)"/)?.[1];
const passwordHash = gateSource.match(/PASSWORD_HASH\s*=\s*"([^"]+)"/)?.[1];

const loadWindowValue = (file, key) => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), context);
  return context.window[key];
};

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const verifyDataWindow = () => {
  const workbench = loadWindowValue("assets/workbench-data.js", "WORKBENCH_DATA");
  const weather = loadWindowValue("assets/weather-history-data.js", "WEATHER_HISTORY");
  const weatherSnapshot = loadWindowValue("assets/weather-data.js", "WEATHER_DATA");
  const company = loadWindowValue("assets/company-generation-data.js", "COMPANY_GENERATION_DATA");
  const consumption = loadWindowValue("assets/consumption-data.js", "CONSUMPTION_DATA");
  const cutoff = workbench.publicWindow?.cutoff;
  assert(cutoff, "workbench public cutoff missing");
  const checks = [
    [workbench.hydroWeeklyHistory, "weekStart"],
    [workbench.spotWeeklyHistory, "weekStart"],
    [workbench.spotMonthlyHistory, "month"],
    [workbench.centralizedAuctionHistory, "month"],
    [workbench.proxyPurchaseHistory, "month"],
    [workbench.systemFeeHistory, "month"],
    [workbench.installedCapacityMonthly, "month"],
    [workbench.provinceInstalledCapacityAnnual, "period"],
    [workbench.provincePowerMonthly, "month"],
    [weather, "weekStart"],
    [company.facts, "period"]
  ];
  checks.forEach(([rows, field]) => {
    const min = rows.map((row) => String(row[field]).slice(0, 7)).sort()[0];
    assert(min >= cutoff.slice(0, 7), `${field} exceeds public window: ${min}`);
  });
  for (const [rows, field] of [[consumption.nationalUtilization, "month"], [consumption.regionalUtilization, "month"], [consumption.nationalOperations, "month"]]) {
    const min = rows.map((row) => String(row[field]).slice(0, 7)).sort()[0];
    assert(min >= cutoff.slice(0, 7), `consumption ${field} exceeds public window: ${min}`);
  }
  assert(consumption.coverage?.regionCount === 33, "consumption region coverage mismatch");
  assert(consumption.freshness?.capacity === "2026-06", "consumption capacity freshness mismatch");
  assert(workbench.installedCapacityMonthly?.[0]?.month === "2026-06", "national capacity month mismatch");
  assert(workbench.installedCapacityAdditions?.[0]?.month === "2026-06", "national capacity addition month mismatch");
  assert(consumption.freshness?.monthRate === "2026-01", "consumption single-month freshness mismatch");
  assert(consumption.freshness?.cumulativeRate === "2026-03", "consumption cumulative freshness mismatch");
  assert(consumption.utilizationHoursComparison?.map((row) => row.year).join(",") === "2024,2025,2026", "consumption utilization-hours comparison years mismatch");
  const nationalMonth = consumption.nationalUtilization.find((row) => row.month === "2026-01");
  const nationalCumulative = consumption.nationalUtilization.find((row) => row.month === "2026-03");
  assert(nationalMonth?.windMonthRate === 94.5 && nationalMonth?.solarMonthRate === 94.3, "consumption national single-month values mismatch");
  assert(nationalCumulative?.windCumulativeRate === 91.9 && nationalCumulative?.solarCumulativeRate === 91.2, "consumption national cumulative values mismatch");
  assert(!JSON.stringify(consumption).includes("D:\\workspace"), "private path leaked into consumption data");
  const provinceRows = workbench.provinceInstalledCapacityAnnual || [];
  const provinces = new Set(provinceRows.map((row) => row.province));
  const periods = new Set(provinceRows.map((row) => row.period));
  assert(provinceRows.length === 62, `province capacity row count mismatch: ${provinceRows.length}`);
  assert(provinces.size === 31, `province capacity coverage mismatch: ${provinces.size}`);
  assert(periods.has("2024-12-31") && periods.has("2025-12-31"), "province capacity periods missing");
  assert(provinceRows.some((row) => row.missingFields?.length), "province capacity missing-field metadata missing");
  for (const row of provinceRows) {
    for (const field of ["total", "hydro", "thermal", "wind", "solar", "nuclear"]) {
      const declaredMissing = (row.missingFields || []).includes(field);
      assert(
        declaredMissing === (row[field] === null),
        `province capacity missing-field mismatch: ${row.province} ${row.period} ${field}`
      );
    }
  }
  assert(!JSON.stringify(provinceRows).includes("S0030"), "paid database indicator ids leaked into public snapshot");
  assert(!JSON.stringify(workbench).includes("indicatorCodes"), "paid database indicator codes leaked into public snapshot");
  const provinceMonthlyRows = workbench.provincePowerMonthly || [];
  assert(new Set(provinceMonthlyRows.map((row) => row.province)).size === 31, "province monthly coverage mismatch");
  assert(provinceMonthlyRows.length >= 580, `province monthly row count too small: ${provinceMonthlyRows.length}`);
  assert(weather.every((row) => row.climateTemperature !== null && row.climateTemperature !== undefined), "weather climate baseline missing");
  assert(weatherSnapshot.isoWeek === 30 && weatherSnapshot.daysCovered === 7, "weather W30 complete-week snapshot mismatch");
  assert(weatherSnapshot.dataThrough === "2026-07-26" && weatherSnapshot.weekStatus === "final", "weather cutoff mismatch");
  assert(weatherSnapshot.dataThroughStatus === "provisional", "weather recent-source maturity status mismatch");
  assert(company.facts.some((row) => row.period === "2026-06-30"), "company generation June facts missing");
  assert((workbench.hydroCompanyWeeklyLatest || []).length >= 8, "hydro company weekly coverage mismatch");
  assert((workbench.hydroCompanyWeeklyLatest || []).some((row) => row.company === "国电电力" && row.power !== null), "Guodian full-company weekly power estimate missing");
  assert((workbench.hydroCompanyWeeklyHistory || []).some((row) => row.company === "长江电力" && row.week === "2026-W30" && row.power !== null), "Changjiang W30 weekly power missing");
  assert((workbench.hydroCompanyWeeklyHistory || []).some((row) => row.company === "国电电力" && row.week === "2026-W30" && row.power !== null), "Guodian W30 full-company weekly power history missing");
  assert((workbench.hydroCompanyWeeklyLatest || []).some((row) => row.company === "国投电力" && row.week === "2026-W30" && row.power === null && row.coverage.includes("暂无")), "Guotou W30 missing state is not disclosed");
  assert((workbench.hydroCompanyWeeklyHistory || []).every((row) => row.scope === "上市公司完整水电口径"), "non-company weekly scope leaked into public data");
  assert(!(workbench.hydroCompanyWeeklyHistory || []).some((row) => ["雅砻江水电", "国能大渡河", "五凌电力"].includes(row.company)), "asset platform published as listed company");
  assert((workbench.hydroWeeklyLatest || []).some((row) => row.station === "二滩"), "Yalong weekly hydrology missing");
  assert((workbench.hydroWeeklyLatest || []).some((row) => row.station === "瀑布沟"), "Dadu weekly hydrology missing");
  assert(workbench.hydroWeeklyRelease?.rows?.length === workbench.hydroWeeklyRelease?.stationCount, "hydro latest-week release coverage mismatch");
  assert(workbench.hydroWeeklyRelease?.daysExpected === 7, "hydro latest-week release day basis mismatch");
  assert(workbench.hydroWeeklyCompleteSample?.isoWeek, "hydro complete-week sample metadata missing");
};

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  const target = path.resolve(root, pathname === "/" ? "index.html" : `.${pathname}`);
  if (!target.startsWith(root) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    response.writeHead(404).end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": mime[path.extname(target)] || "application/octet-stream" });
  fs.createReadStream(target).pipe(response);
});

(async () => {
  assert(sessionKey && passwordHash, "access-gate session metadata missing");
  verifyDataWindow();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const browser = await chromium.launch({ headless: true });
  const browserContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await browserContext.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(`http://127.0.0.1:${port}/`)) route.continue();
    else route.abort();
  });
  const lockedPage = await browserContext.newPage();
  await lockedPage.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  await lockedPage.waitForSelector("#access-gate");
  await lockedPage.fill("#access-gate-password", "wrong-password");
  await lockedPage.click("#access-gate button[type=submit]");
  await lockedPage.waitForSelector("#access-gate-error:not(:empty)");
  await lockedPage.close();

  await browserContext.addInitScript(
    ([key, value]) => sessionStorage.setItem(key, value),
    [sessionKey, passwordHash]
  );
  const page = await browserContext.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  assert(await page.locator("#access-gate").count() === 0, "access gate did not honor existing local session");
  await page.waitForFunction(() => document.querySelector("#watch-power")?.textContent.includes("总装机同比"));
  assert((await page.locator("#watch-power").innerText()).includes("较上月回落 0.2pct"), "homepage capacity momentum mismatch");
  assert((await page.locator("#freshness-weather").innerText()).includes("W30"), "homepage weather freshness mismatch");
  const weeklyBriefTitle = await page.locator("#weekly-brief-title").innerText();
  assert(
    ["6月装机增速回落", "本周西南偏热", "东部沿海电价同比上涨", "桂冠水电周度同比高增"].every((keyword) => weeklyBriefTitle.includes(keyword)),
    "homepage weekly brief does not summarize the new weekly signals"
  );
  assert(!/(快于用电|制冷需求|10\.8%|40\.2%|截至|W\d+|缺失)/.test(weeklyBriefTitle), "homepage weekly brief contains detailed or freshness-log wording");
  assert((await page.locator(".hero-watch .watch-item").count()) === 4, "homepage weekly detail list should contain four evidence items");
  assert((await page.locator("#watch-price").innerText()).includes("山东 +40.2%"), "homepage regional price evidence missing");
  assert((await page.locator("#watch-price").innerText()).includes("环比回落 11.7%"), "homepage current-week price change missing");
  assert((await page.locator("#watch-hydro").innerText()).includes("W30桂冠18.65亿kWh"), "homepage W30 hydro evidence missing");
  assert((await page.locator("#watch-hydro").innerText()).includes("仅2个有效日"), "homepage partial hydro coverage warning missing");
  assert((await page.locator("#metric-hydro-signal").innerText()).includes("金沙江来水同比高增"), "homepage positive hydro signal missing");
  assert((await page.locator("#metric-hydro-note").innerText()).includes("溪洛渡6,543m³/s"), "homepage Xiluodu hydro evidence missing");
  assert((await page.locator("#metric-hydro-note").innerText()).includes("向家坝6,220m³/s"), "homepage Xiangjiaba hydro evidence missing");
  const weeklyBriefColors = await page.locator("#weekly-brief-title").evaluate((node) => ({
    title: getComputedStyle(node).color,
    percentages: [...node.querySelectorAll(".pct-positive, .pct-negative, .pct-neutral")].map((item) => getComputedStyle(item).color)
  }));
  assert(weeklyBriefColors.percentages.length === 0, "homepage weekly brief should not contain detailed percentages");
  const weeklyEvidenceColorsNeutral = await page.locator(".hero-watch").evaluate((node) =>
    [...node.querySelectorAll(".pct-positive, .pct-negative, .pct-neutral")]
      .every((item) => getComputedStyle(item).color === getComputedStyle(item.parentElement).color)
  );
  assert(weeklyEvidenceColorsNeutral, "homepage weekly evidence percentages should use neutral text color");

  for (const [pageName, rangeId] of [["hydro.html", "hydro-history-range"], ["price.html", "price-history-range"], ["consumption.html", "consumption-history-range"], ["power.html", "power-history-range"], ["weather.html", "weather-history-range"]]) {
    await page.goto(`http://127.0.0.1:${port}/${pageName}`, { waitUntil: "domcontentloaded" });
    assert(await page.locator("#access-gate").count() === 0, `${pageName} unexpectedly locked in same session`);
    await page.waitForSelector(`#${rangeId}`);
    assert(await page.locator(`#${rangeId} option`).count() === 4, `${pageName} range options missing`);
    if (pageName === "hydro.html") {
      const hydro = loadWindowValue("assets/workbench-data.js", "WORKBENCH_DATA");
      const release = hydro.hydroWeeklyRelease;
      await page.waitForSelector("#hydro-company-weekly-body tr");
      assert(await page.locator("#hydro-company-weekly-body tr").count() >= 8, "hydro company weekly table mismatch");
      assert((await page.locator("#hydro-page-week").innerText()).includes("金沙江来水同比高增"), "hydro main card did not show positive weekly signal");
      assert((await page.locator("#hydro-page-week-note").innerText()).includes(`W${release.isoWeek}`), "hydro main card did not disclose latest release week");
      assert((await page.locator("#hydro-page-week-note").innerText()).includes(`按 ${release.daysCovered} 个有效日汇总`), "hydro main card did not disclose accepted day coverage");
      assert((await page.locator("#hydro-page-week-note").innerText()).includes("缺 07-24"), "hydro main card did not disclose the missing date");
      assert((await page.locator("#hydro-freshness-latest").innerText()).includes(release.status === "final" ? "完整" : "临时"), "hydro latest-week status label mismatch");
      assert((await page.locator("#hydro-freshness-week").innerText()).includes(`W${hydro.hydroWeeklyCompleteSample.isoWeek}`), "hydro complete-week label mismatch");
      assert(await page.locator("#hydro-trend-station").inputValue() === "三峡", "hydro trend did not default to Three Gorges");
    }
    if (pageName === "price.html") {
      await page.waitForSelector("#price-grain-monthly");
      assert(await page.locator("#price-chart-province option").count() === 31, "weekly spot province selector mismatch");
      await page.click("#price-grain-monthly");
      await page.waitForSelector("#price-monthly-detail:not(.is-hidden)");
      assert((await page.locator("#price-history-title").innerText()).includes("月度现货均价"), "monthly spot title mismatch");
      assert((await page.locator("#price-history-status").innerText()).includes("覆盖"), "monthly spot coverage note missing");
      assert((await page.locator("#price-monthly-detail-body tr").count()) >= 1, "monthly spot detail missing");
      if (process.env.PRICE_PREVIEW_DIR) {
        fs.mkdirSync(process.env.PRICE_PREVIEW_DIR, { recursive: true });
        await page.locator("#price-history-card").screenshot({ path: path.join(process.env.PRICE_PREVIEW_DIR, "price-monthly-spot.png") });
      }
      await page.click("#price-monthly-auction");
      assert(await page.locator("#price-chart-province option").count() === 8, "auction public-window province selector mismatch");
      assert((await page.locator("#price-history-title").innerText()).includes("月度集中竞价"), "auction title mismatch");
      assert((await page.locator("#price-history-status").innerText()).includes("487.77"), "Guangdong latest auction value missing");
      if (process.env.PRICE_PREVIEW_DIR) {
        await page.locator("#price-history-card").screenshot({ path: path.join(process.env.PRICE_PREVIEW_DIR, "price-monthly-auction.png") });
      }
      await page.selectOption("#price-chart-province", { label: "安徽" });
      assert((await page.locator("#price-history-status").innerText()).includes("待核实"), "Anhui auction review flag missing");
      await page.click("#price-grain-weekly");
      assert(await page.locator("#price-weekly-history-section").isVisible(), "weekly spot history did not return");
      assert((await page.locator("#price-history-title").innerText()).includes("现货电价走势"), "weekly spot title mismatch");
    }
    if (pageName === "power.html") {
      await page.waitForSelector("#province-capacity-body tr");
      assert(await page.locator("#province-capacity-province option").count() === 31, "province profile selector mismatch");
      assert(await page.locator("#province-capacity-body tr").count() >= 18, "province monthly table mismatch");
      await page.selectOption("#province-capacity-province", { label: "内蒙古" });
      assert((await page.locator("#province-power-trend-note").innerText()).includes("内蒙古"), "province selector did not update content");
    }
    if (pageName === "consumption.html") {
      await page.waitForSelector("#consumption-ranking-body tr");
      assert(await page.locator("#consumption-region-select option").count() === 32, "consumption region selector mismatch");
      assert(await page.locator("#consumption-ranking-body tr").count() === 32, "consumption ranking row count mismatch");
      assert((await page.locator("#consumption-wind-month-rate").innerText()).includes("94.5%"), "consumption wind single-month card mismatch");
      assert((await page.locator("#consumption-solar-cumulative-rate").innerText()).includes("91.2%"), "consumption solar cumulative card mismatch");
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const pageName of ["index.html", "hydro.html", "price.html", "consumption.html", "power.html", "weather.html"]) {
    await page.goto(`http://127.0.0.1:${port}/${pageName}`, { waitUntil: "domcontentloaded" });
    assert(await page.locator("#access-gate").count() === 0, `${pageName} unexpectedly locked on mobile`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 1, `${pageName} mobile overflow: ${overflow}px`);
  }

  await browser.close();
  server.close();
  assert(!pageErrors.length, `browser page errors: ${pageErrors.join(" | ")}`);
  console.log("Public site verification passed.");
})().catch((error) => {
  server.close();
  console.error(error);
  process.exit(1);
});
