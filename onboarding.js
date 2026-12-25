// First-time setup. A farm with no plan yet (a new player) opens these
// screens instead of the dashboard: a welcome, "Your island" (which flower
// patches and which Greenhouse they have), "Your collection" (tick what
// they've collected, filtered like the in-game inventory), then the first
// plan. The copies and "what's planted" steps come next (browser/ONBOARDING.md). The island screen also edits the areas later,
// from the Farm map's "Areas" button, and a locked plot's card unlocks it.
(function (root, factory) {
  const onboarding = factory();
  if (typeof module === "object" && module.exports) module.exports = onboarding;
  root.HKIAOnboarding = onboarding;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const esc = value => String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;",
  })[char]);

  async function call(path, body) {
    const response = await fetch(path, body === undefined ? {} : {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({error: "The planner didn't answer. Try again."}));
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  // ---- Your island: pure rendering, so it is testable without a page ----

  function greenhousePreview(size) {
    if (!size.plots) return `<span class="gh-preview gh-none">—</span>`;
    const dots = Array.from({length: size.plots}, () => "<i></i>").join("");
    return `<span class="gh-preview" style="--gh-rows:${size.rows};--gh-cols:${size.cols}">${dots}</span>`;
  }

  function greenhouseLabel(size) {
    if (!size.plots) return "Not yet";
    return `${size.rows} × ${size.cols}${size.level === 7 ? " · Extreme" : ""}`;
  }

  function islandHtml(data, choice) {
    const areas = data.areas.map(area => {
      const on = area.plots.filter(plot => choice.unlocked.has(plot.slot)).length;
      const all = on === area.plots.length;
      const patches = area.plots.map(plot => `
        <label class="patch">
          <input type="checkbox" data-patch="${esc(plot.slot)}" ${choice.unlocked.has(plot.slot) ? "checked" : ""}>
          <span>${esc(plot.name)}</span><small>${plot.spots} spots</small>
        </label>`).join("");
      return `<details class="area" data-area="${esc(area.region)}" ${choice.open.has(area.region) ? "open" : ""}>
        <summary>
          <input type="checkbox" data-area-toggle="${esc(area.region)}" ${all ? "checked" : ""}
                 data-partial="${on > 0 && !all}" aria-label="All of ${esc(area.region)}">
          <span class="area-name">${esc(area.region)}</span>
          <span class="area-count">${on} of ${area.plots.length} patch${area.plots.length === 1 ? "" : "es"}</span>
        </summary>
        <div class="patches">${patches}</div>
      </details>`;
    }).join("");
    const sizes = data.greenhouse_sizes.map(size => `
      <label class="gh-size${choice.level === size.level ? " chosen" : ""}">
        <input type="radio" name="ghLevel" value="${size.level}" ${choice.level === size.level ? "checked" : ""}>
        ${greenhousePreview(size)}
        <strong>${greenhouseLabel(size)}</strong>
        <small>${size.plots ? `${size.plots} plots` : "not unlocked"}</small>
      </label>`).join("");
    return `
      <section class="island-areas">
        <div class="island-head">
          <h3>Flower patches</h3>
          <span class="island-total">${choice.unlocked.size} of ${data.areas.reduce((n, a) => n + a.plots.length, 0)} unlocked</span>
          <button type="button" class="button small secondary" data-all="on">All on</button>
          <button type="button" class="button small secondary" data-all="off">All off</button>
        </div>
        <p class="hint">Patches open one at a time through quests. Open an area to pick its patches.</p>
        ${areas}
      </section>
      <section class="island-greenhouse">
        <h3>Greenhouse</h3>
        <p class="hint">It grows with each upgrade; most of the breeding happens here once it's big.</p>
        <div class="gh-sizes">${sizes}</div>
      </section>`;
  }

  // Wires an island form; choice = {unlocked: Set, level, open: Set} is edited in place.
  function bindIsland(container, data, choice) {
    const redraw = () => {
      container.innerHTML = islandHtml(data, choice);
      container.querySelectorAll("[data-partial=true]").forEach(box => { box.indeterminate = true; });
      bind();
    };
    const bind = () => {
      container.querySelectorAll("[data-patch]").forEach(box => box.addEventListener("change", () => {
        box.checked ? choice.unlocked.add(box.dataset.patch) : choice.unlocked.delete(box.dataset.patch);
        redraw();
      }));
      container.querySelectorAll("[data-area-toggle]").forEach(box => {
        box.addEventListener("click", event => event.stopPropagation());   // don't open/close the area
        box.addEventListener("change", () => {
          const area = data.areas.find(a => a.region === box.dataset.areaToggle);
          area.plots.forEach(plot => (box.checked ? choice.unlocked.add(plot.slot) : choice.unlocked.delete(plot.slot)));
          redraw();
        });
      });
      container.querySelectorAll("details.area").forEach(details => details.addEventListener("toggle", () => {
        details.open ? choice.open.add(details.dataset.area) : choice.open.delete(details.dataset.area);
      }));
      container.querySelectorAll("[data-all]").forEach(button => button.addEventListener("click", () => {
        choice.unlocked = new Set(button.dataset.all === "on" ? data.areas.flatMap(a => a.plots.map(p => p.slot)) : []);
        redraw();
      }));
      container.querySelectorAll("input[name=ghLevel]").forEach(radio => radio.addEventListener("change", () => {
        choice.level = Number(radio.value);
        redraw();
      }));
    };
    redraw();
  }

  function choiceFrom(data) {
    return {
      unlocked: new Set(data.areas.flatMap(a => a.plots.filter(p => p.unlocked).map(p => p.slot))),
      level: data.greenhouse_level,
      open: new Set(),
    };
  }

  function saveIsland(choice) {
    if (!choice.unlocked.size && !choice.level) {
      throw new Error("Pick at least one flower patch or a Greenhouse to plan for.");
    }
    return call("/api/farm/plots", {unlocked_plots: [...choice.unlocked], greenhouse_level: choice.level});
  }

  // ---- Your collection: same filters as the in-game inventory ----

  const variantKey = (type, color, pattern) => `${type}|${color}|${pattern}`;

  // view = {by: "color" | "type", color, type, pattern}; collected: Set of variant keys.
  function collectionPage(data, view) {
    const types = data.flower_types.filter(t => t.patterns.includes(view.pattern));
    if (view.by === "color") {
      return types.map(t => ({key: variantKey(t.name, view.color, view.pattern), label: t.name,
                              hex: data.colors.find(c => c.name === view.color)?.hex}));
    }
    const type = data.flower_types.find(t => t.name === view.type);
    if (!type.patterns.includes(view.pattern)) return [];
    return data.colors.map(c => ({key: variantKey(type.name, c.name, view.pattern), label: c.name, hex: c.hex,
                                  starter: type.default_colors.includes(c.name)}));
  }

  // What the form records: seeds and seedlings (copies to plant) or picked flowers.
  const FORM_KINDS = {
    stock: {
      total: "collected", countTitle: "Seeds and seedlings you have", countLabel: "Copies of",
      hint: `<details class="copies-hint"><summary>Tap each seed or seedling you have, then type how many.
        What counts?</summary>
        <p>Copies are what you can plant: <strong>seed packets</strong> and <strong>seedlings</strong> (use the
          seed / plant filter in your inventory). Picked flowers are recorded separately, with
          <strong>Update picked flowers</strong> on the Inventory tab. Not sure? Leave 1; you can change
          counts later on the Inventory tab.</p>
      </details>`,
    },
    picked: {
      total: "picked", countTitle: "Picked flowers you have", countLabel: "Picked",
      hint: `<p class="fine">Tap each picked flower you have, then type how many. Picked solid flowers can be
        made into seeds at the Seed Dispenser, except event flowers, and plans can count those
        (Use picked flowers as seeds, in Generate plan).</p>`,
    },
  };

  // counts: Map of variant key -> plantable copies (collected flowers only), or
  // picked flowers when kind is "picked".
  function collectionHtml(data, view, collected, counts, kind = "stock") {
    const words = FORM_KINDS[kind];
    const page = collectionPage(data, view);
    const choices = view.by === "color" ? data.colors.map(c => c.name) : data.flower_types.map(t => t.name);
    const current = view.by === "color" ? view.color : view.type;
    const patterns = view.by === "type"
      ? data.flower_types.find(t => t.name === view.type).patterns
      : [...new Set(data.flower_types.flatMap(t => t.patterns))];
    const chips = page.map(item => {
      const on = collected.has(item.key);
      return `<div class="chip${on ? " on" : ""}">
        <button type="button" class="chip-toggle" data-variant="${esc(item.key)}" aria-pressed="${on}">
          <i class="swatch" style="background:${esc(item.hex || "#ccc")}"></i>
          <span>${esc(item.label)}</span>${item.starter ? `<small>starter</small>` : ""}
        </button>
        ${on ? `<label class="chip-count" title="${words.countTitle}">×<input type="number" min="0" max="999"
          inputmode="numeric" value="${counts.get(item.key) ?? 1}" data-count="${esc(item.key)}"
          aria-label="${words.countLabel} ${esc(item.label)}"></label>` : ""}
      </div>`;
    }).join("");
    return `
      ${words.hint}
      <div class="collection-filters">
        <div class="segmented" role="group" aria-label="Browse by">
          <button type="button" data-by="color" aria-pressed="${view.by === "color"}">By color</button>
          <button type="button" data-by="type" aria-pressed="${view.by === "type"}">By flower type</button>
        </div>
        <label>Pattern <select data-pattern>${patterns.map(p => `<option ${p === view.pattern ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></label>
      </div>
      <div class="collection-pager">
        <button type="button" class="button small secondary" data-step="-1" aria-label="Previous">◀</button>
        <select data-current aria-label="${view.by === "color" ? "Color" : "Flower type"}">
          ${choices.map(name => `<option ${name === current ? "selected" : ""}>${esc(name)}</option>`).join("")}
        </select>
        <button type="button" class="button small secondary" data-step="1" aria-label="Next">▶</button>
        <span class="collection-total">${collected.size} ${words.total}</span>
      </div>
      <div class="chips">${chips || `<p class="hint">${esc(view.type)} has no ${esc(view.pattern)} pattern.</p>`}</div>
      <div class="collection-page-actions">
        <span class="page-all">
          <button type="button" class="button small secondary" data-page="all">All on this page</button>
          <label title="How many of each">×<input type="number" min="0" max="999" inputmode="numeric"
            value="${view.pageCount ?? 1}" data-page-count aria-label="How many of each flower on this page"></label>
        </span>
        <button type="button" class="button small secondary" data-page="none">None on this page</button>
      </div>`;
  }

  function bindCollection(container, data, view, collected, counts, kind = "stock") {
    const redraw = () => { container.innerHTML = collectionHtml(data, view, collected, counts, kind); bind(); };
    // A newly collected flower starts at 1 copy; a typed count is never overwritten.
    const add = key => { collected.add(key); if (!counts.has(key)) counts.set(key, 1); };
    const drop = key => { collected.delete(key); counts.delete(key); };
    const bind = () => {
      container.querySelectorAll("[data-variant]").forEach(chip => chip.addEventListener("click", () => {
        const key = chip.dataset.variant;
        collected.has(key) ? drop(key) : add(key);
        redraw();
        container.querySelector(`[data-count="${CSS.escape(key)}"]`)?.select();
      }));
      container.querySelectorAll("[data-count]").forEach(input => {
        // No redraw while typing (it would steal the focus); a bad entry goes back on leaving the box.
        input.addEventListener("input", () => {
          const value = Number(input.value);
          if (input.value !== "" && Number.isInteger(value) && value >= 0 && value <= 999) counts.set(input.dataset.count, value);
        });
        input.addEventListener("change", () => { input.value = counts.get(input.dataset.count) ?? 1; });
        // Typing replaces the count however the box was reached (Tab, click, tap).
        input.addEventListener("focus", () => input.select());
        // Tab / Shift+Tab go straight to the next / previous count box, past the flower buttons.
        input.addEventListener("keydown", event => {
          if (event.key !== "Tab") return;
          const boxes = [...container.querySelectorAll("[data-count]")];
          const next = boxes[boxes.indexOf(input) + (event.shiftKey ? -1 : 1)];
          if (!next) return;
          event.preventDefault();
          next.focus();
          next.select();
        });
      });
      container.querySelectorAll("[data-by]").forEach(button => button.addEventListener("click", () => {
        view.by = button.dataset.by;
        if (view.by === "type" && !data.flower_types.find(t => t.name === view.type).patterns.includes(view.pattern)) {
          view.pattern = "Solid";
        }
        redraw();
      }));
      container.querySelector("[data-pattern]").addEventListener("change", event => {
        view.pattern = event.target.value;
        redraw();
      });
      const choices = () => (view.by === "color" ? data.colors.map(c => c.name) : data.flower_types.map(t => t.name));
      const setCurrent = name => { view.by === "color" ? (view.color = name) : (view.type = name); };
      container.querySelector("[data-current]").addEventListener("change", event => {
        setCurrent(event.target.value);
        redraw();
      });
      container.querySelectorAll("[data-step]").forEach(button => button.addEventListener("click", () => {
        const list = choices();
        const at = list.indexOf(view.by === "color" ? view.color : view.type);
        setCurrent(list[(at + Number(button.dataset.step) + list.length) % list.length]);
        if (view.by === "type" && !data.flower_types.find(t => t.name === view.type).patterns.includes(view.pattern)) {
          view.pattern = "Solid";
        }
        redraw();
      }));
      // "All on this page ×N" ticks every flower here with N of each (N kept between pages).
      const pageCount = container.querySelector("[data-page-count]");
      pageCount.addEventListener("input", () => {
        const value = Number(pageCount.value);
        if (pageCount.value !== "" && Number.isInteger(value) && value >= 0 && value <= 999) view.pageCount = value;
      });
      pageCount.addEventListener("change", () => { pageCount.value = view.pageCount ?? 1; });
      pageCount.addEventListener("keydown", event => {
        if (event.key === "Enter") container.querySelector("[data-page=all]").click();
      });
      container.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => {
        collectionPage(data, view).forEach(item => {
          if (button.dataset.page !== "all") return drop(item.key);
          collected.add(item.key);
          counts.set(item.key, view.pageCount ?? 1);
        });
        redraw();
      }));
    };
    redraw();
  }

  // Only what changed is sent: newly collected flowers and changed counts
  // (with their count), and flowers no longer collected.
  function collectionChanges(before, after, beforeCounts = new Map(), counts = new Map()) {
    const row = key => { const [flower_type, color, pattern] = key.split("|"); return {flower_type, color, pattern}; };
    return {
      collect: [...after]
        .filter(key => !before.has(key) || (counts.get(key) ?? 1) !== (beforeCounts.get(key) ?? 1))
        .map(key => ({...row(key), count: counts.get(key) ?? 1})),
      uncollect: [...before].filter(key => !after.has(key)).map(row),
    };
  }

  // The pop-up's text before flowers are marked not collected. Each item is
  // {name, slots: plots it's recorded as planted in, count: recorded copies}.
  function uncollectHtml(items) {
    const one = items.length === 1;
    const planted = items.filter(item => item.slots.length);
    const plots = new Set(planted.flatMap(item => item.slots));
    const copies = items.reduce((sum, item) => sum + (item.count || 0), 0);
    const it = one ? "it" : "them";
    const loses = [
      planted.length ? `Takes ${it} out of ${plots.size === 1 ? "that plot" : "those plots"}. Targets bred from ${it} there end; everything else stays planted.` : "",
      copies ? `Removes ${one ? "its" : "their"} ${copies} recorded cop${copies === 1 ? "y" : "ies"} from your inventory.` : "",
    ].filter(Boolean);
    return `<h2>Mark ${one ? esc(items[0].name) : `${items.length} flowers`} uncollected?</h2>
      ${planted.length ? `<p class="lead">${one ? "It's" : "They're"} recorded as planted:</p>
      <ul class="uncollect-list">${planted.map(item => `<li><strong>${esc(item.name)}</strong><span>${item.slots.map(esc).join(", ")}</span></li>`).join("")}</ul>` : ""}
      <ul class="uncollect-effects">${loses.map(text => `<li>${text}</li>`).join("")}</ul>`;
  }

  /** Asks before flowers are marked not collected; resolves true to go ahead. Keeping them is the default. */
  function confirmUncollect(items) {
    const dialog = document.createElement("dialog");
    dialog.className = "uncollect-dialog";
    const planted = items.some(item => item.slots.length);
    dialog.innerHTML = `${uncollectHtml(items)}
      <div class="dialog-actions">
        <button type="button" class="button secondary" data-keep autofocus>Keep ${items.length === 1 ? "it" : "them"}</button>
        <button type="button" class="button danger" data-remove>${planted ? "Remove and unmark" : "Mark uncollected"}</button>
      </div>`;
    document.body.appendChild(dialog);
    return new Promise(resolve => {
      const done = answer => { dialog.close(); dialog.remove(); resolve(answer); };
      dialog.addEventListener("cancel", event => { event.preventDefault(); done(false); });
      dialog.querySelector("[data-keep]").addEventListener("click", () => done(false));
      dialog.querySelector("[data-remove]").addEventListener("click", () => done(true));
      dialog.showModal();
    });
  }

  // Shown on the welcome screen and in the Farm menu. The plot shapes and the
  // pattern list are hkiaflowergen's data; no code was taken from it.
  const CREDITS = `<p class="credits">A fan-made tool, not affiliated with Sanrio or Sunblink.
    Plot shapes and which patterns each flower can have come from
    <a href="https://flowerfulpowerful.github.io/hkiaflowergen/" target="_blank" rel="noopener">hkiaflowergen</a>
    by Auevi (Vi) &amp; contributors; where flowers grow and how breeding works, from the
    <a href="https://hellokittyislandadventure.wiki.gg/" target="_blank" rel="noopener">Hello Kitty Island Adventure Wiki</a>,
    cross-checked against hkiaflowergen. Thank you!
    Free software under the <a href="https://github.com/danleizsf/hkia-flower-planner-site" target="_blank"
    rel="noopener">AGPL-3.0</a>. Built with help from Claude Code, an AI coding assistant.
    <a href="https://github.com/danleizsf/hkia-flower-planner-site/blob/main/CHANGELOG.md" target="_blank"
    rel="noopener">What's new</a></p>`;

  // The browser version's tip jar: a small link in the bottom-right corner.
  const TIP_URL = "https://ko-fi.com/danleiz";
  function showTipJar() {
    if (!browserFarm() || document.getElementById("tipJar")) return;
    const link = document.createElement("a");
    Object.assign(link, {id: "tipJar", className: "tip-jar", href: TIP_URL, target: "_blank", rel: "noopener",
                         textContent: "♥ Tip jar", title: "Enjoying the planner? Leave a tip on Ko-fi"});
    document.body.appendChild(link);
  }

  // ---- The first-visit screens ----

  let overlay = null;

  function screen(html) {
    overlay.innerHTML = `<div class="onboarding-card">${html}</div>`;
    overlay.scrollTop = 0;
    return overlay.querySelector(".onboarding-card");
  }

  function welcome(onDone) {
    const card = screen(`
      <div class="onboarding-mark">✿</div>
      <h2>Plan your Hello Kitty Island Adventure flower farm</h2>
      <p class="lead">Tell it which areas you've unlocked and which flowers you've collected, and it works
        out what to plant where to finish your collection fastest.</p>
      <p class="fine">Everything stays on this device. Nothing is uploaded.</p>
      <div class="welcome-actions">
        <button type="button" class="button primary big" data-go>Set up my farm</button>
        ${browserFarm() ? `<button type="button" class="link-button" data-demos>Look around a demo farm first</button>
          <button type="button" class="link-button" data-restore>Restore a farm backup</button>` : ""}
      </div>
      <p class="error" hidden></p>
      ${CREDITS}`);
    card.querySelector("[data-go]").addEventListener("click", () => island(onDone));
    showTipJar();
    const fail = error => {
      const box = card.querySelector(".error");
      box.textContent = error.message;
      box.hidden = false;
    };
    card.querySelector("[data-restore]")?.addEventListener("click", () => restoreBackup(fail));
    card.querySelector("[data-demos]")?.addEventListener("click", () => demoScreen(onDone));
    // After Start over (or a restore) the farm it replaced is kept: offer it back here too.
    browserFarm()?.previousFarm().then(saved => {
      if (!saved || !card.isConnected) return;
      const undo = document.createElement("button");
      undo.type = "button";
      undo.className = "link-button";
      undo.dataset.undo = "";
      undo.textContent = "Bring back my previous farm";
      undo.addEventListener("click", () => browserFarm().undoRestore().catch(fail));
      card.querySelector(".welcome-actions").appendChild(undo);
    }).catch(() => {});
  }

  // ---- Demo farms (browser version): made-up farms to look around, kept in memory only ----

  function demoChoicesHtml(demos) {
    return demos.length
      ? `<div class="demo-choices">${demos.map(demo => `
          <button type="button" class="demo-choice" data-demo="${esc(demo.key)}">
            <strong>${esc(demo.title)}</strong><span>${esc(demo.blurb)}</span></button>`).join("")}</div>`
      : `<p class="fine">No demo farms are available right now.</p>`;
  }

  const DEMO_LEAD = `A made-up farm with a plan already made. Click around, plant, record spawns: nothing you do
    there is kept, and your own farm isn't touched.`;

  function bindDemoChoices(container, onError) {
    container.querySelectorAll("[data-demo]").forEach(button => button.addEventListener("click", () => {
      container.querySelectorAll("[data-demo]").forEach(b => { b.disabled = true; });
      button.querySelector("span").textContent = "Opening…";
      browserFarm().openDemo(button.dataset.demo).catch(onError);
    }));
  }

  async function demoScreen(onDone) {
    screen(`<p class="fine">Loading the demo farms…</p>`);
    const demos = await browserFarm().demos().catch(() => []);
    const view = screen(`
      <h2>Look around a demo farm</h2>
      <p class="lead">${DEMO_LEAD}</p>
      ${demoChoicesHtml(demos)}
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-back>Back</button><span></span>
      </div>`);
    view.querySelector("[data-back]").addEventListener("click", () => welcome(onDone));
    bindDemoChoices(view, error => {
      const box = view.querySelector(".error");
      box.textContent = error.message;
      box.hidden = false;
    });
  }

  async function openDemoDialog() {
    const demos = await browserFarm().demos().catch(() => []);
    const dialog = document.createElement("dialog");
    dialog.className = "areas-dialog farm-menu";
    dialog.innerHTML = `
      <h2>Demo farms</h2>
      <p class="lead">${DEMO_LEAD}</p>
      ${demoChoicesHtml(demos)}
      <p class="error" hidden></p>
      <div class="onboarding-actions"><span></span><button type="button" class="button secondary" data-close>Close</button></div>`;
    document.body.appendChild(dialog);
    const close = () => { dialog.close(); dialog.remove(); };
    dialog.addEventListener("cancel", close);
    dialog.querySelector("[data-close]").addEventListener("click", close);
    bindDemoChoices(dialog, error => {
      const box = dialog.querySelector(".error");
      box.textContent = error.message;
      box.hidden = false;
    });
    dialog.showModal();
  }

  /** While a demo is open: a bar saying so, with the way back. */
  function showDemoBanner() {
    const farm = browserFarm();
    if (!farm?.demo || document.getElementById("demoBanner")) return;
    const bar = document.createElement("div");
    bar.id = "demoBanner";
    bar.className = "demo-banner";
    bar.innerHTML = `<span><strong>Demo farm${farm.demoTitle ? `: ${esc(farm.demoTitle)}` : ""}.</strong>
      Look around and try things; nothing here is kept.</span>
      <button type="button" class="button small primary">Back to my farm</button>`;
    bar.querySelector("button").addEventListener("click", () => farm.leaveDemo());
    document.body.prepend(bar);
    document.body.classList.add("demo-open");
  }

  async function island(onDone) {
    const card = screen(`<p class="fine">Loading your island…</p>`);
    let data;
    try {
      data = await call("/api/farm/plots");
    } catch (error) {
      card.innerHTML = `<p class="error">${esc(error.message)}</p>`;
      return;
    }
    const choice = choiceFrom(data);
    const view = screen(`
      <p class="step">Step 1 · Your island</p>
      <h2>Which parts of the island do you have?</h2>
      <p class="lead">The plan only uses the flower patches and Greenhouse you've unlocked. Not sure? Leave
        everything on; you can change it any time with <strong>Areas</strong> on the Farm map.</p>
      <div class="island-form"></div>
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-back>Back</button>
        <button type="button" class="button primary big" data-next>Next</button>
      </div>`);
    bindIsland(view.querySelector(".island-form"), data, choice);
    view.querySelector("[data-back]").addEventListener("click", () => welcome(onDone));
    view.querySelector("[data-next]").addEventListener("click", async () => {
      const error = view.querySelector(".error");
      error.hidden = true;
      try {
        await saveIsland(choice);
        await call("/api/setup", {step: "island"});
      } catch (err) {
        error.textContent = err.message;
        error.hidden = false;
        return;
      }
      collection(onDone);
    });
  }

  const COLLECTION_LEAD = `We're after what you can <strong>plant</strong>: seed packets and seedlings,
    not picked flowers (those are recorded separately on the Inventory tab). In your in-game inventory, switch to
    seeds and plants, set the same filter (color, flower type, pattern) and tap what you see. Anything you miss
    can be added later from the Inventory tab.`;

  // A form starts By flower type on the first type's solids; ``view`` keeps the page the player was on.
  const firstView = data => ({by: "type", color: data.colors[0].name, type: data.flower_types[0].name, pattern: "Solid"});

  /** The collection form in ``container``; resolves {view, pending, save} (saves only what changed, in one go). */
  async function mountCollection(container, view = null) {
    const data = await call("/api/setup/collection");
    const before = new Set(data.collected);
    const collected = new Set(data.collected);
    const beforeCounts = new Map(Object.entries(data.counts || {}));
    const counts = new Map(beforeCounts);
    view = view || firstView(data);
    bindCollection(container, data, view, collected, counts);
    return {
      view,
      pending() {
        const changes = collectionChanges(before, collected, beforeCounts, counts);
        return changes.collect.length + changes.uncollect.length;
      },
      note: "",       // what the last save took out of the plots, if anything
      async save() {
        const changes = collectionChanges(before, collected, beforeCounts, counts);
        const planted = changes.uncollect.map(row => {
          const key = variantKey(row.flower_type, row.color, row.pattern);
          const name = [row.color, row.pattern === "Solid" ? "" : row.pattern, row.flower_type].filter(Boolean).join(" ");
          return {name, slots: data.planted?.[key] || [], count: beforeCounts.get(key) ?? 0};
        }).filter(item => item.slots.length);
        if (planted.length) {
          if (!(await confirmUncollect(planted))) {
            throw new Error("Nothing saved yet. To keep the planted flowers, tick them again, then save.");
          }
          changes.remove_planted = true;
        }
        if (changes.collect.length || changes.uncollect.length) {
          const result = await call("/api/setup/collection", changes);
          this.note = Object.keys(result.removed_plants || {}).length ? result.message : "";
        }
        changes.collect.forEach(row => {
          const key = variantKey(row.flower_type, row.color, row.pattern);
          before.add(key);
          beforeCounts.set(key, row.count);
        });
        changes.uncollect.forEach(row => {
          const key = variantKey(row.flower_type, row.color, row.pattern);
          before.delete(key);
          beforeCounts.delete(key);
        });
        return changes.collect.length + changes.uncollect.length;
      },
    };
  }

  async function collection(onDone) {
    const page = screen(`
      <p class="step">Step 2 · Your collection</p>
      <h2>Which seeds and plants do you have, and how many?</h2>
      <p class="lead">${COLLECTION_LEAD}</p>
      <div class="collection-form"><p class="fine">Loading your collection…</p></div>
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-back>Back</button>
        <div class="onboarding-actions-end">
          <button type="button" class="button secondary" data-skip title="Keep what you've ticked and finish this later from the Inventory tab or the Farm menu">Skip for now</button>
          <button type="button" class="button primary big" data-next>Next</button>
        </div>
      </div>`);
    const fail = err => {
      const box = page.querySelector(".error");
      box.textContent = err.message;
      box.hidden = false;
    };
    let form;
    try {
      form = await mountCollection(page.querySelector(".collection-form"));
    } catch (err) {
      fail(err);
      return;
    }
    // "Skipped" puts "Add your collection" at the top of the guide until it is done.
    const finish = step => async () => {
      try {
        await form.save();
        await call("/api/setup", {step: "collection", value: step});
      } catch (err) {
        fail(err);
        return;
      }
      planted(onDone);
    };
    page.querySelector("[data-back]").addEventListener("click", () => form.save().then(() => island(onDone), fail));
    page.querySelector("[data-skip]").addEventListener("click", finish("skipped"));
    page.querySelector("[data-next]").addEventListener("click", finish(true));
  }

  /** The same form for picked flowers; resolves {save}. Unticking a flower sets its picked count to 0. */
  async function mountPicked(container, view = null) {
    const data = await call("/api/setup/collection");
    const beforeCounts = new Map(Object.entries(data.picked || {}));
    const picked = new Set(beforeCounts.keys());
    const counts = new Map(beforeCounts);
    view = view || firstView(data);
    bindCollection(container, data, view, picked, counts, "picked");
    const row = key => { const [flower_type, color, pattern] = key.split("|"); return {flower_type, color, pattern}; };
    const changes = () => [
      ...[...picked].filter(key => (counts.get(key) ?? 1) !== beforeCounts.get(key))
        .map(key => ({...row(key), count: counts.get(key) ?? 1})),
      ...[...beforeCounts.keys()].filter(key => !picked.has(key)).map(key => ({...row(key), count: 0})),
    ];
    return {
      view,
      pending: () => changes().length,
      async save() {
        const rows = changes();
        if (rows.length) await call("/api/setup/picked", {picked: rows});
        beforeCounts.clear();
        picked.forEach(key => beforeCounts.set(key, counts.get(key) ?? 1));
        return rows.length;
      },
    };
  }

  /** The collection form as a dialog (Inventory tab, Farm menu, the guide); onSaved(message) after a save. */
  const openCollection = onSaved => openInventoryForm("stock", onSaved);
  /** The picked-flowers form as a dialog (Inventory tab). */
  const openPicked = onSaved => openInventoryForm("picked", onSaved);

  async function openInventoryForm(kind, onSaved) {
    const picked = kind === "picked";
    const dialog = document.createElement("dialog");
    dialog.className = "areas-dialog collection-dialog";
    dialog.innerHTML = `
      <h2>${picked ? "Picked flowers" : "Seeds &amp; seedlings"}</h2>
      <p class="lead">${picked
        ? "Flowers you picked. With “Use picked flowers as seeds” on (Generate plan), plans use the ones that can be made into seeds, and a plot that needs some says to make them first."
        : COLLECTION_LEAD}</p>
      <div class="collection-form"><p class="fine">Loading your collection…</p></div>
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-cancel>Close</button>
        <div class="onboarding-actions-end">
          <span class="form-saved" data-status role="status"></span>
          <button type="button" class="button primary" data-save>Save</button>
        </div>
      </div>`;
    document.body.appendChild(dialog);
    const mount = picked ? mountPicked : mountCollection;
    const container = dialog.querySelector(".collection-form");
    const status = dialog.querySelector("[data-status]");
    const error = dialog.querySelector(".error");
    let form;
    // Closing with ticks not saved yet asks first.
    const close = event => {
      event?.preventDefault();
      const unsaved = form?.pending() || 0;
      if (unsaved && !confirm(`Close without saving ${unsaved} change${unsaved === 1 ? "" : "s"}?`)) return;
      dialog.close();
      dialog.remove();
    };
    const fail = err => {
      error.textContent = err.message;
      error.hidden = false;
    };
    dialog.addEventListener("cancel", close);
    dialog.querySelector("[data-cancel]").addEventListener("click", () => close());
    // A new tick after a save hides the old "Saved" note.
    container.addEventListener("click", () => { status.textContent = ""; });
    dialog.showModal();
    try {
      form = await mount(container);
    } catch (err) {
      fail(err);
      return;
    }
    // Save keeps the window open: it reloads the form from what was saved, on the same page, so the
    // player can go on to other flowers.
    const save = dialog.querySelector("[data-save]");
    save.addEventListener("click", async () => {
      error.hidden = true;
      save.disabled = true;
      try {
        const changed = await form.save();
        const note = form.note;
        // A collection skipped during setup now counts as done ("later" keeps its guide item, ticked).
        if (!picked && guide?.collection === "skipped") await call("/api/setup", {step: "collection", value: "later"});
        form = await mount(container, form.view);
        status.textContent = note ? `✓ ${note}` : changed ? `✓ Saved ${changed} change${changed === 1 ? "" : "s"}.` : "No changes to save.";
        if (changed) onSaved?.(note || `Saved ${changed} change${changed === 1 ? "" : "s"}. Generate plan to plan with them.`);
      } catch (err) {
        fail(err);
      } finally {
        save.disabled = false;
      }
    });
  }

  function planted(onDone) {
    const view = screen(`
      <p class="step">Step 3 · What's planted now</p>
      <h2>What about the flowers already in your plots?</h2>
      <p class="lead">The plan says what to plant in each plot. Either way you can change your mind later.</p>
      <div class="planted-choices">
        <label class="planted-choice chosen">
          <input type="radio" name="planted" value="fresh" checked>
          <strong>Plan as if my plots were empty</strong>
          <span>Quickest to start: replant each plot as the plan shows when you get to it.</span>
        </label>
        <label class="planted-choice">
          <input type="radio" name="planted" value="keep">
          <strong>Keep what's planted</strong>
          <span>Record what's in each plot first (open a plot, then <em>Edit planted layout</em>), then make a
            new plan: it keeps the work already in the ground. The guide on the Farm map walks you through it.</span>
        </label>
      </div>
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-back>Back</button>
        <button type="button" class="button primary big" data-next>Make my first plan</button>
      </div>`);
    view.querySelectorAll("input[name=planted]").forEach(radio => radio.addEventListener("change", () => {
      view.querySelectorAll(".planted-choice").forEach(label => label.classList.toggle("chosen", label.contains(radio) && radio.checked));
    }));
    view.querySelector("[data-back]").addEventListener("click", () => collection(onDone));
    view.querySelector("[data-next]").addEventListener("click", async () => {
      const choice = view.querySelector("input[name=planted]:checked").value;
      try {
        await call("/api/setup", {step: "planted", value: choice});
      } catch (err) {
        const box = view.querySelector(".error");
        box.textContent = err.message;
        box.hidden = false;
        return;
      }
      firstPlan(onDone);
    });
  }

  async function firstPlan(onDone) {
    const card = screen(`
      <h2>Making your first plan…</h2>
      <div class="plan-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="plan-progress-bar"><i style="width:0%"></i></div>
        <p class="plan-progress-stage"><strong>0%</strong> · Starting…</p>
        <p class="plan-progress-detail"></p>
      </div>
      <p class="lead">This takes about a minute on a computer, longer on a phone. <span class="plan-elapsed"></span></p>`);
    const started = Date.now();
    const clock = setInterval(() => {
      const s = Math.round((Date.now() - started) / 1000);
      card.querySelector(".plan-elapsed").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} so far.`;
    }, 1000);
    const stop = onPlanProgress(update => showPlanProgress(card, update));
    try {
      let status = await call("/api/plan", {replant_all: true});
      while (["starting", "running"].includes(status.state)) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        status = await call("/api/plan/status");
        if (status.progress) showPlanProgress(card, status.progress);      // the desktop reports here
      }
      if (status.state !== "completed") throw new Error(status.message || "The plan could not be made.");
    } catch (error) {
      card.innerHTML = `<h2>That didn't work</h2><p class="error">${esc(error.message)}</p>
        <button type="button" class="button primary" data-retry>Try again</button>`;
      card.querySelector("[data-retry]").addEventListener("click", () => firstPlan(onDone));
      return;
    } finally {
      clearInterval(clock);
      stop();
    }
    overlay.remove();
    overlay = null;
    document.body.classList.remove("onboarding-open");
    onDone?.();
  }

  // ---- Generate plan's progress (hkia_solver/progress.py) ----

  /** Calls ``handler(update)`` for each progress update the browser version pushes; returns a stop function. */
  function onPlanProgress(handler) {
    const listener = event => handler(event.detail);
    globalThis.addEventListener?.("hkia-plan-progress", listener);
    return () => globalThis.removeEventListener?.("hkia-plan-progress", listener);
  }

  // update = {stage, label, percent, detail}
  function planProgressText(update) {
    return {percent: Math.max(0, Math.min(100, Number(update.percent) || 0)), stage: update.label || "Working…",
            detail: update.detail || ""};
  }

  function showPlanProgress(container, update) {
    const {percent, stage, detail} = planProgressText(update);
    container.querySelector(".plan-progress")?.setAttribute("aria-valuenow", String(percent));
    const bar = container.querySelector(".plan-progress-bar i");
    if (bar) bar.style.width = `${percent}%`;
    const line = container.querySelector(".plan-progress-stage");
    if (line) line.innerHTML = `<strong>${percent}%</strong> · ${esc(stage)}`;
    const more = container.querySelector(".plan-progress-detail");
    if (more) more.textContent = detail;
  }

  /** Show the setup screens if this farm needs them; resolves true when shown. */
  async function start({onDone} = {}) {
    let status;
    try {
      status = await call("/api/setup");
    } catch (_error) {
      return false;          // an older server without setup: just show the dashboard
    }
    if (!status.needs_setup) return false;
    overlay = document.createElement("div");
    overlay.id = "onboarding";
    overlay.className = "onboarding";
    document.body.appendChild(overlay);
    document.body.classList.add("onboarding-open");
    welcome(onDone);
    return true;
  }

  // ---- The guide: a getting-started checklist on the Farm map, and one-time hints ----

  let guide = null;              // /api/setup's "guide" (null: a farm set up before onboarding existed)

  // The checklist, in order; the browser version adds the backup item (its farm lives only there).
  function guideItems(state, inBrowser) {
    const items = [{key: "setup", label: "Set up your farm", done: true}];
    if (state.collection === "skipped" || state.collection === "later") {
      items.push({key: "collection", label: "Add your collection", action: "Add your collection",
                  how: "Tick the flowers you've collected and how many, then Generate plan. Also on the Inventory tab.",
                  done: state.collection === "later"});
    }
    if (state.planted === "keep") {
      items.push({key: "recorded", label: "Record what's already in your plots",
                  how: "Open a plot, press Edit planted layout and paint what's there. Then Generate plan: it keeps that work."});
    }
    items.push(
      {key: "applied", label: "Plant your first plot",
       how: "Open a plot card, plant it in the game exactly as shown, then press Record as planted so the planner knows."},
      {key: "spawns", label: "Record your first spawns",
       how: "Next time you play, press Record spawns and add the new flowers that appeared."},
      {key: "found", label: "Find your first target",
       how: "When a plot's target flower appears, open the plot and press Found."},
      {key: "replanned", label: "Make a new plan after a few finds",
       how: "Generate plan builds a fresh plan around what you've found."},
    );
    if (inBrowser) {
      items.push({key: "backup", label: "Download a backup of your farm",
                  how: "Your farm lives only in this browser. Use Farm > Download a backup now and then."});
    }
    return items.map(item => ({...item, done: item.done || (item.key === "backup" ? Boolean(state.backup) : Boolean(state.done?.[item.key]))}));
  }

  // A browser farm lives only in that browser: remind once it has progress and no backup, or a week after the last one.
  function backupDue(state, inBrowser, today = new Date()) {
    if (!inBrowser) return false;
    if (!state.backup) return Boolean(state.done?.found);
    return (today - new Date(`${state.backup}T00:00:00`)) / 86400000 >= 7;
  }

  function guideHtml(state, inBrowser, today = new Date()) {
    const items = guideItems(state, inBrowser);
    const next = items.find(item => !item.done);
    const done = items.filter(item => item.done).length;
    const stale = (state.finds_since_plan >= 3
      ? `<p class="guide-nudge">You've found ${state.finds_since_plan} targets since your last plan.
           <button type="button" class="button small primary" data-guide-plan>Generate plan</button></p>` : "")
      + (backupDue(state, inBrowser, today)
        ? `<p class="guide-nudge">Your farm is only saved in this browser${state.backup ? `; last backup ${esc(state.backup)}` : ""}.
             <button type="button" class="button small secondary" data-guide-backup>Download a backup</button></p>` : "");
    if (state.hidden) return stale ? `<section class="guide-card slim">${stale}</section>` : "";
    return `<section class="guide-card" aria-label="Getting started">
      <div class="guide-head">
        <h3>${next ? "Getting started" : "You're all set!"}</h3>
        <span class="guide-progress">${done} of ${items.length}</span>
        ${globalThis.HKIATour ? `<button type="button" class="button small secondary" data-guide-tour>Take the tour</button>` : ""}
        <button type="button" class="button small secondary" data-guide-hide>Hide</button>
      </div>
      <ol class="guide-items">${items.map(item => `
        <li class="${item.done ? "done" : item === next ? "next" : ""}">
          <span class="tick" aria-hidden="true">${item.done ? "✓" : ""}</span>
          <div><strong>${esc(item.label)}</strong>${item === next && item.how ? `<small>${esc(item.how)}</small>` : ""}
            ${item === next && item.action ? `<button type="button" class="button small primary guide-action" data-guide-action="${esc(item.key)}">${esc(item.action)}</button>` : ""}</div>
        </li>`).join("")}</ol>
      ${stale}
    </section>`;
  }

  /** Redraw the guide card (after every farm change); resolves the guide state. */
  async function refreshGuide() {
    const box = document.getElementById("gettingStarted");
    try {
      guide = (await call("/api/setup")).guide;
    } catch (_error) {
      guide = null;
    }
    const menu = document.getElementById("farmMenu");
    if (menu) menu.hidden = !farmMenuAvailable();
    showTipJar();
    showDemoBanner();
    if (!box) return guide;
    // A demo's farm isn't kept, so it gets no backup item or reminder.
    box.innerHTML = guide ? guideHtml(guide, Boolean(browserFarm() && !browserFarm().demo)) : "";
    box.querySelector("[data-guide-tour]")?.addEventListener("click", () => globalThis.HKIATour.start());
    box.querySelector("[data-guide-hide]")?.addEventListener("click", async () => {
      await call("/api/setup", {step: "guide", value: "hidden"}).catch(() => {});
      refreshGuide();
    });
    box.querySelector("[data-guide-plan]")?.addEventListener("click", () => document.getElementById("generatePlan")?.click());
    box.querySelector("[data-guide-backup]")?.addEventListener("click", () => downloadBackup());
    box.querySelector("[data-guide-action=collection]")?.addEventListener("click", () => openCollection(afterCollection));
    return guide;
  }

  // After the collection dialog saves: tell the player and reload the dashboard (which redraws the guide).
  function afterCollection(message) {
    globalThis.toast?.(message);
    return globalThis.refreshState ? globalThis.refreshState(false) : refreshGuide();
  }

  async function showGuideAgain() {
    await call("/api/setup", {step: "guide", value: "shown"});
    return refreshGuide();
  }

  const HINTS = {
    map: "How to read a plot: <strong>A</strong> and <strong>B</strong> are the two parent flowers, and the dotted cells are where new flowers spawn. Open a plot to see exactly what goes where.",
    plot: "Plant this in the game exactly as shown, then press <strong>Record as planted</strong> so the planner knows it's in the ground.",
    spawns: "Add the new flowers that appeared since you last played. The planner updates your copies, and marks a target found when it shows up.",
  };

  /** A one-time hint placed before ``anchor`` (inline, so it also works inside dialogs and on phones). */
  function hint(id, anchor) {
    if (!guide || guide.hints_seen.includes(id) || !anchor || document.querySelector(`[data-hint="${id}"]`)) return;
    const box = document.createElement("div");
    box.className = "hint-bubble";
    box.dataset.hint = id;
    box.innerHTML = `<span class="hint-icon" aria-hidden="true">💡</span><p>${HINTS[id]}</p>
      <button type="button" class="button small secondary">Got it</button>`;
    box.querySelector("button").addEventListener("click", () => {
      guide.hints_seen.push(id);
      box.remove();
      call("/api/setup/hint", {hint: id}).catch(() => {});
    });
    anchor.before(box);
  }

  // ---- Farm menu: backups (browser version) and the guide ----

  const browserFarm = () => globalThis.hkiaBrowser || null;

  async function downloadBackup() {
    // The date goes in first, so the backup itself remembers it was backed up.
    await call("/api/setup", {step: "backup", value: new Date().toISOString().slice(0, 10)});
    await browserFarm().exportFarm();
    return refreshGuide();
  }

  // Picks a backup file and restores it (the page reloads into the restored farm).
  function restoreBackup(onError) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".zip,application/zip";
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!confirm(`Replace the farm in this browser with ${file.name}? Your current farm is kept, so you can undo this from the Farm menu.`)) return;
      try {
        await browserFarm().importFarm(file);
      } catch (error) {
        onError?.(error);
      }
    });
    input.click();
  }

  /** The header's Farm button: shown in the browser version, or for a farm that has the guide. */
  function farmMenuAvailable() {
    return Boolean(browserFarm() || guide);
  }

  async function openFarmMenu(toast) {
    const browser = browserFarm();
    const demo = browser?.demo ? browser : null;
    // In a demo, backups, restores and Start over would act on the visitor's own farm: only the way back is offered.
    const farm = demo ? null : browser;
    // The farm the last restore (or Start over) replaced, if one was kept.
    const previous = farm ? await farm.previousFarm().catch(() => null) : null;
    const dialog = document.createElement("dialog");
    dialog.className = "areas-dialog farm-menu";
    dialog.innerHTML = `
      <h2>${demo ? "Demo farm" : "Your farm"}</h2>
      ${demo ? `<p class="lead">This is a made-up farm${demo.demoTitle ? ` (${esc(demo.demoTitle)})` : ""}; nothing you
        change here is kept. Your own farm is waiting as you left it.</p>
      <div class="farm-menu-actions">
        <button type="button" class="button primary" data-act="leave-demo">Back to my farm</button>
        <button type="button" class="button secondary" data-act="demos">Another demo farm…</button>
      </div>` : ""}
      ${farm ? `<p class="lead">Your farm is saved in this browser only. Download a backup now and then, and to
        move it to another device.</p>
      <div class="farm-menu-actions">
        <button type="button" class="button primary" data-act="backup">Download a backup</button>
        <button type="button" class="button secondary" data-act="restore">Restore from a backup…</button>
      </div>
      ${guide?.backup ? `<p class="fine">Last backup: ${esc(guide.backup)}</p>` : ""}
      ${previous ? `<div class="farm-menu-actions"><button type="button" class="button secondary" data-act="undo">Undo the last restore</button></div>
        <p class="fine">Brings back the farm you had before your last restore or Start over
          (kept ${esc(new Date(previous).toLocaleString())}).</p>` : ""}` : ""}
      <div class="farm-menu-actions"><button type="button" class="button secondary" data-act="collection">Update seeds &amp; seedlings…</button></div>
      <div class="farm-menu-actions">
        ${globalThis.HKIATour ? `<button type="button" class="button secondary" data-act="tour">Take the tour</button>` : ""}
        ${guide?.hidden ? `<button type="button" class="button secondary" data-act="guide">Show the getting-started guide</button>` : ""}
        ${farm ? `<button type="button" class="button secondary" data-act="demos">Look around a demo farm…</button>` : ""}
      </div>
      ${farm ? `<div class="farm-menu-danger"><button type="button" class="button danger small" data-act="reset">Start over with an empty farm</button></div>` : ""}
      <p class="error" hidden></p>
      ${CREDITS}
      <div class="onboarding-actions"><span></span><button type="button" class="button secondary" data-act="close">Close</button></div>`;
    document.body.appendChild(dialog);
    const close = () => { dialog.close(); dialog.remove(); };
    const fail = error => {
      const box = dialog.querySelector(".error");
      box.textContent = error.message;
      box.hidden = false;
    };
    dialog.addEventListener("cancel", close);
    dialog.querySelector("[data-act=close]").addEventListener("click", close);
    dialog.querySelector("[data-act=backup]")?.addEventListener("click", () =>
      downloadBackup().then(() => { close(); toast?.("Backup downloaded."); }, fail));
    dialog.querySelector("[data-act=restore]")?.addEventListener("click", () => restoreBackup(fail));
    dialog.querySelector("[data-act=guide]")?.addEventListener("click", () => showGuideAgain().then(close, fail));
    dialog.querySelector("[data-act=tour]")?.addEventListener("click", () => { close(); globalThis.HKIATour.start(); });
    dialog.querySelector("[data-act=demos]")?.addEventListener("click", () => { close(); openDemoDialog(); });
    dialog.querySelector("[data-act=leave-demo]")?.addEventListener("click", () => demo.leaveDemo());
    dialog.querySelector("[data-act=collection]").addEventListener("click", () => { close(); openCollection(afterCollection); });
    dialog.querySelector("[data-act=undo]")?.addEventListener("click", () => {
      if (confirm("Go back to the farm you had before the last restore or Start over? The farm you have now is kept, so you can switch back.")) {
        farm.undoRestore().catch(fail);
      }
    });
    dialog.querySelector("[data-act=reset]")?.addEventListener("click", () => {
      if (confirm("Start over with an empty farm? Your current farm is kept, so you can undo this from the Farm menu.")) {
        farm.resetFarm().catch(fail);
      }
    });
    dialog.showModal();
  }

  // ---- Later: editing the areas from the Farm map ----

  /** The island screen as a dialog; onSaved(message) after a save. */
  async function openAreas(onSaved) {
    const data = await call("/api/farm/plots");
    const choice = choiceFrom(data);
    const dialog = document.createElement("dialog");
    dialog.className = "areas-dialog";
    dialog.innerHTML = `<form method="dialog">
      <h2>Your island</h2>
      <p class="lead">Turn on the flower patches and Greenhouse you've unlocked, then Generate plan.</p>
      <div class="island-form"></div>
      <p class="error" hidden></p>
      <div class="onboarding-actions">
        <button type="button" class="button secondary" data-cancel>Cancel</button>
        <button type="button" class="button primary" data-save>Save</button>
      </div></form>`;
    document.body.appendChild(dialog);
    bindIsland(dialog.querySelector(".island-form"), data, choice);
    const close = () => { dialog.close(); dialog.remove(); };
    dialog.querySelector("[data-cancel]").addEventListener("click", close);
    dialog.addEventListener("cancel", close);
    dialog.querySelector("[data-save]").addEventListener("click", async () => {
      try {
        const result = await saveIsland(choice);
        close();
        onSaved?.(result.message);
      } catch (error) {
        const box = dialog.querySelector(".error");
        box.textContent = error.message;
        box.hidden = false;
      }
    });
    dialog.showModal();
  }

  /** A locked plot's "I've unlocked it": add it to the farm's unlocked plots. */
  async function unlockPlot(slot) {
    const data = await call("/api/farm/plots");
    const unlocked = data.areas.flatMap(a => a.plots.filter(p => p.unlocked || p.slot === slot).map(p => p.slot));
    return call("/api/farm/plots", {unlocked_plots: unlocked});
  }

  return {start, openAreas, unlockPlot, refreshGuide, showGuideAgain, hint, openFarmMenu, farmMenuAvailable,
          openCollection, openPicked, afterCollection, onPlanProgress, planProgressText,
          islandHtml, choiceFrom, collectionPage, collectionChanges, uncollectHtml, confirmUncollect, guideItems, guideHtml, backupDue};
});
