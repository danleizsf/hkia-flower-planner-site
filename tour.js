// A short guided tour of the Farm map: each step dims the page, lights up one
// part of it and says what it's for. Starts by itself once a farm is set up
// (or a demo opened) in this browser, and can be skipped at any step; the Farm
// menu and the getting-started card open it again. Steps whose part of the
// page isn't there (no event on, no Farm menu) are left out.
(function (root, factory) {
  const tour = factory();
  if (typeof module === "object" && module.exports) module.exports = tour;
  root.HKIATour = tour;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DONE = "hkiaTourDone";        // localStorage: finished or skipped once in this browser
  const $ = selector => document.querySelector(selector);

  const visible = el => Boolean(el && el.getClientRects().length && el.getBoundingClientRect().width > 0);

  // A plot with something to do makes the best example; any unlocked plot will do.
  const drawerOpen = () => Boolean($("#plotDrawer.open, #plotDrawer[aria-hidden=false]"));

  const examplePlot = () => $(".plot-card[data-slot] .status.new_work")?.closest(".plot-card") || $(".plot-card[data-slot]");

  const closeDrawer = () => { if (drawerOpen()) $("#closeDrawer")?.click(); };

  // A plot's "More plot actions" (Edit planted layout and the like).
  const moreActions = () => $("#editPlot")?.closest("details");

  // A plot's Targets with their Found buttons (planted plots only).
  const plantedTargets = () => $("#drawerContent .assignment-section.actual");

  /** Keep the open plot if it passes ``test``, else open ``card()`` (else the example plot). */
  async function openPlot(test, card = examplePlot) {
    if (drawerOpen() && test()) return;
    (card() || examplePlot())?.click();
    await wait(350);
  }

  // Steps marked ``drawer`` show part of a plot's details; leaving them closes the plot.
  const STEPS = [
    {title: "A quick tour",
     text: "A minute on how to use the planner day to day. Skip it if you like: <strong>Help</strong> at the top brings it back."},
    {target: () => $("#gettingStarted .guide-card"),
     title: "Your getting-started list",
     text: "It ticks itself off as you go and always explains the next step."},
    {target: examplePlot,
     title: "One card per flower patch",
     text: "Each card is a patch in the game and the flowers it's working towards. Numbers group the flowers by job: <strong>A</strong> and <strong>B</strong> are a pair planted side by side, <strong>F</strong> a flower to fertilize, <strong>P</strong> one to spread. The pale green cells are where new flowers spawn."},
    {target: () => $("#applyPlot")?.parentElement || $("#drawerContent"),
     drawer: true,
     before: () => openPlot(() => true),
     title: "Plant it exactly as shown",
     text: "Tap a card to see every cell. Plant it in the game, then press <strong>Record as planted</strong>."},
    {target: () => plantedTargets() || $("#drawerContent .rec-section .assignment-section"),
     drawer: true,
     before: () => openPlot(() => plantedTargets(), () => $(".plot-card[data-planted]")),
     title: "Each time you play",
     text: "When a target flower appears in a plot, open the plot and press <strong>Found</strong> under it in <strong>Targets</strong>. The planner counts the new flower; tick <strong>Replant the plot after a find</strong> there to have it replant the plot for what's next."},
    {target: () => $("#updatePlotRecommendation"),
     drawer: true,
     before: () => openPlot(() => true),
     title: "When a plot needs new targets",
     text: "When its preferred targets change, a find didn't replant it, or you just want the latest plan for it, press <strong>Replant plot</strong>. It keeps what's already growing and fills the free space with new work. Plant the changes in the game, then press <strong>Record as planted</strong>."},
    {target: () => examplePlot()?.querySelector(".plot-check"),
     title: "Check off plots as you go",
     text: "Tap <strong>✓</strong> on a plot once you've looked at it in the game today. The ticks clear at the game's daily reset, so each day starts fresh. When every plot in an area is ticked, the area folds itself away for the day."},
    {target: () => {
       const region = examplePlot()?.dataset.region;
       return region ? $(`.region-collapse[data-region="${CSS.escape(region)}"]`) : $(".region-collapse");
     },
     title: "Fold away an area",
     text: "<strong>Collapse</strong> folds an area you aren't working on; it stays folded until you press <strong>Expand</strong>. An area folded because all its plots are ticked opens again with <strong>Expand</strong> too."},
    {target: () => $("#drawerContent .plot-prefs"),
     drawer: true,
     before: () => openPlot(() => true),
     title: "Plot preferences",
     text: "Each plot can have its own: how much fertilizing it gets (preferred, only or none), fillers on or off, the kind of work it should prefer (pattern transfers or color work), and flowers it works on first. Other plots leave those flowers to it. What's planted stays until you press <strong>Replant plot</strong>; then they can replace planted work they outrank."},
    {target: () => $("#editPlot"),
     drawer: true,
     before: async () => {
       await openPlot(() => true);
       const more = moreActions();
       if (more && !more.open) {
         more.open = true;
         more.dataset.tourOpened = "1";
       }
     },
     after: () => {
       const more = moreActions();
       if (more?.dataset.tourOpened) {
         more.open = false;
         delete more.dataset.tourOpened;
       }
     },
     title: "Customize a plot (advanced)",
     // A still of the editor (it opens as a dialog, above anything the tour can light up).
     image: {src: "tour-edit-layout.png",
             alt: "The Edit planted layout editor: breed, color, pattern and job tag pickers above the plot's grid"},
     text: "Not needed day to day. <strong>Edit planted layout</strong> sets exactly what grows in this plot, cell by cell: breed, color, pattern and job tag (<strong>1A</strong>/<strong>1B</strong> a pair, <strong>2F</strong> a fertilizer bed). Use it when you planted something different from the plan, or want a layout of your own. <strong>Save + refresh recommendation</strong> then plans the rest of the plot around it."},
    {target: () => $("#generatePlan"),
     title: "Make a new plan",
     text: "After a few finds, <strong>Generate plan</strong> works out the next steps from what you have now. Its <strong>Preferred targets</strong> list puts the flowers you want most first, farm-wide."},
    {target: () => $("nav.tabs"),
     title: "More views",
     text: "<strong>Targets</strong>: what the plan is working towards. <strong>Inventory</strong>: every flower and how many you have. <strong>History</strong>: what you found, and when."},
    {target: () => ($("#eventBanner")?.children.length ? $("#eventBanner") : null),
     title: "Events",
     text: "During an event its flowers can grow outdoors for a while. The banner says where, and how long is left."},
    {target: () => $("#farmMenu"),
     title: "Your farm",
     text: "Backups, your seeds and seedlings, and demo farms."},
    {title: "That's it!",
     text: "Plant, record, find, replan. Happy gardening!"},
  ];

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  let active = null;      // {index, steps, layer, spot, card, cleanup}
  let autoTried = false;

  function done() {
    try { return localStorage.getItem(DONE) === "1"; } catch { return false; }
  }

  function markDone() {
    try { localStorage.setItem(DONE, "1"); } catch { /* private mode: it may show again */ }
  }

  function place() {
    if (!active) return;
    const {spot, card} = active;
    const el = active.target;
    const pad = 6;
    if (!el) {
      spot.hidden = true;
      card.classList.add("centered");
      card.style.left = card.style.top = "";
      return;
    }
    const r = el.getBoundingClientRect();
    spot.hidden = false;
    card.classList.remove("centered");
    Object.assign(spot.style, {left: `${r.left - pad}px`, top: `${r.top - pad}px`,
                               width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px`});
    const gap = 14;
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const below = r.bottom + gap + h <= innerHeight;
    const top = below ? r.bottom + gap : Math.max(gap, r.top - gap - h);
    const left = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), innerWidth - w - 16);
    card.style.left = `${left}px`;
    card.style.top = `${Math.min(top, innerHeight - h - gap)}px`;
  }

  async function show(index, direction = 1) {
    const steps = active.steps;
    if (active.current?.after) active.current.after();
    while (index >= 0 && index < steps.length) {
      const step = steps[index];
      if (!step.drawer) closeDrawer();
      if (step.before) await step.before();
      if (!active) return;
      const el = step.target ? step.target() : null;
      if (!step.target || visible(el)) {
        active.index = index;
        active.current = step;
        active.target = el;
        break;
      }
      if (step.after) step.after();
      index += direction;
    }
    if (index < 0) return show(0);
    if (index >= steps.length) return finish("finished");
    const step = active.current;
    const last = index === steps.length - 1;
    active.card.innerHTML = `
      <p class="tour-count">${index === 0 ? "Tour" : `${index} of ${steps.length - 1}`}</p>
      <h3>${step.title}</h3>
      ${step.image ? `<img class="tour-figure" src="${step.image.src}" alt="${step.image.alt}">` : ""}
      <p>${step.text}</p>
      <div class="tour-actions">
        ${last ? "" : `<button type="button" class="link-button" data-tour="skip">Skip tour</button>`}
        <span></span>
        ${index > 0 && !last ? `<button type="button" class="button secondary small" data-tour="back">Back</button>` : ""}
        <button type="button" class="button primary small" data-tour="next">${index === 0 ? "Start" : last ? "Done" : "Next"}</button>
      </div>`;
    active.card.querySelector(".tour-figure")?.addEventListener("load", () => { place(); keepClear(); });
    active.card.querySelector("[data-tour=next]").focus();
    active.target?.scrollIntoView({block: "center", behavior: "instant"});
    place();
    keepClear();
  }

  // Phones: the card sits at the bottom; scroll what it points at up above the card.
  function keepClear() {
    const el = active?.target;
    if (!el || active.card.classList.contains("centered") || !matchMedia("(max-width: 640px)").matches) return;
    const over = el.getBoundingClientRect().bottom - (active.card.getBoundingClientRect().top - 12);
    if (over <= 0) return;
    let box = el.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) {
      box = box.parentElement;
    }
    if (box) box.scrollTop += over;
    else scrollBy(0, over);
    place();
  }

  function finish(how) {
    if (!active) return;
    active.current?.after?.();
    if (active.current?.drawer) closeDrawer();
    active.cleanup();
    active = null;
    markDone();
    globalThis.dispatchEvent?.(new CustomEvent("hkia-tour", {detail: how}));
  }

  /** Start the tour (from the Farm menu or the guide card, or by itself via maybeStart). */
  function start() {
    if (active) return;
    $('.tab[data-view="farm"]')?.click();
    const layer = document.createElement("div");
    layer.className = "tour-layer";
    layer.innerHTML = `<div class="tour-spot" hidden></div>
      <div class="tour-card" role="dialog" aria-modal="true" aria-label="Tour"></div>`;
    document.body.appendChild(layer);
    document.body.classList.add("touring");
    const card = layer.querySelector(".tour-card");
    const onKey = event => {
      if (event.key === "Escape") finish("skipped");
      else if (event.key === "ArrowRight") show(active.index + 1);
      else if (event.key === "ArrowLeft" && active.index > 0) show(active.index - 1, -1);
    };
    const onMove = () => place();
    card.addEventListener("click", event => {
      const act = event.target.closest("[data-tour]")?.dataset.tour;
      if (act === "skip") finish("skipped");
      else if (act === "back") show(active.index - 1, -1);
      else if (act === "next") show(active.index + 1);
    });
    document.addEventListener("keydown", onKey);
    addEventListener("resize", onMove);
    addEventListener("scroll", onMove, true);
    // Leave out what this page doesn't have; a step that opens something first is checked when it's reached.
    const steps = STEPS.filter(step => !step.target || step.before || visible(step.target()));
    active = {steps, layer, spot: layer.querySelector(".tour-spot"), card, index: 0,
              cleanup() {
                document.removeEventListener("keydown", onKey);
                removeEventListener("resize", onMove);
                removeEventListener("scroll", onMove, true);
                layer.remove();
                document.body.classList.remove("touring");
              }};
    show(0);
  }

  /** After the Farm map is drawn: the first time this browser sees a set-up farm, offer the tour. */
  function maybeStart(guide) {
    if (autoTried || !guide || done()) return;
    if ($("#onboarding") || $("dialog[open]")) return;
    autoTried = true;
    setTimeout(() => { if (!$("dialog[open]")) start(); }, 600);
  }

  return {start, maybeStart, steps: STEPS};
});
