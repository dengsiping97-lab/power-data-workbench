(() => {
  const READY_EVENT = "echarts-ready";
  const ERROR_EVENT = "echarts-error";
  const LOCAL_ECHARTS = "assets/vendor/echarts.min.js?v=5.6.0-local-1";

  const notify = (name) => window.dispatchEvent(new Event(name));
  if (window.echarts) {
    queueMicrotask(() => notify(READY_EVENT));
    return;
  }
  if (document.querySelector('script[data-echarts-loader="true"]')) return;

  const showError = () => {
    if (document.getElementById("echarts-load-error")) return;
    const banner = document.createElement("div");
    banner.id = "echarts-load-error";
    banner.className = "runtime-error-banner";
    banner.innerHTML = '<span>图表组件加载失败，表格和文字仍可查看。</span><button type="button">重新加载图表</button>';
    banner.querySelector("button").addEventListener("click", () => location.reload());
    document.body.prepend(banner);
  };

  const script = document.createElement("script");
  script.src = LOCAL_ECHARTS;
  script.async = true;
  script.dataset.echartsLoader = "true";
  script.addEventListener("load", () => notify(READY_EVENT), { once: true });
  script.addEventListener("error", () => {
    showError();
    notify(ERROR_EVENT);
  }, { once: true });
  document.head.appendChild(script);
})();
