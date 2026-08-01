(() => {
  const SESSION_KEY = "power-workbench-access-v1";
  const PASSWORD_HASH = "dc0827d04c287bc86f24fe745b01e4e0e0a806d5a5e46c9f651dfbb9846238f2";
  const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
  const FORCE_GATE = new URLSearchParams(location.search).has("verify-access-gate");
  const IS_LOCAL_PREVIEW = !FORCE_GATE && (
    location.protocol === "file:" || LOCAL_HOSTS.has(location.hostname)
  );
  let loadingPromise = null;
  if (!IS_LOCAL_PREVIEW) document.documentElement.classList.add("access-pending");

  const readSession = () => {
    try { return sessionStorage.getItem(SESSION_KEY); }
    catch { return null; }
  };
  const writeSession = (value) => {
    try { sessionStorage.setItem(SESSION_KEY, value); }
    catch { /* privacy modes may block storage */ }
  };
  const clearSession = () => {
    try { sessionStorage.removeItem(SESSION_KEY); }
    catch { /* keep logout usable even when storage is unavailable */ }
  };

  const digest = async (value) => {
    const bytes = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)].map((part) => part.toString(16).padStart(2, "0")).join("");
  };

  const waitForDom = () => document.readyState === "loading"
    ? new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }))
    : Promise.resolve();

  const ensureLoadingPanel = () => {
    let panel = document.getElementById("site-loading");
    if (panel) return panel;
    panel = document.createElement("div");
    panel.id = "site-loading";
    panel.className = "site-loading";
    panel.innerHTML = `
      <div class="site-loading-card" role="status" aria-live="polite">
        <span class="site-loading-spinner" aria-hidden="true"></span>
        <strong>正在加载工作台</strong>
        <p data-loading-message>首次打开可能需要几秒，请保持页面开启。</p>
        <button type="button" data-loading-retry hidden>重新加载</button>
      </div>`;
    document.body.appendChild(panel);
    return panel;
  };

  const addChrome = ({ showLogout }) => {
    if (showLogout && !document.querySelector(".access-gate-logout")) {
      const logout = document.createElement("button");
      logout.className = "access-gate-logout";
      logout.type = "button";
      logout.textContent = "退出访问";
      logout.addEventListener("click", () => {
        clearSession();
        location.reload();
      });
      document.body.appendChild(logout);
    }
    if (!document.querySelector(".site-disclaimer")) {
      const disclaimer = document.createElement("footer");
      disclaimer.className = "site-disclaimer";
      disclaimer.textContent = "© 电力数据研究工作台 · 展示版仅供研究交流，未经授权不得批量复制、转载或用于商业用途。";
      document.body.appendChild(disclaimer);
    }
  };

  const loadDeferredScript = (placeholder) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    [...placeholder.attributes].forEach((attribute) => {
      if (!["type", "data-access-src", "data-access-script"].includes(attribute.name)) {
        script.setAttribute(attribute.name, attribute.value);
      }
    });
    const src = placeholder.dataset.accessSrc;
    if (src) {
      script.src = src;
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", () => reject(new Error(src)), { once: true });
    } else {
      script.textContent = placeholder.textContent;
    }
    placeholder.replaceWith(script);
    if (!src) resolve();
  });

  const startDeferredLoad = ({ showLogout = true } = {}) => {
    if (loadingPromise) return loadingPromise;
    loadingPromise = (async () => {
      await waitForDom();
      document.body.classList.add("access-gate-ready");
      document.getElementById("access-gate")?.remove();
      const panel = ensureLoadingPanel();
      const message = panel.querySelector("[data-loading-message]");
      const retry = panel.querySelector("[data-loading-retry]");
      try {
        const scripts = [...document.querySelectorAll("script[data-access-src], script[data-access-script]")];
        for (const script of scripts) await loadDeferredScript(script);
        panel.remove();
        document.documentElement.classList.remove("access-pending");
        document.body.classList.remove("access-gate-ready");
        addChrome({ showLogout });
        window.__POWER_WORKBENCH_DEFERRED_READY__ = true;
        window.dispatchEvent(new Event("access-scripts-ready"));
      } catch (error) {
        panel.classList.add("is-error");
        panel.querySelector("strong").textContent = "页面资源加载失败";
        message.textContent = "网络可能短暂中断，请点击重新加载。已输入的口令在当前页面会话中保留。";
        retry.hidden = false;
        retry.addEventListener("click", () => location.reload(), { once: true });
        window.__POWER_WORKBENCH_DEFERRED_ERROR__ = error.message;
      }
    })();
    return loadingPromise;
  };

  const mountGate = () => {
    if (IS_LOCAL_PREVIEW) {
      startDeferredLoad({ showLogout: false });
      return;
    }
    if (readSession() === PASSWORD_HASH) {
      startDeferredLoad();
      return;
    }

    document.body.classList.add("access-gate-ready");
    const gate = document.createElement("div");
    gate.id = "access-gate";
    gate.className = "access-gate";
    gate.innerHTML = `
      <form class="access-gate-card" autocomplete="off">
        <div class="access-gate-eyebrow">POWER DATA WORKBENCH</div>
        <h1>访问电力数据研究工作台</h1>
        <p>本站为研究交流展示版，输入访问口令后查看近两年滚动数据。</p>
        <label for="access-gate-password">访问口令</label>
        <div class="access-gate-row">
          <input id="access-gate-password" name="password" type="password" required autofocus aria-describedby="access-gate-error">
          <button type="submit">进入工作台</button>
        </div>
        <div class="access-gate-error" id="access-gate-error" role="alert"></div>
        <div class="access-gate-footnote">轻量访问保护仅用于阻挡随手访问；公开站不承载完整原始数据库或敏感信息。</div>
      </form>`;
    document.body.appendChild(gate);

    gate.querySelector("form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = gate.querySelector("input");
      const error = gate.querySelector(".access-gate-error");
      const valueHash = await digest(input.value);
      if (valueHash !== PASSWORD_HASH) {
        error.textContent = "访问口令不正确，请重新输入。";
        input.select();
        return;
      }
      writeSession(PASSWORD_HASH);
      startDeferredLoad();
    });
  };

  if (document.body) {
    mountGate();
  } else {
    const bodyObserver = new MutationObserver(() => {
      if (!document.body) return;
      bodyObserver.disconnect();
      mountGate();
    });
    bodyObserver.observe(document.documentElement, { childList: true });
  }
})();
