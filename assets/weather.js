(() => {
  const d = window.WEATHER_DATA; if (!d) return;
  const n = (v, digits=1) => v === null || v === undefined ? '-' : Number(v).toFixed(digits);
  const date8 = value => String(value || '-').replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1$2$3');
  const normalizeDates = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { const next = node.nodeValue.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$1$2$3').replace(/\b(\d{4})-(\d{2})\b/g, '$1$2'); if (next !== node.nodeValue) node.nodeValue = next; });
  };
  const dateObserver = new MutationObserver(() => normalizeDates(document.body));
  dateObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  const signed = (v, unit='') => v === null || v === undefined ? '-' : `${v > 0 ? '+' : ''}${n(v)}${unit}`;
  const tempTone = (v) => v > 1 ? 'up' : v < -1 ? 'down' : 'muted';
  document.getElementById('weather-hero-date').textContent = d.isoWeek
    ? `W${d.isoWeek} · ${d.dataThrough || d.weekEnd}`
    : d.dataThrough || d.weekEnd || '-';
  const heroMeta = document.querySelector('.module-hero-card small');
  if (heroMeta) {
    heroMeta.textContent = d.weekStatus === 'provisional'
      ? `当周临时值 ${d.daysCovered}/${d.daysExpected} 天；最新完整周截至 ${d.completeWeekEnd}`
      : '最新完整自然周';
  }
  document.getElementById('week-end').textContent = `${d.weekStatusLabel || '完整周终值'}；数据截至 ${d.dataThrough || d.weekEnd}`;
  document.getElementById('coverage').textContent = `${d.rows.length} 省`;
  document.getElementById('quality-note').textContent = `口径提示：${d.qualityNote}`;
  document.getElementById('national-takeaway').textContent = d.nationalTakeaway || '全国天气结论将在最新周度数据更新后生成。';
  const rows = [...d.rows], by = field => [...rows].sort((a,b)=>(b[field]??-999)-(a[field]??-999));
  const hot=by('temperature_yoy_c')[0], cool=by('temperature_yoy_c').at(-1), cdd=by('cdd26_yoy')[0];
  const fill=(id,row,note)=>{document.getElementById(id).textContent=row.province;document.getElementById(`${id}-note`).textContent=note(row)};
  fill('top-cdd',cdd,r=>`CDD26 ${n(r.cdd26)}，同比 ${signed(r.cdd26_yoy)}`); fill('top-hot',hot,r=>`温度同比 ${signed(r.temperature_yoy_c,'C')}`); fill('top-cool',cool,r=>`温度同比 ${signed(r.temperature_yoy_c,'C')}`);
  const implication=r=>r.cdd26_yoy>=15?'制冷负荷明显增强':r.cdd26_yoy<=-15?'同比制冷驱动走弱':r.temperature_yoy_c>=1?'偏热，负荷偏强':'季节性附近';
  const anomalous=rows.filter(r=>Math.abs(r.temperature_yoy_c??0)>=1||Math.abs(r.cdd26_yoy??0)>=20).sort((a,b)=>Math.abs(b.temperature_yoy_c??0)-Math.abs(a.temperature_yoy_c??0));
  document.getElementById('anomaly-body').innerHTML=anomalous.map(r=>`<tr><td>${r.province}</td><td>${n(r.temperature_mean_c)}C</td><td class="${tempTone(r.temperature_yoy_c)}">${signed(r.temperature_yoy_c,'C')}</td><td>${n(r.cdd26)}</td><td>${signed(r.cdd26_yoy)}</td><td>${r.heat_days_ge_35}</td><td>${implication(r)}</td></tr>`).join('');
  document.getElementById('matrix-body').innerHTML=rows.filter(r=>['广东','江苏','河北','湖北','四川','重庆'].includes(r.province)).map(r=>`<tr><td>${r.province}</td><td>${implication(r)}</td><td>${r.cdd26_yoy>=15?'峰荷上行支持':'天气同比支撑有限'}</td><td>不在本页推断</td><td>负荷中心气象</td></tr>`).join('');
  document.getElementById('all-body').innerHTML=rows.sort((a,b)=>a.province.localeCompare(b.province,'zh-CN')).map(r=>`<tr><td>${r.province}</td><td>${n(r.temperature_mean_c)}C</td><td class="${tempTone(r.temperature_yoy_c)}">${signed(r.temperature_yoy_c,'C')}</td><td>${n(r.precipitation_mm)} mm</td><td>${n(r.cdd26)}</td><td>${signed(r.cdd26_yoy)}</td><td>${n(r.hdd18)}</td><td>${r.heat_days_ge_35}</td></tr>`).join('');
  const rangeSelect = document.getElementById('weather-history-range');
  const rangeOptions = [{value:'3',label:'近 3 个月'},{value:'6',label:'近 6 个月'},{value:'12',label:'近 1 年'},{value:'24',label:'近 2 年'}];
  const selectedRange = sessionStorage.getItem('workbench-range-weather') || '12';
  if (rangeSelect) {
    rangeSelect.innerHTML = rangeOptions.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
    rangeSelect.value = rangeOptions.some(item => item.value === selectedRange) ? selectedRange : '12';
    rangeSelect.addEventListener('change', () => { sessionStorage.setItem('workbench-range-weather', rangeSelect.value); location.reload(); });
  }
  const rawHistory = window.WEATHER_HISTORY || [];
  const latestHistoryDate = rawHistory.map(row => row.weekStart).filter(Boolean).sort().at(-1);
  const cutoffDate = latestHistoryDate ? new Date(`${latestHistoryDate}T00:00:00Z`) : null;
  if (cutoffDate) cutoffDate.setUTCMonth(cutoffDate.getUTCMonth() - Number(rangeSelect?.value || selectedRange));
  const cutoffText = cutoffDate ? cutoffDate.toISOString().slice(0,10) : '';
  const history = rawHistory.filter(row => !cutoffText || row.weekStart >= cutoffText);
  const selector = document.getElementById('weather-province');
  const note = document.getElementById('history-note');
  const provinces = [...new Set(history.map(r => r.province))].sort((a,b) => a.localeCompare(b, 'zh-Hans-CN'));
  let chart;
  const isoWeek = value => {
    const d = new Date(`${value}T00:00:00Z`);
    const day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  };
  const renderHistory = province => {
    const series = history.filter(r => r.province === province).sort((a,b) => a.weekStart.localeCompare(b.weekStart));
    if (note) note.textContent = `${province} 共 ${series.length} 个完整自然周，${series[0]?.weekStart || '-'} 至 ${series.at(-1)?.weekEnd || '-'}；公开版最长展示滚动近两年。`;
    if (!window.echarts || !series.length) return;
    const node = document.getElementById('weather-history-chart');
    chart?.dispose(); chart = window.echarts.init(node);
    const yoyLimit = Math.max(5, Math.ceil(Math.max(...series.map(r => Math.abs(r.temperatureYoy ?? 0))) / 2) * 2);
    const climateLine = series.map(r => r.climateTemperature ?? null);
    const zoomStart = 0;
    const compactChart = window.matchMedia('(max-width: 720px)').matches;
    chart.setOption({
      animation:false,
      color:['#334e68','#2f7e86','#d49a3a'],
      tooltip:{trigger:'axis',backgroundColor:'rgba(42,52,60,.94)',borderWidth:0,textStyle:{color:'#fff'},formatter:items => `${items[0].axisValue}<br>${items.map(i => `${i.marker}${i.seriesName}：${i.value === null ? '-' : `${Number(i.value).toFixed(1)}°C`}`).join('<br>')}`},
      legend:{top:compactChart ? 2 : 8,right:compactChart ? 2 : 16,itemWidth:22,itemHeight:8,textStyle:{color:'#74808a',fontSize:11}},grid:{left:compactChart ? 40 : 58,right:compactChart ? 40 : 66,top:compactChart ? 42 : 54,bottom:compactChart ? 50 : 72},
      xAxis:{type:'category',boundaryGap:true,data:series.map(r=>r.weekStart),axisTick:{show:false},axisLine:{lineStyle:{color:'#d9e2e7'}},axisLabel:{color:'#74808a',fontSize:11,hideOverlap:true,formatter:date8}},
      yAxis:[{type:'value',name:'气温 °C',scale:true,nameTextStyle:{color:'#74808a'},axisLabel:{color:'#74808a',fontSize:11,formatter:'{value}°'},axisLine:{show:false},axisTick:{show:false},splitLine:{lineStyle:{color:'#edf1f3'}}},{type:'value',name:'同比 °C',position:'right',min:-yoyLimit,max:yoyLimit,nameTextStyle:{color:'#c85c54'},axisLabel:{color:'#c85c54',fontSize:11,formatter:'{value}°'},axisLine:{show:false},axisTick:{show:false},splitLine:{show:false}}],
      dataZoom:[{type:'inside',start:zoomStart,end:100},{type:'slider',start:zoomStart,end:100,height:compactChart ? 14 : 18,bottom:compactChart ? 8 : 18,borderColor:'#d9e2e7',backgroundColor:'#f6f8f9',fillerColor:'rgba(60,64,91,.14)',handleStyle:{color:'#334e68'}}],
      series:[
        {name:'周均温',type:'line',smooth:.28,showSymbol:false,data:series.map(r=>r.temperature),lineStyle:{width:2.8,color:'#334e68'},areaStyle:{color:'rgba(60,64,91,.10)'},z:3},
        {name:'十年同期均值',type:'line',smooth:.28,showSymbol:false,data:climateLine,lineStyle:{width:1.6,type:'dashed',color:'#2f7e86'},z:2},
        {name:'温度同比',type:'bar',yAxisIndex:1,barMaxWidth:7,data:series.map(r=>r.temperatureYoy === null ? null : ({value:r.temperatureYoy,itemStyle:{color:r.temperatureYoy >= 0 ? 'rgba(197,166,111,.48)' : 'rgba(96,125,152,.24)',borderRadius:r.temperatureYoy >= 0 ? [2,2,0,0] : [0,0,2,2]}})),markLine:{silent:true,symbol:'none',label:{show:false},lineStyle:{color:'rgba(197,166,111,.32)',type:'dashed'},data:[{yAxis:0}]},z:1}
      ]
    });
  };
  const setupHistory = () => {
    if (!selector || !history.length) return;
    selector.innerHTML = provinces.map(p => `<option value="${p}">${p}</option>`).join('');
    selector.value = provinces.includes('广东') ? '广东' : provinces[0];
    selector.addEventListener('change', () => renderHistory(selector.value));
    renderHistory(selector.value);
    window.addEventListener('resize', () => chart?.resize());
  };
  const waitForEcharts = (tries=0) => { if (window.echarts) setupHistory(); else if (tries < 40) setTimeout(() => waitForEcharts(tries + 1), 120); };
  window.addEventListener("echarts-ready", setupHistory, { once: true });
  waitForEcharts();
})();
