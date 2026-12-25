# What's new

Changes to the planner at https://danleizsf.github.io/hkia-flower-planner-site/,
newest first. Entries before 2026-11-05 were written afterwards from the
project's history, grouped by day.

Each entry starts with its kind: `[feature]` (something new), `[tweak]` (a UI
tweak or smaller improvement) or `[fix]` (a bug fix). `, whats-new` after the
kind also shows it in the planner's What's new window, and `, feedback` after
that highlights it there with a button asking for feedback on it.

## 2026-12-25

- [tweak] **Fertilizing covers more flowers.** Plants to fertilize are now
  spread over as many different flowers as fit, instead of using up every
  copy of one before the next. A flower gets at most 5 copies (10 if the space
  would stay empty), planted next to each other. What's already planted stays.

## 2026-12-24

- [feature, whats-new] **Choose how much fertilizing each plot gets.** A
  plot's Plot preferences now have a **Fertilizing** setting. **Only** makes
  every plant there one to fertilize, so you can fertilize the whole plot
  without looking for the right spots. **None** plans no plants just to
  fertilize, **Preferred** puts them in first, and otherwise the planner
  decides. Thanks to the player who asked for fertilizing-only plots.
- [feature, whats-new] **Easier inventory fixes.** Ticked a flower you don't
  have? Untick it in your collection, or open it in the Inventory tab and
  press **Mark uncollected**, without setting its count to 0 first. If it's
  recorded as planted, the planner shows you which plots it's in and can take
  it out of them for you. Targets bred from it there end, and everything else
  stays planted. Thanks to the player who reported this.
- [fix] The Greenhouse on the Farm map draws every row at full height. With an
  11 × 10 Greenhouse, the last row was squashed.

## 2026-12-23

- [fix] **Plots that prefer fertilizing now fertilize first.** With a plot's
  preferred work set to Fertilizing & propagation, its fertilizer beds and
  propagating plants are planned before any new transfers, which only get
  the space left. Before, a small plot could still be mostly a pattern transfer.
- [fix] **Preferred work can replace fertilizer beds.** After you change a
  plot's preferred work or targets, Replant plot can now clear its fertilizer
  beds to make room. Before, a plot full of beds stayed that way.

## 2026-12-22

- [fix] **Replanting digs up less.** Replant plot (and a find, or
  Replant the whole farm) now keeps every planted group whose flower you
  still need. New work goes into the free space first, and higher-priority
  work like preferred targets or in-season event flowers only takes a
  planted group's place when it has no room otherwise. Before, one event
  flower could clear a whole plot of ordinary work.

## 2026-12-21

- [feature, whats-new] **Finding a target can replant the plot automatically.** Tick **Replant the
  plot after a find** in the Found window and recording a find runs Replant
  plot for that plot in the background, so you can carry on meanwhile. It's off to start with, and your choice
  is remembered for every find.
- [feature, whats-new] **Forecast progress.** While the forecast runs, a bar
  shows how far it has got, the day it has simulated through, how many
  flowers it has found and roughly how long is left. If an older forecast is
  on screen, **Peek at the new one so far** shows what the new run has found
  yet, and one click takes you back. It also starts sooner: it plays forward
  the plan on your Farm map as it is, instead of planning the first day
  again. Thanks to the player who asked for a progress bar.
- [tweak, whats-new] **The forecast plays like you do.** Each simulated day
  it replants every plot that had a find the day before, and leaves the
  others alone, instead of waiting for a batch of finds.

## 2026-12-20

- [feature, whats-new, feedback] **Preferred targets and plot preferences.** Generate
  plan has a preferred list: pick a breed, a color, a pattern or any mix
  (every Confetti flower, say, or Red Tulias) and new work goes to those
  first, farm-wide. Each plot also has its own settings (plot details › Plot
  preferences): fillers on or off for that plot alone, the kind of work it
  prefers (pattern transfers, color work, or fertilizing and propagation),
  and preferred targets that the plot works on first and other plots leave to
  it. Free space still gets other work. Planted work stays, even work they
  outrank, unless you tick Replant the whole farm in Generate plan (or press
  Replant plot on one plot): only then can they replace it. Each preferred
  target notes how many are
  left to find and anything in the way: out of season, few places to grow, an
  area or breed you don't have yet, or a plot that can't grow it. The forecast
  follows them too. Thanks to
  the players who asked for a focus list, per-plot targets and per-plot
  fillers.
- [feature, whats-new] **A quick tour.** After setting up your farm, a
  one-minute tour points out how to read a plot, what to press when you
  plant and find flowers, where to set your preferences, and where
  everything else is. Skip it any time; **Help** at the top of the page
  brings it back.
- [feature, whats-new] **Demo farm.** Not set up yet, or just curious? Look
  around a made-up early-game farm with a plan already made, from the
  welcome screen or the Farm menu. Nothing you do there is kept, and your
  own farm isn't touched.

## 2026-12-19

- [fix, whats-new] **GM9 has 16 spots.** The planner was missing the spot at
  the right end of GM9's second row, so plans never used it. Thanks to the
  player who reported it. Generate plan can now put work there.

## 2026-12-17

- [fix, whats-new] **Extremophile plots keep their extremophile work.** During
  an event, Replant the whole farm could give a small extremophile plot (like
  The Moon's) to an event flower that also grows on many other plots, and
  drop the extremophile work only that plot can do. Those plots now always put
  their own extremophile work first.
- [fix] **Fillers and fertilizer beds fill every cell they can.** Fillers
  were placed in one pass, and beds before fillers, so a filler could close
  off the very cell that kept another filler or a bed out, and the next
  Generate plan would add it. Now both keep going until nothing more fits,
  so a second Generate plan with nothing new leaves your plots as they are.
- [fix] **Generate plan fills every plot it can.** It used to give up on a
  plot after a few jobs in a row didn't fit, so a later Generate plan with
  nothing new could still find room for more and change a plot. Now it tries
  every job before calling a plot full, so plots get a little more work and
  a second Generate plan leaves them as they are.
- [fix] **Lighttime Jubilee runs Dec 17 – Jan 13.** The event calendar now
  has the 2026 dates (was Dec 18 – Jan 15), so Glowbal can be planned
  outdoors from today and the event banner asks for a whole-farm plan. Its
  last day is now Jan 13.

## 2026-12-15

- [fix, whats-new] **The Extreme Greenhouse is 11 rows by 10 columns.** The
  planner had it as 10 rows by 11 columns, so its layouts didn't match the
  game's grid. Plans for an Extreme Greenhouse now use the right shape.

## 2026-12-01

- [tweak, whats-new] **Extremophile patterns leave the Greenhouse sooner.**
  After Extreme Gardening, a pattern like Seafoam Cosmic first has to be
  bred onto one flower that grows outdoors (usually an event flower such as
  a Glowbal) in the Greenhouse; after that its other transfers can run
  outdoors. Plans now do that first flower early instead of after every
  extremophile transfer, and judge Greenhouse work by whether it could
  really be bred outdoors, not by its flower type, so the collection
  finishes sooner. This only changes plans once you have Extreme Gardening.

## 2026-11-30

- [fix, whats-new] **The forecast takes Extreme Gardening.** Once each
  extremophile has 14 solid colors, the forecast now takes the upgrade as
  you would, plans with the 10 × 11 Greenhouse from then on, and counts the
  flowers it opens. Before, it never upgraded, so its finish date was far
  too late.

## 2026-11-29

- [tweak, whats-new] **More pairs per plot.** Groups no longer keep empty
  cells between them: neighboring groups may share a spawn cell, and its
  spawn is split between their pairs. More pairs fit, especially in the
  Greenhouse. Where unplanned flowers end up next to each other, a cell may
  now and then grow a stray flower to dig up.
- [tweak, whats-new] **No fertilizer beds in the Greenhouse.** Its cells go
  to transfers, which only the Greenhouse can do for extremophile and
  out-of-season event flowers. Fertilizing a solid into its own pattern
  works just as well outdoors.

## 2026-11-19

- [fix, whats-new] **Less replanting with Replant the whole farm.** Generate
  plan with Replant the whole farm used to swap planted transfers for equally
  good ones in other colors. Now, like Replant plot, it only replaces planted
  work with higher-priority work (in-season event flowers, extremophiles, the
  preliminary target), and digs up a plant in another plot only when no free
  one will do.
- [fix, whats-new] **Color transfers prefer plentiful donors.** A color
  transfer only needs the donor's color. When its donor isn't also part of a
  group transferring its pattern, plans now take the donor with the most spare
  copies instead of a one-copy patterned flower (a Striped Petunia, a Confetti
  Happadil), so rare patterns stay free for their own transfers.
- [tweak] **Moves stand out.** "Dig up first" and "Goes to another plot" in a
  plot's details are bold on a gold background.
- [tweak] **The event banner names the regions.** It says where the event's
  flowers can grow outdoors, e.g. Poinsettia in Seaside Resort, Spooky Swamp,
  Merry Meadow and Wheatflour Wonderland.
- [fix] **Give & Gather starts Nov 19.** The event calendar now has the 2026
  date (was Nov 20), so Poinsettia can be planned outdoors from today and the
  event banner asks for a whole-farm plan. Interlude of Dreams moved to its
  2026 dates (Nov 4 – 22); it has no event flowers, so plans don't change.

## 2026-11-18

- [tweak, whats-new] **Fillers are part of the plan.** Generate plan and
  Replant plot now place the filler flowers (X) themselves, with the copies
  you have, and the odds and the Forecast count exactly those fillers.
  Before, they assumed every free cell next to a spawn cell held one, so
  outdoor odds were too high where no filler fit; expect them, and the
  Forecast, to drop a little. Filler suggestions no longer change between
  plans as your inventory changes: press Generate plan or Replant plot to
  update them, as for everything else in the plan.
- [tweak, whats-new] **Fillers are back in the Generate plan window**, next
  to Use picked flowers as seeds: both shape the plan the next time you press
  Generate plan or Replant plot. The Plot map's X Filler legend shows while
  your plan has fillers.

## 2026-11-17

- [feature, whats-new] **Plans can use picked flowers you can make into
  seeds.** A new switch in the Generate plan window, **Use picked flowers as
  seeds** (off until you turn it on; Replant plot follows it too), counts picked solid flowers (not event flowers) as
  copies when planning, so a flower you only have picked no longer has to be
  bred again. A plot
  that needs some says **Make seeds first** with how many; make them at the
  Seed Dispenser and press its button (or use the "→ seeds" box), then plant
  and record as usual. Your seeds & seedlings counts and filters don't change
  until you make them. Picked ones that can become seeds also count toward
  propagation goals.

- [fix] **Picked event flowers can't be made into seeds.** The Seed
  Dispenser refuses event flowers (Rose, Poinsettia, Bowblossom, ...), so
  their picked solids no longer show "Can make seeds" or a "→ seeds" box,
  and Found no longer suggests it.

## 2026-11-16

- [feature, whats-new] **Dug up or picked?** Found now asks whether you dug
  the new flower up or picked it. A picked flower can't be planted, so it no
  longer shows up in plans as a copy you have; the target still counts as
  found. (Thanks to the Reddit feedback.)
- [feature, whats-new] **Picked flowers in the inventory.** The Flowers tab
  now has Seeds & seedlings (what plans can use) and Picked flowers. Picked
  solid flowers are marked "Can make seeds": after making some into seeds at
  the Seed Dispenser, type how many in their "→ seeds" box and they move to
  your seeds.
- [feature, whats-new] **Update picked flowers.** Next to **Update seeds &
  seedlings** (renamed from Tick off your collection), a new button records
  many picked flowers at once, with the same color / flower type / pattern
  pages as the in-game inventory.
- [tweak, whats-new] **Easier bulk updates.** Both update forms open By
  flower type and list flowers and colors in the in-game order (event
  flowers first; White, Black, Gray, ..., Brown before Orange). Save keeps
  the window open on the same page so you can go on to other flowers, and
  Close asks before dropping unsaved changes. **All on this page** takes a
  number too (×1 by default), to tick a whole page with that many of each.

## 2026-11-12

- [fix, whats-new] **Daily reset at the right time.** The game resets at
  midnight Mountain Time (11 pm Pacific all year), not a fixed 06:00 UTC, so
  since daylight saving ended the planner's day turned an hour early. Plot
  checks, the History days and event last days now follow the real reset.
- [tweak, whats-new] **Settings where they belong.** **Fillers** moved out of
  the Generate plan window to the Plot map, next to Areas: it's a setting for
  the whole farm that Replant plot uses too, and the map now has an X Filler
  entry in its legend. **I use Cogimyun when fertilizing** moved to the
  Forecast tab, since it changes the forecast, not what you plant. The forecast
  says when it's out of date after you change it.
- [fix, whats-new] **Plans only use plants you really have.** A filler could
  ask for a flower whose last copies were still in another patch that was
  waiting to be replanted. Every plant now counts the same way, whether it's a
  parent, a filler or a fertilizer-bed plant, and a plant stays in its patch
  until you record that patch. A plot that would be short of copies says so on
  the map, and recording it is refused instead of going below zero.
- [feature, whats-new] **Moving plants in a whole-farm replant.** With Replant
  the whole farm, a patch can reuse a plant another patch no longer needs. Its
  Recommendation says where to dig it up first, and you record that patch
  before this one.
- [tweak, whats-new] **A better Full forecast.** Full forecast now runs the
  same forecast as the normal one (your real planner, replanting after each
  find) all the way to the end of your collection, instead of the older, rougher
  simulator. It can take a long time; keep the tab open while it runs.
- [fix, whats-new] **Every spawn cell on the plot map.** Spawn cells shared by
  several flowers in a group weren't tinted green on the plot map, so only a
  few scattered cells showed where new flowers can appear. All of them show now.
- [fix, whats-new] **Fillers around every spawn cell.** Spawn cells shared by
  several flowers in a group (around a patterned parent with many recipients)
  were skipped, so those plots got few or no fillers, and a filler could land
  on a spawn cell. Fillers now go around all of them; generate a plan to get
  the new spots, and move any X that sits on a spawn cell.
- [feature, whats-new] **Cogimyun.** If you use Cogimyun's ability when you
  fertilize, tick **I use Cogimyun when fertilizing** in the Generate plan
  window. Her ability gives each fertilized solid a 5% daily chance (instead of
  1%) to turn into its default pattern, in every region, and the plan and
  forecast now count on it. It doesn't change spawn chances.
- [tweak, whats-new] **Smoother event endings.** Flowers grow overnight at the
  daily reset, and on an event's last day that reset comes after the event, so
  plans made that day already keep its flowers out of outdoor plots. On the
  last day the event banner reminds you to generate a plan for the whole farm
  (the button opens Generate plan with Replant the whole farm ticked), and the
  reminder stays for up to a week until you do. The planner's day now also
  changes at the daily reset instead of at midnight.

## 2026-11-08

- [fix] Flower names in the collection window no longer break in the middle
  of a word.
- [fix, whats-new] **Fillers stay put on a partial update.** After a find, the
  Recommendation used to pick every filler again, so the planting guide asked
  you to dig up fillers that were still working and swap them for other
  colors. Now a filler stays unless its tile is needed, it no longer sits next
  to a spawn tile, or it would breed with a new neighbor. Fillers that do have
  to move are replanted elsewhere before other flowers are used. (Fillers next
  to the same empty tile are still different colors: two of the same flower
  would breed with each other.)
- [feature, whats-new] **What's new and Feedback.** **What's new**, next to the
  Flower Farm title, lists every update by date (a dot means there's one you
  haven't seen yet). **Feedback**, in the bottom-right corner, lets you report
  a problem or suggest an idea right from the planner. No sign-in needed.
- [tweak, whats-new] **A tidier header:** just Farm, Record spawns and Generate
  plan. The **Fillers** switch moved into the Generate plan window, with what
  it does spelled out. The Farm menu no longer disappears on some phone sizes.

## 2026-11-06

- [fix, whats-new] **Fillers only use flowers you have spare.** When a plot had
  more free tiles than spare copies, a used-up flower could still be suggested,
  so the planting guide asked for plants you didn't have. Fillers still use the
  flowers you have the most spare copies of first.
- [fix, whats-new] **Editing a planted layout keeps its fillers.** Saving your
  own changes to a plot (for example, swapping a filler for a different flower)
  used to forget which tiles were fillers, so the next Recommendation tried to
  redo them.
- [fix, whats-new] **Inventory + / − works on iPhone.** The number pad has no
  Enter key, so the amount you typed was thrown away when you tapped the ✓.
  Leaving the box with a number in it now saves it; leave it empty (or press
  Esc) to cancel.

## 2026-11-05

- [fix, whats-new] **Fillers no longer mix with a patterned parent.** A
  patterned flower breeds with a solid flower of its own type when their colors
  can mix (a White Ombre Dandelily and a Red Dandelily make Warm Pink), so
  those are no longer suggested as fillers next to it. Layouts also stop
  putting such pairs side by side by accident. Thanks to the Reddit commenter
  who caught it!
- [fix, whats-new] Fillers are now checked against every flower they share an
  empty tile with, not only the ones around the planned spawn tiles.

## 2026-11-04

- [feature, whats-new] **Fillers:** outdoor Recommendations mark extra flowers
  (X) to plant around the spawn tiles. They raise the daily spawn chance
  without breeding with anything nearby. Plant them once, then fertilize them
  daily. Fillers can be turned off in settings, and the forecast counts them
  when they're on.
- [feature, whats-new] **Forecast:** each target now gets a daily roll at its
  chance, like the game, instead of waiting for its expected time. Forecasts
  are much closer to real play (and still on the cautious side). A Full
  forecast button shows the rest.
- [feature, whats-new] **Found it somewhere else:** record where a find
  actually appeared; finds a patch couldn't have produced are refused.
- [tweak, whats-new] Planting guides show the plants you keep on each step's
  map, as landmarks.

## 2026-11-03

- [tweak, whats-new] Faster first load: the farm shows first and the inventory
  loads behind it.
- [fix, whats-new] History days follow the game's daily reset (06:00 UTC).
- [tweak, whats-new] The forecast explainer is clearer about timing.

## 2026-11-02

- [feature, whats-new] **Event banner:** what's in season and for how long.
- [feature, whats-new] The forecast covers the next 60 days, with your island
  as it is (no unlocks or upgrades assumed), and runs in the browser.
- [tweak, whats-new] Planning is about 20% faster.
- [fix, whats-new] Happadil no longer gets planned in Caldera, Icy Peak or
  Spooky Swamp.
- [tweak, whats-new] Collapsing a region on the map is instant.
- [tweak, whats-new] Setup asks for your seeds and plants rather than
  "flowers".
- [fix, whats-new] Updates reach you right away instead of waiting on a stale
  cache.

## 2026-11-01

- [feature, whats-new] **First public release.** Setup screens (your island,
  your collection, a first plan with progress), a getting-started guide, and a
  Farm menu with backups (restore checks the file first and can be undone).
- [fix, whats-new] Patch check marks clear at the game's daily reset (06:00
  UTC).
