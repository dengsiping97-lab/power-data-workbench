(function () {
  const data = window.WORKBENCH_DATA;
  const consumptionData = window.CONSUMPTION_DATA || null;
  if (!data) return;

  const fmt = (value, digits = 0) => {
    if (value === null || value === undefined || value === "") return "-";
    return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: digits });
  };

  const formatTimeLabel = (value) => {
    const text = String(value ?? "");
    const range = text.match(/^(\d{4})-(\d{2})~(\d{2})$/);
    if (range) return `${range[1]}${range[2]}~${range[1]}${range[3]}`;
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10).replace(/-/g, "");
    if (/^\d{4}-\d{2}$/.test(text)) return text.replace("-", "");
    return text;
  };

  const normalizeTimeText = (value) => String(value ?? "")
    .replace(/\b(\d{4})-(\d{2})~(\d{2})\b/g, "$1$2~$1$3")
    .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$1$2$3")
    .replace(/\b(\d{4})-(\d{2})\b/g, "$1$2");

  const pct = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    const number = Number(value);
    const sign = number > 0 ? "+" : "";
    return `${sign}${number.toFixed(1)}%`;
  };

  const changePct = (current, previous) => {
    if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
    return Number(((current / previous - 1) * 100).toFixed(1));
  };

  const isoWeekEndDate = (year, week) => {
    const jan4 = new Date(Date.UTC(Number(year), 0, 4));
    const jan4Day = jan4.getUTCDay() || 7;
    const weekOneMonday = new Date(jan4);
    weekOneMonday.setUTCDate(jan4.getUTCDate() - jan4Day + 1);
    const weekEnd = new Date(weekOneMonday);
    weekEnd.setUTCDate(weekOneMonday.getUTCDate() + (Number(week) - 1) * 7 + 6);
    return weekEnd.toISOString().slice(0, 10);
  };

  const weekEndDate = (row) => row?.weekEnd || isoWeekEndDate(row?.isoYear, row?.isoWeek);

  const formatWeekFreshness = (value, fallbackRow) => {
    const match = String(value || "").match(/^(\d{4})-W(\d{1,2})$/i);
    if (match) return `截至 ${isoWeekEndDate(match[1], match[2])}`;
    if (value) return value;
    return fallbackRow ? `截至 ${weekEndDate(fallbackRow)}` : "-";
  };

  const toPctNumber = (value) => {
    if (value === null || value === undefined || value === "" || value === "-") return null;
    const number = Number(String(value).replace("%", "").replace("+", "").trim());
    return Number.isFinite(number) ? number : null;
  };

  const colorizePercentMarkup = (text) => {
    const escaped = String(text ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
    return escaped.replace(/([+-]?\d+(?:\.\d+)?)%/g, (match, raw) => {
      const value = Number(raw);
      const className = value > 0 ? "pct-positive" : value < 0 ? "pct-negative" : "pct-neutral";
      return `<span class="${className}">${match}</span>`;
    });
  };

  const setText = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.innerHTML = colorizePercentMarkup(normalizeTimeText(text));
  };

  const installPercentColorizer = () => {
    const colorize = (node) => {
      if (!node) return;
      if (node.nodeType === 3) {
        const parent = node.parentElement;
        if (!parent || parent.closest(".pct-positive, .pct-negative, .pct-neutral")) return;
        const text = node.nodeValue || "";
        const pattern = /([+-]?\d+(?:\.\d+)?)%/g;
        if (!pattern.test(text)) return;
        pattern.lastIndex = 0;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match;
        while ((match = pattern.exec(text))) {
          if (match.index > lastIndex) fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));
          const span = document.createElement("span");
          const value = Number(match[1]);
          span.className = value > 0 ? "pct-positive" : value < 0 ? "pct-negative" : "pct-neutral";
          span.textContent = match[0];
          fragment.append(span);
          lastIndex = match.index + match[0].length;
        }
        if (lastIndex < text.length) fragment.append(document.createTextNode(text.slice(lastIndex)));
        parent.replaceChild(fragment, node);
        return;
      }
      if (node.nodeType !== 1 || node.matches("script, style, .pct-positive, .pct-negative, .pct-neutral")) return;
      [...node.childNodes].forEach(colorize);
    };
    colorize(document.body);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach(colorize));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  };

  const enhanceWideTables = () => {
    document.querySelectorAll("table").forEach((table) => {
      const columnCount = table.querySelectorAll("thead tr:first-child th").length;
      if (columnCount < 4) return;

      let wrapper = table.closest(".table-scroll");
      if (!wrapper) {
        wrapper = document.createElement("div");
        wrapper.className = "table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      wrapper.classList.add("mobile-data-table", "auto-scroll-table");
      wrapper.style.setProperty("--auto-table-width", `${Math.max(640, columnCount * 110)}px`);
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "可左右滑动查看的完整数据表格");
    });
  };

  const chartInstances = new Map();
  const pendingCharts = new Map();
  const chartColors = ["#334e68", "#c85c54", "#2f7e86", "#d49a3a", "#7c78a7"];

  const renderChart = (id, option) => {
    const node = document.getElementById(id);
    if (!node) return null;
    if (!window.echarts) {
      pendingCharts.set(id, option);
      node.innerHTML = '<div class="chart-fallback">图表组件加载失败，明细数据仍可在下方表格查看。</div>';
      node.innerHTML = '<div class="chart-fallback">图表组件加载中，明细数据仍可在下方表格查看。</div>';
      return null;
    }
    pendingCharts.delete(id);
    const chart = chartInstances.get(id) || window.echarts.init(node, null, { renderer: "canvas" });
    chartInstances.set(id, chart);
    chart.setOption({
      color: chartColors,
      animationDuration: 500,
      textStyle: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif' },
      tooltip: { ...tooltipStyle, trigger: "axis", axisPointer: { type: "line" } },
      ...option
    }, true);
    return chart;
  };

  const flushPendingCharts = () => {
    if (!window.echarts || !pendingCharts.size) return;
    [...pendingCharts.entries()].forEach(([id, option]) => renderChart(id, option));
  };

  const waitForEcharts = () => {
    window.addEventListener("echarts-ready", flushPendingCharts);
    if (window.echarts) {
      flushPendingCharts();
      return;
    }
    const retry = window.setInterval(() => {
      if (!window.echarts) return;
      window.clearInterval(retry);
      flushPendingCharts();
    }, 160);
    window.setTimeout(() => window.clearInterval(retry), 6000);
  };

  const axisStyle = {
    axisLine: { lineStyle: { color: "#d9e2e7" } },
    axisTick: { show: false },
    axisLabel: { color: "#74808a", fontSize: 11, formatter: formatTimeLabel },
    splitLine: { lineStyle: { color: "#e8eef1" } }
  };

  const tooltipStyle = {
    trigger: "axis",
    backgroundColor: "rgba(45, 29, 27, .96)",
    borderWidth: 0,
    textStyle: { color: "#fff", fontSize: 12 },
    padding: [10, 12]
  };

  const singleStackItemTooltip = (unit, digits = 1) => ({
    ...tooltipStyle,
    trigger: "item",
    triggerOn: "mousemove",
    axisPointer: { type: "none" },
    formatter: (item) => {
      const rawValue = item.value;
      const value = rawValue === null || rawValue === undefined
        ? "-"
        : Number(rawValue).toLocaleString("zh-CN", { maximumFractionDigits: digits });
      const suffix = rawValue === null || rawValue === undefined ? "" : ` ${unit}`;
      return [
        `<strong style="display:block;margin-bottom:8px;font-size:14px">${item.seriesName}</strong>`,
        `<span style="display:flex;align-items:center;gap:8px">${item.marker}<span>${item.name}</span><strong style="margin-left:8px;font-size:14px">${value}${suffix}</strong></span>`
      ].join("");
    }
  });

  const uniqueSorted = (rows, field) => [...new Set(rows.map((row) => row[field]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));

  const rangeOptions = [
    { value: "3", label: "近 3 个月" },
    { value: "6", label: "近 6 个月" },
    { value: "12", label: "近 1 年" },
    { value: "24", label: "近 2 年" }
  ];

  const filterRowsByMonths = (rows, field, months) => {
    if (!Array.isArray(rows) || !rows.length) return rows || [];
    const normalized = rows.map((row) => String(row[field] || "").slice(0, 10)).filter(Boolean).sort();
    const latest = new Date(`${normalized.at(-1)}T00:00:00Z`);
    if (Number.isNaN(latest.getTime())) return rows;
    const cutoff = new Date(latest);
    cutoff.setUTCMonth(cutoff.getUTCMonth() - Number(months));
    const cutoffText = cutoff.toISOString().slice(0, field === "month" ? 7 : 10);
    return rows.filter((row) => String(row[field] || "").slice(0, field === "month" ? 7 : 10) >= cutoffText);
  };

  const setupPageRange = (id, storageKey, mappings, defaultMonths = "12") => {
    const select = document.getElementById(id);
    if (!select) return;
    const selected = sessionStorage.getItem(storageKey) || defaultMonths;
    select.innerHTML = rangeOptions.map((option) => `<option value="${option.value}">${option.label}</option>`).join("");
    select.value = rangeOptions.some((option) => option.value === selected) ? selected : defaultMonths;
    mappings.forEach(({ key, field }) => {
      if (Array.isArray(data[key])) data[key] = filterRowsByMonths(data[key], field, select.value);
    });
    select.addEventListener("change", () => {
      sessionStorage.setItem(storageKey, select.value);
      location.reload();
    });
  };

  const setSelectOptions = (select, options, preferred) => {
    if (!select) return null;
    select.innerHTML = options.map((option) => `<option value="${option}">${option}</option>`).join("");
    const value = options.includes(preferred) ? preferred : options[0];
    select.value = value || "";
    return select.value;
  };

  const avg = (rows, field) => {
    const values = rows.map((row) => row[field]).filter((value) => value !== null && value !== undefined && value !== "");
    if (!values.length) return null;
    return values.reduce((sum, value) => sum + Number(value), 0) / values.length;
  };

  const riverSignal = (avg7d, qtd) => {
    if (avg7d === null || qtd === null || !qtd) return "-";
    const diff = (avg7d / qtd - 1) * 100;
    if (diff >= 10) return "边际改善";
    if (diff <= -10) return "边际回落";
    return "基本持平";
  };

  const buildRiverQtd = () => {
    if (!data.hydroQtdMetrics) return [];
    const groups = {};
    data.hydroQtdMetrics.forEach((row) => {
      if (!groups[row.river]) groups[row.river] = [];
      groups[row.river].push(row);
    });
    return Object.entries(groups).map(([river, rows]) => {
      const latest = avg(rows, "latestInflow");
      const avg7d = avg(rows, "avg7dInflow");
      const avg14d = avg(rows, "avg14dInflow");
      const qtd = avg(rows, "qtdInflow");
      return {
        river,
        stationCount: rows.length,
        latestInflow: latest,
        avg7dInflow: avg7d,
        avg14dInflow: avg14d,
        qtdInflow: qtd,
        signal: riverSignal(avg7d, qtd)
      };
    }).sort((a, b) => (b.qtdInflow || 0) - (a.qtdInflow || 0));
  };

  const buildHydroWeeklySignal = (release) => {
    const highlight = data.hydroInflowYoyHighlight;
    if (highlight) {
      return {
        headline: `${highlight.station}来水同比${pct(highlight.yoy)}`,
        detail: `${highlight.station}入库均值${fmt(highlight.currentInflow)}m³/s，去年同期${fmt(highlight.priorInflow)}m³/s；两期均${highlight.currentDays}/7天`,
        isStrictYoy: true,
      };
    }
    return null;
  };

  const renderDashboard = () => {
    if (!document.getElementById("metric-hydro-signal")) return;
    const latestWeek = data.hydroWeeklyLatest[0];
    const hydroRelease = data.hydroWeeklyRelease || null;
    const threeGorges = data.hydroWeeklyLatest.find((row) => row.station === "三峡") || latestWeek;
    const latestHour = data.hydroHourlyLatest[0];
    const latestSpot = data.spotWeeklyLatest?.[0];
    const latestProxy = data.proxyPurchaseLatest?.[0];
    const latestPower = data.powerConsumptionMonthly?.[0];
    const latestCapacity = data.installedCapacityMonthly?.[0];
    const hydroCount = data.hydroWeeklyLatest.length;
    const avgSpot = data.spotWeeklyLatest.reduce((sum, row) => sum + row.spotAvg, 0) / data.spotWeeklyLatest.length;
    const freshness = data.freshness || {};
    const latestPriceDate = freshness.dayAheadDaily || freshness.spotWeekly || (latestSpot ? weekEndDate(latestSpot) : "-");

    setText("metric-hydro-signal", isoWeekEndDate(latestWeek.isoYear, latestWeek.isoWeek));
    setText("metric-hydro-note", `${hydroCount} 个周度电站快照，${threeGorges.station}入库 ${fmt(threeGorges.inflow)} m3/s，同比 ${pct(threeGorges.inflowYoy)}`);
    if (hydroRelease) {
      const weeklySignal = buildHydroWeeklySignal(hydroRelease);
      const missing = hydroRelease.missingDates?.length
        ? `；缺 ${hydroRelease.missingDates.map((value) => value.slice(5)).join("、")}`
        : "";
      setText("metric-hydro-signal", weeklySignal?.headline || `W${hydroRelease.isoWeek} ${hydroRelease.status === "final" ? "完整" : "临时"}`);
      if (weeklySignal?.isStrictYoy) {
        setText("metric-hydro-note", `W${data.hydroInflowYoyHighlight.isoWeek} 同周同比；${weeklySignal.detail}`);
      } else {
      const coverage = hydroRelease.status === "final" && hydroRelease.daysCovered < hydroRelease.daysExpected
        ? `按 ${hydroRelease.daysCovered} 个有效日汇总`
        : `${hydroRelease.daysCovered}/${hydroRelease.daysExpected} 个观测日`;
      setText("metric-hydro-note", `W${hydroRelease.isoWeek} ${coverage}；${weeklySignal?.detail || `${hydroRelease.stationCount}站`}${missing}`);
      }
    }
    setText("metric-spot", `${fmt(avgSpot, 0)}`);
    setText("metric-spot-note", `最新电价数据截至 ${latestPriceDate}，单位元/MWh`);
    setText("metric-power", latestPower?.month || latestCapacity?.month || "月度");
    setText("metric-power-note", latestPower && latestCapacity ? `全国全社会用电 ${fmt(latestPower.total)} 亿kWh；装机 ${fmt(latestCapacity.total / 10000, 1)} 亿kW` : "全国用电、发电、装机结构联动");

    setText("freshness-snapshot", data.updatedAt);
    setText("freshness-hydro-week", data.updatedAt || formatWeekFreshness(freshness.hydroWeekly, latestWeek));
    if (hydroRelease) {
      setText("freshness-hydro-week", `W${hydroRelease.isoWeek} ${hydroRelease.status === "final" ? "完整" : "临时"}｜截至 ${hydroRelease.dataThroughTime.slice(0, 16)}`);
    }
    setText("freshness-hydro-hour", String(freshness.hydroHourly || latestHour.time || "").slice(0, 16));
    const weather = window.WEATHER_DATA;
    const weatherStatusLabel = weather?.weekStatus === "provisional"
      ? `临时值 ${weather.daysCovered}/${weather.daysExpected}天`
      : weather?.dataThroughStatus === "provisional"
        ? "完整周（数据成熟中）"
        : "完整周终值";
    const weatherFreshness = weather?.dataThrough
      ? `W${weather.isoWeek} 截至 ${weather.dataThrough}；${weatherStatusLabel}；完整周截至 ${weather.completeWeekEnd}`
      : weather?.weekEnd ? `完整周截至 ${weather.weekEnd}` : "-";
    setText("freshness-weather", weatherFreshness);
    const comparablePriceLabel = `${freshness.dayAheadDailyProvinceCount || data.dayAheadDailyLatest?.length || "-"}省至 ${String(latestPriceDate).slice(5)}`;
    const additionalPriceLabel = freshness.dayAheadAdditional && freshness.dayAheadAdditional > latestPriceDate
      ? `｜局部至 ${String(freshness.dayAheadAdditional).slice(5)}`
      : "";
    setText("freshness-spot", `${comparablePriceLabel}${additionalPriceLabel}`);
    const proxyCoverage = freshness.proxyMonthlyProvinceCount ? `${freshness.proxyMonthlyProvinceCount}省` : "";
    setText("freshness-proxy", `${freshness.proxyMonthly || latestProxy?.month || "-"}（${proxyCoverage}最新披露）`);
    const latestConsumption = consumptionData?.nationalUtilization
      ? [...consumptionData.nationalUtilization].reverse().find((row) => row.windCumulativeRate !== null && row.solarCumulativeRate !== null)
      : null;
    setText("freshness-consumption", consumptionData?.freshness?.cumulativeRate || "-");
    setText("metric-consumption", latestConsumption
      ? `风 ${fmt(latestConsumption.windCumulativeRate, 1)}% · 光 ${fmt(latestConsumption.solarCumulativeRate, 1)}%`
      : "月度");
    setText("metric-consumption-note", latestConsumption
      ? `${latestConsumption.month} ${latestConsumption.scope || "原来源口径"}累计利用率`
      : "全国与省级风光利用率");

    const riverQtd = buildRiverQtd();
    const strongestRiver = [...riverQtd]
      .filter((row) => row.qtdInflow && row.avg7dInflow)
      .sort((a, b) => (b.avg7dInflow / b.qtdInflow) - (a.avg7dInflow / a.qtdInflow))[0];
    const goodHydroStations = data.hydroWeeklyLatest
      .filter((row) => Number(row.inflowYoy) > 0 && Number(row.inflow) > 0)
      .sort((a, b) => Number(b.inflowYoy) - Number(a.inflowYoy))
      .slice(0, 3);
    const benchmarkValues = data.spotWeeklyLatest
      .map((row) => Number(row.coalBenchmark))
      .filter(Number.isFinite);
    const avgBenchmark = benchmarkValues.length
      ? benchmarkValues.reduce((sum, value) => sum + value, 0) / benchmarkValues.length
      : null;
    const spotSpread = avgBenchmark ? avgSpot - avgBenchmark : null;
    const inflowHighlight = data.hydroInflowYoyHighlight;
    const hydroWeekEnd = isoWeekEndDate(latestWeek.isoYear, latestWeek.isoWeek);
    const hydroWeekIsStale = hydroWeekEnd < data.updatedAt;
    const hydroPhrase = inflowHighlight
      ? `${inflowHighlight.station}W${inflowHighlight.isoWeek}来水同比${pct(inflowHighlight.yoy)}（两期均${inflowHighlight.currentDays}/7天）`
      : hydroWeekIsStale
        ? `公司水电最新完整周截至 ${hydroWeekEnd}；小时水情截至 ${freshness.hydroHourly || latestHour.time}`
        : goodHydroStations.length
          ? `${goodHydroStations.slice(0, 2).map((row) => row.station).join("、")}来水同比改善`
          : "重点流域同周同比样本不足";
    const dayAheadWeeks = [...new Set((data.dayAheadWeeklyHistory || []).map((row) => row.weekStart))].sort().reverse();
    const latestDayAheadWeek = dayAheadWeeks[0];
    const previousDayAheadWeek = dayAheadWeeks[1];
    const latestDayAheadRows = (data.dayAheadWeeklyHistory || []).filter((row) => row.weekStart === latestDayAheadWeek);
    const previousDayAheadMap = new Map(
      (data.dayAheadWeeklyHistory || [])
        .filter((row) => row.weekStart === previousDayAheadWeek)
        .map((row) => [row.province, row])
    );
    const comparableDayAheadRows = latestDayAheadRows.filter((row) => previousDayAheadMap.has(row.province));
    const latestDayAheadAvg = comparableDayAheadRows.length
      ? comparableDayAheadRows.reduce((sum, row) => sum + Number(row.dayAheadAvg), 0) / comparableDayAheadRows.length
      : null;
    const previousDayAheadAvg = comparableDayAheadRows.length
      ? comparableDayAheadRows.reduce((sum, row) => sum + Number(previousDayAheadMap.get(row.province).dayAheadAvg), 0) / comparableDayAheadRows.length
      : null;
    const dayAheadWow = latestDayAheadAvg !== null && previousDayAheadAvg
      ? (latestDayAheadAvg / previousDayAheadAvg - 1) * 100
      : null;
    const dayAheadLeaders = [...latestDayAheadRows]
      .sort((a, b) => Number(b.dayAheadAvg) - Number(a.dayAheadAvg))
      .slice(0, 3);
    const dayAheadDayCounts = latestDayAheadRows.map((row) => Number(row.nDays)).filter(Number.isFinite);
    const dayAheadMinDays = dayAheadDayCounts.length ? Math.min(...dayAheadDayCounts) : null;
    const dayAheadMaxDays = dayAheadDayCounts.length ? Math.max(...dayAheadDayCounts) : null;
    const dayAheadDirection = dayAheadWow === null ? "等待完整数据" : dayAheadWow >= 0 ? "小幅上行" : "有所回落";
    const dayAheadPhrase = dayAheadLeaders.length
      ? `${dayAheadMinDays < 7 ? `截至 ${latestPriceDate} 的日前部分样本` : "完整周日前电价"}${dayAheadDirection}，${dayAheadLeaders.map((row) => row.province).join("、")}居前`
      : "日前电价暂无本周数据";
    const capacityDemandGap = latestPower && latestCapacity
      ? Number(latestCapacity.totalYoy || 0) - Number(latestPower.totalYoy || 0)
      : null;
    const powerPhrase = capacityDemandGap === null
      ? "供需数据等待补充"
      : capacityDemandGap > 0
        ? "装机增速仍快于用电，供需总体偏松"
        : "用电增速快于装机，供需边际收紧";
    const hydroEdge = Number.isFinite(Number(inflowHighlight?.yoy)) ? Number(inflowHighlight.yoy) : null;
    const weatherRows = weather?.rows || [];
    const hottestWeatherRows = [...weatherRows]
      .filter((row) => Number.isFinite(Number(row.temperature_yoy_c)) && Number(row.temperature_yoy_c) > 0)
      .sort((a, b) => Number(b.temperature_yoy_c) - Number(a.temperature_yoy_c))
      .slice(0, 2);
    const coolestWeatherRow = [...weatherRows]
      .filter((row) => Number.isFinite(Number(row.temperature_yoy_c)) && Number(row.temperature_yoy_c) < 0)
      .sort((a, b) => Number(a.temperature_yoy_c) - Number(b.temperature_yoy_c))[0];
    const priceBrief = dayAheadWow === null
      ? "日前电价方向等待更多样本"
      : `日前电价部分样本周环比${dayAheadWow >= 0 ? "上涨" : "回落"}${fmt(Math.abs(dayAheadWow), 1)}%`;
    const previousCapacity = data.installedCapacityMonthly?.[1];
    const capacityYoyChange = latestCapacity && previousCapacity
      ? Number(latestCapacity.totalYoy) - Number(previousCapacity.totalYoy)
      : null;
    const capacityMomentumBrief = latestCapacity && capacityYoyChange !== null
      ? `${String(latestCapacity.month).slice(5)}月总装机同比增速${capacityYoyChange <= 0 ? "降至" : "升至"}${fmt(latestCapacity.totalYoy, 1)}%，较上月${capacityYoyChange <= 0 ? "回落" : "提高"}${fmt(Math.abs(capacityYoyChange), 1)}pct`
      : "月度装机增速变化等待补充";
    const weatherBrief = hottestWeatherRows.length && coolestWeatherRow
      ? `本周气温区域分化：${hottestWeatherRows.map((row) => row.province).join("、")}同比偏热${hottestWeatherRows.map((row) => `${fmt(row.temperature_yoy_c, 1)}°C`).join("、")}，${coolestWeatherRow.province}偏凉${fmt(Math.abs(Number(coolestWeatherRow.temperature_yoy_c)), 1)}°C`
      : "本周气温区域变化等待更多样本";
    const positiveHydroByBasin = Object.values(
      data.hydroWeeklyLatest.reduce((groups, row) => {
        const yoy = Number(row.inflowYoy);
        const basin = row.basin || row.river;
        if (!basin || !Number.isFinite(yoy) || yoy <= 0) return groups;
        if (!groups[basin]) groups[basin] = { basin, rows: [] };
        groups[basin].rows.push({ ...row, yoy });
        return groups;
      }, {})
    ).sort((a, b) => {
      if (b.rows.length !== a.rows.length) return b.rows.length - a.rows.length;
      const avgA = a.rows.reduce((sum, row) => sum + row.yoy, 0) / a.rows.length;
      const avgB = b.rows.reduce((sum, row) => sum + row.yoy, 0) / b.rows.length;
      return avgB - avgA;
    })[0];
    const hydroBriefRows = positiveHydroByBasin?.rows.slice(0, 3) || [];
    const regionalPriceYoyRows = data.regionalPriceYoyLatest || [];
    const positiveCoastalPriceRows = regionalPriceYoyRows.filter(
      (row) => ["山东", "广东", "江苏", "浙江", "上海", "福建"].includes(row.province) && Number(row.dayAheadYoy) > 0
    );
    const capacityHeadline = latestCapacity && capacityYoyChange < 0 ? "6月装机增速回落" : "月度装机增速出现变化";
    const weatherHeadline = hottestWeatherRows.some((row) => row.province === "四川") && hottestWeatherRows.some((row) => row.province === "重庆")
      ? "本周西南偏热"
      : "本周气温区域分化";
    const priceHeadline = positiveCoastalPriceRows.length >= 2 ? "东部沿海电价同比上涨" : "区域电价同比出现分化";
    const hydroCompanyLatest = data.hydroCompanyWeeklyLatest || [];
    const guiguanWeekly = hydroCompanyLatest.find((row) => row.company === "桂冠电力");
    const changjiangWeekly = hydroCompanyLatest.find((row) => row.company === "长江电力");
    const sparseHydroCompanies = hydroCompanyLatest.filter((row) => row.power != null && Number(row.days) <= 2);
    const missingHydroCompanies = hydroCompanyLatest.filter((row) => row.power == null);
    const hydroHeadline = inflowHighlight
      ? `${inflowHighlight.station}来水同比高增`
      : guiguanWeekly?.week === freshness.hydroCompanyWeekly && Number(guiguanWeekly.yoy) > 0
      ? "桂冠水电周度同比高增"
      : positiveHydroByBasin?.basin === "大渡河" ? "四川来水同比大增" : "重点流域来水同比改善";
    setText(
      "weekly-brief-title",
      `${capacityHeadline}，${weatherHeadline}，${priceHeadline}，${hydroHeadline}。`
    );
    setText("watch-power-title", capacityHeadline);
    setText("watch-power", latestCapacity && previousCapacity
      ? `总装机同比 ${pct(latestCapacity.totalYoy)}，较上月回落 ${fmt(Math.abs(capacityYoyChange), 1)}pct；风电同比 ${pct(latestCapacity.windYoy)}，光伏同比 ${pct(latestCapacity.solarYoy)}。`
      : capacityMomentumBrief);
    setText("watch-weather-title", weatherHeadline);
    setText("watch-weather", weatherBrief.replace(/^本周气温区域分化：/, "") + "。");
    setText("watch-price-title", priceHeadline);
    setText("watch-price", regionalPriceYoyRows.length
      ? `最新完整周可比日前样本：${regionalPriceYoyRows.map((row) => `${row.province} ${pct(row.dayAheadYoy)}`).join("、")}；同比样本仅 ${regionalPriceYoyRows.length} 省。当前周 ${latestDayAheadRows.length} 省日前部分样本环比${dayAheadWow >= 0 ? "上涨" : "回落"} ${fmt(Math.abs(dayAheadWow), 1)}%。`
      : "严格同比样本等待补充。");
    setText("watch-hydro-title", hydroHeadline);
    const companyHydroDetail = guiguanWeekly && changjiangWeekly
      ? `${guiguanWeekly.week}桂冠${fmt(guiguanWeekly.power, 2)}亿kWh、同比${pct(guiguanWeekly.yoy)}；长电${fmt(changjiangWeekly.power, 2)}亿kWh、同比${pct(changjiangWeekly.yoy)}`
      : "本周公司水电数据等待补充";
    const sparseDetail = sparseHydroCompanies.length
      ? `；${sparseHydroCompanies.map((row) => row.company).join("、")}仅${Math.min(...sparseHydroCompanies.map((row) => Number(row.days)))}个有效日，不作完整趋势判断`
      : "";
    const missingDetail = missingHydroCompanies.length
      ? `；${missingHydroCompanies.map((row) => row.company.replace("（水电）", "")).join("、")}暂无本周数据`
      : "";
    const inflowYoyDetail = inflowHighlight
      ? `W${inflowHighlight.isoWeek}${inflowHighlight.station}入库均值${fmt(inflowHighlight.currentInflow)}m³/s、同比${pct(inflowHighlight.yoy)}（两期均${inflowHighlight.currentDays}/7天）；`
      : "";
    setText("watch-hydro", `${inflowYoyDetail}${companyHydroDetail}${sparseDetail}${missingDetail}。`);

    const demandEdge = latestPower?.totalYoy === null || latestPower?.totalYoy === undefined
      ? null
      : Number(latestPower.totalYoy);
    const temperatureRows = [
      {
        name: "用电需求",
        raw: demandEdge === null ? "-" : pct(demandEdge),
        status: demandEdge === null ? "等待数据" : demandEdge >= 5 ? "需求偏强" : demandEdge <= 0 ? "需求偏弱" : "需求平稳",
        tone: demandEdge === null ? "neutral" : demandEdge >= 5 ? "tight" : demandEdge <= 0 ? "loose" : "neutral",
        detail: latestPower ? `${latestPower.month} 全社会用电同比` : "暂无最新用电数据"
      },
      {
        name: "新增供给",
        raw: capacityDemandGap === null ? "-" : `${capacityDemandGap >= 0 ? "装机快" : "用电快"} ${Math.abs(capacityDemandGap).toFixed(1)} pct`,
        status: capacityDemandGap >= 2 ? "供给宽松" : capacityDemandGap <= -2 ? "供给偏紧" : "供需同步",
        tone: capacityDemandGap >= 2 ? "loose" : capacityDemandGap <= -2 ? "tight" : "neutral",
        detail: "装机增速与用电增速之差"
      },
      {
        name: "现货价格",
        raw: spotSpread === null ? "-" : `${spotSpread >= 0 ? "+" : ""}${fmt(spotSpread, 0)} 元/MWh`,
        status: spotSpread === null ? "等待数据" : spotSpread >= 20 ? "价格偏强" : spotSpread <= -20 ? "价格偏弱" : "价格平稳",
        tone: spotSpread === null ? "neutral" : spotSpread >= 20 ? "tight" : spotSpread <= -20 ? "loose" : "neutral",
        detail: "样本省份现货均价较煤电基准"
      },
      {
        name: "水电供给",
        raw: hydroEdge === null ? "-" : `${hydroEdge >= 0 ? "+" : ""}${hydroEdge.toFixed(1)}%`,
        status: hydroEdge === null ? "等待数据" : hydroEdge >= 5 ? "来水改善" : hydroEdge <= -5 ? "来水偏弱" : "来水持平",
        tone: hydroEdge === null ? "neutral" : hydroEdge >= 5 ? "loose" : hydroEdge <= -5 ? "tight" : "neutral",
        detail: inflowHighlight
          ? `${inflowHighlight.station}W${inflowHighlight.isoWeek}同周同比；本期与去年同期均${inflowHighlight.currentDays}/7天`
          : "重点电站同周同比样本不足"
      }
    ];
    const tightSignals = temperatureRows.filter((row) => row.tone === "tight");
    const looseSignals = temperatureRows.filter((row) => row.tone === "loose");
    const temperatureSignal = tightSignals.length && looseSignals.length
      ? "信号分化"
      : tightSignals.length >= 2
        ? "供需偏紧"
        : looseSignals.length >= 2
          ? "供需偏松"
          : "总体均衡";
    const temperatureSummary = tightSignals.length && looseSignals.length
      ? `${tightSignals.map((row) => row.name).join("、")}偏紧；${looseSignals.map((row) => row.name).join("、")}偏松。`
      : tightSignals.length
        ? `偏紧信号主要来自${tightSignals.map((row) => row.name).join("、")}。`
        : looseSignals.length
          ? `偏松信号主要来自${looseSignals.map((row) => row.name).join("、")}。`
          : "四项指标暂未形成一致方向。";
    setText("metric-power", capacityDemandGap === null ? "月度" : `${capacityDemandGap >= 0 ? "装机快" : "用电快"}${Math.abs(capacityDemandGap).toFixed(1)}pct`);
    setText("metric-power-note", latestPower && latestCapacity
      ? `${latestPower.month} 用电同比 ${pct(latestPower.totalYoy)}，装机同比 ${pct(latestCapacity.totalYoy)}`
      : "装机增速与用电增速差、偏紧省份");

    const temperatureBoard = document.getElementById("home-temperature-chart");
    if (temperatureBoard) {
      temperatureBoard.innerHTML = `
        <div class="signal-overview">
          <span>综合判断</span>
          <strong>${temperatureSignal}</strong>
          <p>${temperatureSummary}</p>
        </div>
        <div class="home-signal-list">
          ${temperatureRows.map((row) => `
            <article class="home-signal-item">
              <div class="home-signal-item-head">
                <span>${row.name}</span>
                <em class="signal-status ${row.tone}">${row.status}</em>
              </div>
              <strong>${row.raw}</strong>
              <p>${row.detail}</p>
            </article>
          `).join("")}
        </div>
      `;
    }

    const eventList = document.getElementById("home-event-list");
    if (eventList) {
      const rows = (data.eventsCalendar || []).slice(0, 5);
      eventList.innerHTML = rows.length ? rows.map((event) => `
        <article class="event-item">
          <span>${event.date}</span>
          <div>
            <strong>${event.type}｜${event.title}</strong>
            <p>${event.note}</p>
          </div>
        </article>
      `).join("") : '<div class="event-item"><span>-</span><strong>暂无未来 30 天事件</strong></div>';
    }
  };

  const renderDataCatalog = () => {
    if (!document.getElementById("p0-dataset-body")) return;
    const p0Datasets = [...data.datasets.p0, ...(consumptionData?.datasets || [])];
    setText("summary-p0-count", `${p0Datasets.length}`);
    setText("summary-p1-count", `${data.datasets.p1.length}`);
    setText("summary-updated", data.updatedAt);

    const p0Body = document.getElementById("p0-dataset-body");
    if (p0Body) {
      p0Body.innerHTML = p0Datasets.map((row) => `
        <tr>
          <td>${row.module}</td>
          <td><code>${row.name}</code></td>
          <td>${row.grain}</td>
          <td>${row.status}</td>
        </tr>
      `).join("");
    }
  };

  const renderHydroPage = () => {
    if (!document.getElementById("hydro-page-week")) return;
    const latestWeek = data.hydroWeeklyLatest[0];
    const latestHour = data.hydroHourlyLatest[0];
    const release = data.hydroWeeklyRelease || null;
    const releaseRows = release?.rows || [];
    const threeGorges = data.hydroWeeklyLatest.find((row) => row.station === "三峡") || latestWeek;
    const riverQtd = buildRiverQtd();
    const focusQtd = riverQtd.find((row) => row.river === "雅砻江") || riverQtd.find((row) => row.river === "大渡河") || riverQtd[0];
    const inflowHighlight = data.hydroInflowYoyHighlight || null;

    setText("hydro-page-week", weekEndDate(latestWeek));
    setText("hydro-page-week-note", `三峡入库 ${fmt(threeGorges.inflow)} m3/s，同比 ${pct(threeGorges.inflowYoy)}，周度样本 ${data.hydroWeeklyLatest.length} 个`);
    if (release) {
      const weeklySignal = buildHydroWeeklySignal(release);
      const releaseWeek = `W${release.isoWeek}`;
      const releaseStatus = release.status === "final" ? "完整" : "临时";
      const missing = release.missingDates?.length
        ? `；缺 ${release.missingDates.map((value) => value.slice(5)).join("、")}`
        : "";
      setText("hydro-page-week", weeklySignal?.headline || `${releaseWeek} ${releaseStatus}`);
      setText("hydro-page-week-note", weeklySignal?.isStrictYoy
        ? `${releaseWeek} 同周同比；${weeklySignal.detail}`
        : `${releaseWeek} ${release.status === "final" && release.daysCovered < release.daysExpected ? `按 ${release.daysCovered} 个有效日汇总` : `${release.daysCovered}/${release.daysExpected} 个观测日`}；${weeklySignal?.detail || `${release.stationCount}站`}${missing}`
      );
    }
    setText("hydro-page-hour", latestHour.time.slice(5));
    setText("hydro-page-hour-note", `${latestHour.river} ${latestHour.station} 入库 ${fmt(latestHour.inflow)} m3/s`);
    if (inflowHighlight) {
      setText("hydro-page-qtd", `${inflowHighlight.station} ${pct(inflowHighlight.yoy)}`);
      setText("hydro-page-qtd-note", `W${inflowHighlight.isoWeek}同周同比；${fmt(inflowHighlight.currentInflow)} vs ${fmt(inflowHighlight.priorInflow)} m³/s；两期均${inflowHighlight.currentDays}/7天`);
    }

    const freshness = data.freshness || {};
    setText("hydro-freshness-snapshot", data.updatedAt);
    setText("hydro-freshness-week", formatWeekFreshness(freshness.hydroWeekly, latestWeek));
    if (release) {
      const releaseStatus = release.status === "final" ? "完整" : "临时";
      setText("hydro-freshness-latest", `W${release.isoWeek} ${releaseStatus}｜截至 ${release.dataThroughTime.slice(5)}`);
      const completeSample = data.hydroWeeklyCompleteSample;
      if (completeSample) {
        setText("hydro-freshness-week", `W${completeSample.isoWeek}｜截至 ${completeSample.weekEnd.slice(5)}｜${completeSample.stationCount}站`);
      }
    }
    setText("hydro-freshness-hour", freshness.hydroHourly || latestHour.time);

    const historyRows = data.hydroWeeklyHistory || [];
    const trendSelect = document.getElementById("hydro-trend-station");
    const trendStations = [...new Set([
      ...uniqueSorted(releaseRows, "station"),
      ...uniqueSorted(historyRows, "station")
    ])];
    const renderTrendChart = (station) => {
      let rows = historyRows
        .filter((row) => row.station === station)
        .sort((a, b) => String(a.weekStart).localeCompare(String(b.weekStart)));
      const releaseRow = releaseRows.find((row) => row.station === station);
      if (releaseRow && !rows.some((row) => row.weekStart === releaseRow.weekStart)) {
        rows = [...rows, releaseRow].sort((a, b) => String(a.weekStart).localeCompare(String(b.weekStart)));
      }
      const inflowByWeek = new Map(rows.map((row) => [`${row.isoYear}-${row.isoWeek}`, row.inflow]));
      const inflowYoyRaw = rows.map((row) => {
        if (row.inflowYoy !== null && row.inflowYoy !== undefined) return Number(row.inflowYoy);
        const priorInflow = inflowByWeek.get(`${row.isoYear - 1}-${row.isoWeek}`);
        if (row.inflow === null || row.inflow === undefined || Number(row.inflow) <= 0 || priorInflow === null || priorInflow === undefined || Number(priorInflow) <= 0) return null;
        return Number((((Number(row.inflow) / Number(priorInflow)) - 1) * 100).toFixed(1));
      });
      const validYoy = inflowYoyRaw.filter((value) => value !== null);
      const yoyAxisMax = Math.min(300, Math.max(50, Math.ceil((Math.max(...validYoy.map((value) => Math.abs(value)), 50) * 1.1) / 25) * 25));
      const inflowYoy = inflowYoyRaw.map((rawValue) => {
        if (rawValue === null) return null;
        const clippedValue = Math.max(-yoyAxisMax, Math.min(yoyAxisMax, rawValue));
        return { value: clippedValue, rawValue, clipped: clippedValue !== rawValue };
      });
      const provisionalValue = (value, row) => row.provisional || row.coverageGap
        ? {
            value,
            provisional: true,
            coverageGap: Boolean(row.coverageGap),
            symbol: "emptyCircle",
            symbolSize: 9,
            itemStyle: { color: "#ffffff", borderColor: "#445c78", borderWidth: 2 }
          }
        : value;
      renderChart("hydro-trend-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || items[0]?.name || ""];
            const tooltipRow = rows[items[0]?.dataIndex];
            if (tooltipRow?.provisional || tooltipRow?.coverageGap) {
              const missing = tooltipRow.missingDates?.length
                ? `；缺 ${tooltipRow.missingDates.map((value) => value.slice(5)).join("、")}`
                : "";
              lines.push(`${tooltipRow.provisional ? "临时值" : "周度口径"}：截至 ${tooltipRow.dataThroughTime.slice(5)}；${tooltipRow.daysCovered}/${tooltipRow.daysExpected} 个观测日${missing}`);
            }
            items.forEach((item) => {
              const isYoy = item.seriesName === "入库同比";
              const rawValue = isYoy && item.data && typeof item.data === "object" ? item.data.rawValue : item.value;
              const display = rawValue === null || rawValue === undefined
                ? "-"
                : (isYoy ? pct(rawValue) : `${fmt(rawValue)} m3/s`);
              lines.push(`${item.marker}${item.seriesName}：${display}`);
            });
            return lines.join("<br>");
          }
        },
        legend: { top: 12, right: 22, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 62, right: 68, top: 58, bottom: 72 },
        xAxis: { type: "category", boundaryGap: false, data: rows.map((row) => row.weekStart), ...axisStyle },
        yAxis: [
          { type: "value", name: "m3/s", nameTextStyle: { color: "#74808a" }, ...axisStyle },
          { type: "value", name: "同比", position: "right", min: -yoyAxisMax, max: yoyAxisMax, nameTextStyle: { color: "#c85c54" }, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
        ],
        dataZoom: [
          { type: "inside", start: 0, end: 100 },
          { type: "slider", start: 0, end: 100, height: 18, bottom: 18, borderColor: "#d9e2e7", fillerColor: "rgba(96,125,152,.16)" }
        ],
        series: [
          { name: "入库", type: "line", smooth: true, showSymbol: rows.some((row) => row.provisional || row.coverageGap), symbolSize: (value, params) => params.data?.provisional || params.data?.coverageGap ? 9 : 0, data: rows.map((row) => provisionalValue(row.inflow, row)), lineStyle: { width: 2.5 }, areaStyle: { opacity: .08 }, tooltip: { valueFormatter: (value) => `${fmt(value)} m3/s` } },
          { name: "出库", type: "line", smooth: true, showSymbol: rows.some((row) => row.provisional || row.coverageGap), symbolSize: (value, params) => params.data?.provisional || params.data?.coverageGap ? 9 : 0, data: rows.map((row) => provisionalValue(row.outflow, row)), lineStyle: { width: 1.5, type: "dashed" }, tooltip: { valueFormatter: (value) => `${fmt(value)} m3/s` } },
          { name: "入库同比", type: "line", yAxisIndex: 1, smooth: true, showSymbol: true, symbol: "circle", symbolSize: (value, params) => params.data?.clipped ? 8 : 0, connectNulls: false, data: inflowYoy, itemStyle: { color: "#c85c54" }, lineStyle: { color: "#c85c54", width: 1.8 }, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "rgba(197,166,111,.35)", type: "dashed" }, data: [{ yAxis: 0 }] } }
        ]
      });
    };
    if (trendSelect && trendStations.length) {
      const preferredTrend = trendStations.includes("三峡") ? "三峡"
        : releaseRows.find((row) => row.station === "二滩")?.station
        || releaseRows[0]?.station
        || trendStations[0];
      setSelectOptions(trendSelect, trendStations, preferredTrend);
      trendSelect.addEventListener("change", () => renderTrendChart(trendSelect.value));
      renderTrendChart(preferredTrend);
    }

    const riverChartRows = riverQtd.slice(0, 8);
    renderChart("hydro-river-chart", {
      tooltip: { ...tooltipStyle, valueFormatter: (value) => `${fmt(value)} m3/s` },
      legend: { top: 10, right: 16, textStyle: { color: "#74808a", fontSize: 10 } },
      grid: { left: 46, right: 18, top: 52, bottom: 48 },
      xAxis: { type: "category", data: riverChartRows.map((row) => row.river), ...axisStyle, axisLabel: { ...axisStyle.axisLabel, rotate: 26 } },
      yAxis: { type: "value", ...axisStyle },
      series: [
        { name: "近7日", type: "bar", barMaxWidth: 16, data: riverChartRows.map((row) => row.avg7dInflow), itemStyle: { borderRadius: [4, 4, 0, 0] } },
        { name: "近14日", type: "bar", barMaxWidth: 16, data: riverChartRows.map((row) => row.avg14dInflow), itemStyle: { borderRadius: [4, 4, 0, 0] } },
        { name: "QTD", type: "line", smooth: true, symbolSize: 6, data: riverChartRows.map((row) => row.qtdInflow) }
      ]
    });

    const renderHydroStationChart = (river) => {
      const rows = (data.hydroQtdMetrics || [])
        .filter((row) => !river || row.river === river)
        .sort((a, b) => (b.qtdInflow || 0) - (a.qtdInflow || 0))
        .slice(0, 10)
        .reverse();
      const delta = rows.map((row) => {
        if (row.avg7dInflow == null || row.qtdInflow == null || row.qtdInflow === 0) return null;
        return ((row.avg7dInflow - row.qtdInflow) / row.qtdInflow) * 100;
      });
      renderChart("hydro-station-chart", {
        tooltip: {
          ...tooltipStyle,
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: (params) => {
            const row = rows[params[0]?.dataIndex] || {};
            const diff = delta[params[0]?.dataIndex];
            return [
              `<strong>${row.station || ""}</strong>`,
              `近7日：${fmt(row.avg7dInflow)} m3/s`,
              `近14日：${fmt(row.avg14dInflow)} m3/s`,
              `QTD：${fmt(row.qtdInflow)} m3/s`,
              `较QTD：${diff == null ? "-" : pct(diff)}`
            ].join("<br>");
          }
        },
        legend: { top: 10, right: 16, textStyle: { color: "#74808a", fontSize: 10 } },
        grid: { left: 18, right: 42, top: 52, bottom: 28, containLabel: true },
        xAxis: { type: "value", ...axisStyle },
        yAxis: { type: "category", data: rows.map((row) => row.station), ...axisStyle },
        series: [
          { name: "近7日", type: "bar", barMaxWidth: 10, data: rows.map((row) => row.avg7dInflow), itemStyle: { borderRadius: [0, 4, 4, 0] } },
          { name: "近14日", type: "bar", barMaxWidth: 10, data: rows.map((row) => row.avg14dInflow), itemStyle: { borderRadius: [0, 4, 4, 0] } },
          { name: "QTD", type: "scatter", symbol: "diamond", symbolSize: 9, data: rows.map((row, index) => [row.qtdInflow, index]) },
          {
            name: "近7日较QTD",
            type: "scatter",
            symbolSize: 0,
            data: rows.map((row, index) => [Math.max(row.avg7dInflow || 0, row.avg14dInflow || 0, row.qtdInflow || 0), index]),
            label: {
              show: true,
              position: "right",
              color: "#74808a",
              fontSize: 10,
              formatter: (params) => delta[params.dataIndex] == null ? "" : pct(delta[params.dataIndex])
            },
            tooltip: { show: false }
          }
        ]
      });
    };
    renderHydroStationChart(null);

    const companyGeneration = [
      {
        name: "长江电力", unit: "亿kWh", confidence: "公告值", mae: "原前瞻高估 3.0%", range: "公告 709.19",
        insight: "2026Q2 公司总发电量已公告为 709.19 亿kWh，同比 +2.82%；原前瞻 730.7 亿kWh已替换为公告真值。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2"],
        values: [576.79, 689.77, 1084.70, 720.68, 618.25, 709.19],
        lastValueType: "公告实际"
      },
      {
        name: "国投/川投·雅砻江", unit: "亿kWh", confidence: "较高", mae: "3.2%", range: "141–151",
        insight: "雅砻江延续偏枯，国投并表水电与川投投资收益均承压。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2E"],
        values: [232.37, 197.63, 283.09, 158.43, 209.29, 145.90],
        lastValueType: "测算值"
      },
      {
        name: "国电电力·大渡河", unit: "亿kWh", confidence: "较高", mae: "3.8%", range: "106–114",
        insight: "大渡河三站同窗出力偏弱，Q2 售电量预计同比约 -12%。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2E"],
        values: [56.51, 125.45, 184.99, 84.49, 62.13, 110.00],
        lastValueType: "测算值"
      },
      {
        name: "桂冠电力", unit: "亿kWh", confidence: "公告值", mae: "事前模型低估 3.2%", range: "公告 113.75",
        insight: "2026Q2 水电发电量已公告为 113.75 亿kWh，同比约 +57.8%；原事前模型 110.1 亿kWh。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2"],
        values: [63.15, 72.07, 146.35, 134.11, 99.52, 113.75],
        lastValueType: "公告实际"
      },
      {
        name: "黔源电力", unit: "亿kWh", confidence: "公告值", mae: "代理前瞻高估 4.8%", range: "公告约 24.27",
        insight: "2026H1 发电量已公告 40.36 亿kWh，由 Q1 16.08 亿kWh推算 Q2 约 24.27 亿kWh，落在原 24–27 亿kWh区间下沿。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2"],
        values: [13.63, 15.19, 44.93, 40.78, 16.08, 24.27],
        lastValueType: "公告实际"
      },
      {
        name: "湖北能源", unit: "亿kWh", confidence: "公告值", mae: "原区间上沿仍低 3.3%", range: "公告约 50.63",
        insight: "2026H1 水电发电量已公告 85.51 亿kWh，由 Q1 34.88 亿kWh推算 Q2 约 50.63 亿kWh，6 月弹性明显强于原乐观情景。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2"],
        values: [18.79, 26.88, 33.60, 33.22, 34.88, 50.63],
        lastValueType: "公告实际"
      },
      {
        name: "五凌电力", unit: "亿kWh", confidence: "观察", mae: "未形成完整Q2", range: "4–5月 54.79",
        insight: "2026Q2 仅披露 4–5 月，累计 54.79 亿kWh、同比 +130.3%；不与完整季度横向排名。",
        periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2·4–5月"],
        values: [34.80, 47.37, 62.69, 37.96, 40.71, 54.79], partialLast: true, lastValueType: "公告部分"
      }
    ];

    const generationYoy = (company) => company.values.map((value, index) => {
      if (index < 4 || value === null || value === undefined) return null;
      const base = company.values[index - 4];
      return base ? Number((((value / base) - 1) * 100).toFixed(1)) : null;
    });

    const companySelect = document.getElementById("hydro-company-select");
    const companyNote = document.getElementById("hydro-company-generation-note");
    const renderCompanyGeneration = (companyName) => {
      const company = companyGeneration.find((item) => item.name === companyName) || companyGeneration[0];
      const yoy = generationYoy(company);
      const barData = company.values.map((value, index) => {
        const isLast = index === company.values.length - 1;
        const isEstimate = isLast && company.lastValueType === "测算值";
        return {
          value,
          itemStyle: isEstimate
            ? { color: "#d49a3a", borderColor: "#334e68", borderWidth: 2, borderType: "dashed", borderRadius: [5, 5, 0, 0] }
            : { color: "#334e68", borderRadius: [5, 5, 0, 0] }
        };
      });
      renderChart("hydro-company-generation-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || ""];
            items.forEach((item) => {
              const suffix = item.seriesName === "同比" ? "%" : ` ${company.unit}`;
              lines.push(`${item.marker}${item.seriesName}：${item.value === null || item.value === undefined ? "-" : fmt(item.value, 1)}${item.value === null || item.value === undefined ? "" : suffix}`);
            });
            return lines.join("<br>");
          }
        },
        legend: { top: 4, right: 12, itemWidth: 20, itemHeight: 10, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 54, right: 50, top: 42, bottom: 32 },
        xAxis: { type: "category", data: company.periods, ...axisStyle },
        yAxis: [
          { type: "value", name: company.unit, splitNumber: 4, nameTextStyle: { color: "#74808a" }, ...axisStyle },
          { type: "value", position: "right", splitNumber: 4, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
        ],
        series: [
          { name: "季度电量", type: "bar", barMaxWidth: 28, data: barData },
          { name: "同比", type: "line", yAxisIndex: 1, smooth: true, symbol: "circle", symbolSize: 7, data: yoy, itemStyle: { color: "#d49a3a" }, lineStyle: { color: "#d49a3a", width: 2 }, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "rgba(197,166,111,.35)", type: "dashed" }, data: [{ yAxis: 0 }] } }
        ]
      });
      if (companyNote) companyNote.textContent = `${company.insight} 最新季度口径：${company.lastValueType || "测算值"}；区间/真值：${company.range} ${company.unit}；状态：${company.confidence}；误差备注：${company.mae}。`;
    };
    if (companySelect) {
      setSelectOptions(companySelect, companyGeneration.map((item) => item.name), companyGeneration[0].name);
      companySelect.addEventListener("change", () => renderCompanyGeneration(companySelect.value));
      renderCompanyGeneration(companyGeneration[0].name);
    }

    const rankRows = companyGeneration
      .filter((company) => !company.partialLast)
      .map((company) => ({ company, yoy: generationYoy(company).at(-1) }))
      .filter((row) => row.yoy !== null)
      .sort((a, b) => a.yoy - b.yoy);
    renderChart("hydro-company-rank-chart", {
      tooltip: {
        ...tooltipStyle,
        formatter: (params) => {
          const row = rankRows[params.dataIndex];
          return `${row.company.name}<br>2026Q2：${fmt(row.company.values.at(-1), 1)} ${row.company.unit}<br>口径：${row.company.lastValueType || "测算值"}<br>同比：${pct(row.yoy)}<br>区间/真值：${row.company.range} ${row.company.unit}`;
        }
      },
      grid: { left: 18, right: 58, top: 34, bottom: 30, containLabel: true },
      xAxis: { type: "value", name: "%", ...axisStyle, splitLine: { show: true, lineStyle: { color: "#e5ebef" } } },
      yAxis: { type: "category", data: rankRows.map((row) => row.company.name.replace("国投/川投·", "").replace("国电电力·", "")), ...axisStyle },
      series: [{
        name: "同比",
        type: "bar",
        barMaxWidth: 18,
        data: rankRows.map((row) => ({
          value: row.yoy,
          itemStyle: { color: row.yoy >= 0 ? "#d49a3a" : "#334e68", borderRadius: row.yoy >= 0 ? [0, 5, 5, 0] : [5, 0, 0, 5] },
          label: { show: true, position: row.yoy >= 0 ? "right" : "left", formatter: `${row.yoy > 0 ? "+" : ""}${row.yoy}%`, color: "#334e68", fontSize: 11 }
        })),
        markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "#cfd9df" }, data: [{ xAxis: 0 }] }
      }]
    });

    const companyWeeklyBody = document.getElementById("hydro-company-weekly-body");
    if (companyWeeklyBody) {
      const rows = data.hydroCompanyWeeklyLatest || [];
      companyWeeklyBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.company}</td>
          <td>${row.week || "-"}</td>
          <td>${row.days ?? "-"}</td>
          <td>${row.power == null ? "暂无本周数据" : fmt(row.power, 1)}</td>
          <td>${row.yoy == null ? "-" : pct(row.yoy)}</td>
          <td>${row.scope || row.period || "-"}</td>
          <td>${row.coverage || "-"}</td>
          <td>${row.confidence || "-"}</td>
        </tr>
      `).join("");
    }

    const weeklyBody = document.getElementById("hydro-page-weekly-body");
    const weeklySelect = document.getElementById("hydro-weekly-basin");
    const weeklyNote = document.getElementById("hydro-weekly-basin-note");
    const weeklyRows = releaseRows.length ? releaseRows : data.hydroWeeklyLatest;
    const weeklyBasins = uniqueSorted(weeklyRows, "basin");
    const renderWeeklyByBasin = (basin) => {
      if (!weeklyBody) return;
      const rows = weeklyRows.filter((row) => row.basin === basin);
      if (weeklyNote) {
        const releaseNote = release
          ? `；W${release.isoWeek}${release.status === "final" ? "完整" : "临时"}，${release.daysCovered}/${release.daysExpected} 个观测日`
          : "";
        weeklyNote.textContent = `${basin} 共 ${rows.length} 个电站周度快照${releaseNote}`;
      }
      weeklyBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.station}</td>
          <td>${row.basin}</td>
          <td>${weekEndDate(row)}</td>
          <td>${fmt(row.inflow)}</td>
          <td>${pct(row.inflowYoy)}</td>
          <td>${fmt(row.outflow)}</td>
          <td>${fmt(row.waterLevel, 2)}</td>
        </tr>
      `).join("");
    };
    if (weeklyBody && weeklySelect) {
      const preferred = weeklyBasins.includes("雅砻江") ? "雅砻江" : weeklyBasins[0];
      const selected = setSelectOptions(weeklySelect, weeklyBasins, preferred);
      weeklySelect.addEventListener("change", () => renderWeeklyByBasin(weeklySelect.value));
      renderWeeklyByBasin(selected);
    }

    const hourlyBody = document.getElementById("hydro-page-hourly-body");
    const hourlySelect = document.getElementById("hydro-hourly-river");
    const hourlyNote = document.getElementById("hydro-hourly-river-note");
    const hourlyRivers = uniqueSorted(data.hydroHourlyLatest, "river");
    const renderHourlyByRiver = (river) => {
      if (!hourlyBody) return;
      const rows = data.hydroHourlyLatest.filter((row) => row.river === river);
      if (hourlyNote) hourlyNote.textContent = `${river} 共 ${rows.length} 个电站最新小时快照`;
      hourlyBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.station}</td>
          <td>${row.river}</td>
          <td>${row.time}</td>
          <td>${fmt(row.inflow)}</td>
          <td>${fmt(row.outflow)}</td>
          <td>${fmt(row.waterLevel, 2)}</td>
        </tr>
      `).join("");
    };
    if (hourlyBody && hourlySelect) {
      const selected = setSelectOptions(hourlySelect, hourlyRivers, hourlyRivers[0]);
      hourlySelect.addEventListener("change", () => renderHourlyByRiver(hourlySelect.value));
      renderHourlyByRiver(selected);
    }

    const qtdBody = document.getElementById("hydro-page-qtd-body");
    const qtdSelect = document.getElementById("hydro-qtd-river");
    const qtdNote = document.getElementById("hydro-qtd-river-note");
    const qtdRivers = uniqueSorted(data.hydroQtdMetrics || [], "river");
    const renderQtdByRiver = (river) => {
      if (!qtdBody) return;
      const rows = data.hydroQtdMetrics.filter((row) => row.river === river);
      if (qtdNote) qtdNote.textContent = `${river} 共 ${rows.length} 个电站 QTD 样本`;
      qtdBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.station}</td>
          <td>${row.river}</td>
          <td>${fmt(row.latestInflow)}</td>
          <td>${fmt(row.avg7dInflow)}</td>
          <td>${fmt(row.avg14dInflow)}</td>
          <td>${fmt(row.qtdInflow)}</td>
          <td>${fmt(row.sampleHours)}</td>
        </tr>
      `).join("");
    };
    if (qtdBody && qtdSelect && data.hydroQtdMetrics) {
      const preferred = qtdRivers.includes("金沙江") ? "金沙江" : qtdRivers[0];
      const selected = setSelectOptions(qtdSelect, qtdRivers, preferred);
      qtdSelect.addEventListener("change", () => renderQtdByRiver(qtdSelect.value));
      renderQtdByRiver(selected);
    }

    const riverQtdBody = document.getElementById("hydro-page-river-qtd-body");
    if (riverQtdBody) {
      riverQtdBody.innerHTML = riverQtd.map((row) => `
        <tr>
          <td>${row.river}</td>
          <td>${row.stationCount}</td>
          <td>${fmt(row.latestInflow)}</td>
          <td>${fmt(row.avg7dInflow)}</td>
          <td>${fmt(row.avg14dInflow)}</td>
          <td>${fmt(row.qtdInflow)}</td>
          <td>${row.signal}</td>
        </tr>
      `).join("");
    }
  };

  const renderPricePage = () => {
    if (!document.getElementById("price-page-date")) return;
    const latestSpot = data.spotWeeklyLatest?.reduce((latest, row) => !latest || weekEndDate(row) > weekEndDate(latest) ? row : latest, null);
    const avgRealtime = data.spotWeeklyLatest.reduce((sum, row) => sum + row.spotAvg, 0) / data.spotWeeklyLatest.length;
    const latestDayAheadDate = data.freshness?.dayAheadDaily || data.dayAheadDailyLatest?.[0]?.date || null;
    setText("price-page-date", latestDayAheadDate || "-");
    setText("price-page-avg", `${fmt(avgRealtime, 0)} 元/MWh`);
    setText("price-page-note", `${data.spotWeeklyLatest.length} 个省份各取最新可用周度实时均价`);
    if (data.dayAheadDailyLatest?.length) {
      const avgDayAhead = data.dayAheadDailyLatest.reduce((sum, row) => sum + Number(row.dayAheadAvg), 0) / data.dayAheadDailyLatest.length;
      setText("dayahead-page-avg", `${fmt(avgDayAhead, 0)} 元/MWh`);
      setText("dayahead-page-note", `${data.dayAheadDailyLatest[0].date}，${data.dayAheadDailyLatest.length} 个省份`);
    }
    if (data.proxyPurchaseLatest?.length) {
      const avgProxy = data.proxyPurchaseLatest.reduce((sum, row) => sum + row.proxyPrice, 0) / data.proxyPurchaseLatest.length;
      const latestProxyMonth = data.proxyPurchaseLatest.reduce((latest, row) => row.month > latest ? row.month : latest, data.proxyPurchaseLatest[0].month);
      setText("proxy-page-avg", `${fmt(avgProxy, 0)} 元/MWh`);
      setText("proxy-page-note", `${latestProxyMonth}，${data.proxyPurchaseLatest.length} 个省份样本`);
    }
    if (data.systemFeeLatest?.length) {
      const validTotals = data.systemFeeLatest.map((row) => row.total).filter((value) => value !== null && value !== undefined);
      const avgSystemFee = validTotals.length ? validTotals.reduce((sum, value) => sum + Number(value), 0) / validTotals.length : null;
      const latestSystemFeeMonth = data.systemFeeLatest.reduce((latest, row) => row.month > latest ? row.month : latest, data.systemFeeLatest[0].month);
      setText("system-fee-page-avg", `${fmt(avgSystemFee, 0)} 元/MWh`);
      setText("system-fee-page-note", `${latestSystemFeeMonth}，${data.systemFeeLatest.length} 个省份总值样本；折价可正可负`);
    }

    let spotLatestExpanded = false;
    const provinceBody = document.getElementById("price-province-body");
    const spotLatestToggle = document.getElementById("spot-latest-toggle");
    const renderSpotLatest = () => {
      if (!provinceBody || !data.spotWeeklyLatest) return;
      const rows = spotLatestExpanded ? data.spotWeeklyLatest : data.spotWeeklyLatest.slice(0, 5);
      provinceBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${fmt(row.coalBenchmark, 1)}</td>
          <td>${weekEndDate(row)}</td>
          <td>${row.weekStart} 至 ${row.weekEnd}</td>
          <td>${fmt(row.spotAvg, 1)}</td>
          <td>${row.spotYoy || "-"}</td>
          <td>${pct(row.spotWow)}</td>
        </tr>
      `).join("");
      if (spotLatestToggle) spotLatestToggle.textContent = spotLatestExpanded ? "收起" : `展开全部 ${data.spotWeeklyLatest.length}`;
    };
    if (spotLatestToggle) {
      spotLatestToggle.addEventListener("click", () => {
        spotLatestExpanded = !spotLatestExpanded;
        renderSpotLatest();
      });
    }
    renderSpotLatest();

    let dayAheadExpanded = false;
    const dayAheadBody = document.getElementById("dayahead-latest-body");
    const dayAheadToggle = document.getElementById("dayahead-latest-toggle");
    const renderDayAheadLatest = () => {
      if (!dayAheadBody || !data.dayAheadDailyLatest) return;
      const rows = dayAheadExpanded ? data.dayAheadDailyLatest : data.dayAheadDailyLatest.slice(0, 5);
      dayAheadBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${row.date}</td>
          <td>${fmt(row.dayAheadAvg, 1)}</td>
        </tr>
      `).join("");
      if (dayAheadToggle) dayAheadToggle.textContent = dayAheadExpanded ? "收起" : `展开全部 ${data.dayAheadDailyLatest.length}`;
    };
    if (dayAheadToggle) {
      dayAheadToggle.addEventListener("click", () => {
        dayAheadExpanded = !dayAheadExpanded;
        renderDayAheadLatest();
      });
    }
    renderDayAheadLatest();

    const provinceSelect = document.getElementById("spot-history-province");
    const historyNote = document.getElementById("spot-history-note");
    const weeklyBody = document.getElementById("price-weekly-history-body");
    const spotHistoryToggle = document.getElementById("spot-history-toggle");
    let spotHistoryExpanded = false;
    const provinces = [...new Set(data.spotWeeklyHistory.map((row) => row.province))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    const preferredProvince = provinces.includes("广东") ? "广东" : (latestSpot?.province || provinces[0]);
    const priceChartSelect = document.getElementById("price-chart-province");
    const priceHistoryTitle = document.getElementById("price-history-title");
    const priceHistoryDescription = document.getElementById("price-history-description");
    const priceHistoryStatus = document.getElementById("price-history-status");
    const priceGrainWeekly = document.getElementById("price-grain-weekly");
    const priceGrainMonthly = document.getElementById("price-grain-monthly");
    const priceMonthlyKind = document.getElementById("price-monthly-kind");
    const priceMonthlySpot = document.getElementById("price-monthly-spot");
    const priceMonthlyAuction = document.getElementById("price-monthly-auction");
    const priceMonthlyDetail = document.getElementById("price-monthly-detail");
    const priceMonthlyDetailTitle = document.getElementById("price-monthly-detail-title");
    const priceMonthlyDetailPill = document.getElementById("price-monthly-detail-pill");
    const priceMonthlyDetailNote = document.getElementById("price-monthly-detail-note");
    const priceMonthlyDetailHead = document.getElementById("price-monthly-detail-head");
    const priceMonthlyDetailBody = document.getElementById("price-monthly-detail-body");
    const priceWeeklyHistorySection = document.getElementById("price-weekly-history-section");
    const monthlySpotProvinces = [...new Set((data.spotMonthlyHistory || []).map((row) => row.province))]
      .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    const auctionProvinces = [...new Set((data.centralizedAuctionHistory || []).map((row) => row.province))]
      .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    let priceGrain = "weekly";
    let monthlyPriceKind = "spot";

    const renderPriceHistoryChart = (province) => {
      if (priceGrain === "monthly" && monthlyPriceKind === "auction") {
        const rows = (data.centralizedAuctionHistory || [])
          .filter((row) => row.province === province)
          .sort((a, b) => String(a.month).localeCompare(String(b.month)));
        const latest = rows.at(-1);
        const globalLatest = data.freshness?.centralizedAuctionMonthly;
        if (priceHistoryTitle) priceHistoryTitle.textContent = "分省月度集中竞价";
        if (priceHistoryDescription) priceHistoryDescription.textContent = "加权成交价使用左轴，成交电量使用右轴；各省披露月份不齐，不做跨省最新值排名";
        if (priceHistoryStatus) {
          const stale = latest && globalLatest && latest.month < globalLatest ? `；较全库最新 ${globalLatest} 滞后` : "";
          priceHistoryStatus.textContent = latest
            ? `${province}最新 ${latest.month}：${fmt(latest.weightedPrice, 2)} 元/MWh，成交量 ${latest.volumeNeedsReview ? "待核实" : `${fmt(latest.volumeYiKwh, 2)} 亿kWh`}${stale}`
            : `${province}暂无月度集中竞价数据`;
        }
        renderChart("price-history-chart", {
          tooltip: {
            ...tooltipStyle,
            formatter: (params) => {
              const items = Array.isArray(params) ? params : [params];
              const row = rows[items[0]?.dataIndex];
              if (!row) return "";
              return [
                `<strong>${row.province} ${row.month}</strong>`,
                `加权成交价：${fmt(row.weightedPrice, 2)} 元/MWh`,
                `成交电量：${row.volumeNeedsReview ? `${fmt(row.volumeYiKwh, 6)} 亿kWh（待核实）` : `${fmt(row.volumeYiKwh, 2)} 亿kWh`}`,
                `环比：${pct(row.priceMom)}；同比：${pct(row.priceYoy)}`
              ].join("<br>");
            }
          },
          legend: { top: 12, right: 22, textStyle: { color: "#74808a", fontSize: 11 } },
          grid: { left: 64, right: 72, top: 58, bottom: 72 },
          xAxis: { type: "category", boundaryGap: true, data: rows.map((row) => row.month), ...axisStyle },
          yAxis: [
            { type: "value", name: "元/MWh", nameTextStyle: { color: "#74808a" }, scale: true, ...axisStyle },
            { type: "value", name: "亿kWh", position: "right", nameTextStyle: { color: "#c5a66f" }, scale: true, ...axisStyle, splitLine: { show: false } }
          ],
          dataZoom: [
            { type: "inside", start: 0, end: 100 },
            { type: "slider", height: 18, bottom: 18, borderColor: "#d9e2e7", fillerColor: "rgba(60,64,91,.14)" }
          ],
          series: [
            { name: "加权成交价", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.weightedPrice), lineStyle: { width: 2.6 }, areaStyle: { opacity: .06 } },
            { name: "成交电量", type: "bar", yAxisIndex: 1, barMaxWidth: 18, data: rows.map((row) => row.volumeYiKwh), itemStyle: { color: "rgba(197,166,111,.38)", borderRadius: [4, 4, 0, 0] } }
          ]
        });
        return;
      }

      if (priceGrain === "monthly") {
        const rows = (data.spotMonthlyHistory || [])
          .filter((row) => row.province === province)
          .sort((a, b) => String(a.month).localeCompare(String(b.month)));
        const latest = rows.at(-1);
        const yoyRaw = rows.map((row) => toPctNumber(row.spotYoy));
        const validYoy = yoyRaw.filter((value) => value !== null);
        const yoyAxisMax = Math.min(300, Math.max(50, Math.ceil((Math.max(...validYoy.map((value) => Math.abs(value)), 50) * 1.1) / 25) * 25));
        const yoyData = yoyRaw.map((rawValue) => {
          if (rawValue === null) return null;
          const clippedValue = Math.max(-yoyAxisMax, Math.min(yoyAxisMax, rawValue));
          return { value: clippedValue, rawValue, clipped: clippedValue !== rawValue };
        });
        if (priceHistoryTitle) priceHistoryTitle.textContent = "分省月度现货均价（实时）";
        if (priceHistoryDescription) priceHistoryDescription.textContent = "日度价格优先，缺失日期用覆盖该日的周均价补齐；当前月和覆盖不足月份均标记为临时";
        if (priceHistoryStatus) {
          priceHistoryStatus.textContent = latest
            ? `${province} ${latest.month}${latest.provisional ? " 临时" : " 完整"}：${fmt(latest.monthlyAvg, 2)} 元/MWh；覆盖 ${latest.validDays}/${latest.expectedDays} 天（${fmt(latest.coveragePct, 1)}%）；${latest.calculationBasis}；截至 ${latest.dataThrough}`
            : `${province}暂无月度现货数据`;
        }
        renderChart("price-history-chart", {
          tooltip: {
            ...tooltipStyle,
            formatter: (params) => {
              const items = Array.isArray(params) ? params : [params];
              const row = rows[items[0]?.dataIndex];
              if (!row) return "";
              return [
                `<strong>${row.province} ${row.month}${row.provisional ? "（临时）" : ""}</strong>`,
                `月度现货均价：${fmt(row.monthlyAvg, 2)} 元/MWh`,
                `环比：${pct(row.spotMom)}；同比：${pct(row.spotYoy)}`,
                `覆盖：${row.validDays}/${row.expectedDays} 天（${fmt(row.coveragePct, 1)}%）`,
                `日度 ${row.dailyDays} 天；周度补缺 ${row.weeklyFallbackDays} 天`,
                `口径：${row.calculationBasis}`
              ].join("<br>");
            }
          },
          legend: { top: 12, right: 22, textStyle: { color: "#74808a", fontSize: 11 } },
          grid: { left: 64, right: 68, top: 58, bottom: 72 },
          xAxis: { type: "category", boundaryGap: true, data: rows.map((row) => row.month), ...axisStyle },
          yAxis: [
            { type: "value", name: "元/MWh", nameTextStyle: { color: "#74808a" }, scale: true, ...axisStyle },
            { type: "value", name: "同比", position: "right", min: -yoyAxisMax, max: yoyAxisMax, nameTextStyle: { color: "#c85c54" }, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
          ],
          dataZoom: [
            { type: "inside", start: 0, end: 100 },
            { type: "slider", height: 18, bottom: 18, borderColor: "#d9e2e7", fillerColor: "rgba(60,64,91,.14)" }
          ],
          series: [
            { name: "月度现货均价", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.monthlyAvg), lineStyle: { width: 2.5 }, areaStyle: { opacity: .08 } },
            { name: "煤电基准", type: "line", smooth: false, showSymbol: false, data: rows.map((row) => row.coalBenchmark), lineStyle: { width: 1.4, type: "dashed", color: "#74808a" }, itemStyle: { color: "#74808a" } },
            { name: "同比", type: "bar", yAxisIndex: 1, barMaxWidth: 14, data: yoyData, itemStyle: { color: "rgba(197,166,111,.32)", borderRadius: [3, 3, 0, 0] } }
          ]
        });
        return;
      }

      const rows = data.spotWeeklyHistory
        .filter((row) => row.province === province)
        .sort((a, b) => String(a.weekStart).localeCompare(String(b.weekStart)));
      const yoyRaw = rows.map((row) => toPctNumber(row.spotYoy));
      const validYoy = yoyRaw.filter((value) => value !== null);
      const yoyAxisMax = Math.min(300, Math.max(50, Math.ceil((Math.max(...validYoy.map((value) => Math.abs(value)), 50) * 1.1) / 25) * 25));
      const yoyData = yoyRaw.map((rawValue) => {
        if (rawValue === null) return null;
        const clippedValue = Math.max(-yoyAxisMax, Math.min(yoyAxisMax, rawValue));
        return { value: clippedValue, rawValue, clipped: clippedValue !== rawValue };
      });
      if (priceHistoryTitle) priceHistoryTitle.textContent = "分省现货电价走势与同比";
      if (priceHistoryDescription) priceHistoryDescription.textContent = "现货均价与煤电基准使用左轴，同比使用右侧百分比轴";
      if (priceHistoryStatus) {
        const latest = rows.at(-1);
        priceHistoryStatus.textContent = latest
          ? `${province}最新周截至 ${weekEndDate(latest)}：${fmt(latest.spotAvg, 1)} 元/MWh`
          : `${province}暂无周度现货数据`;
      }
      renderChart("price-history-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || items[0]?.name || ""];
            items.forEach((item) => {
              const isYoy = item.seriesName === "同比";
              const rawValue = isYoy && item.data && typeof item.data === "object" ? item.data.rawValue : item.value;
              const display = rawValue === null || rawValue === undefined ? "-" : (isYoy ? pct(rawValue) : `${fmt(rawValue, 1)} 元/MWh`);
              lines.push(`${item.marker}${item.seriesName}：${display}`);
            });
            return lines.join("<br>");
          }
        },
        legend: { top: 12, right: 22, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 64, right: 68, top: 58, bottom: 72 },
        xAxis: { type: "category", boundaryGap: true, data: rows.map((row) => weekEndDate(row)), ...axisStyle },
        yAxis: [
          { type: "value", name: "元/MWh", nameTextStyle: { color: "#74808a" }, scale: true, ...axisStyle },
          { type: "value", name: "同比", position: "right", min: -yoyAxisMax, max: yoyAxisMax, nameTextStyle: { color: "#c85c54" }, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
        ],
        dataZoom: [
          { type: "inside", start: 0, end: 100 },
          { type: "slider", height: 18, bottom: 18, borderColor: "#d9e2e7", fillerColor: "rgba(60,64,91,.14)" }
        ],
        series: [
          { name: "现货均价", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.spotAvg), lineStyle: { width: 2.5 }, areaStyle: { opacity: .08 } },
          { name: "煤电基准", type: "line", smooth: false, showSymbol: false, data: rows.map((row) => row.coalBenchmark), lineStyle: { width: 1.4, type: "dashed", color: "#74808a" }, itemStyle: { color: "#74808a" } },
          { name: "同比", type: "bar", yAxisIndex: 1, barMaxWidth: 14, data: yoyData, itemStyle: { color: "rgba(197,166,111,.32)", borderRadius: [3, 3, 0, 0] }, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "rgba(197,166,111,.35)", type: "dashed" }, data: [{ yAxis: 0 }] } }
        ]
      });
    };

    const dayAheadChartSelect = document.getElementById("dayahead-chart-province");
    const dayAheadProvinces = [...new Set((data.dayAheadDailyHistory || []).map((row) => row.province))]
      .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    const dayAheadBenchmark = {
      安徽: 384.4, 福建: 393.2, 甘肃: 307.8, 广东: 453.0, 广西: 420.7, 贵州: 351.5,
      海南: 429.8, 冀南: 364.4, 河南: 377.9, 黑龙江: 374.0, 湖北: 416.1, 湖南: 450.0,
      吉林: 373.1, 江苏: 391.0, 江西: 414.3, 辽宁: 374.9, 蒙东: 303.5, 蒙西: 282.9,
      宁夏: 259.5, 青海: 324.7, 山东: 394.9, 山西: 332.0, 陕西: 354.5, 上海: 415.5,
      四川: 401.2, 新疆: 250.0, 云南: 335.8, 浙江: 415.3, 重庆: 396.4
    };

    const renderDayAheadHistoryChart = (province) => {
      const rows = (data.dayAheadDailyHistory || [])
        .filter((row) => row.province === province)
        .sort((a, b) => String(a.date).localeCompare(String(b.date)));
      const rolling7d = rows.map((row, index) => {
        const windowRows = rows.slice(Math.max(0, index - 6), index + 1);
        return Number((windowRows.reduce((sum, item) => sum + Number(item.dayAheadAvg), 0) / windowRows.length).toFixed(1));
      });
      const benchmark = dayAheadBenchmark[province] ?? null;
      renderChart("dayahead-history-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || items[0]?.name || ""];
            items.forEach((item) => lines.push(`${item.marker}${item.seriesName}：${fmt(item.value, 1)} 元/MWh`));
            return lines.join("<br>");
          }
        },
        legend: { top: 12, right: 22, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 64, right: 32, top: 58, bottom: 72 },
        xAxis: { type: "category", boundaryGap: false, data: rows.map((row) => row.date), ...axisStyle },
        yAxis: { type: "value", name: "元/MWh", nameTextStyle: { color: "#74808a" }, scale: true, ...axisStyle },
        dataZoom: [
          { type: "inside", start: 0, end: 100 },
          { type: "slider", height: 18, bottom: 18, borderColor: "#d9e2e7", fillerColor: "rgba(60,64,91,.14)" }
        ],
        series: [
          { name: "日前日均价", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.dayAheadAvg), lineStyle: { width: 2.5 }, areaStyle: { opacity: .08 } },
          { name: "7日均线", type: "line", smooth: true, showSymbol: false, data: rolling7d, lineStyle: { width: 1.8, color: "#d49a3a" }, itemStyle: { color: "#d49a3a" } },
          { name: "煤电基准", type: "line", smooth: false, showSymbol: false, data: rows.map(() => benchmark), lineStyle: { width: 1.4, type: "dashed", color: "#74808a" }, itemStyle: { color: "#74808a" } }
        ]
      });
    };

    if (dayAheadChartSelect && dayAheadProvinces.length) {
      dayAheadChartSelect.innerHTML = dayAheadProvinces.map((province) => `<option value="${province}">${province}</option>`).join("");
      dayAheadChartSelect.value = dayAheadProvinces.includes("广东") ? "广东" : dayAheadProvinces[0];
      dayAheadChartSelect.addEventListener("change", () => renderDayAheadHistoryChart(dayAheadChartSelect.value));
      renderDayAheadHistoryChart(dayAheadChartSelect.value);
    }

    const renderSpotHistory = (province) => {
      if (!weeklyBody) return;
      const rows = data.spotWeeklyHistory.filter((row) => row.province === province);
      if (historyNote) {
        const latest = rows[0];
        const prefix = spotHistoryExpanded ? "全部" : "最近 5 周";
        historyNote.textContent = latest ? `${province} ${prefix} / 共 ${rows.length} 周，最新截至 ${weekEndDate(latest)}` : "暂无历史数据";
      }
      const visibleRows = spotHistoryExpanded ? rows : rows.slice(0, 5);
      weeklyBody.innerHTML = visibleRows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${fmt(row.coalBenchmark, 1)}</td>
          <td>${weekEndDate(row)}</td>
          <td>${row.weekStart} 至 ${row.weekEnd}</td>
          <td>${fmt(row.spotAvg, 1)}</td>
          <td>${row.spotYoy || "-"}</td>
          <td>${pct(row.spotWow)}</td>
        </tr>
      `).join("");
      if (spotHistoryToggle) spotHistoryToggle.textContent = spotHistoryExpanded ? "收起" : `展开全部 ${rows.length}`;
    };

    const renderMonthlyDetail = (province) => {
      if (!priceMonthlyDetailBody || priceGrain !== "monthly") return;
      if (monthlyPriceKind === "auction") {
        const rows = (data.centralizedAuctionHistory || [])
          .filter((row) => row.province === province)
          .sort((a, b) => String(b.month).localeCompare(String(a.month)));
        if (priceMonthlyDetailTitle) priceMonthlyDetailTitle.textContent = "月度集中竞价明细";
        if (priceMonthlyDetailPill) priceMonthlyDetailPill.textContent = "公开披露口径";
        if (priceMonthlyDetailNote) {
          const latest = rows[0];
          priceMonthlyDetailNote.textContent = latest
            ? `${province}共 ${rows.length} 个月，最新 ${latest.month}；不同省份披露月份不齐，不使用各省最新值做横向排名。`
            : `${province}暂无集中竞价数据`;
        }
        if (priceMonthlyDetailHead) {
          priceMonthlyDetailHead.innerHTML = "<th>月份</th><th>加权成交价</th><th>成交电量</th><th>环比</th><th>同比</th><th>数据状态</th>";
        }
        priceMonthlyDetailBody.innerHTML = rows.map((row) => `
          <tr>
            <td>${row.month}</td>
            <td>${fmt(row.weightedPrice, 2)} 元/MWh</td>
            <td>${row.volumeNeedsReview ? `${fmt(row.volumeYiKwh, 6)}（待核实）` : `${fmt(row.volumeYiKwh, 2)} 亿kWh`}</td>
            <td>${pct(row.priceMom)}</td>
            <td>${pct(row.priceYoy)}</td>
            <td>${row.weightedPrice === null ? "价格缺失" : row.volumeNeedsReview ? "电量待核实" : "已披露"}</td>
          </tr>
        `).join("");
        return;
      }

      const rows = (data.spotMonthlyHistory || [])
        .filter((row) => row.province === province)
        .sort((a, b) => String(b.month).localeCompare(String(a.month)));
      if (priceMonthlyDetailTitle) priceMonthlyDetailTitle.textContent = "月度现货均价明细";
      if (priceMonthlyDetailPill) priceMonthlyDetailPill.textContent = "日度优先、周度补缺";
      if (priceMonthlyDetailNote) {
        const latest = rows[0];
        priceMonthlyDetailNote.textContent = latest
          ? `${province}共 ${rows.length} 个月；最新 ${latest.month} 覆盖 ${latest.validDays}/${latest.expectedDays} 天，${latest.provisional ? "当前为临时月均价" : "当前为完整月均价"}。`
          : `${province}暂无月度现货数据`;
      }
      if (priceMonthlyDetailHead) {
        priceMonthlyDetailHead.innerHTML = "<th>月份</th><th>月度现货均价</th><th>环比</th><th>同比</th><th>覆盖</th><th>计算口径</th>";
      }
      priceMonthlyDetailBody.innerHTML = rows.map((row) => `
        <tr>
          <td>${row.month}${row.provisional ? " 临时" : ""}</td>
          <td>${fmt(row.monthlyAvg, 2)} 元/MWh</td>
          <td>${pct(row.spotMom)}</td>
          <td>${pct(row.spotYoy)}</td>
          <td>${row.validDays}/${row.expectedDays} 天（${fmt(row.coveragePct, 1)}%）</td>
          <td>${row.calculationBasis}</td>
        </tr>
      `).join("");
    };

    const setPriceButtonState = (button, active) => {
      if (!button) return;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    };

    const activePriceProvinces = () => {
      if (priceGrain === "monthly" && monthlyPriceKind === "auction") return auctionProvinces;
      if (priceGrain === "monthly") return monthlySpotProvinces;
      return provinces;
    };

    const refreshPriceView = (preferred) => {
      const options = activePriceProvinces();
      const fallback = options.includes(preferred) ? preferred : options.includes("广东") ? "广东" : options[0];
      if (priceChartSelect) {
        priceChartSelect.innerHTML = options.map((province) => `<option value="${province}">${province}</option>`).join("");
        priceChartSelect.value = fallback || "";
      }
      setPriceButtonState(priceGrainWeekly, priceGrain === "weekly");
      setPriceButtonState(priceGrainMonthly, priceGrain === "monthly");
      setPriceButtonState(priceMonthlySpot, monthlyPriceKind === "spot");
      setPriceButtonState(priceMonthlyAuction, monthlyPriceKind === "auction");
      priceMonthlyKind?.classList.toggle("is-hidden", priceGrain !== "monthly");
      priceMonthlyDetail?.classList.toggle("is-hidden", priceGrain !== "monthly");
      priceWeeklyHistorySection?.classList.toggle("is-hidden", priceGrain !== "weekly");
      if (fallback) {
        renderPriceHistoryChart(fallback);
        renderMonthlyDetail(fallback);
      }
    };

    if (provinceSelect && weeklyBody && data.spotWeeklyHistory) {
      provinceSelect.innerHTML = provinces.map((province) => `<option value="${province}">${province}</option>`).join("");
      provinceSelect.value = preferredProvince;
      priceChartSelect?.addEventListener("change", () => {
        const province = priceChartSelect.value;
        if (priceGrain !== "monthly" || monthlyPriceKind === "spot") {
          if (provinces.includes(province)) {
            provinceSelect.value = province;
            renderSpotHistory(province);
          }
        }
        renderPriceHistoryChart(province);
        renderMonthlyDetail(province);
      });
      provinceSelect.addEventListener("change", () => {
        if (priceChartSelect && !(priceGrain === "monthly" && monthlyPriceKind === "auction")) {
          priceChartSelect.value = provinceSelect.value;
          renderPriceHistoryChart(provinceSelect.value);
          renderMonthlyDetail(provinceSelect.value);
        }
        renderSpotHistory(provinceSelect.value);
      });
      priceGrainWeekly?.addEventListener("click", () => {
        priceGrain = "weekly";
        refreshPriceView(provinceSelect.value);
      });
      priceGrainMonthly?.addEventListener("click", () => {
        priceGrain = "monthly";
        refreshPriceView(priceChartSelect?.value || preferredProvince);
      });
      priceMonthlySpot?.addEventListener("click", () => {
        monthlyPriceKind = "spot";
        refreshPriceView(priceChartSelect?.value || preferredProvince);
      });
      priceMonthlyAuction?.addEventListener("click", () => {
        monthlyPriceKind = "auction";
        refreshPriceView(priceChartSelect?.value || preferredProvince);
      });
      if (spotHistoryToggle) {
        spotHistoryToggle.addEventListener("click", () => {
          spotHistoryExpanded = !spotHistoryExpanded;
          renderSpotHistory(provinceSelect.value);
        });
      }
      renderSpotHistory(provinceSelect.value);
      refreshPriceView(preferredProvince);
    }

    const dayAheadWeeklySelect = document.getElementById("dayahead-history-province");
    const dayAheadWeeklyNote = document.getElementById("dayahead-history-note");
    const dayAheadWeeklyBody = document.getElementById("dayahead-weekly-history-body");
    const dayAheadWeeklyToggle = document.getElementById("dayahead-history-toggle");
    let dayAheadWeeklyExpanded = false;
    const dayAheadWeeklyProvinces = [...new Set((data.dayAheadWeeklyHistory || []).map((row) => row.province))]
      .sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));

    const renderDayAheadWeeklyHistory = (province) => {
      if (!dayAheadWeeklyBody) return;
      const rows = (data.dayAheadWeeklyHistory || [])
        .filter((row) => row.province === province)
        .sort((a, b) => String(b.weekStart).localeCompare(String(a.weekStart)))
        .map((row, index, provinceRows) => {
          const dailyDates = (data.dayAheadDailyHistory || [])
            .filter((daily) => daily.province === province && daily.date >= row.weekStart && daily.date <= row.weekEnd)
            .map((daily) => daily.date)
            .sort();
          return {
            ...row,
            dataThrough: dailyDates.at(-1) || row.weekEnd,
            dayAheadWow: changePct(Number(row.dayAheadAvg), Number(provinceRows[index + 1]?.dayAheadAvg))
          };
        });
      const latest = rows[0];
      const prefix = dayAheadWeeklyExpanded ? "全部" : "最近 5 周";
      if (dayAheadWeeklyNote) {
        const completeness = latest && Number(latest.nDays) < 7 ? `，最新周仅 ${latest.nDays} 天` : "";
        dayAheadWeeklyNote.textContent = latest
          ? `${province} ${prefix} / 共 ${rows.length} 周，最新数据截至 ${latest.dataThrough}，统计周 ${latest.weekStart} 至 ${latest.weekEnd}${completeness}`
          : "暂无日前周度数据";
      }
      const visibleRows = dayAheadWeeklyExpanded ? rows : rows.slice(0, 5);
      dayAheadWeeklyBody.innerHTML = visibleRows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${fmt(dayAheadBenchmark[row.province], 1)}</td>
          <td>${row.dataThrough}</td>
          <td>${row.weekStart} 至 ${row.weekEnd}</td>
          <td>${fmt(row.dayAheadAvg, 1)}</td>
          <td>${row.nDays}${Number(row.nDays) < 7 ? "（未满周）" : ""}</td>
          <td>${pct(row.dayAheadWow)}</td>
        </tr>
      `).join("");
      if (dayAheadWeeklyToggle) dayAheadWeeklyToggle.textContent = dayAheadWeeklyExpanded ? "收起" : `展开全部 ${rows.length}`;
    };

    if (dayAheadWeeklySelect && dayAheadWeeklyProvinces.length) {
      dayAheadWeeklySelect.innerHTML = dayAheadWeeklyProvinces.map((province) => `<option value="${province}">${province}</option>`).join("");
      dayAheadWeeklySelect.value = dayAheadWeeklyProvinces.includes("广东") ? "广东" : dayAheadWeeklyProvinces[0];
      dayAheadWeeklySelect.addEventListener("change", () => renderDayAheadWeeklyHistory(dayAheadWeeklySelect.value));
      if (dayAheadWeeklyToggle) {
        dayAheadWeeklyToggle.addEventListener("click", () => {
          dayAheadWeeklyExpanded = !dayAheadWeeklyExpanded;
          renderDayAheadWeeklyHistory(dayAheadWeeklySelect.value);
        });
      }
      renderDayAheadWeeklyHistory(dayAheadWeeklySelect.value);
    }

    const buildMonthlyYoy = (rows, valueField, derivedField) => {
      const valueByMonth = new Map(rows.map((row) => [row.month, row[valueField]]));
      const raw = rows.map((row) => {
        if (derivedField && row[derivedField] !== null && row[derivedField] !== undefined) return Number(row[derivedField]);
        const [year, month] = String(row.month).split("-");
        const currentValue = row[valueField];
        const priorValue = valueByMonth.get(`${Number(year) - 1}-${month}`);
        if (currentValue === null || currentValue === undefined || Number(currentValue) <= 0 || priorValue === null || priorValue === undefined || Number(priorValue) <= 0) return null;
        return Number((((Number(currentValue) / Number(priorValue)) - 1) * 100).toFixed(1));
      });
      const valid = raw.filter((value) => value !== null);
      const axisMax = Math.min(300, Math.max(50, Math.ceil((Math.max(...valid.map((value) => Math.abs(value)), 50) * 1.1) / 25) * 25));
      return {
        axisMax,
        data: raw.map((rawValue) => rawValue === null ? null : { value: Math.max(-axisMax, Math.min(axisMax, rawValue)), rawValue, clipped: Math.abs(rawValue) > axisMax })
      };
    };

    const proxySelect = document.getElementById("proxy-province");
    const proxyNote = document.getElementById("proxy-province-note");
    const proxyBody = document.getElementById("proxy-history-body");
    const proxyHistoryToggle = document.getElementById("proxy-history-toggle");
    let proxyHistoryExpanded = false;
    const proxyProvinces = data.proxyPurchaseHistory ? [...new Set(data.proxyPurchaseHistory.map((row) => row.province))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN")) : [];
    const preferredProxyProvince = proxyProvinces.includes("广东") ? "广东" : proxyProvinces[0];
    const renderProxyChart = (province) => {
      const rows = data.proxyPurchaseHistory
        .filter((row) => row.province === province)
        .sort((a, b) => String(a.month).localeCompare(String(b.month)));
      const yoy = buildMonthlyYoy(rows, "proxyPrice", "proxyYoy");
      renderChart("proxy-history-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || items[0]?.name || ""];
            items.forEach((item) => {
              const isYoy = item.seriesName === "同比";
              const rawValue = isYoy && item.data && typeof item.data === "object" ? item.data.rawValue : item.value;
              lines.push(`${item.marker}${item.seriesName}：${rawValue === null || rawValue === undefined ? "-" : (isYoy ? pct(rawValue) : `${fmt(rawValue, 1)} 元/MWh`)}`);
            });
            return lines.join("<br>");
          }
        },
        legend: { top: 10, right: 18, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 62, right: 68, top: 52, bottom: 58 },
        xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
        yAxis: [
          { type: "value", name: "元/MWh", scale: true, nameTextStyle: { color: "#74808a" }, ...axisStyle },
          { type: "value", name: "同比", position: "right", min: -yoy.axisMax, max: yoy.axisMax, nameTextStyle: { color: "#c85c54" }, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
        ],
        dataZoom: [{ type: "inside", start: Math.max(0, 100 - (24 / Math.max(rows.length, 24)) * 100), end: 100 }],
        series: [
          { name: "代理购电价", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.proxyPrice), lineStyle: { width: 2.5 }, areaStyle: { opacity: .08 } },
          { name: "同比", type: "bar", yAxisIndex: 1, barMaxWidth: 14, data: yoy.data, itemStyle: { color: "rgba(197,166,111,.32)", borderRadius: [3, 3, 0, 0] }, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "rgba(197,166,111,.35)", type: "dashed" }, data: [{ yAxis: 0 }] } }
        ]
      });
    };
    const renderProxyHistory = (province) => {
      if (!proxyBody) return;
      const rows = data.proxyPurchaseHistory.filter((row) => row.province === province);
      if (proxyNote) {
        const latest = rows[0];
        const prefix = proxyHistoryExpanded ? "全部" : "最近 5 月";
        proxyNote.textContent = latest ? `${province} ${prefix} / 共 ${rows.length} 月，最新 ${latest.month}` : "暂无代理购电价";
      }
      const visibleRows = proxyHistoryExpanded ? rows : rows.slice(0, 5);
      proxyBody.innerHTML = visibleRows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${row.month}</td>
          <td>${fmt(row.proxyPrice, 1)}</td>
          <td>${pct(row.proxyWow)}</td>
        </tr>
      `).join("");
      if (proxyHistoryToggle) proxyHistoryToggle.textContent = proxyHistoryExpanded ? "收起" : `展开全部 ${rows.length}`;
      renderProxyChart(province);
    };
    if (proxySelect && proxyBody && data.proxyPurchaseHistory) {
      proxySelect.innerHTML = proxyProvinces.map((province) => `<option value="${province}">${province}</option>`).join("");
      proxySelect.value = preferredProxyProvince;
      proxySelect.addEventListener("change", () => renderProxyHistory(proxySelect.value));
      if (proxyHistoryToggle) {
        proxyHistoryToggle.addEventListener("click", () => {
          proxyHistoryExpanded = !proxyHistoryExpanded;
          renderProxyHistory(proxySelect.value);
        });
      }
      renderProxyHistory(proxySelect.value);
    }

    const proxyRankingMonth = document.getElementById("proxy-ranking-month");
    const proxyRankingBody = document.getElementById("proxy-ranking-body");
    const proxyRankingNote = document.getElementById("proxy-ranking-note");
    const proxyRankingCoverage = document.getElementById("proxy-ranking-coverage");
    const proxyRankingHigh = document.getElementById("proxy-ranking-high");
    const proxyRankingHighProvince = document.getElementById("proxy-ranking-high-province");
    const proxyRankingMedian = document.getElementById("proxy-ranking-median");
    const proxyRankingLow = document.getElementById("proxy-ranking-low");
    const proxyRankingLowProvince = document.getElementById("proxy-ranking-low-province");
    const proxyRankingMonths = data.proxyPurchaseHistory
      ? [...new Set(data.proxyPurchaseHistory.map((row) => row.month).filter(Boolean))].sort((a, b) => String(b).localeCompare(String(a)))
      : [];
    const proxyRankingProvinces = data.proxyPurchaseHistory
      ? [...new Set(data.proxyPurchaseHistory.map((row) => row.province).filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"))
      : [];
    const renderProxyRanking = (month) => {
      if (!proxyRankingBody) return;
      const rowsByProvince = new Map(data.proxyPurchaseHistory.filter((row) => row.month === month).map((row) => [row.province, row]));
      const rows = proxyRankingProvinces
        .map((province) => rowsByProvince.get(province) || { province, month, proxyPrice: null, proxyWow: null })
        .sort((a, b) => {
          const aValid = a.proxyPrice !== null && a.proxyPrice !== undefined;
          const bValid = b.proxyPrice !== null && b.proxyPrice !== undefined;
          if (aValid !== bValid) return aValid ? -1 : 1;
          if (aValid && Number(b.proxyPrice) !== Number(a.proxyPrice)) return Number(b.proxyPrice) - Number(a.proxyPrice);
          return String(a.province).localeCompare(String(b.province), "zh-Hans-CN");
        });
      const validRows = rows.filter((row) => row.proxyPrice !== null && row.proxyPrice !== undefined);
      const validCount = validRows.length;
      const maxPrice = Math.max(...validRows.map((row) => Number(row.proxyPrice)), 1);
      const sortedPrices = validRows.map((row) => Number(row.proxyPrice)).sort((a, b) => a - b);
      const medianPrice = sortedPrices.length % 2
        ? sortedPrices[(sortedPrices.length - 1) / 2]
        : (sortedPrices[sortedPrices.length / 2 - 1] + sortedPrices[sortedPrices.length / 2]) / 2;
      const highest = validRows[0];
      const lowest = validRows[validRows.length - 1];
      if (proxyRankingHigh) proxyRankingHigh.textContent = highest ? `${fmt(highest.proxyPrice, 1)} 元/MWh` : "-";
      if (proxyRankingHighProvince) proxyRankingHighProvince.textContent = highest?.province || "-";
      if (proxyRankingMedian) proxyRankingMedian.textContent = Number.isFinite(medianPrice) ? `${fmt(medianPrice, 1)} 元/MWh` : "-";
      if (proxyRankingLow) proxyRankingLow.textContent = lowest ? `${fmt(lowest.proxyPrice, 1)} 元/MWh` : "-";
      if (proxyRankingLowProvince) proxyRankingLowProvince.textContent = lowest?.province || "-";
      let rank = 0;
      proxyRankingBody.innerHTML = rows.map((row) => {
        const hasPrice = row.proxyPrice !== null && row.proxyPrice !== undefined;
        if (hasPrice) rank += 1;
        const barWidth = hasPrice ? Math.max(3, Math.min(100, Number(row.proxyPrice) / maxPrice * 100)) : 0;
        const rankClass = rank <= 3 && hasPrice ? ` rank-${rank}` : "";
        return `
          <tr class="${hasPrice ? "" : "is-missing"}${rankClass}">
            <td><span class="province-rank-badge">${hasPrice ? rank : "-"}</span></td>
            <td>${row.province}</td>
            <td class="proxy-ranking-value-cell">
              ${hasPrice ? `<span class="proxy-ranking-value-bar" style="width:${barWidth}%"></span>` : ""}
              <strong>${fmt(row.proxyPrice, 1)}</strong>
            </td>
            <td>${pct(row.proxyWow)}</td>
          </tr>
        `;
      }).join("");
      const missingCount = rows.length - validCount;
      if (proxyRankingCoverage) proxyRankingCoverage.textContent = `${validCount} / ${rows.length} 个省份有价格`;
      if (proxyRankingNote) proxyRankingNote.textContent = `${month}，按代理购电价降序${missingCount ? `；${missingCount} 个省份暂无本月价格，列于表尾` : "；全部省份均有价格"}`;
    };
    if (proxyRankingMonth && proxyRankingBody && proxyRankingMonths.length) {
      proxyRankingMonth.innerHTML = proxyRankingMonths.map((month) => {
        const [year, monthNumber] = String(month).split("-");
        return `<option value="${month}">${year}年${monthNumber}月</option>`;
      }).join("");
      proxyRankingMonth.value = proxyRankingMonths[0];
      proxyRankingMonth.addEventListener("change", () => renderProxyRanking(proxyRankingMonth.value));
      renderProxyRanking(proxyRankingMonth.value);
    }

    const systemFeeSelect = document.getElementById("system-fee-province");
    const systemFeeNote = document.getElementById("system-fee-province-note");
    const systemFeeBody = document.getElementById("system-fee-history-body");
    const systemFeeToggle = document.getElementById("system-fee-history-toggle");
    let systemFeeExpanded = false;
    const systemFeeProvinces = data.systemFeeHistory
      ? [...new Set(data.systemFeeHistory.filter((row) => row.total !== null && row.total !== undefined).map((row) => row.province))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"))
      : [];
    const preferredSystemFeeProvince = systemFeeProvinces.includes("广东") ? "广东" : systemFeeProvinces[0];
    const renderSystemFeeChart = (province) => {
      const rows = data.systemFeeHistory
        .filter((row) => row.province === province && row.total !== null && row.total !== undefined)
        .sort((a, b) => String(a.month).localeCompare(String(b.month)));
      const yoy = buildMonthlyYoy(rows, "total", "totalYoy");
      renderChart("system-fee-history-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const lines = [items[0]?.axisValueLabel || items[0]?.name || ""];
            items.forEach((item) => {
              const isYoy = item.seriesName === "总值同比";
              const rawValue = isYoy && item.data && typeof item.data === "object" ? item.data.rawValue : item.value;
              lines.push(`${item.marker}${item.seriesName}：${rawValue === null || rawValue === undefined ? "-" : (isYoy ? pct(rawValue) : `${fmt(rawValue, 1)} 元/MWh`)}`);
            });
            return lines.join("<br>");
          }
        },
        legend: { top: 8, right: 16, textStyle: { color: "#74808a", fontSize: 10 } },
        grid: { left: 62, right: 68, top: 54, bottom: 58 },
        xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
        yAxis: [
          { type: "value", name: "元/MWh", scale: true, nameTextStyle: { color: "#74808a" }, ...axisStyle },
          { type: "value", name: "同比", position: "right", min: -yoy.axisMax, max: yoy.axisMax, nameTextStyle: { color: "#c85c54" }, ...axisStyle, axisLabel: { color: "#c85c54", fontSize: 11, formatter: "{value}%" }, splitLine: { show: false } }
        ],
        series: [
          { name: "总值", type: "line", smooth: true, showSymbol: false, data: rows.map((row) => row.total), lineStyle: { width: 2.6 }, areaStyle: { opacity: .08 } },
          { name: "煤电容量", type: "line", smooth: true, showSymbol: false, connectNulls: false, data: rows.map((row) => row.coalCapacity), lineStyle: { width: 1.4, type: "dashed" } },
          { name: "辅助服务", type: "line", smooth: true, showSymbol: false, connectNulls: false, data: rows.map((row) => row.ancillary), lineStyle: { width: 1.2, type: "dotted" } },
          { name: "抽蓄容量", type: "line", smooth: true, showSymbol: false, connectNulls: false, data: rows.map((row) => row.pumpedStorage), lineStyle: { width: 1.2, type: "dotted" } },
          { name: "总值同比", type: "bar", yAxisIndex: 1, barMaxWidth: 14, data: yoy.data, itemStyle: { color: "rgba(197,166,111,.28)", borderRadius: [3, 3, 0, 0] }, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "rgba(197,166,111,.35)", type: "dashed" }, data: [{ yAxis: 0 }] } }
        ]
      });
    };
    const renderSystemFeeHistory = (province) => {
      if (!systemFeeBody) return;
      const rows = data.systemFeeHistory.filter((row) => row.province === province && row.total !== null && row.total !== undefined);
      if (systemFeeNote) {
        const latest = rows[0];
        const prefix = systemFeeExpanded ? "全部公开窗口" : "最近 5 月";
        systemFeeNote.textContent = latest ? `${province} ${prefix} / 共 ${rows.length} 月，最新 ${latest.month}` : "暂无系统运行费折价总值";
      }
      const visibleRows = systemFeeExpanded ? rows : rows.slice(0, 5);
      systemFeeBody.innerHTML = visibleRows.map((row) => `
        <tr>
          <td>${row.province}</td>
          <td>${row.month}</td>
          <td>${fmt(row.total, 1)}</td>
          <td>${pct(row.totalWow)}</td>
          <td>${fmt(row.coalCapacity, 1)}</td>
          <td>${fmt(row.ancillary, 1)}</td>
          <td>${fmt(row.pumpedStorage, 1)}</td>
          <td>${fmt(row.renewableMechanism, 1)}</td>
        </tr>
      `).join("");
      if (systemFeeToggle) systemFeeToggle.textContent = systemFeeExpanded ? "收起" : `展开全部 ${rows.length}`;
      renderSystemFeeChart(province);
    };
    if (systemFeeSelect && systemFeeBody && data.systemFeeHistory && systemFeeProvinces.length) {
      systemFeeSelect.innerHTML = systemFeeProvinces.map((province) => `<option value="${province}">${province}</option>`).join("");
      systemFeeSelect.value = preferredSystemFeeProvince;
      systemFeeSelect.addEventListener("change", () => renderSystemFeeHistory(systemFeeSelect.value));
      if (systemFeeToggle) {
        systemFeeToggle.addEventListener("click", () => {
          systemFeeExpanded = !systemFeeExpanded;
          renderSystemFeeHistory(systemFeeSelect.value);
        });
      }
      renderSystemFeeHistory(systemFeeSelect.value);
    }

    const systemFeeComponentMonth = document.getElementById("system-fee-component-month");
    const systemFeeComponentScope = document.getElementById("system-fee-component-scope");
    const systemFeeComponentBody = document.getElementById("system-fee-component-body");
    const systemFeeComponentNote = document.getElementById("system-fee-component-note");
    const systemFeeComponentStatus = document.getElementById("system-fee-component-status");
    const systemFeeComponentTitle = document.getElementById("system-fee-component-title");
    const componentRows = Array.isArray(data.systemFeeComponents) ? data.systemFeeComponents : [];
    const componentCoverage = Array.isArray(data.systemFeeComponentCoverage) ? data.systemFeeComponentCoverage : [];
    const componentMonths = [...new Set(componentCoverage.map((row) => row.month).filter(Boolean))]
      .sort((a, b) => String(b).localeCompare(String(a)));
    const componentScopesForMonth = (month) => componentCoverage
      .filter((row) => row.month === month)
      .sort((a, b) => {
        const aMissing = a.status === "NOT_PUBLISHED";
        const bMissing = b.status === "NOT_PUBLISHED";
        if (aMissing !== bMissing) return aMissing ? 1 : -1;
        return String(a.gridScope).localeCompare(String(b.gridScope), "zh-Hans-CN");
      });
    const componentLevelLabel = {
      total: "合计",
      total_tier: "分档合计",
      component: "一级分项",
      subcomponent: "二级子项"
    };
    const formatComponentMonth = (month) => {
      const [year, monthNumber] = String(month).split("-");
      return `${year}年${Number(monthNumber)}月`;
    };
    const renderSystemFeeComponents = (month, gridScope) => {
      if (!systemFeeComponentBody) return;
      const componentScopes = componentScopesForMonth(month);
      const coverage = componentScopes.find((row) => row.gridScope === gridScope);
      const rows = componentRows.filter((row) => row.month === month && row.gridScope === gridScope);
      if (systemFeeComponentTitle) systemFeeComponentTitle.textContent = `${formatComponentMonth(month)}系统运行费完整分项`;
      if (!rows.length) {
        systemFeeComponentBody.innerHTML = `<tr class="is-missing"><td>-</td><td colspan="3">${formatComponentMonth(month)}暂未公布，不补值</td></tr>`;
        if (systemFeeComponentStatus) systemFeeComponentStatus.textContent = "暂未公布";
        if (systemFeeComponentNote) systemFeeComponentNote.textContent = coverage?.notes || `${gridScope} 暂无${formatComponentMonth(month)}公开表`;
        return;
      }
      systemFeeComponentBody.innerHTML = rows.map((row) => {
        const detail = row.valueTier || row.parentItem || "-";
        const indentClass = row.itemLevel === "subcomponent" ? " is-subcomponent" : "";
        return `<tr class="${indentClass}">
          <td>${componentLevelLabel[row.itemLevel] || row.itemLevel}</td>
          <td>${row.item}</td>
          <td>${detail}</td>
          <td><strong>${fmt(row.value, 3)}</strong></td>
        </tr>`;
      }).join("");
      const statusText = coverage?.status === "IMAGE_VERIFIED"
        ? "原表图已核"
        : coverage?.status === "IMAGE_VERIFIED_REUSED_DETAIL"
          ? "合计已核·分项复用"
          : "原值保留·待复核";
      if (systemFeeComponentStatus) systemFeeComponentStatus.textContent = statusText;
      if (systemFeeComponentNote) systemFeeComponentNote.textContent = `${gridScope} · ${formatComponentMonth(month)} · ${rows.length}条数值`;
    };
    const populateSystemFeeComponentScopes = (month, preferredScope = null) => {
      if (!systemFeeComponentScope) return;
      const componentScopes = componentScopesForMonth(month);
      systemFeeComponentScope.innerHTML = componentScopes.map((row) => `<option value="${row.gridScope}">${row.gridScope}${row.status === "NOT_PUBLISHED" ? "（未公布）" : ""}</option>`).join("");
      systemFeeComponentScope.value = preferredScope && componentScopes.some((row) => row.gridScope === preferredScope)
        ? preferredScope
        : (componentScopes.some((row) => row.gridScope === "安徽电网") ? "安徽电网" : componentScopes[0]?.gridScope || "");
      renderSystemFeeComponents(month, systemFeeComponentScope.value);
    };
    if (systemFeeComponentMonth && systemFeeComponentScope && componentMonths.length) {
      systemFeeComponentMonth.innerHTML = componentMonths.map((month) => `<option value="${month}">${formatComponentMonth(month)}</option>`).join("");
      systemFeeComponentMonth.value = componentMonths[0];
      systemFeeComponentMonth.addEventListener("change", () => populateSystemFeeComponentScopes(systemFeeComponentMonth.value));
      systemFeeComponentScope.addEventListener("change", () => renderSystemFeeComponents(systemFeeComponentMonth.value, systemFeeComponentScope.value));
      populateSystemFeeComponentScopes(systemFeeComponentMonth.value);
    }

    const systemFeeRankingMonth = document.getElementById("system-fee-ranking-month");
    const systemFeeRankingBody = document.getElementById("system-fee-ranking-body");
    const systemFeeRankingNote = document.getElementById("system-fee-ranking-note");
    const systemFeeRankingCoverage = document.getElementById("system-fee-ranking-coverage");
    const systemFeeRankingHigh = document.getElementById("system-fee-ranking-high");
    const systemFeeRankingHighProvince = document.getElementById("system-fee-ranking-high-province");
    const systemFeeRankingMedian = document.getElementById("system-fee-ranking-median");
    const systemFeeRankingLow = document.getElementById("system-fee-ranking-low");
    const systemFeeRankingLowProvince = document.getElementById("system-fee-ranking-low-province");
    const systemFeeRankingMonths = data.systemFeeHistory
      ? [...new Set(data.systemFeeHistory.map((row) => row.month).filter(Boolean))].sort((a, b) => String(b).localeCompare(String(a)))
      : [];
    const renderSystemFeeRanking = (month) => {
      if (!systemFeeRankingBody) return;
      const rows = data.systemFeeHistory
        .filter((row) => row.month === month)
        .sort((a, b) => {
          const aValid = a.total !== null && a.total !== undefined;
          const bValid = b.total !== null && b.total !== undefined;
          if (aValid !== bValid) return aValid ? -1 : 1;
          if (aValid && Number(b.total) !== Number(a.total)) return Number(b.total) - Number(a.total);
          return String(a.province).localeCompare(String(b.province), "zh-Hans-CN");
        });
      const validCount = rows.filter((row) => row.total !== null && row.total !== undefined).length;
      const validRows = rows.filter((row) => row.total !== null && row.total !== undefined);
      const maxAbsTotal = Math.max(...validRows.map((row) => Math.abs(Number(row.total))), 1);
      const sortedTotals = validRows.map((row) => Number(row.total)).sort((a, b) => a - b);
      const medianTotal = sortedTotals.length % 2
        ? sortedTotals[(sortedTotals.length - 1) / 2]
        : (sortedTotals[sortedTotals.length / 2 - 1] + sortedTotals[sortedTotals.length / 2]) / 2;
      const highest = validRows[0];
      const lowest = validRows[validRows.length - 1];
      if (systemFeeRankingHigh) systemFeeRankingHigh.textContent = highest ? `${fmt(highest.total, 1)} 元/MWh` : "-";
      if (systemFeeRankingHighProvince) systemFeeRankingHighProvince.textContent = highest?.province || "-";
      if (systemFeeRankingMedian) systemFeeRankingMedian.textContent = Number.isFinite(medianTotal) ? `${fmt(medianTotal, 1)} 元/MWh` : "-";
      if (systemFeeRankingLow) systemFeeRankingLow.textContent = lowest ? `${fmt(lowest.total, 1)} 元/MWh` : "-";
      if (systemFeeRankingLowProvince) systemFeeRankingLowProvince.textContent = lowest?.province || "-";
      let rank = 0;
      systemFeeRankingBody.innerHTML = rows.map((row) => {
        const hasTotal = row.total !== null && row.total !== undefined;
        if (hasTotal) rank += 1;
        const value = hasTotal ? Number(row.total) : null;
        const barWidth = hasTotal ? Math.min(50, Math.abs(value) / maxAbsTotal * 50) : 0;
        const rankClass = rank <= 3 && hasTotal ? ` rank-${rank}` : "";
        return `
          <tr class="${hasTotal ? "" : "is-missing"}${rankClass}">
            <td><span class="province-rank-badge">${hasTotal ? rank : "-"}</span></td>
            <td>${row.province}</td>
            <td class="system-fee-total-cell">
              ${hasTotal ? `<span class="system-fee-zero-line" aria-hidden="true"></span><span class="system-fee-value-bar ${value >= 0 ? "is-positive" : "is-negative"}" style="width:${barWidth}%"></span>` : ""}
              <strong>${fmt(row.total, 1)}</strong>
            </td>
            <td>${pct(row.totalWow)}</td>
            <td>${fmt(row.coalCapacity, 1)}</td>
            <td>${fmt(row.ancillary, 1)}</td>
            <td>${fmt(row.pumpedStorage, 1)}</td>
            <td>${fmt(row.renewableMechanism, 1)}</td>
            <td>${row.componentScope ? `<button class="compact system-fee-component-jump" type="button" data-month="${month}" data-scope="${row.componentScope}">${row.componentStatus === "NOT_PUBLISHED" ? "查看状态" : `查看 ${row.componentCount || ""} 项`}</button>` : "-"}</td>
          </tr>
        `;
      }).join("");
      systemFeeRankingBody.querySelectorAll(".system-fee-component-jump").forEach((button) => {
        button.addEventListener("click", () => {
          const scope = button.dataset.scope;
          const componentMonth = button.dataset.month;
          if (!scope || !componentMonth || !systemFeeComponentScope || !systemFeeComponentMonth) return;
          systemFeeComponentMonth.value = componentMonth;
          populateSystemFeeComponentScopes(componentMonth, scope);
          document.querySelector(".system-fee-component-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      const missingCount = rows.length - validCount;
      if (systemFeeRankingCoverage) systemFeeRankingCoverage.textContent = `${validCount} / ${rows.length} 个省份有总值`;
      if (systemFeeRankingNote) {
        systemFeeRankingNote.textContent = `${month}，按总值降序${missingCount ? `；${missingCount} 个省份暂无总值，列于表尾` : "；全部省份均有总值"}`;
      }
    };
    if (systemFeeRankingMonth && systemFeeRankingBody && systemFeeRankingMonths.length) {
      systemFeeRankingMonth.innerHTML = systemFeeRankingMonths.map((month) => {
        const [year, monthNumber] = String(month).split("-");
        return `<option value="${month}">${year}年${monthNumber}月</option>`;
      }).join("");
      systemFeeRankingMonth.value = systemFeeRankingMonths[0];
      systemFeeRankingMonth.addEventListener("change", () => renderSystemFeeRanking(systemFeeRankingMonth.value));
      renderSystemFeeRanking(systemFeeRankingMonth.value);
    }
  };

  const renderBars = (id, rows, maxValue, className = "") => {
    const node = document.getElementById(id);
    if (!node) return;
    node.innerHTML = rows.map((row) => {
      const width = maxValue ? Math.max(0, Math.min(100, (Number(row.value || 0) / maxValue) * 100)) : 0;
      return `
        <div class="bar-row">
          <div>${row.label}</div>
          <div class="track"><div class="fill ${className}" style="width:${width}%"></div></div>
          <div>${row.display}</div>
        </div>
      `;
    }).join("");
  };

  const findByMonth = (rows, month) => rows.find((row) => row.month === month) || {};

  const bindMonthSelect = (id, rows, preferredMonth, onChange) => {
    const select = document.getElementById(id);
    if (!select || !rows?.length) return;
    const months = rows.map((row) => row.month);
    const selected = setSelectOptions(select, months, preferredMonth || months[0]);
    select.addEventListener("change", () => onChange(select.value));
    onChange(selected);
  };

  const renderProvinceCapacity = () => {
    const monthlyRows = data.provincePowerMonthly || [];
    const capacityRows = data.provinceInstalledCapacityMonthly || data.provinceInstalledCapacityAnnual || [];
    if (!monthlyRows.length) return;
    const fields = [
      { label: "总装机", field: "total" },
      { label: "水电", field: "hydro" },
      { label: "火电", field: "thermal" },
      { label: "风电", field: "wind" },
      { label: "太阳能（不含分布式）", field: "solar6000" },
      { label: "核电", field: "nuclear" }
    ];
    const capacitySeriesColors = {
      hydro: "#334e68",
      thermal: "#d49a3a",
      wind: "#2f7e86",
      solar6000: "#c85c54",
      nuclear: "#7c78a7",
      solar: "#c85c54"
    };
    const hasValue = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
    const provinces = [...new Set(monthlyRows.map((row) => row.province))].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    const yoyFor = (rows, index, field) => {
      const current = rows[index];
      const previous = rows.find((row) => row.month === `${Number(current.month.slice(0, 4)) - 1}${current.month.slice(4)}`);
      if (!previous || !hasValue(current[field]) || !hasValue(previous[field]) || Number(previous[field]) === 0) return null;
      return changePct(Number(current[field]), Number(previous[field]));
    };
    const metricOptions = [
      { label: "\u603b\u53d1\u7535\u91cf", field: "generation", valueName: "\u603b\u53d1\u7535\u91cf" },
      { label: "\u603b\u7528\u7535\u91cf", field: "consumption", valueName: "\u603b\u7528\u7535\u91cf" },
      { label: "\u706b\u7535\u53d1\u7535\u91cf", field: "thermalGeneration", valueName: "\u706b\u7535\u53d1\u7535\u91cf" },
      { label: "\u6c34\u7535\u53d1\u7535\u91cf", field: "hydroGeneration", valueName: "\u6c34\u7535\u53d1\u7535\u91cf" },
      { label: "\u6838\u7535\u53d1\u7535\u91cf", field: "nuclearGeneration", valueName: "\u6838\u7535\u53d1\u7535\u91cf" },
      { label: "\u98ce\u7535\u53d1\u7535\u91cf", field: "windGeneration", valueName: "\u98ce\u7535\u53d1\u7535\u91cf" },
      { label: "\u5149\u4f0f\u53d1\u7535\u91cf", field: "solarGeneration", valueName: "\u5149\u4f0f\u53d1\u7535\u91cf" }
    ];
    const cumulativeFields = [...new Set(metricOptions.map((item) => item.field))];
    const buildCumulativeRows = (rows) => rows.map((row) => {
      const year = row.month.slice(0, 4);
      const coveredRows = rows.filter((item) => item.month.startsWith(year) && item.month <= row.month);
      const cumulativeRow = {
        ...row,
        coveredMonths: coveredRows.map((item) => item.month)
      };
      cumulativeFields.forEach((field) => {
        const values = coveredRows.filter((item) => hasValue(item[field])).map((item) => Number(item[field]));
        cumulativeRow[field] = values.length ? +values.reduce((sum, value) => sum + value, 0).toFixed(4) : null;
      });
      return cumulativeRow;
    });
    const cumulativeYoyFor = (monthlyProvinceRows, cumulativeRow, field) => {
      if (!hasValue(cumulativeRow[field]) || !cumulativeRow.coveredMonths?.length) return null;
      const priorValues = cumulativeRow.coveredMonths.map((month) => {
        const priorMonth = `${Number(month.slice(0, 4)) - 1}${month.slice(4)}`;
        return monthlyProvinceRows.find((row) => row.month === priorMonth)?.[field];
      });
      if (priorValues.some((value) => !hasValue(value))) return null;
      const priorTotal = priorValues.reduce((sum, value) => sum + Number(value), 0);
      return priorTotal ? changePct(Number(cumulativeRow[field]), priorTotal) : null;
    };

    const provinceSelect = document.getElementById("province-capacity-province");
    const provinceCumulativeButton = document.getElementById("province-overview-cumulative");
    const provinceMonthlyButton = document.getElementById("province-overview-monthly");
    let provinceOverviewMode = "monthly";
    const setProvinceModeButtonState = (button, active) => {
      if (!button) return;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    };
    const renderProfile = (province) => {
      const monthlyProvinceRows = monthlyRows.filter((row) => row.province === province).sort((a, b) => a.month.localeCompare(b.month));
      const cumulativeMode = provinceOverviewMode === "cumulative";
      const provinceRows = cumulativeMode ? buildCumulativeRows(monthlyProvinceRows) : monthlyProvinceRows;
      const provinceCapacity = capacityRows
        .filter((row) => row.province === province && !String(row.period || "").endsWith("-01"))
        .sort((a, b) => a.period.localeCompare(b.period));
      const latestGeneration = provinceRows.filter((row) => hasValue(row.generation)).at(-1) || {};
      const latestConsumption = provinceRows.filter((row) => hasValue(row.consumption)).at(-1) || {};
      const latestCapacity = provinceCapacity.filter((row) => hasValue(row.total)).at(-1) || {};
      const latestCoverage = Math.max(latestGeneration.coveredMonths?.length || 0, latestConsumption.coveredMonths?.length || 0);

      setProvinceModeButtonState(provinceCumulativeButton, cumulativeMode);
      setProvinceModeButtonState(provinceMonthlyButton, !cumulativeMode);
      setText("province-capacity-period", `${province} · ${cumulativeMode ? "已披露月累计" : "滚动近两年"}`);
      setText("province-generation-latest", hasValue(latestGeneration.generation) ? `${fmt(latestGeneration.generation, 1)} 亿kWh` : "—");
      setText("province-generation-note", latestGeneration.month ? `${formatTimeLabel(latestGeneration.month)} ${cumulativeMode ? `${latestGeneration.coveredMonths.length} 个已披露月累计` : "当月值"}` : "暂无可靠值");
      setText("province-consumption-latest", hasValue(latestConsumption.consumption) ? `${fmt(latestConsumption.consumption, 1)} 亿kWh` : "—");
      setText("province-consumption-note", latestConsumption.month ? `${formatTimeLabel(latestConsumption.month)} ${cumulativeMode ? `${latestConsumption.coveredMonths.length} 个已披露月累计` : "当月值"}` : "暂无可靠值");
      setText("province-capacity-latest", hasValue(latestCapacity.total) ? `${fmt(latestCapacity.total, 1)} 万kW` : "—");
      setText("province-capacity-note", latestCapacity.period ? `${formatTimeLabel(latestCapacity.period.slice(0, 7))} 月末值` : "暂无可靠值");
      setText("province-month-count-label", cumulativeMode ? "本年累计覆盖" : "有效月份");
      setText("province-month-count", `${cumulativeMode ? latestCoverage : provinceRows.length} 期`);
      setText("province-month-count-note", cumulativeMode ? "仅累计已披露月份" : "缺失月份不插值");
      setText("province-power-trend-title", cumulativeMode ? "累计发用电走势" : "月度发用电走势");
      setText("province-power-trend-note", `${province}，${cumulativeMode ? "已披露月份累计值" : "当月值"}，单位：亿千瓦时`);
      setText("province-capacity-profile-note", `${province}，月末装机结构，单位：万千瓦`);

      renderChart("province-power-trend-chart", {
        tooltip: { ...tooltipStyle, trigger: "axis", valueFormatter: (value) => value === null || value === undefined ? "—" : `${fmt(value, 1)} 亿千瓦时` },
        legend: { top: 8, textStyle: { color: "#74808a" } },
        grid: { left: 58, right: 24, top: 54, bottom: 42 },
        xAxis: { type: "category", data: provinceRows.map((row) => row.month), ...axisStyle, axisLabel: { ...axisStyle.axisLabel, rotate: 35, interval: 2 } },
        yAxis: { type: "value", name: "亿千瓦时", ...axisStyle },
        series: [
          { name: "发电量", type: "line", smooth: true, symbolSize: 6, connectNulls: false, data: provinceRows.map((row) => row.generation) },
          { name: "全社会用电量", type: "line", smooth: true, symbolSize: 6, connectNulls: false, data: provinceRows.map((row) => row.consumption) }
        ]
      });

      const metricSelect = document.getElementById("province-power-metric");
      const renderPowerTrend = (label) => {
        const option = metricOptions.find((item) => item.label === label) || metricOptions[0];
        const trendRows = provinceRows.map((row, index) => ({
          ...row,
          yoy: cumulativeMode
            ? cumulativeYoyFor(monthlyProvinceRows, row, option.field)
            : yoyFor(provinceRows, index, option.field)
        }));
        setText(
          "province-power-trend-note",
          `${province}，${option.valueName}${cumulativeMode ? "已披露月份累计值" : "当月值"}及同比增速，单位：亿千瓦时`
        );
        renderChart("province-power-trend-chart", {
          tooltip: { ...tooltipStyle, trigger: "axis" },
          legend: { top: 8, textStyle: { color: "#74808a" } },
          grid: { left: 58, right: 58, top: 54, bottom: 76 },
        xAxis: { type: "category", data: trendRows.map((row) => row.month), ...axisStyle, axisLabel: { ...axisStyle.axisLabel, rotate: 35, interval: 2 } },
          dataZoom: [
            { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
            { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
          ],
          yAxis: [
            { type: "value", name: "亿千瓦时", ...axisStyle },
            { type: "value", name: "同比", ...axisStyle, axisLabel: { color: "#74808a", formatter: (value) => `${value}%` } }
          ],
          series: [
            {
              name: `${cumulativeMode ? "累计" : ""}${option.valueName}`,
              type: "bar",
              barMaxWidth: 24,
              data: trendRows.map((row) => hasValue(row[option.field]) ? row[option.field] : null),
              itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] }
            },
            {
              name: "同比增速",
              type: "line",
              yAxisIndex: 1,
              smooth: true,
              symbolSize: 6,
              connectNulls: false,
              data: trendRows.map((row) => row.yoy),
              lineStyle: { width: 2.5, color: "#c85c54" },
              itemStyle: { color: "#c85c54" }
            }
          ]
        });
      };
      if (metricSelect) {
        const selectedMetric = setSelectOptions(metricSelect, metricOptions.map((item) => item.label), metricSelect.value || metricOptions[0].label);
        metricSelect.onchange = () => renderPowerTrend(metricSelect.value);
        renderPowerTrend(selectedMetric);
      } else {
        renderPowerTrend(metricOptions[0].label);
      }

      const missingLabels = fields
        .filter(({ field }) => !hasValue(latestCapacity[field]))
        .map(({ label }) => label);
      const quality = missingLabels.length ? `缺失字段：${missingLabels.join("、")}。` : "六类字段完整。";
      const qualityDetail = latestCapacity.scopeNotes ? ` ${latestCapacity.scopeNotes}` : "";
      setText("province-capacity-quality-note", `${quality}${qualityDetail} 装机按月末观测展示；太阳能含分布式全口径另列于明细表。`);

      renderChart("province-capacity-profile-chart", {
        tooltip: singleStackItemTooltip("万千瓦"),
        legend: { top: 8, left: "center", width: "92%", itemWidth: 13, itemHeight: 8, textStyle: { color: "#74808a", fontSize: 10 } },
        grid: { left: 58, right: 24, top: 72, bottom: 76 },
        xAxis: { type: "category", data: provinceCapacity.map((row) => row.period.slice(0, 7)), ...axisStyle },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: { type: "value", name: "万千瓦", ...axisStyle },
        series: [
          ...fields.slice(1).map(({ label, field }) => ({
          name: label,
          type: "bar",
          stack: "装机结构",
          barMaxWidth: 54,
          emphasis: { focus: "series" },
          itemStyle: { color: capacitySeriesColors[field] },
          data: provinceCapacity.map((row) => hasValue(row[field]) ? row[field] : null)
          })),
          {
            name: "太阳能（含分布式）",
            type: "line",
            smooth: true,
            symbolSize: 5,
            lineStyle: { width: 2.5, color: capacitySeriesColors.solar },
            itemStyle: { color: capacitySeriesColors.solar },
            data: provinceCapacity.map((row) => hasValue(row.solar) ? row.solar : null)
          }
        ]
      });

      const body = document.getElementById("province-capacity-body");
      const detailHead = document.getElementById("province-power-detail-head");
      if (detailHead) {
        detailHead.innerHTML = cumulativeMode
          ? "<th>截至月份</th><th>累计发电量</th><th>累计同比</th><th>累计用电量</th><th>累计同比</th><th>月末总装机</th><th>装机口径</th>"
          : "<th>月份</th><th>发电量</th><th>同比</th><th>用电量</th><th>同比</th><th>总装机</th><th>装机口径</th>";
      }
      if (body) {
        body.innerHTML = provinceRows.slice().reverse().map((row, reverseIndex) => {
          const index = provinceRows.length - 1 - reverseIndex;
          const generationYoy = cumulativeMode
            ? cumulativeYoyFor(monthlyProvinceRows, row, "generation")
            : yoyFor(provinceRows, index, "generation");
          const consumptionYoy = cumulativeMode
            ? cumulativeYoyFor(monthlyProvinceRows, row, "consumption")
            : yoyFor(provinceRows, index, "consumption");
          return `<tr>
            <td>${formatTimeLabel(row.month)}</td>
            <td>${hasValue(row.generation) ? fmt(row.generation, 1) : "—"}</td>
            <td>${generationYoy === null ? "—" : pct(generationYoy)}</td>
            <td>${hasValue(row.consumption) ? fmt(row.consumption, 1) : "—"}</td>
            <td>${consumptionYoy === null ? "—" : pct(consumptionYoy)}</td>
            <td>${hasValue(row.capacity) ? fmt(row.capacity, 1) : "—"}</td>
            <td>${row.capacityScope || "未披露"}</td>
          </tr>`;
        }).join("");
      }

      const capacityBody = document.getElementById("province-capacity-detail-body");
      if (capacityBody) {
        capacityBody.innerHTML = provinceCapacity.slice().reverse().map((row) => `<tr>
          <td>${formatTimeLabel(row.month || row.period)}</td>
          <td>${hasValue(row.total) ? fmt(row.total, 1) : "—"}</td>
          <td>${hasValue(row.thermal) ? fmt(row.thermal, 1) : "—"}</td>
          <td>${hasValue(row.hydro) ? fmt(row.hydro, 1) : "—"}</td>
          <td>${hasValue(row.nuclear) ? fmt(row.nuclear, 1) : "—"}</td>
          <td>${hasValue(row.wind) ? fmt(row.wind, 1) : "—"}</td>
          <td>${hasValue(row.solar) ? fmt(row.solar, 1) : "—"}</td>
          <td>${hasValue(row.solar6000) ? fmt(row.solar6000, 1) : "—"}</td>
        </tr>`).join("");
      }

      setText(
        "province-capacity-source",
        `${cumulativeMode ? "累计发用电量仅汇总同一年度已披露月份；同比仅在上年同期月份可逐月匹配时计算。" : ""}发电量、用电量单位：亿千瓦时；装机单位：万千瓦。装机来源：Wind EDB（2026-07-16 提取）；太阳能第二口径为全口径减分布式光伏累计并网容量。“—”表示没有该月可靠观测值，不等于 0。`
      );
    };
    if (provinceSelect) {
      const selectedProvince = setSelectOptions(provinceSelect, provinces, provinces.includes("福建") ? "福建" : provinces[0]);
      provinceSelect.addEventListener("change", () => renderProfile(provinceSelect.value));
      if (provinceCumulativeButton) {
        provinceCumulativeButton.addEventListener("click", () => {
          provinceOverviewMode = "cumulative";
          renderProfile(provinceSelect.value);
        });
      }
      if (provinceMonthlyButton) {
        provinceMonthlyButton.addEventListener("click", () => {
          provinceOverviewMode = "monthly";
          renderProfile(provinceSelect.value);
        });
      }
      renderProfile(selectedProvince);
    }
  };

  const normalizeVisibleTimeText = () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (node.parentElement?.closest("script,style")) return;
      const next = normalizeTimeText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    });
  };

  const renderPowerPage = () => {
    if (!document.getElementById("power-overview-cumulative")) return;
    if (!data.powerConsumptionMonthly || !data.powerGenerationMonthly || !data.installedCapacityMonthly) return;
    const consumption = data.powerConsumptionMonthly[0];
    const generation = data.powerGenerationMonthly[0];
    const capacity = data.installedCapacityMonthly[0];
    const additions = data.installedCapacityAdditions?.[0] || {};

    const powerOverview = data.nationalPowerOverview || {};
    const cumulativeOverview = powerOverview.cumulative;
    const monthlyOverview = powerOverview.monthly || {
      period: consumption.month,
      consumption: consumption.total,
      consumptionYoy: consumption.totalYoy,
      generation: generation.total,
      generationYoy: generation.totalYoy,
      capacity: capacity.total,
      capacityYoy: capacity.totalYoy,
      additionsGw: Number(additions.total || 0) / 100
    };
    const overviewCumulativeButton = document.getElementById("power-overview-cumulative");
    const overviewMonthlyButton = document.getElementById("power-overview-monthly");
    let powerOverviewMode = cumulativeOverview ? "cumulative" : "monthly";
    const cumulativeHistoryRows = (data.nationalPowerCumulativeHistory || [])
      .filter((row) => Number.isFinite(Number(row.consumption)));
    const setOverviewButtonState = (button, active) => {
      if (!button) return;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    };
    const renderPowerOverview = (mode) => {
      const cumulativeMode = mode === "cumulative" && cumulativeOverview;
      const overview = cumulativeMode ? cumulativeOverview : monthlyOverview;
      setOverviewButtonState(overviewCumulativeButton, Boolean(cumulativeMode));
      setOverviewButtonState(overviewMonthlyButton, !cumulativeMode);
      setText("power-consumption-label", cumulativeMode ? "累计用电量" : "单月用电量");
      setText("power-generation-label", cumulativeMode ? "累计发电量" : "单月发电量");
      setText("power-capacity-label", "月末总装机");
      setText("power-additions-label", cumulativeMode ? "年内新增装机" : "单月新增装机");
      setText("power-consumption-total", `${fmt(overview.consumption)} 亿kWh`);
      setText("power-consumption-note", `${overview.period}，同比 ${pct(overview.consumptionYoy)}`);
      setText("power-generation-total", `${fmt(overview.generation)} 亿kWh`);
      setText("power-generation-note", `${overview.period}，同比 ${pct(overview.generationYoy)}`);
      setText("power-capacity-total", `${fmt(overview.capacity / 10000, 1)} 亿kW`);
      setText("power-capacity-note", `${powerOverview.period || overview.period}，同比 ${pct(overview.capacityYoy)}`);
      setText("power-additions-total", `${fmt(overview.additionsGw, 1)} GW`);
      setText(
        "power-additions-note",
        cumulativeMode
          ? `${overview.period}，同比 ${pct(overview.additionsYoy)}`
          : `${overview.period}，风光新增 ${fmt(((additions.wind || 0) + (additions.solar || 0)) / 100, 1)} GW`
      );
      setText(
        "power-overview-note",
        cumulativeMode
          ? "累计口径：发用电量和新增装机为年初至最新月；总装机为最新月末存量"
          : "月度口径：发用电量和新增装机为最新单月；总装机仍为最新月末存量"
      );
    };
    const monthlyBalanceRows = data.powerConsumptionMonthly
      .map((row) => ({ ...row, capacity: findByMonth(data.installedCapacityMonthly, row.month) }))
      .filter((row) => row.totalYoy !== null && row.totalYoy !== undefined && row.capacity.totalYoy !== null && row.capacity.totalYoy !== undefined)
      .slice()
      .reverse();
    const generationTrendRows = data.powerGenerationMonthly.slice().reverse();
    const additionsTrendRows = (data.installedCapacityAdditions || []).slice().reverse();
    const renderBalanceChart = () => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      const rows = cumulativeMode
        ? cumulativeHistoryRows.filter((row) => Number.isFinite(row.consumptionYoy) && Number.isFinite(row.capacityYoy))
        : monthlyBalanceRows;
      const consumptionYoy = (row) => cumulativeMode ? row.consumptionYoy : row.totalYoy;
      const capacityYoy = (row) => cumulativeMode ? row.capacityYoy : row.capacity.totalYoy;
      const latestRow = rows[rows.length - 1];
      if (latestRow) {
        const gap = Number(consumptionYoy(latestRow)) - Number(capacityYoy(latestRow));
        setText("power-balance-signal", `${latestRow.month} ${gap >= 0 ? "需求快" : "供给快"} ${Math.abs(gap).toFixed(1)}pct`);
      }
      setText("power-balance-title", cumulativeMode ? "累计用电与装机增速差" : "单月用电与月末装机增速差");
      setText(
        "power-balance-description",
        cumulativeMode
          ? "累计用电同比减总装机同比：正值提示需求快于供给扩张"
          : "单月用电同比减月末总装机同比：观察当月需求与供给存量增速差"
      );
      renderChart("power-balance-chart", {
        tooltip: { ...tooltipStyle, valueFormatter: (value) => `${Number(value).toFixed(1)}%` },
        legend: { top: 10, textStyle: { color: "#74808a" } },
        grid: { left: 56, right: 28, top: 58, bottom: 42 },
        xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
        yAxis: { type: "value", name: "%", ...axisStyle },
        series: [
          {
            name: `${cumulativeMode ? "累计" : "单月"}用电-装机增速差`,
            type: "bar",
            barMaxWidth: 18,
            data: rows.map((row) => +(Number(consumptionYoy(row)) - Number(capacityYoy(row))).toFixed(1)),
            itemStyle: { color: "#2f7e86", borderRadius: [4, 4, 0, 0] },
            markLine: { silent: true, symbol: "none", lineStyle: { color: "#f4f1de", type: "dashed" }, data: [{ yAxis: 0 }] }
          },
          {
            name: `${cumulativeMode ? "累计" : "单月"}用电同比`,
            type: "line",
            smooth: true,
            symbolSize: 6,
            data: rows.map(consumptionYoy),
            lineStyle: { width: 3, color: "#334e68" },
            itemStyle: { color: "#334e68" }
          },
          {
            name: "总装机同比",
            type: "line",
            smooth: true,
            symbolSize: 6,
            data: rows.map(capacityYoy),
            lineStyle: { width: 2, color: "#d49a3a" },
            itemStyle: { color: "#d49a3a" }
          }
        ]
      });
    };

    const renderGenerationTrendChart = () => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      setText("power-generation-trend-title", cumulativeMode ? "累计规上发电量及同比" : "单月分电源发电增速");
      setText(
        "power-generation-trend-description",
        cumulativeMode
          ? "年初至最新月累计规上工业发电量；累计同比使用右轴"
          : "观察水火替代与新能源出力，辅助判断火电利用小时和水电业绩弹性"
      );
      if (cumulativeMode) {
        const rows = cumulativeHistoryRows.filter((row) => Number.isFinite(row.generation));
        renderChart("power-generation-trend-chart", {
          tooltip: { ...tooltipStyle },
          legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
          grid: { left: 58, right: 54, top: 58, bottom: 72 },
          xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
          dataZoom: [
            { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
            { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
          ],
          yAxis: [
            { type: "value", name: "亿kWh", ...axisStyle },
            { type: "value", name: "%", ...axisStyle, splitLine: { show: false } }
          ],
          series: [
            { name: "累计规上发电量", type: "bar", barMaxWidth: 24, data: rows.map((row) => row.generation), itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] } },
            { name: "累计同比", type: "line", yAxisIndex: 1, smooth: true, symbolSize: 7, data: rows.map((row) => row.generationYoy), lineStyle: { width: 3, color: "#d49a3a" }, itemStyle: { color: "#d49a3a" } }
          ]
        });
        return;
      }
      renderChart("power-generation-trend-chart", {
        tooltip: { ...tooltipStyle, valueFormatter: (value) => value === null || value === undefined ? "-" : `${Number(value).toFixed(1)}%` },
        legend: { top: 8, itemWidth: 14, itemHeight: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 48, right: 24, top: 58, bottom: 72 },
        xAxis: { type: "category", data: generationTrendRows.map((row) => row.month), ...axisStyle, axisLabel: { ...axisStyle.axisLabel, interval: 1 } },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: { type: "value", name: "%", ...axisStyle },
        series: [
          ["火电", "thermalYoy"],
          ["水电", "hydroYoy"],
          ["核电", "nuclearYoy"],
          ["风电", "windYoy"],
          ["太阳能", "solarYoy"]
        ].map(([name, field]) => ({ name, type: "line", smooth: true, showSymbol: false, emphasis: { focus: "series" }, data: generationTrendRows.map((row) => row[field]) }))
      });
    };

    const renderAdditionsTrendChart = () => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      const sourceFields = cumulativeMode
        ? [["水电", "hydroNetAdditionGw"], ["火电", "thermalNetAdditionGw"], ["核电", "nuclearNetAdditionGw"], ["风电", "windNetAdditionGw"], ["太阳能", "solarNetAdditionGw"]]
        : [["水电", "hydro"], ["火电", "thermal"], ["核电", "nuclear"], ["风电", "wind"], ["太阳能", "solar"]];
      const rows = cumulativeMode ? cumulativeHistoryRows : additionsTrendRows;
      const latestRow = rows[rows.length - 1] || {};
      const windValue = cumulativeMode ? Number(latestRow.windNetAdditionGw || 0) : Number(latestRow.wind || 0) / 100;
      const solarValue = cumulativeMode ? Number(latestRow.solarNetAdditionGw || 0) : Number(latestRow.solar || 0) / 100;
      const totalValue = cumulativeMode ? Number(latestRow.totalNetAdditionGw || 0) : Number(latestRow.total || 0) / 100;
      if (totalValue) setText("power-renewable-addition-share", `${latestRow.month} 风光占${cumulativeMode ? "年内净增" : "新增"} ${((windValue + solarValue) / totalValue * 100).toFixed(0)}%`);
      setText("power-additions-trend-title", cumulativeMode ? "年内净增装机结构" : "单月新增装机结构");
      setText(
        "power-additions-trend-description",
        cumulativeMode
          ? "按月末装机较上年末差值观察年内累计净增结构；与官方新增装机总量分开"
          : "跟踪风光供给释放与传统电源补位，判断消纳压力、电价弹性和设备订单景气"
      );
      renderChart("power-additions-trend-chart", {
        tooltip: singleStackItemTooltip("GW"),
        legend: { top: 8, itemWidth: 14, itemHeight: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 48, right: 24, top: 58, bottom: 72 },
        xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle, axisLabel: { ...axisStyle.axisLabel, interval: 1 } },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: { type: "value", name: "GW", ...axisStyle },
        series: sourceFields.map(([name, field]) => ({
          name,
          type: "bar",
          stack: cumulativeMode ? "年内净增装机" : "新增装机",
          barMaxWidth: 26,
          emphasis: { focus: "series" },
          data: rows.map((row) => cumulativeMode ? row[field] : +(Number(row[field] || 0) / 100).toFixed(1))
        }))
      });
    };

    const industryOptions = [
      { label: "全社会", field: "total", yoyField: "totalYoy" },
      { label: "一产", field: "primary", yoyField: "primaryYoy" },
      { label: "二产", field: "secondary", yoyField: "secondaryYoy" },
      { label: "三产", field: "tertiary", yoyField: "tertiaryYoy" },
      { label: "居民", field: "residential", yoyField: "residentialYoy" }
    ];
    const industryMonthlyRows = (data.powerConsumptionMonthly || [])
      .filter((row) => row.total !== null && row.total !== undefined)
      .sort((a, b) => a.month.localeCompare(b.month));
    const monthlyIndustryRows = industryMonthlyRows.map((row) => ({
      month: row.month,
      label: row.month,
      values: Object.fromEntries(industryOptions.map((option) => [option.field, row[option.field]])),
      yoyValues: Object.fromEntries(industryOptions.map((option) => [option.field, row[option.yoyField]]))
    }));
    const cumulativeIndustryRows = cumulativeHistoryRows.map((row) => ({
      month: row.month,
      label: row.month,
      values: Object.fromEntries(industryOptions.map((option) => [option.field, row[option.field === "total" ? "consumption" : option.field]])),
      yoyValues: Object.fromEntries(industryOptions.map((option) => [option.field, row[option.field === "total" ? "consumptionYoy" : option.yoyField]]))
    }));
    const industrySelect = document.getElementById("power-industry-select");
    const renderIndustryChart = (label) => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      const chartRows = cumulativeMode ? cumulativeIndustryRows : monthlyIndustryRows;
      const option = industryOptions.find((item) => item.label === label) || industryOptions[0];
      const values = chartRows.map((row) => row.values[option.field]);
      const yoyValues = chartRows.map((row) => {
        const storedYoy = row.yoyValues[option.field];
        return storedYoy !== null && storedYoy !== undefined && Number.isFinite(Number(storedYoy))
          ? Number(storedYoy)
          : null;
      });
      const finiteYoyValues = yoyValues.filter((value) => Number.isFinite(value));
      const yoyAxisMax = Math.max(
        5,
        Math.ceil(Math.max(...finiteYoyValues.map((value) => Math.abs(value)), 0) * 1.2 / 5) * 5
      );
      const latestIndex = chartRows.length - 1;
      const latestRow = chartRows[latestIndex] || {};
      const latestYoy = yoyValues[latestIndex];
      const latestValue = values[latestIndex];
      setText("power-industry-title", `分产业${cumulativeMode ? "累计" : "单月"}用电量及同比`);
      setText("power-industry-note", latestRow.month ? `${latestRow.month} ${option.label}${cumulativeMode ? "累计" : "当月"} ${fmt(latestValue)} 亿kWh，同比 ${pct(latestYoy)}` : "选择产业查看走势");
      renderChart("power-industry-year-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const title = items[0]?.axisValue || "";
            return [title, ...items.map((item) => {
              const unit = item.seriesName.includes("同比") ? "%" : " 亿kWh";
              const value = item.value === null || item.value === undefined ? "-" : Number(item.value).toLocaleString("zh-CN", { maximumFractionDigits: 1 });
              return `${item.marker}${item.seriesName}: ${value}${unit}`;
            })].join("<br>");
          }
        },
        legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 58, right: 58, top: 58, bottom: 72 },
        xAxis: { type: "category", data: chartRows.map((row) => row.month), ...axisStyle },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: [
          { type: "value", name: "亿kWh", ...axisStyle },
          { type: "value", name: "%", min: -yoyAxisMax, max: yoyAxisMax, ...axisStyle, splitLine: { show: false } }
        ],
        series: [
          {
            name: `${option.label}${cumulativeMode ? "累计" : ""}`,
            type: "bar",
            barMaxWidth: 28,
            data: values,
            itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] }
          },
          {
            name: "同比",
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            showSymbol: true,
            symbolSize: 7,
            data: yoyValues,
            lineStyle: { width: 3, color: "#d49a3a" },
            itemStyle: { color: "#d49a3a" },
            label: {
              show: true,
              position: "top",
              color: "#b57516",
              fontSize: 10,
              formatter: ({ value }) => value === null || value === undefined ? "" : `${Number(value).toFixed(1)}%`
            },
            markLine: {
              silent: true,
              symbol: "none",
              label: { show: false },
              lineStyle: { color: "rgba(197,166,111,.4)", type: "dashed" },
              data: [{ yAxis: 0 }]
            }
          }
        ]
      });
    };
    if (industrySelect && monthlyIndustryRows.length) {
      const selectedIndustry = setSelectOptions(industrySelect, industryOptions.map((item) => item.label), "二产");
      industrySelect.addEventListener("change", () => renderIndustryChart(industrySelect.value));
      renderIndustryChart(selectedIndustry);
    }

    bindMonthSelect("power-consumption-month", data.powerConsumptionMonthly, consumption.month, (month) => {
      const row = findByMonth(data.powerConsumptionMonthly, month);
      setText("power-consumption-month-note", `${month} 全社会 ${fmt(row.total)} 亿kWh，同比 ${pct(row.totalYoy)}`);
      const bars = [
        { label: "一产", value: row.primary, display: `${fmt(row.primary)} 亿` },
        { label: "二产", value: row.secondary, display: `${fmt(row.secondary)} 亿` },
        { label: "三产", value: row.tertiary, display: `${fmt(row.tertiary)} 亿` },
        { label: "居民", value: row.residential, display: `${fmt(row.residential)} 亿` }
      ];
      renderBars("power-consumption-bars", bars, Math.max(...bars.map((item) => item.value || 0)), "green");
    });

    const monthlyConsumptionStructureRows = (data.powerConsumptionMonthly || [])
      .filter((row) => row.month)
      .slice()
      .sort((a, b) => a.month.localeCompare(b.month));
    const consumptionStructureSeries = [
      { name: "一产", field: "primary" },
      { name: "二产", field: "secondary" },
      { name: "三产", field: "tertiary" },
      { name: "居民", field: "residential" }
    ];
    const renderConsumptionStructureChart = () => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      const rows = cumulativeMode ? cumulativeHistoryRows : monthlyConsumptionStructureRows;
      setText("power-consumption-structure-title", `${cumulativeMode ? "累计" : "单月"}用电量结构`);
      setText("power-consumption-structure-pill", `分产业${cumulativeMode ? "累计" : "单月"}`);
      renderChart("power-consumption-structure-chart", {
        tooltip: {
          ...tooltipStyle,
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const month = items[0]?.axisValueLabel || items[0]?.axisValue || items[0]?.name || "";
            return [month, ...items.map((item) => {
              const value = item.value === null || item.value === undefined
                ? "-"
                : Number(item.value).toLocaleString("zh-CN", { maximumFractionDigits: 1 });
              return `${item.marker}${item.seriesName}：<strong>${value} 亿kWh</strong>`;
            })].join("<br>");
          }
        },
        legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 58, right: 24, top: 58, bottom: 72 },
        xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: { type: "value", name: "亿kWh", ...axisStyle },
        series: consumptionStructureSeries.map((item) => ({
          name: item.name,
          type: "bar",
          stack: "industry",
          barMaxWidth: 28,
          data: rows.map((row) => row[item.field])
        }))
      });
    };

    const powerSourceOptions = [
      { label: "火电", field: "thermal", yoyField: "thermalYoy" },
      { label: "水电", field: "hydro", yoyField: "hydroYoy" },
      { label: "核电", field: "nuclear", yoyField: "nuclearYoy" },
      { label: "风电", field: "wind", yoyField: "windYoy" },
      { label: "太阳能", field: "solar", yoyField: "solarYoy" }
    ];
    const generationSourceRows = data.powerGenerationMonthly
      .slice()
      .reverse();
    const capacitySourceRows = data.installedCapacityMonthly
      .slice()
      .reverse();

    const renderGenerationSourceChart = (label) => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      const sourceToolbar = document.getElementById("power-generation-source-toolbar");
      if (sourceToolbar) sourceToolbar.classList.toggle("is-hidden", cumulativeMode);
      setText("power-generation-source-title", cumulativeMode ? "累计规上发电量及同比" : "分电源单月发电量及同比");
      setText("power-generation-source-pill", cumulativeMode ? "累计总量" : "分电源单月");
      if (cumulativeMode) {
        const rows = cumulativeHistoryRows.filter((row) => Number.isFinite(row.generation));
        const latestRow = rows[rows.length - 1] || {};
        setText("power-generation-source-note", latestRow.month ? `${latestRow.month} 累计规上发电量 ${fmt(latestRow.generation)} 亿kWh，同比 ${pct(latestRow.generationYoy)}` : "暂无累计发电数据");
        renderChart("power-generation-source-chart", {
          tooltip: { ...tooltipStyle },
          legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
          grid: { left: 58, right: 54, top: 58, bottom: 72 },
          xAxis: { type: "category", data: rows.map((row) => row.month), ...axisStyle },
          dataZoom: [
            { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
            { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
          ],
          yAxis: [
            { type: "value", name: "亿kWh", ...axisStyle },
            { type: "value", name: "%", ...axisStyle, splitLine: { show: false } }
          ],
          series: [
            { name: "累计规上发电量", type: "bar", barMaxWidth: 24, data: rows.map((row) => row.generation), itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] } },
            { name: "累计同比", type: "line", yAxisIndex: 1, smooth: true, symbolSize: 7, data: rows.map((row) => row.generationYoy), lineStyle: { width: 3, color: "#d49a3a" }, itemStyle: { color: "#d49a3a" } }
          ]
        });
        return;
      }
      const source = powerSourceOptions.find((item) => item.label === label) || powerSourceOptions[0];
      const latestRow = generationSourceRows[generationSourceRows.length - 1] || {};
      setText("power-generation-source-note", latestRow.month ? `${latestRow.month} ${source.label}发电同比 ${pct(latestRow[source.yoyField])}；总发电量 ${fmt(latestRow.total)} 亿kWh` : "选择电源查看走势");
      renderChart("power-generation-source-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const title = items[0]?.axisValue || "";
            return [title, ...items.map((item) => {
              const unit = item.seriesName.includes("同比") ? "%" : " 亿kWh";
              const value = item.value === null || item.value === undefined ? "-" : Number(item.value).toLocaleString("zh-CN", { maximumFractionDigits: 1 });
              return `${item.marker}${item.seriesName}: ${value}${unit}`;
            })].join("<br>");
          }
        },
        legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 58, right: 54, top: 58, bottom: 72 },
        xAxis: { type: "category", data: generationSourceRows.map((row) => row.month), ...axisStyle },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: [
          { type: "value", name: "亿kWh", ...axisStyle },
          { type: "value", name: "%", ...axisStyle, splitLine: { show: false } }
        ],
        series: [
          {
            name: "规上总发电量",
            type: "bar",
            barMaxWidth: 24,
            data: generationSourceRows.map((row) => row.total),
            itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] }
          },
          {
            name: `${source.label}同比`,
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            symbolSize: 7,
            data: generationSourceRows.map((row) => row[source.yoyField]),
            lineStyle: { width: 3, color: "#d49a3a" },
            itemStyle: { color: "#d49a3a" }
          }
        ]
      });
    };

    const renderCapacitySourceChart = (label) => {
      const cumulativeMode = powerOverviewMode === "cumulative";
      setText("power-capacity-source-title", `分电源${cumulativeMode ? "累计" : "月末"}装机及同比`);
      setText("power-capacity-source-pill", cumulativeMode ? "累计装机" : "月末装机");
      const source = powerSourceOptions.find((item) => item.label === label) || powerSourceOptions[0];
      const values = capacitySourceRows.map((row) => +(Number(row[source.field] || 0) / 10000).toFixed(2));
      const yoyValues = capacitySourceRows.map((row) => {
        if (row[source.yoyField] !== null && row[source.yoyField] !== undefined) return row[source.yoyField];
        const lastYearMonth = `${Number(row.month.slice(0, 4)) - 1}${row.month.slice(4)}`;
        const lastYearRow = findByMonth(data.installedCapacityMonthly, lastYearMonth);
        const base = Number(lastYearRow?.[source.field]);
        if (!base) return null;
        return +(((Number(row[source.field] || 0) / base) - 1) * 100).toFixed(1);
      });
      const latestIndex = capacitySourceRows.length - 1;
      const latestRow = capacitySourceRows[latestIndex] || {};
      const latestYoy = yoyValues[latestIndex];
      setText("power-capacity-source-note", latestRow.month ? `${latestRow.month} ${source.label}装机 ${fmt(Number(latestRow[source.field] || 0) / 10000, 2)} 亿kW，同比 ${pct(latestYoy)}` : "选择电源查看走势");
      renderChart("power-capacity-source-chart", {
        tooltip: {
          ...tooltipStyle,
          formatter: (params) => {
            const items = Array.isArray(params) ? params : [params];
            const title = items[0]?.axisValue || "";
            return [title, ...items.map((item) => {
              const unit = item.seriesName.includes("同比") ? "%" : " 亿kW";
              const value = item.value === null || item.value === undefined ? "-" : Number(item.value).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
              return `${item.marker}${item.seriesName}: ${value}${unit}`;
            })].join("<br>");
          }
        },
        legend: { top: 8, textStyle: { color: "#74808a", fontSize: 11 } },
        grid: { left: 58, right: 54, top: 58, bottom: 72 },
        xAxis: { type: "category", data: capacitySourceRows.map((row) => row.month), ...axisStyle },
        dataZoom: [
          { type: "inside", xAxisIndex: 0, start: 0, end: 100 },
          { type: "slider", xAxisIndex: 0, bottom: 12, height: 18, brushSelect: false }
        ],
        yAxis: [
          { type: "value", name: "亿kW", ...axisStyle },
          { type: "value", name: "%", ...axisStyle, splitLine: { show: false } }
        ],
        series: [
          {
            name: `${source.label}装机`,
            type: "bar",
            barMaxWidth: 24,
            data: values,
            itemStyle: { color: "#334e68", borderRadius: [5, 5, 0, 0] }
          },
          {
            name: `${source.label}同比`,
            type: "line",
            yAxisIndex: 1,
            smooth: true,
            symbolSize: 7,
            data: yoyValues,
            lineStyle: { width: 3, color: "#d49a3a" },
            itemStyle: { color: "#d49a3a" }
          }
        ]
      });
    };

    const generationSourceSelect = document.getElementById("power-generation-source");
    if (generationSourceSelect && generationSourceRows.length) {
      const selectedSource = setSelectOptions(generationSourceSelect, powerSourceOptions.map((item) => item.label), "火电");
      generationSourceSelect.addEventListener("change", () => renderGenerationSourceChart(generationSourceSelect.value));
      renderGenerationSourceChart(selectedSource);
    }
    const capacitySourceSelect = document.getElementById("power-capacity-source");
    if (capacitySourceSelect && capacitySourceRows.length) {
      const selectedSource = setSelectOptions(capacitySourceSelect, powerSourceOptions.map((item) => item.label), "火电");
      capacitySourceSelect.addEventListener("change", () => renderCapacitySourceChart(capacitySourceSelect.value));
      renderCapacitySourceChart(selectedSource);
    }

    bindMonthSelect("power-generation-month", data.powerGenerationMonthly, generation.month, (month) => {
      const row = findByMonth(data.powerGenerationMonthly, month);
      setText("power-generation-month-note", `${month} 发电量 ${fmt(row.total)} 亿kWh，同比 ${pct(row.totalYoy)}`);
      const values = [row.thermalYoy, row.hydroYoy, row.nuclearYoy, row.windYoy, row.solarYoy].filter((value) => value !== null && value !== undefined);
      const minValue = Math.min(0, ...values);
      const bars = [
        { label: "火电", value: row.thermalYoy - minValue, display: pct(row.thermalYoy) },
        { label: "水电", value: row.hydroYoy - minValue, display: pct(row.hydroYoy) },
        { label: "核电", value: row.nuclearYoy - minValue, display: pct(row.nuclearYoy) },
        { label: "风电", value: row.windYoy - minValue, display: pct(row.windYoy) },
        { label: "太阳能", value: row.solarYoy - minValue, display: pct(row.solarYoy) }
      ];
      renderBars("power-generation-bars", bars, Math.max(...bars.map((item) => item.value || 0)), "amber");
    });

    bindMonthSelect("power-capacity-month", data.installedCapacityMonthly, capacity.month, (month) => {
      const row = findByMonth(data.installedCapacityMonthly, month);
      setText("power-capacity-month-note", `${month} 总装机 ${fmt(row.total / 10000, 2)} 亿kW，同比 ${pct(row.totalYoy)}`);
      const bars = [
        { label: "水电", value: row.hydro, display: `${fmt(row.hydro / 10000, 2)} 亿kW` },
        { label: "火电", value: row.thermal, display: `${fmt(row.thermal / 10000, 2)} 亿kW` },
        { label: "核电", value: row.nuclear, display: `${fmt(row.nuclear / 10000, 2)} 亿kW` },
        { label: "风电", value: row.wind, display: `${fmt(row.wind / 10000, 2)} 亿kW` },
        { label: "太阳能", value: row.solar, display: `${fmt(row.solar / 10000, 2)} 亿kW` }
      ];
      renderBars("power-capacity-bars", bars, Math.max(...bars.map((item) => item.value || 0)));
    });

    bindMonthSelect("power-additions-month", data.installedCapacityAdditions || [], additions.month, (month) => {
      const row = findByMonth(data.installedCapacityAdditions || [], month);
      setText("power-additions-month-note", `${month} 净增 ${fmt(row.total / 100, 1)} GW，风光 ${fmt(((row.wind || 0) + (row.solar || 0)) / 100, 1)} GW`);
      const bars = [
        { label: "水电", value: row.hydro, display: `${fmt(row.hydro / 100, 1)} GW` },
        { label: "火电", value: row.thermal, display: `${fmt(row.thermal / 100, 1)} GW` },
        { label: "核电", value: row.nuclear, display: `${fmt(row.nuclear / 100, 1)} GW` },
        { label: "风电", value: row.wind, display: `${fmt(row.wind / 100, 1)} GW` },
        { label: "太阳能", value: row.solar, display: `${fmt(row.solar / 100, 1)} GW` }
      ];
      renderBars("power-additions-bars", bars, Math.max(...bars.map((item) => item.value || 0)), "green");
    });

    const body = document.getElementById("power-monthly-body");
    const detailHead = document.getElementById("power-detail-head");
    const renderPowerDetailTable = () => {
      if (!body || !detailHead) return;
      const cumulativeMode = powerOverviewMode === "cumulative";
      setText("power-detail-title", cumulativeMode ? "累计明细" : "月度明细");
      setText("power-detail-pill", cumulativeMode ? "最新 5 期累计" : "最新 5 期单月");
      if (cumulativeMode) {
        detailHead.innerHTML = "<th>月份</th><th>累计用电量</th><th>累计用电同比</th><th>累计发电量</th><th>累计发电同比</th><th>总装机</th><th>装机同比</th><th>年内净增装机</th>";
        body.innerHTML = cumulativeHistoryRows.slice().reverse().slice(0, 5).map((row) => `
          <tr>
            <td>${row.month}</td>
            <td>${fmt(row.consumption)}</td>
            <td>${pct(row.consumptionYoy)}</td>
            <td>${fmt(row.generation)}</td>
            <td>${pct(row.generationYoy)}</td>
            <td>${Number.isFinite(Number(row.capacity)) ? `${fmt(row.capacity / 10000, 2)} 亿kW` : "—"}</td>
            <td>${pct(row.capacityYoy)}</td>
            <td>${Number.isFinite(Number(row.totalNetAdditionGw)) ? `${fmt(row.totalNetAdditionGw, 1)} GW` : "—"}</td>
          </tr>
        `).join("");
        return;
      }
      const months = [...new Set([
        ...data.powerConsumptionMonthly.map((row) => row.month),
        ...data.powerGenerationMonthly.map((row) => row.month),
        ...data.installedCapacityMonthly.map((row) => row.month)
      ])];
      detailHead.innerHTML = "<th>月份</th><th>单月全社会用电量</th><th>单月用电同比</th><th>单月发电量</th><th>单月发电同比</th><th>月末总装机</th><th>装机同比</th><th>单月新增装机</th>";
      body.innerHTML = months.slice(0, 5).map((month) => {
        const c = findByMonth(data.powerConsumptionMonthly, month);
        const g = findByMonth(data.powerGenerationMonthly, month);
        const cap = findByMonth(data.installedCapacityMonthly, month);
        const add = findByMonth(data.installedCapacityAdditions || [], month);
        return `
          <tr>
            <td>${month}</td>
            <td>${fmt(c.total)}</td>
            <td>${pct(c.totalYoy)}</td>
            <td>${fmt(g.total)}</td>
            <td>${pct(g.totalYoy)}</td>
            <td>${Number.isFinite(Number(cap.total)) ? `${fmt(cap.total / 10000, 2)} 亿kW` : "—"}</td>
            <td>${pct(cap.totalYoy)}</td>
            <td>${Number.isFinite(Number(add.total)) ? `${fmt(add.total / 100, 1)} GW` : "—"}</td>
          </tr>
        `;
      }).join("");
    };

    const renderNationalPowerMode = (mode) => {
      powerOverviewMode = mode === "cumulative" && cumulativeOverview ? "cumulative" : "monthly";
      renderPowerOverview(powerOverviewMode);
      renderBalanceChart();
      renderGenerationTrendChart();
      renderAdditionsTrendChart();
      if (industrySelect) renderIndustryChart(industrySelect.value);
      renderConsumptionStructureChart();
      renderGenerationSourceChart(generationSourceSelect?.value || "火电");
      renderCapacitySourceChart(capacitySourceSelect?.value || "火电");
      renderPowerDetailTable();
    };
    if (overviewCumulativeButton) overviewCumulativeButton.addEventListener("click", () => renderNationalPowerMode("cumulative"));
    if (overviewMonthlyButton) overviewMonthlyButton.addEventListener("click", () => renderNationalPowerMode("monthly"));
    renderNationalPowerMode(powerOverviewMode);
    renderProvinceCapacity();
  };

  const initializeApp = () => {
    installPercentColorizer();
    setupPageRange("hydro-history-range", "workbench-range-hydro", [
      { key: "hydroWeeklyHistory", field: "weekStart" }
    ]);
    setupPageRange("price-history-range", "workbench-range-price", [
      { key: "spotWeeklyHistory", field: "weekStart" },
      { key: "spotMonthlyHistory", field: "month" },
      { key: "centralizedAuctionHistory", field: "month" },
      { key: "proxyPurchaseHistory", field: "month" },
      { key: "systemFeeHistory", field: "month" },
      { key: "dayAheadDailyHistory", field: "date" },
      { key: "dayAheadWeeklyHistory", field: "weekStart" }
    ]);
    setupPageRange("power-history-range", "workbench-range-power", [
      { key: "powerConsumptionMonthly", field: "month" },
      { key: "powerGenerationMonthly", field: "month" },
      { key: "installedCapacityMonthly", field: "month" },
      { key: "installedCapacityAdditions", field: "month" }
    ]);
    renderDashboard();
    renderDataCatalog();
    renderHydroPage();
    renderPricePage();
    renderPowerPage();
    enhanceWideTables();
    normalizeVisibleTimeText();
    waitForEcharts();
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => chartInstances.forEach((chart) => chart.resize()), 120);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
  else initializeApp();
})();
