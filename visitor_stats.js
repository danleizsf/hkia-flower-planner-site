// Published site only (build.py adds it next to the GoatCounter tag): tells
// GoatCounter, as anonymous events, whether this browser has been here before
// and when it generates a plan, so the stats show new vs returning visitors
// and how many get as far as a plan. Keeps two dates in localStorage, sends no
// ID, cookie or farm data; GoatCounter counts each event once per session.
(() => {
  const FIRST = "hkiaFirstVisit";
  const PLANNED = "hkiaFirstPlan";
  const DAY = 86400000;

  function send(path, title) {
    const go = () => window.goatcounter && window.goatcounter.count
      && window.goatcounter.count({path, title, event: true});
    // count.js loads async; the load event waits for it (or for it failing, e.g. blocked).
    document.readyState === "complete" ? go() : window.addEventListener("load", go, {once: true});
  }

  function stored(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function store(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }

  const today = new Date().toISOString().slice(0, 10);
  const first = stored(FIRST);
  if (!first) {
    // Only count browsers that can remember the visit, or every load would look new.
    if (store(FIRST, today)) send("visitor-new", "New visitor (first visit in this browser)");
  } else if (first !== today) {
    const days = Math.round((Date.parse(today) - Date.parse(first)) / DAY);
    if (days <= 7) send("visitor-returning-1-7d", "Returning visitor, first came 1-7 days ago");
    else if (days <= 30) send("visitor-returning-8-30d", "Returning visitor, first came 8-30 days ago");
    else send("visitor-returning-31d", "Returning visitor, first came over 30 days ago");
  }

  // A demo farm (shim.js keeps which one in sessionStorage): count the visit to it, not its plans.
  let demo = null;
  try { demo = JSON.parse(sessionStorage.getItem("hkiaDemo") || "null")?.key || null; } catch { demo = null; }
  if (demo) send(`demo-${demo}`, `Opened the ${demo} demo farm`);

  // The tour (web/tour.js): finished or skipped.
  window.addEventListener("hkia-tour", event => send(`tour-${event.detail}`, `Tour ${event.detail}`));

  // Generate plan, from the dashboard or the setup screens (both POST /api/plan).
  const pageFetch = window.fetch;
  window.fetch = (input, init = {}) => {
    if (demo) return pageFetch(input, init);
    try {
      const url = new URL(typeof input === "string" ? input : input.url, location.href);
      if (url.pathname.endsWith("/api/plan") && String(init.method || "GET").toUpperCase() === "POST") {
        send("plan-generated", "Generated a plan");
        if (!stored(PLANNED) && store(PLANNED, today)) send("plan-first", "First plan in this browser");
      }
    } catch { /* never get in the way of the request */ }
    return pageFetch(input, init);
  };
})();
