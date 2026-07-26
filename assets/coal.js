(function () {
  const data = window.COAL_DATA;
  if (!data) return;

  const fmt = (value, digits = 0) => {
    if (value === null || value === undefined || value === "") return "-";
    return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: digits });
  };
  const pct = (value) => {
    if (value === null || value === undefined) return "-";
    return `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(1)}%`;
  };
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  };

  setText("coal-latest-price", `${fmt(data.latest.price)} 元/吨`);
  setText("coal-latest-date", `数据截至 ${data.latest.date}`);
  setText("coal-ytd-average", `${fmt(data.latest.ytdAverage)} 元/吨`);
  setText("coal-month-change", pct(data.latest.monthChangePct));
  setText("coal-month-change-note", `比较 ${data.latest.monthAgoDate} 的 ${fmt(data.latest.monthAgoPrice)} 元/吨`);
  setText("coal-history-count", `${fmt(data.coverage.rowCount)} 条`);
  setText("coal-history-range", `${data.coverage.firstDate} 至 ${data.coverage.lastDate}`);

  const monthChangeNode = document.getElementById("coal-month-change");
  if (monthChangeNode && Number(data.latest.monthChangePct) !== 0) {
    monthChangeNode.classList.add(Number(data.latest.monthChangePct) > 0 ? "is-positive" : "is-negative");
  }

  const years = data.coverage.years;
  const currentYear = Number(data.latest.date.slice(0, 4));
  const currentMonth = Number(data.latest.date.slice(5, 7));
  const currentQuarter = `Q${Math.floor((currentMonth - 1) / 3) + 1}`;
  const tableHead = document.getElementById("coal-average-head");
  const tableBody = document.getElementById("coal-average-body");
  if (tableHead) {
    tableHead.innerHTML = `<tr><th scope="col">期间</th>${years.map((year) => `<th scope="col" class="${year === currentYear ? "current-year-head" : ""}">${year}</th>`).join("")}</tr>`;
  }
  if (tableBody) {
    tableBody.innerHTML = data.periodTable.map((row) => {
      const annual = row.period === "YTD";
      const cells = years.map((year) => {
        const partial = year === currentYear && (row.period === currentQuarter || annual);
        const supplemented = year === 2021 && ["Q3", "Q4", "YTD"].includes(row.period);
        const classes = [partial ? "partial-value" : "", supplemented ? "supplemented-value" : ""].filter(Boolean).join(" ");
        const title = partial
          ? `截至${data.latest.date}的部分期均价`
          : supplemented
            ? "包含华源煤炭工作簿补充的2021-07-09至2021-12-22数据"
            : "";
        return `<td class="${classes}" title="${title}">${fmt(row.values[year])}</td>`;
      }).join("");
      return `<tr class="${annual ? "annual-row" : ""}"><th scope="row">${row.label}</th>${cells}</tr>`;
    }).join("");
  }

  setText(
    "coal-source-note",
    `注：主数据来源 Wind EDB，指标 ${data.source.primary.indexId}「${data.source.primary.metricName}」；` +
      `${data.source.supplement.startDate} 至 ${data.source.supplement.endDate}的${data.source.supplement.observations}个冻结观测值，按华源煤炭工作簿「${data.source.supplement.metricName}」逐日替换（表中†）。` +
      `全序列覆盖 ${data.coverage.firstDate} 至 ${data.coverage.lastDate}。` +
      `${currentYear}年${currentQuarter}及全年/YTD均价为截至${data.latest.date}的部分期数据；非报价日沿用上一有效报价，仅用于季节性曲线连续展示。`
  );

  const moduleGrid = document.getElementById("coal-module-grid");
  if (moduleGrid) {
    moduleGrid.innerHTML = data.modules.map((module) => `
      <article class="coal-module-card is-pending">
        <div class="coal-module-card-head"><h3>${module.name}</h3><span class="coal-module-status">${module.status}</span></div>
        <p>计划频率：${module.cadence}</p>
        <ul>${module.fields.map((field) => `<li>${field}</li>`).join("")}</ul>
      </article>
    `).join("");
  }

  const colors = {
    2020: "#999999",
    2021: "#56B4E9",
    2022: "#0072B2",
    2023: "#E69F00",
    2024: "#009E73",
    2025: "#CC79A7",
    2026: "#D55E00"
  };
  const allValues = data.seasonality.series.flatMap((series) => series.values).filter(Number.isFinite);
  const yMin = Math.max(0, Math.floor((Math.min(...allValues) - 80) / 100) * 100);
  const yMax = Math.ceil((Math.max(...allValues) + 80) / 100) * 100;
  const selectedYears = Object.fromEntries(years.map((year) => [String(year), true]));
  let chart = null;
  let currentMode = "weekly";

  const legendNode = document.getElementById("coal-year-legend");
  if (legendNode) {
    legendNode.innerHTML = years.map((year) => `
      <button type="button" class="coal-legend-button" data-year="${year}" data-current="${year === currentYear}" aria-pressed="true" style="--coal-year-color:${colors[year]}">${year}</button>
    `).join("");
  }

  const qualityNote = document.getElementById("coal-quality-note");
  const flatFlag = data.qualityFlags?.find((flag) => flag.type === "longFlatRun");
  const replacementFlag = data.qualityFlags?.find((flag) => flag.type === "sourceReplacement");
  if (qualityNote) {
    qualityNote.textContent = replacementFlag
      ? `数据修正：${replacementFlag.startDate}—${replacementFlag.endDate}的${replacementFlag.observations}个Wind冻结观测值，已按华源煤炭同口径工作簿逐日替换；其余日期仍使用Wind S5101377。`
      : flatFlag
        ? `数据提示：${flatFlag.startDate}—${flatFlag.endDate}，Wind原始序列共有${flatFlag.observations}个观测值连续报${fmt(flatFlag.value)}元/吨。`
        : "曲线按已核验数据源计算，未对缺失区间进行主观插值。";
  }

  const chartSource = () => currentMode === "weekly" ? data.weeklySeasonality : data.seasonality;
  const formatMonthDay = (value) => {
    const [month, day] = String(value).split("-").map(Number);
    return `${month}月${day}日`;
  };

  const renderChart = () => {
    const node = document.getElementById("coal-seasonality-chart");
    if (!node) return;
    if (!window.echarts) {
      node.innerHTML = '<div class="chart-fallback">图表组件加载失败，季度与年度均价表仍可正常查看。</div>';
      return;
    }
    const plot = chartSource();
    const categories = plot.categories;
    const compactAxis = window.innerWidth <= 720;
    chart = chart || window.echarts.init(node, null, { renderer: "canvas" });
    chart.setOption({
      animationDuration: 650,
      animationEasing: "cubicOut",
      textStyle: { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif' },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(45, 29, 27, .96)",
        borderWidth: 0,
        padding: [10, 12],
        textStyle: { color: "#fff", fontSize: 12 },
        formatter: (params) => {
          const visible = params.filter((item) => item.value !== null && item.value !== undefined && item.value !== "-");
          if (!visible.length) return "";
          const dateLabel = `${formatMonthDay(visible[0].axisValue)}${currentMode === "weekly" ? "起一周" : ""}`;
          return [`<strong>${dateLabel}</strong>`, ...visible.map((item) => `${item.marker}${item.seriesName}：${fmt(item.value, 0)} 元/吨`)].join("<br>");
        }
      },
      legend: { show: false, data: years.map(String), selected: selectedYears },
      grid: { left: compactAxis ? 52 : 58, right: compactAxis ? 12 : 24, top: 38, bottom: 38 },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: categories,
        axisLine: { lineStyle: { color: "#cfd9df" } },
        axisTick: { show: false },
        axisLabel: {
          color: "#74808a",
          fontSize: 11,
          interval: (index, value) => {
            const isMonthStart = index === 0 || value.slice(0, 2) !== categories[index - 1]?.slice(0, 2);
            if (!isMonthStart) return false;
            const month = Number(value.slice(0, 2));
            return !compactAxis || month % 2 === 1;
          },
          formatter: (value) => `${Number(value.slice(0, 2))}月`
        },
        splitLine: { show: true, interval: (index, value) => index === 0 || value.slice(0, 2) !== categories[index - 1]?.slice(0, 2), lineStyle: { color: "#e6ecef", type: "dashed" } }
      },
      yAxis: {
        type: "value",
        min: yMin,
        max: yMax,
        name: "元/吨",
        nameTextStyle: { color: "#74808a", padding: [0, 0, 0, -18] },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: "#74808a", fontSize: 11 },
        splitLine: { lineStyle: { color: "#dfe6ea", type: "dashed" } }
      },
      series: plot.series.map((series) => ({
        name: String(series.year),
        type: "line",
        data: series.values,
        showSymbol: false,
        symbol: "none",
        smooth: currentMode === "weekly" ? 0.42 : 0.24,
        smoothMonotone: "x",
        sampling: "lttb",
        connectNulls: false,
        z: series.year === currentYear ? 10 : 2,
        lineStyle: { width: series.year === currentYear ? 3.5 : 2, color: colors[series.year], cap: "round", join: "round", opacity: series.year === currentYear ? 1 : .92 },
        itemStyle: { color: colors[series.year] },
        emphasis: { focus: "series", lineStyle: { width: series.year === currentYear ? 4.2 : 3 } }
      }))
    }, true);
  };

  legendNode?.querySelectorAll("[data-year]").forEach((button) => {
    button.addEventListener("click", () => {
      const year = button.dataset.year;
      selectedYears[year] = !selectedYears[year];
      button.setAttribute("aria-pressed", String(selectedYears[year]));
      renderChart();
    });
  });

  document.querySelectorAll("[data-coal-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      currentMode = button.dataset.coalMode;
      document.querySelectorAll("[data-coal-mode]").forEach((item) => item.classList.toggle("is-active", item === button));
      renderChart();
    });
  });

  window.addEventListener("resize", () => chart?.resize());

  if (window.echarts) renderChart();
  else {
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (window.echarts || attempts >= 30) {
        window.clearInterval(timer);
        renderChart();
      }
    }, 160);
  }
})();
