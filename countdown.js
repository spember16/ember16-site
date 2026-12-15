// Release countdown on the download buttons: EMBER16 opens Wednesday 16 December 2026, 6:00 AM CST (12:00 UTC).
// Elements with data-countdown show their data-pre text + the time left, then their data-after text at launch.
// Elements with data-launched (any page) switch to that text at launch.
(() => {
  const LAUNCH = Date.UTC(2026, 11, 16, 12, 0, 0);
  const els = [...document.querySelectorAll("[data-countdown]")];
  if (!els.length && !document.querySelector("[data-launched]")) return;
  const local = new Date(LAUNCH).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const left = LAUNCH - Date.now();
    for (const el of els) {
      if (left <= 0) { el.textContent = el.dataset.after; el.removeAttribute("title"); continue; }
      const s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
      el.textContent = `${el.dataset.pre} ${d > 0 ? d + "d " : ""}${pad(h)}:${pad(m)}:${pad(s % 60)}`;
      el.title = `Opens ${local} your time (6:00 AM CST, 16 December)`;
    }
    if (left > 0) setTimeout(tick, 1000 - (Date.now() % 1000));
    else { document.querySelectorAll("[data-launched]").forEach((e) => { e.textContent = e.dataset.launched; }); document.dispatchEvent(new Event("ember16:launch")); }
  }
  tick();
})();
