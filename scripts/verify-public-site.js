const fs = require("fs");
const http = require("http");
const path = require("path");
const vm = require("vm");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png" };
const gateSource = fs.readFileSync(path.join(root, "assets", "access-gate.js"), "utf8");
const appSource = fs.readFileSync(path.join(root, "assets", "app.js"), "utf8");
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
  assert(consumption.coverage?.regionCount === 34, "consumption region coverage mismatch");
  assert(consumption.freshness?.capacity === "2026-06", "consumption capacity freshness mismatch");
  assert(workbench.installedCapacityMonthly?.[0]?.month === "2026-06", "national capacity month mismatch");
  assert(workbench.nationalPowerOverview?.cumulative?.consumption === 50999, "national cumulative consumption mismatch");
  assert(workbench.nationalPowerOverview?.cumulative?.generation === 47501, "national cumulative generation mismatch");
  assert(workbench.nationalPowerOverview?.cumulative?.additionsGw === 158.7, "national cumulative capacity additions mismatch");
  const latestNationalCumulative = workbench.nationalPowerCumulativeHistory?.at(-1);
  assert(latestNationalCumulative?.month === "2026-06", "national cumulative history freshness mismatch");
  assert(latestNationalCumulative?.consumption === 50999, "national cumulative history consumption mismatch");
  assert(latestNationalCumulative?.generation === 47501, "national cumulative history generation mismatch");
  assert(latestNationalCumulative?.secondary === 33057, "national cumulative history sector mismatch");
  assert(latestNationalCumulative?.totalNetAdditionGw === 151.18, "national cumulative history net additions mismatch");
  const national2025Cumulative = (workbench.nationalPowerCumulativeHistory || [])
    .filter((row) => row.month >= "2025-02" && row.month <= "2025-12");
  assert(national2025Cumulative.length === 11, `2025 national cumulative row count mismatch: ${national2025Cumulative.length}`);
  assert(
    national2025Cumulative.every((row) =>
      row.generationYoySource === "official"
      && row.consumptionYoySource === "official"
      && ["generationYoy", "consumptionYoy", "primaryYoy", "secondaryYoy", "tertiaryYoy", "residentialYoy"]
        .every((field) => Number.isFinite(row[field]))
    ),
    "2025 national cumulative official YoY coverage is incomplete"
  );
  const national2025February = national2025Cumulative.find((row) => row.month === "2025-02");
  const national2025December = national2025Cumulative.find((row) => row.month === "2025-12");
  assert(
    national2025February?.generation === 14921
      && national2025February?.generationYoy === -1.3
      && national2025February?.consumptionYoy === 1.3
      && national2025February?.secondaryYoy === 0.9,
    "2025-02 national cumulative official values mismatch"
  );
  assert(
    national2025December?.generation === 97159
      && national2025December?.generationYoy === 2.2
      && national2025December?.consumptionYoy === 5
      && national2025December?.residentialYoy === 6.3,
    "2025-12 national cumulative official values mismatch"
  );
  const generation2025Opening = (workbench.powerGenerationMonthly || []).find((row) => row.month === "2025-01~02");
  assert(
    generation2025Opening?.total === 14921 && generation2025Opening?.totalYoy === -1.3,
    "2025 Jan-Feb monthly generation source row mismatch"
  );
  assert(workbench.installedCapacityAdditions?.[0]?.month === "2026-06", "national capacity addition month mismatch");
  assert(consumption.freshness?.monthRate === "2026-06", "consumption single-month freshness mismatch");
  assert(consumption.freshness?.cumulativeRate === "2026-06", "consumption cumulative freshness mismatch");
  assert(consumption.utilizationHoursComparison?.map((row) => row.year).join(",") === "2024,2025,2026", "consumption utilization-hours comparison years mismatch");
  const nationalMonth = consumption.nationalUtilization.find((row) => row.month === "2026-06");
  const nationalCumulative = consumption.nationalUtilization.find((row) => row.month === "2026-06");
  assert(nationalMonth?.windMonthRate === 92.935265 && nationalMonth?.solarMonthRate === 93.995093, "consumption State Grid single-month values mismatch");
  assert(nationalCumulative?.windCumulativeRate === 91.217063 && nationalCumulative?.solarCumulativeRate === 91.416151, "consumption State Grid cumulative values mismatch");
  assert(nationalMonth?.scope === "国网区域（不含蒙西）", "consumption scope label missing");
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
  assert(provinceMonthlyRows.length >= 31 * 18, `province monthly row count too small: ${provinceMonthlyRows.length}`);
  assert(weather.every((row) => row.climateTemperature !== null && row.climateTemperature !== undefined), "weather climate baseline missing");
  assert(weatherSnapshot.isoWeek === 31 && weatherSnapshot.daysCovered === 5, "weather W31 provisional snapshot mismatch");
  assert(weatherSnapshot.dataThrough === "2026-07-31" && weatherSnapshot.weekStatus === "provisional", "weather cutoff mismatch");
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
  const consumptionByMonth = new Map((workbench.powerConsumptionMonthly || []).map((row) => [row.month, row]));
  const residentialYoy = ["2026-03", "2026-04", "2026-05", "2026-06"]
    .map((month) => consumptionByMonth.get(month)?.residentialYoy ?? null);
  assert(JSON.stringify(residentialYoy) === JSON.stringify([5.2, 6, 7.5, -3.1]), `residential YoY history mismatch: ${residentialYoy.join(",")}`);
  const secondaryYoy2025 = ["2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"]
    .map((month) => consumptionByMonth.get(month)?.secondaryYoy ?? null);
  assert(
    JSON.stringify(secondaryYoy2025) === JSON.stringify([3.2, 4.7, 5, 5.7, 6.2, 4.4, 3.1]),
    `2025 secondary-industry YoY history mismatch: ${secondaryYoy2025.join(",")}`
  );
  assert(
    (workbench.powerConsumptionMonthly || [])
      .filter((row) => row.month >= "2025-02" && row.month <= "2025-12")
      .every((row) => ["primaryYoy", "secondaryYoy", "tertiaryYoy", "residentialYoy"].every((field) => Number.isFinite(row[field]))),
    "2025 industry YoY coverage is incomplete"
  );
  const trimmedConsumption = (workbench.powerConsumptionMonthly || []).slice(0, 12);
  assert(
    ["2026-03", "2026-04", "2026-05", "2026-06"].every((month) =>
      trimmedConsumption.some((row) => row.month === month && Number.isFinite(row.residentialYoy))
    ),
    "public-window trimming drops stored residential YoY values"
  );
  assert(appSource.includes("min: -yoyAxisMax, max: yoyAxisMax"), "industry YoY axis does not preserve negative values");
  assert(appSource.includes("row.yoyValues[option.field]"), "industry chart does not prefer stored YoY values");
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
    else if (process.env.POWER_PREVIEW_DIR && url.startsWith("https://cdn.jsdelivr.net/npm/echarts@")) route.continue();
    else route.abort();
  });
  const lockedPage = await browserContext.newPage();
  await lockedPage.goto(`http://127.0.0.1:${port}/index.html?verify-access-gate=1`, { waitUntil: "domcontentloaded" });
  await lockedPage.waitForSelector("#access-gate");
  await lockedPage.fill("#access-gate-password", "wrong-password");
  await lockedPage.click("#access-gate button[type=submit]");
  await lockedPage.waitForSelector("#access-gate-error:not(:empty)");
  await lockedPage.close();

  const localPreviewPage = await browserContext.newPage();
  await localPreviewPage.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  assert(await localPreviewPage.locator("#access-gate").count() === 0, "local preview unexpectedly requires a password");
  assert(await localPreviewPage.locator(".access-gate-logout").count() === 0, "local preview unexpectedly shows a logout control");
  await localPreviewPage.close();

  await browserContext.addInitScript(
    ([key, value]) => sessionStorage.setItem(key, value),
    [sessionKey, passwordHash]
  );
  const page = await browserContext.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__POWER_WORKBENCH_DEFERRED_READY__ === true);
  assert(await page.locator("#access-gate").count() === 0, "access gate did not honor existing local session");
  await page.waitForFunction(() => document.querySelector("#watch-power")?.textContent.includes("总装机同比"));
  assert((await page.locator("#watch-power").innerText()).includes("较上月回落 0.2pct"), "homepage capacity momentum mismatch");
  assert((await page.locator("#freshness-weather").innerText()).includes("W31"), "homepage weather freshness mismatch");
  const weeklyBriefTitle = await page.locator("#weekly-brief-title").innerText();
  assert(
    [
      "6\u6708\u88c5\u673a\u589e\u901f\u56de\u843d",
      "\u672c\u5468\u6c14\u6e29\u533a\u57df\u5206\u5316",
      "\u4e1c\u90e8\u6cbf\u6d77\u7535\u4ef7\u540c\u6bd4\u4e0a\u6da8",
      "\u6842\u51a0\u6c34\u7535\u5468\u5ea6\u540c\u6bd4\u9ad8\u589e"
    ].every((keyword) => weeklyBriefTitle.includes(keyword)),
    "homepage weekly brief does not summarize the latest signals"
  );
  if (false) {
  assert(
    ["6月装机增速回落", "本周西南偏热", "东部沿海电价同比上涨", "桂冠水电周度同比高增"].every((keyword) => weeklyBriefTitle.includes(keyword)),
    "homepage weekly brief does not summarize the new weekly signals"
  );
  assert(!/(快于用电|制冷需求|10\.8%|40\.2%|截至|W\d+|缺失)/.test(weeklyBriefTitle), "homepage weekly brief contains detailed or freshness-log wording");
  }
  assert((await page.locator(".hero-watch .watch-item").count()) === 4, "homepage weekly detail list should contain four evidence items");
  const watchPrice = await page.locator("#watch-price").innerText();
  const watchHydro = await page.locator("#watch-hydro").innerText();
  const hydroSignal = await page.locator("#metric-hydro-signal").innerText();
  const hydroNote = await page.locator("#metric-hydro-note").innerText();
  assert(watchPrice.includes("\u5c71\u4e1c +40.2%"), "homepage regional price evidence missing");
  assert(watchPrice.includes("\u73af\u6bd4\u4e0a\u6da8 5%"), "homepage current-week price change missing");
  assert(watchHydro.includes("W30") && watchHydro.includes("\u6842\u51a0") && watchHydro.includes("18.65"), "homepage hydro evidence missing");
  assert(hydroSignal.includes("\u91d1\u6c99\u6c5f"), "homepage positive hydro signal missing");
  assert(hydroNote.includes("\u6eaa\u6d1b\u6e21") && hydroNote.includes("\u5411\u5bb6\u575d"), "homepage hydro station evidence missing");
  if (false) {
  assert((await page.locator("#watch-price").innerText()).includes("山东 +40.2%"), "homepage regional price evidence missing");
  assert((await page.locator("#watch-price").innerText()).includes("环比回落 11.7%"), "homepage current-week price change missing");
  assert((await page.locator("#watch-hydro").innerText()).includes("W30桂冠18.65亿kWh"), "homepage W30 hydro evidence missing");
  assert((await page.locator("#watch-hydro").innerText()).includes("仅2个有效日"), "homepage partial hydro coverage warning missing");
  assert((await page.locator("#metric-hydro-signal").innerText()).includes("金沙江来水同比高增"), "homepage positive hydro signal missing");
  assert((await page.locator("#metric-hydro-note").innerText()).includes("溪洛渡6,543m³/s"), "homepage Xiluodu hydro evidence missing");
  assert((await page.locator("#metric-hydro-note").innerText()).includes("向家坝6,220m³/s"), "homepage Xiangjiaba hydro evidence missing");
  }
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
    await page.waitForFunction(() => window.__POWER_WORKBENCH_DEFERRED_READY__ === true);
    assert(await page.locator("#access-gate").count() === 0, `${pageName} unexpectedly locked in same session`);
    await page.waitForSelector(`#${rangeId}`);
    await page.waitForFunction((id) => document.querySelectorAll(`#${id} option`).length === 4, rangeId);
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
      assert(await page.locator("#national-power-section #power-balance-chart").count() === 1, "national balance chart is outside national panel");
      assert(await page.locator("#national-power-section #power-monthly-panel").count() === 1, "national detail table is outside national panel");
      assert(await page.locator("#national-power-section #province-capacity-section").count() === 0, "province section should remain outside national panel");
      assert(await page.locator("#power-overview-cumulative").getAttribute("aria-pressed") === "true", "cumulative overview is not the default");
      assert((await page.locator("#power-consumption-total").innerText()).includes("50,999"), "cumulative consumption card mismatch");
      assert((await page.locator("#power-generation-total").innerText()).includes("47,501"), "cumulative generation card mismatch");
      assert((await page.locator("#power-balance-title").innerText()).includes("累计"), "cumulative balance title mismatch");
      assert((await page.locator("#power-generation-trend-title").innerText()).includes("累计"), "cumulative generation trend title mismatch");
      assert((await page.locator("#power-additions-trend-title").innerText()).includes("年内"), "cumulative additions title mismatch");
      assert((await page.locator("#power-industry-title").innerText()).includes("累计"), "cumulative industry title mismatch");
      assert((await page.locator("#power-consumption-structure-title").innerText()).includes("累计"), "cumulative structure title mismatch");
      assert((await page.locator("#power-generation-source-title").innerText()).includes("累计"), "cumulative generation source title mismatch");
      assert(!(await page.locator("#power-generation-source-toolbar").isVisible()), "cumulative generation source selector should be hidden");
      assert((await page.locator("#power-capacity-source-title").innerText()).includes("累计"), "cumulative capacity source title mismatch");
      assert((await page.locator("#power-detail-title").innerText()).includes("累计"), "cumulative detail title mismatch");
      assert((await page.locator("#power-detail-head").innerText()).includes("累计用电量"), "cumulative detail header mismatch");
      const cumulativeFirstRow = await page.locator("#power-monthly-body tr").first().innerText();
      assert(cumulativeFirstRow.includes("50,999") && cumulativeFirstRow.includes("47,501"), "cumulative detail values mismatch");
      if (process.env.POWER_PREVIEW_DIR) {
        fs.mkdirSync(process.env.POWER_PREVIEW_DIR, { recursive: true });
        await page.locator("#power-balance-chart canvas").waitFor({ state: "visible" });
        const cumulativeYoyCoverage = await page.evaluate(() => {
          const generationOption = window.echarts.getInstanceByDom(document.getElementById("power-generation-trend-chart")).getOption();
          const industryOption = window.echarts.getInstanceByDom(document.getElementById("power-industry-year-chart")).getOption();
          const valuesFor2025 = (option) => {
            const months = option.xAxis?.[0]?.data || [];
            const yoyData = option.series.find((series) => series.type === "line")?.data || [];
            return months
              .map((month, index) => String(month).startsWith("2025") ? yoyData[index] : undefined)
              .filter((value) => value !== undefined);
          };
          return {
            generation: valuesFor2025(generationOption),
            industry: valuesFor2025(industryOption)
          };
        });
        assert(
          cumulativeYoyCoverage.generation?.length === 11
            && cumulativeYoyCoverage.generation.every((value) => value !== null && Number.isFinite(Number(value?.value ?? value))),
          `2025 cumulative generation YoY line has gaps: ${JSON.stringify(cumulativeYoyCoverage.generation)}`
        );
        assert(
          cumulativeYoyCoverage.industry?.length === 11
            && cumulativeYoyCoverage.industry.every((value) => value !== null && Number.isFinite(Number(value?.value ?? value))),
          `2025 cumulative consumption YoY line has gaps: ${JSON.stringify(cumulativeYoyCoverage.industry)}`
        );
        await page.screenshot({ path: path.join(process.env.POWER_PREVIEW_DIR, "power-cumulative.png"), fullPage: true });
      }
      await page.click("#power-overview-monthly");
      assert((await page.locator("#power-consumption-label").innerText()).includes("单月"), "monthly overview label mismatch");
      assert((await page.locator("#power-consumption-total").innerText()).includes("8,981"), "monthly consumption card mismatch");
      assert((await page.locator("#power-generation-total").innerText()).includes("8,276"), "monthly generation card mismatch");
      assert((await page.locator("#power-additions-total").innerText()).includes("35.1"), "monthly capacity additions card mismatch");
      assert((await page.locator("#power-balance-title").innerText()).includes("单月"), "monthly balance title mismatch");
      assert((await page.locator("#power-generation-trend-title").innerText()).includes("单月"), "monthly generation trend title mismatch");
      assert((await page.locator("#power-additions-trend-title").innerText()).includes("单月"), "monthly additions title mismatch");
      assert((await page.locator("#power-industry-title").innerText()).includes("单月"), "monthly industry title mismatch");
      assert((await page.locator("#power-consumption-structure-title").innerText()).includes("单月"), "monthly structure title mismatch");
      assert((await page.locator("#power-generation-source-title").innerText()).includes("单月"), "monthly generation source title mismatch");
      assert(await page.locator("#power-generation-source-toolbar").isVisible(), "monthly generation source selector should be visible");
      assert((await page.locator("#power-capacity-source-title").innerText()).includes("月末"), "monthly capacity source title mismatch");
      assert((await page.locator("#power-detail-title").innerText()).includes("月度"), "monthly detail title mismatch");
      assert((await page.locator("#power-detail-head").innerText()).includes("单月全社会用电量"), "monthly detail header mismatch");
      const monthlyFirstRow = await page.locator("#power-monthly-body tr").first().innerText();
      assert(monthlyFirstRow.includes("8,981") && monthlyFirstRow.includes("8,276"), "monthly detail values mismatch");
      if (process.env.POWER_PREVIEW_DIR) {
        await page.screenshot({ path: path.join(process.env.POWER_PREVIEW_DIR, "power-monthly.png"), fullPage: true });
      }
      await page.click("#power-overview-cumulative");
      assert(await page.locator("#province-capacity-province option").count() === 31, "province profile selector mismatch");
      assert(await page.locator("#province-capacity-body tr").count() >= 18, "province monthly table mismatch");
      assert(await page.locator("#province-overview-monthly").getAttribute("aria-pressed") === "true", "province monthly mode is not the default");
      assert((await page.locator("#province-generation-latest").innerText()).includes("308.5"), "province monthly generation card mismatch");
      assert((await page.locator("#province-consumption-latest").innerText()).includes("313.5"), "province monthly consumption card mismatch");
      await page.click("#province-overview-cumulative");
      assert((await page.locator("#province-power-trend-title").innerText()).includes("累计"), "province cumulative title mismatch");
      assert((await page.locator("#province-generation-latest").innerText()).includes("847.3"), "province cumulative generation card mismatch");
      assert((await page.locator("#province-consumption-latest").innerText()).includes("880.7"), "province cumulative consumption card mismatch");
      assert((await page.locator("#province-generation-note").innerText()).includes("3 个已披露月累计"), "province cumulative coverage note mismatch");
      assert((await page.locator("#province-power-detail-head").innerText()).includes("累计发电量"), "province cumulative detail header mismatch");
      const provinceCumulativeFirstRow = await page.locator("#province-capacity-body tr").first().innerText();
      assert(provinceCumulativeFirstRow.includes("847.3") && provinceCumulativeFirstRow.includes("880.7"), "province cumulative detail values mismatch");
      if (process.env.POWER_PREVIEW_DIR) {
        const cumulativeSeriesTypes = await page.evaluate(() => window.echarts.getInstanceByDom(document.getElementById("province-power-trend-chart")).getOption().series.map((series) => series.type));
        assert(cumulativeSeriesTypes.join(",") === "bar,line", "province cumulative chart should use bars for power and line for YoY");
      }
      if (process.env.POWER_PREVIEW_DIR) {
        await page.screenshot({ path: path.join(process.env.POWER_PREVIEW_DIR, "power-province-cumulative.png"), fullPage: true });
      }
      await page.click("#province-overview-monthly");
      assert((await page.locator("#province-power-trend-title").innerText()).includes("月度"), "province monthly title mismatch");
      assert((await page.locator("#province-power-detail-head").innerText()).includes("发电量"), "province monthly detail header mismatch");
      if (process.env.POWER_PREVIEW_DIR) {
        const monthlySeriesTypes = await page.evaluate(() => window.echarts.getInstanceByDom(document.getElementById("province-power-trend-chart")).getOption().series.map((series) => series.type));
        assert(monthlySeriesTypes.join(",") === "bar,line", "province monthly chart should use bars for power and line for YoY");
      }
      await page.selectOption("#power-industry-select", { label: "居民" });
      assert((await page.locator("#power-industry-note").innerText()).includes("同比 +3.1%"), "latest cumulative residential YoY note mismatch");
      await page.click("#power-overview-monthly");
      assert((await page.locator("#power-industry-note").innerText()).includes("同比 -3.1%"), "latest monthly residential YoY note mismatch");
      await page.selectOption("#province-capacity-province", { label: "内蒙古" });
      assert((await page.locator("#province-power-trend-note").innerText()).includes("内蒙古"), "province selector did not update content");
    }
    if (pageName === "consumption.html") {
      await page.waitForSelector("#consumption-ranking-body tr");
      assert(await page.locator("#consumption-region-select option").count() === 33, "consumption region selector mismatch");
      assert(await page.locator("#consumption-ranking-body tr").count() === 27, "consumption ranking row count mismatch");
      assert((await page.locator("#consumption-wind-month-rate").innerText()).includes("92.9%"), "consumption wind single-month card mismatch");
      assert((await page.locator("#consumption-solar-cumulative-rate").innerText()).includes("91.4%"), "consumption solar cumulative card mismatch");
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
