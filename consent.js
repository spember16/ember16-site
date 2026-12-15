// EMBER16 analytics consent. The default is set in each page's <head> before Google Tag Manager loads (Consent Mode:
// analytics_storage granted or denied, ad signals always denied). This script shows the banner once and remembers the
// choice in this browser ("e16-consent" = granted / denied). Region from the browser's time zone only (nothing is
// looked up): US time zones = analytics on with a "Turn off" choice (opt-out); everywhere else = off until "Allow"
// (opt-in). Any element with data-privacy-settings reopens the banner.
(() => {
  const KEY = "e16-consent";
  const info = window.e16Consent || { optIn: true, stored: null };
  const set = (v) => {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: v });
    (window.dataLayer = window.dataLayer || []).push({ event: "e16_consent", consent_choice: v });
    info.stored = v;
  };
  const css = `
#e16c{position:fixed;z-index:60;left:max(16px,env(safe-area-inset-left,0px));right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:680px;margin:0 auto;background:#1c1e23;color:#eeeae3;border:1px solid #2e3138;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45);padding:16px 18px;font:16px/1.5 Barlow,system-ui,sans-serif;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
#e16c p{margin:0;flex:1 1 300px;color:#c9c5be}
#e16c a{color:#f08552}
#e16c .b{display:flex;gap:8px;flex-wrap:wrap}
#e16c button{font:600 15px Barlow,system-ui,sans-serif;border-radius:8px;padding:9px 16px;cursor:pointer;border:1px solid #2e3138;background:#24272d;color:#eeeae3}
#e16c button.p{background:#e8622c;border-color:#e8622c;color:#15171b}
#e16c button:focus-visible{outline:2px solid #e8622c;outline-offset:2px}`;
  function show() {
    if (document.getElementById("e16c")) return;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const box = document.createElement("div");
    box.id = "e16c"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Analytics choice");
    const root = location.pathname.split("/").filter(Boolean).length ? "../" : "";
    const on = info.stored ? info.stored === "granted" : !info.optIn;
    const text = info.optIn
      ? `EMBER16 would like to use Google Analytics to see which pages help people. Nothing is collected unless you allow it. <a href="${root}privacy/">Privacy</a>`
      : `EMBER16 uses Google Analytics to see which pages help people. You can turn it off. <a href="${root}privacy/">Privacy</a>`;
    const yes = info.optIn ? "Allow" : "OK", no = info.optIn ? "No thanks" : "Turn off";
    box.innerHTML = `<p>${text}${info.stored ? ` (now: ${on ? "on" : "off"})` : ""}</p><div class="b"><button type="button" class="p" data-v="granted">${yes}</button><button type="button" data-v="denied">${no}</button></div>`;
    box.addEventListener("click", (e) => { const b = e.target.closest("button[data-v]"); if (!b) return; set(b.dataset.v); box.remove(); });
    document.body.appendChild(box);
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-privacy-settings]")) { e.preventDefault(); const o = document.getElementById("e16c"); if (o) o.remove(); show(); } });
  if (!info.stored) (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", show) : show());
})();

// [gtm] site events for Google Tag Manager (dataLayer). Pages push their own (downloads, tester, manual search); these
// two are site-wide: a click on a link to another site, and each tour chapter the first time it is on screen.
(() => {
  const push = (o) => (window.dataLayer = window.dataLayer || []).push(o);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !/^https?:/i.test(a.href) || a.host === location.host) return;
    push({ event: "e16_outbound", link_url: a.href.slice(0, 200), link_domain: a.hostname, link_text: (a.textContent || "").trim().slice(0, 60) });
  });
  const start = () => {
    const ch = document.querySelectorAll('article[id^="ch-"]');
    if (!/\/tour\/?$/.test(location.pathname) || !ch.length || !("IntersectionObserver" in window)) return;
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting || seen.has(x.target.id)) return;
      seen.add(x.target.id); io.unobserve(x.target);
      const h = x.target.querySelector("h2");
      push({ event: "e16_tour_chapter", chapter: x.target.id.slice(3), chapter_title: h ? h.textContent.trim().slice(0, 60) : "" });
    }), { threshold: 0.4 });
    ch.forEach((c) => io.observe(c));
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
