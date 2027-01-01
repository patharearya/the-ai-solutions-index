# Development log

One entry per significant defect: what broke, what we first thought had broken, and the measurement that settled it. Newest at the bottom.

Three earlier entries (funding notes in the startup descriptions, the Tractian founder fact, cut-off phone screenshots) are in `../ai-solutions-handoff/DEVLOG.md`.

**December 30, 2026:** folders and files were renamed to match The AI Solutions Index. `the-problem-index` is now `the-ai-solutions-index`, `problem-site-handoff` is now `ai-solutions-handoff`, and `problems.json` is now `solutions.json`. Older entries keep the old file name.

The entries dated 2026-12-28 were written on 2026-12-29 from the saved session transcripts.

## 2026-12-28: some lit windows were hidden behind buildings

**What broke:** On the 3D home page, some problem windows were on the backs of buildings. Visitors saw a glow but no window.

**First diagnosis:** The windows only needed to move from back walls to front or side walls.

**What settled it:** The code was made to stop if a window had no visible spot. It stopped on Energy, whose buildings were too short to show all 29 of its problems. Counting the visible spots in each district showed which others were tight.

**Fix:** Several districts got taller buildings. Later, a stricter check found one hidden window left, in AI agents & business software, so that district was made taller too. A final test of all 271 windows, from the opening view, the field view and up close, found 0 hidden.

**Still in place:** `city.js` prints a console warning if a district runs out of visible spots.

## 2026-12-28: the home page froze for about a second while loading

**What broke:** Two long pauses during loading, 979 ms and 957 ms, when the page could not respond.

**First diagnosis:** The check for hidden windows was slow, because it runs hundreds of thousands of times.

**What settled it:** Speeding up that check barely helped: the pauses were then 667 ms and 1,073 ms. A profile showed about 900 ms spent waiting for the graphics code (shaders) to compile. The window check, already sped up, took only 40 ms.

**Fix:** The shaders now compile in the background (`compileAsync` in `city.js`). The pauses fell to 691, 92 and 237 ms.

**Still open:** The 691 ms pause remains. None of this has been measured on a real phone.

## 2026-12-28: P106 page broke the build

**What broke:** `npm run build` failed with "postFor is not defined" after a change to `src/pages/problems/[slug].astro`.

**First diagnosis:** None. The link check had a typo of its own, and the only sign of trouble in the build was a missing "Complete!" line.

**What settled it:** Reading the full build output. Astro runs `getStaticPaths` separately from the rest of the file, so it could not see a helper defined outside it.

**Fix:** The lookup now lives inside `getStaticPaths`. The build finished and the link check found no broken links.

**Watch for:** Filtering build output for a few words can hide a failure. Check that "Complete!" is there.

## 2026-12-28: the daytime city looked washed out

**What broke:** After scrolling to daytime, the edges of the city turned nearly white. Opening a field made the whole left side white.

**First diagnosis:** The fade between the city and "Pick a field" ended in a color that was too bright. Changing it to sage green softened that fade, but the city still looked washed out by day.

**What settled it:** Screenshots of a field opened in daytime. The white came from a separate pale layer over the city, added so that dark text would be readable.

**Fix:** The pale layer is gone. Inside a field, the text is light on a soft dark green shadow, as it is at night. The bottom of the city fades into grass green, then into the white list.

## 2026-12-28: page got stuck when scrolled halfway down

**What broke:** Scrolling halfway between the city and "Pick a field", then clicking a problem in the city, left the page stuck partway down. Only Escape got out.

**First diagnosis:** Opening a field locks scrolling, and it locked the page wherever it was. This one was right.

**What settled it:** A browser test that repeated the steps, run before and after the fix. Before, the city was locked 390 px too high. After, it was at 0. The same test found the bug in two more places: clicking a field name (390 px) and resizing the window (300 px).

**Fix:** The page moves back to the city when a field or problem opens, and again if the window is resized (`fillView` in `home.js`).

**Still open:** That test was a temporary script and is not in this repo, so nothing here would catch the bug if it came back.

## 2026-12-28: `git push` said "Repository not found"

**What broke:** A plain `git push` failed, although the repo exists.

**First diagnosis:** The wrong GitHub account was active. That was right, but the first fix tried, putting the account name in the repo address, failed too.

**What settled it:** `gh auth status` showed `AryaPathare` as the active account, and the private repo belongs to `patharearya`. Pushing with the `patharearya` login worked.

**Fix:** `gh auth switch --user patharearya`. GitHub says "not found" for a private repo the account cannot see, so check the account before the address.

## 2026-12-29: the Ford story had a date we could not support

**What broke:** P106 said Ford stopped building the F-150 "on May 21, 2026", and that the stop could leave it "more than 2,500" trucks behind. The two articles it linked to would not open for a script, so neither claim could be rechecked there.

**First diagnosis:** None. It came up while rereading sources for the longer version.

**What settled it:** Reading other reports. They disagree on the day: CBT News says Wednesday evening (May 20), Marklines says May 21, and Carscoops says Thursday evening (May 21). Carscoops says "up to 2,500" trucks.

**Fix:** The post says "In May 2026" and "up to 2,500 trucks", and links to the Carscoops article, which was read in full.

## 2026-12-29: a key study was weaker than P106 made it sound

**What broke:** P106 used the "3.3 times more downtime" figure from the $119.1 billion government study without saying how small the study was.

**First diagnosis:** None. The short notes in `problems.json` do not mention it.

**What settled it:** Reading the study itself. It got 85 responses, some of which were dropped, and its authors call comparisons like this one anecdotal.

**Fix:** "Is it working?" now says so. For later posts, read the source itself and look for its sample size and its own warnings.

## 2026-12-29: Quick look slid over the Sources line

**What broke:** At the bottom of a problem page, the Quick look box crossed the line above Sources. Arya spotted it on P106.

**First diagnosis:** Quick look can slide anywhere inside its parent grid, not just its own row, and Sources was in that grid. This one was right.

**What settled it:** Measuring the box against the line at every 20 px of scrolling, on both problem pages. Before, it went 65 to 92 px past the line in windows about 720 px high. After, it stops 32 px above. A 1,000 px high window never showed the bug, so check short windows too.

**Fix:** Sources now sits below the grid instead of inside it (`src/pages/problems/[slug].astro`).

**Still open:** The measuring script was temporary and is not in this repo.

## 2026-12-29: what changed and what was decided

Not a defect. This is where the project stands at commit `191d4a3`.

- **P106** was rewritten, from 590 to about 1,150 words, around one idea: a breakdown is easy to see, but a prevented one is not.
- **Post length** is now about 1,000 to 1,500 words. `tools/check_posts.py` enforces it.
- **Pages without a post** have an approved layout: eight labeled facts, key findings, funding, more problems, sources. No "Last checked" date. P006 is the example.
- **Quick look** on every page shows the problem, how AI is used, who's on it and whether it's working. Without a post, "The problem" is `rootCause`.
- **Sources** are small, in columns, at the end of the page. Links already under Funding are skipped, and a post lists only what it cites. Extra sources for a post go in its front matter.
- **Dealroom** is credited on the About page only. Arya asked them, and they said one mention there is enough.

**Tested on all 271 problems** in a temporary build: every page builds with no missing text, no page is too wide at 390 px, and the tallest Quick look box is 629 px, which fits a 725 px high window. Not tested on a real phone. The full Impeccable finish review has not been run, and there is no `DESIGN.md` yet.

## 2026-12-29: all 271 problem pages built and linked

Not a defect. Every problem now has a page, and the "does this one have a page?" checks are gone.

- Field pages and "More problems" link every title. City cards say "Read the story" for a problem with a post and "See the problem" for the rest.
- **Checked on the full build:** 271 problem pages, 3,090 internal links, none broken. The link checker did fail when one page was removed from a copy. On all 271 pages, at 1288 x 720 and 390 x 800, Quick look stays clear of the Sources line and nothing is too wide.
- **City cards:** all 271 lead to the right page. That test ran in a hidden browser, which showed the plain version of the home page instead of the 3D city. One card was then tested in the 3D city in a normal browser window.

## 2026-12-29: final design review

A separate reviewer (the Impeccable finish reviewer) worked from screenshots of the home, field, problem and About pages at desktop and phone sizes. It asked for eight fixes. After the fixes it scored all eight resolved, and its verdict was "ship". That covers those eight fixes, not a second full review.

**What was wrong, and the fix:**

- **Phone, one problem open:** the chosen window was dimmer than its neighbors, because the dark layer behind the text also covered it. The layer now ends at the search box.
- **Green beam:** the "Working well" beam of one problem shone over another problem's window and turned a blue one green. It now fades while a different problem is open (`city.js`).
- **Phone, no field names:** names were switched off on small screens. The field nearest the middle now gets its name first, then any that fit around it. A test drag across the city showed all 13.
- **Search list over the color key:** the list's height was a guess in the CSS. `fitResults` in `home.js` now measures the space. It stops 20 px above the key at 1440 x 900, 1288 x 640, 390 x 844 and 390 x 667.
- **Quick look without a post:** "The problem" showed the cause. Arya chose to change the label to "Why it happens".
- **Long titles:** the longest is 150 characters. Titles over 70 characters are now smaller.
- **Links jammed against titles,** and browser-default colors on the search ×, scrollbar and selected text.
- **Extras:** diamond bullets on problem pages, thicker lines between facts, a smoother slide on "Pick a field", and field lists in order of size.

**Our own fixes caused three small problems:** a cut-off field name under the search list on a short phone, a shadow that dimmed the color key, and a stray dot starting a line under "Key findings". The first came up when checking the new screenshots, and the reviewer found the other two. Look again after every round of fixes.

`DESIGN.md` now records the colors, fonts, layout rules and choices to keep. Update it when the look changes.

## 2026-12-29: where the project stands

Not a defect. All 271 problem pages, the design review fixes and `DESIGN.md` are on GitHub (`745f797`). Arya tried the site on a phone after the review fixes, including the new field names, and it looks good. Only P106 has a story.

## 2026-12-29: first batch of stories, and what the fact check found

Four stories were added: P206 on its own, then P113, P053 and P248 as a trial batch with three writing agents and one checking agent.

**What was wrong:** All three batch stories passed `check_posts.py`, but the checking agent found real problems. P113 left out that a power line started the fire. P053 described a court ruling too narrowly and left out the university's side. P248 suggested a hands-on inspection had missed a crack, when the state said that inspection wasn't done properly.

**First diagnosis:** None. The writers' own reports didn't flag P248's wrong conclusion.

**What settled it:** A separate agent that opened the sources without seeing the writers' reports. The main fixes were then checked against the sources again, except two CBS pages that wouldn't open.

**Repeated wording:** The first fix covered only the repeats noticed while reading. Comparing every phrase across all five stories found more. A script now does this for each batch.

**Still open:** Some wording was changed after the fact check, so the checker hasn't seen it. From the next batch on, rewording comes before the fact check. The notes for these three problems in `problems.json` have mistakes that still need fixing in the workbook.

## 2026-12-29: "Is it working?" had no written rules

**What broke:** The four labels weren't defined in the project docs or site code we searched. Some tools were marked down because the problem is still big, even though the tool did its job.

**What settled it:** Reading the reasons given for all 72 "Needs improvement" labels.

**Fix:** `RATING.md` is a written checklist, tested twice by pairs of raters who couldn't see our labels or each other's answers. They gave the same label on 10 of 10 problems, then on 9 of 10 with a revised version. Agreement isn't proof of being right, because all the raters were the same AI model.

**What the tests showed:** Three of six problems picked at random got a new label from both raters, so Arya's plan to rate all 271 again is worth doing. Each problem is now rated before its story is written. The first draft's rules also forced labels the raters thought were wrong, even when both agreed, so ask raters what was unclear as well as what they answered.

**Still open:** The last four small fixes haven't been tested.

## 2026-12-29: the Thruway savings were not a measurement

**What broke:** P248 (bridges) was labeled "Working well" partly because a New York Thruway report said a drone cut one bridge's inspection cost from $11,200 to $4,200.

**First diagnosis:** The report was missing evidence that might support the label, since it wouldn't open for our tools.

**What settled it:** Arya saved the PDF. Its results table is an image, so a text search misses it. Dividing the drone column by the usual column gave the same 37.5% for hours, traffic delay, carbon and cost. Separate measurements wouldn't match like that. The report gives no method and doesn't name the drone used.

**Result:** Arya approved "Not proven yet" for P248 and six other label changes. Nine labels stay, with P108 pending. All are in the workbook and the site data, with the known data mistakes fixed. Rebuilding from the untouched workbook first gave exactly the old site data, so every difference afterward came from these edits: 8 problems changed, all on purpose.

**Also fixed:** P248 said nobody independent had studied Skydio's bridge work. Georgia had, without comparing time or cost.

## 2026-12-29: the space junk story made a tie look like a win

**What broke:** The first draft of P065 said a Singapore study's AI caught 74% of the most urgent close passes and a simple rule caught 43%. The first rater used that to choose "Needs improvement."

**First diagnosis:** When the second rater said "Not working yet," it looked like a close call about how to weigh studies that disagree.

**What settled it:** Reading the study's results tables, not its summary. On sorting dangerous passes from safe ones, the main job, the AI and the simple rule both scored 0.734. The 74% covered a subgroup of about 42 passes. The fact checker found the same thing separately.

**Fix:** The story now gives the tie and the small number. Arya approved the label "Not working yet." One more paper is behind a paywall, so Arya decided not to use it. The label is final.

**Watch for:** A study's summary picks its best number. Find the table row for the main job before rating.

## 2026-12-29: good links were reported as broken

**What broke:** `check_posts.py --links` said 15 good links in the eight stories didn't open, with "certificate has expired."

**First diagnosis:** The websites were blocking us, the same as the 403 pages.

**What settled it:** `curl` opened the same NIST page with its certificate checked, while Python refused it. The fault is in how Python checks certificates on this computer, not in the sites.

**Fix:** The checker now uses `curl`, still checks certificates, and tests eight links at a time. It was tried on a missing page, an expired certificate and a made-up address, and it flagged all three. The links it still flags are 403s, where the site refuses scripts.

**Also found:** The workbook's log shows some sources from the first research were read only in search results and never opened. Most sources have no note either way. That's why each writer opens every source again.

## 2026-12-29: right numbers that gave the wrong idea

**What broke:** In ten batches written while Arya was away, the fact checker found something to correct every time.

**First diagnosis:** We expected wrong numbers.

**What settled it:** Most of the numbers matched their sources. What was missing was the condition around them. P227 said a camera-only robot lit a match "20% at best", but another version in the same paper reached 40%. P205 compared whole sentences with single words. P212 said AI overstated effects without saying people did too.

**Fix:** Each kind of mistake became a rule in `../ai-solutions-handoff/docs/writer-lessons.md`, which every writer now reads. The checker stays in every batch.

**Watch for:** "At best", "only" and "never" need a search of the whole paper.

## 2026-12-29: the missing conditions weren't a reading problem

**What broke:** The fact checker found numbers missing their conditions in all ten batches of the first away run, though each batch added more lessons for writers to read.

**First diagnosis:** Writers needed more lessons.

**What settled it:** Reading that run's notes from start to finish. The lessons kept growing and the same kind of mistake kept coming back. Second raters also found important tests after the stories were already written.

**Fix:** Writers now fill in the conditions beside every number. Second raters start with the writers, and their evidence arrives before the fact check. This was tried on one batch (P040, P100, P063) with nothing to compare it with. The checker still found mistakes in all three stories, so we can't say yet that it helps.

**Watch for:** Two news pages were wrong where an original was open. One said 33% where the institute's own page says 27%. The other said the FDA had cleared no tool that writes reports, when it had cleared one in July.

## Next: a story for every problem

Arya decided on 2026-12-29 that all 271 problems get a full story before the site launches. 59 are written, so 212 are left, counting the skipped P196. The finished ones are listed at the end of `../ai-solutions-handoff/docs/batch-process.md`. This replaces the earlier plan to launch with stories for only a few fields. There is no set order or schedule, only two dates:

- **January 4, 2027:** a final data check runs in the original research chat. If facts change, update `solutions.json` with `tools/build_data.py` and fix any story they affect.
- **January 6 to 7, 2027:** the launch target.

**Start here in the next session:** No batch is running. Arya starts one with the `/story-batch` skill.

Batches 2 to 12 are finished. All their label changes and data fixes are in the workbook. Batch 12 (P040, P100, P063) changed no labels. Next is another batch of three:

1. Run `/story-status` to see what's left in each field, then `/story-batch field 3` (or another number). Several sessions can run at once, one field each. It follows `../ai-solutions-handoff/docs/batch-process.md`, which replaces the one-story steps below, and it commits and pushes by itself.
2. Skipped problems, starting with P196, are listed in `../ai-solutions-handoff/ratings/skipped.md`. Arya reviews everything together at the end, using `ratings/final-review.md` in the same folder.
3. Before launch, go through the "To do" rows in the workbook's Weak points tab. They include court dates, a possible sale of Ottonomy, and links that stopped working.

The handoff folder isn't in git, so its files exist only on this computer and in OneDrive.

Blocked pages may be read in Arya's Chrome, and each story gets a record of how its sources were read. Both rules are in `../ai-solutions-handoff/docs/source-rules.md`.

**Read first:**

- `../ai-solutions-handoff/docs/batch-process.md`, `writer-brief.md`, `writer-lessons.md`, `rater-brief.md` and `checker-brief.md`
- `RATING.md`: how "Is it working?" is decided
- `posts/P106.md`: the approved example, about 1,150 words, built around one idea
- `../ai-solutions-handoff/docs/blog-template.md` and `source-rules.md`
- The problem's entry in `website-data/solutions.json`. Never edit that file by hand.

**For each story, if one is written on its own:**

1. Open and read every source it uses. Look for the sample size and the study's own warnings. P106 had a date we couldn't support and a study that was weaker than it sounded.
2. Write `posts/<id>.md` with the same fields at the top as P106. Put sources that aren't in `solutions.json` under `sources`.
3. Run `python tools/check_posts.py posts --links`. It checks length, sections, startups and numbers. It can't tell whether a story is true.
4. Run `npm run build` and look for "Complete!". The page, its "Read the story" button and its smaller sources list update on their own.
5. Show Arya the page with `npm run dev -- --port 4391`.

**Also open:**

- "Report a mistake" form link for the About page. Arya is providing it.
- The home page paused for 691 ms while loading when last measured on 2026-12-28.
- Before the repo goes public: remove the practice lines in `README.md`, and check `tools/`, the notes in `solutions.json` and the git history for anything private.
- Run `npm audit` again before launch.
- At launch, delete the `noindex` line from `src/layouts/Page.astro` and `src/pages/index.astro`. It keeps the preview site on GitHub Pages out of search results.

## 2026-12-29: The site is now The AI Solutions Index

A friend read the preview and said it was about problems, when the research is about how companies use AI. The name, titles, wording and page addresses (`/solutions/`) changed.

- Page titles live in `website-data/titles.json`, keyed by ID, and show everywhere. `build_data.py` does not touch them. The `title` lines in `posts/` are the old ones and are not shown.
- Titles say what the AI does and never that it works. `npm run check` fails on a missing, repeated or long title.
- Page addresses are made from the titles (`slugOf` in `src/lib/site.js`). After launch, changing a title breaks links people have shared. The `slug` in `solutions.json` is no longer used.
- New stories are paused until the template and `check_posts.py` match the new P106 draft. Then the 53 finished stories get redone. This replaces the older "Next" sections.

## 2026-12-29: a published 64% drop in falls was really about 35%

**What broke:** the live P024 story said a 2024 paper found 64% fewer falls with Inspiren's sensors. The paper's own table shows 51 falls before and 33 after, which is 35% fewer. 33 is 64.7% of 51, so the paper seems to report the share that was left.

**First diagnosis:** the redo treated it as a weak source, because "we've read only its summary".

**What settled it:** the fact checker found the free full paper on the publisher's site and redid the division from Table 2. The injury figure has the same pattern (18 to 10).

**Also caught before publishing:** the first P036 draft used a seller's claim that its permit tool found 83 of 90 problems. Seattle's own report says 48, and that 35 were never checked.

**Lesson:** redo percentages from the table, and read the customer's report, not the seller's summary of it. Both are in `writer-lessons.md`.

## 2026-12-29: redo round 1

P024, P025, P035, P036, P040 and P051 are in the new format. 43 old-format stories are left. The current plan is `../ai-solutions-handoff/PLAN.md`, which replaces "Next: a story for every problem" above.

## 2026-12-30: a school bus story blamed Zum's software for routes Zum didn't draw

**What broke:** the live P057 story used Howard County, Maryland's bad first weeks in 2023 as evidence about Zum's AI routing.

**First diagnosis:** none. The first version relied on a news report that Zum ran nearly half the county's bus routes, and we read "ran" as "planned".

**What settled it:** the district's own outside review says it "uses the Tyler software product Versatrans to develop all of its bus routes". Zum supplied buses and drivers.

**Fix:** Howard County is out of the story, and the note in `problems.json` about Louisville's failed plan now names the company that made it, AlphaRoute.

**Lesson:** when a customer has a bad or good result, check which product did the job before crediting or blaming a startup for it.

## 2026-12-30: redo rounds 2 to 4

19 more stories are in the new format: P053, P057, P058, P063, P067, P077, P080, P084, P085, P097, P100, P101, P108, P111, P113, P116, P120, P132 and P134. No label changed. P065 was held because new evidence might have affected its label. Arya kept "Not working yet", and it went live the same day after its own fact check. P063 got a new title, because its bus cameras catch parking and stopping, not dangerous driving. 23 old-format stories are left.

## 2026-12-30: redo round 6

P136, P139, P151, P155, P178 and P205 are in the new format. No label changed. 17 old-format stories are left.

**What broke:** the live P205 story opened on a Science News article that stops at a sign-up form, which our source rules exclude.

**First diagnosis:** none until the fact check. The first writer had read the text before the form appeared.

**What settled it:** opening the page in a normal browser. The same facts are in Science News's open podcast transcript, so the story now links that.

**Lesson:** a page that opened once isn't proof that a reader can open it. Check every old link again during a redo.

## 2026-12-30: redo round 7

P208, P209, P212, P214, P224 and P227 are in the new format. No label changed. 11 old-format stories are left.

**What broke:** a P227 draft described a match-lighting test without naming its touch sensor, right before introducing GelSight, so readers would credit GelSight's sensor.

**First diagnosis:** the checker said the sensor was the lab's own and suggested "not a GelSight product".

**What settled it:** the sensor's design paper. The researchers built it, but around a gel sold by GelSight, so both the draft and the suggested fix were wrong.

**Lesson:** check a checker's replacement sentence at the source too, not only the sentence it replaces.

## 2026-12-30: redo round 8

P239, P243, P248, P261, P263 and P264 are in the new format. No label changed. 5 old-format stories are left.

**What broke:** a P261 draft said "One study did measure understanding" of computer voices, and used only a seller's survey to show how listeners feel.

**First diagnosis:** none. Every sentence matched the page it linked to.

**What settled it:** reading the rest of the same two pages. One cites older studies that favor human speech, and the other reports an independent German study beside the seller's survey.

**Lesson:** a sentence can match its source and still leave out what the source says next. Fact checks need to read around the quoted line.

## 2026-12-30: redo round 9, the last one

P267, P268, P272, P275 and P276 are in the new format. No label changed. No old-format stories are left.

**What broke:** a P268 draft said dentists using AI chose drilling-type treatment more often, 24% of the time instead of 17%. The same sentence in the source says gentler treatment rose too, from 32% to 36%.

**First diagnosis:** none. The numbers were right, so the draft looked right.

**What settled it:** the full sentence in the 2026 review, and the trial's own summary, which reports both increases.

**Lesson:** when a study reports several results together, give the ones that point the other way too.

## 2026-12-30: batch of six in Finance & insurance

P011, P013, P026, P081, P082 and P219 are written. P011 changed from "Not proven yet" to "Needs improvement". The other five labels stayed the same.

**What broke:** the link check in `tools/check_posts.py` names itself "Mozilla/5.0", so it breaks our own rule that no script may pose as a browser. Fixed later the same day: curl now gives its own name and tests two links at a time, in both copies of the script. A local test server saw `Mozilla/5.0` before the change and `curl/8.23.0` after it. The link check now also covers links that appear only in a story's source list. It had skipped 13 of them, in four stories.

**First diagnosis:** earlier slips were put down to scripts the agents wrote themselves, so the fix was a warning in every agent's prompt.

**What settled it:** a writer read the script. Line 84 passes `-A "Mozilla/5.0"` to curl, and the writer brief told every writer to run it.

**Lesson:** when agents keep breaking a rule, check whether our own tools and instructions break it first.

## 2026-12-30: batch of six in Health & biotech

P008, P020, P071, P078, P207 and P215 are written. P207 changed from "Needs improvement" to "Not proven yet", and P215 from "Not proven yet" to "Needs improvement". 65 of 271 stories are done.

**What broke:** a P071 draft said that once the AI had booked a visit, "everything after that was between her and the county". The source says the health plan's own staff help with the paperwork and deliver it.

**First diagnosis:** a writer's mistake, like most of the others.

**What settled it:** comparing the draft with the writer's version. The sentence was put in by the main session afterward, to avoid a phrase another story had used. A second edit from the same pass was too strong as well.

**Lesson:** rewording for style can change a fact. Check an edit against the source, and send edited drafts to the fact checker.

## 2026-12-30: batch of six in Construction, real estate & logistics

P037, P045, P096, P102, P107 and P199 are written. P107 and P199 changed from "Not proven yet" to "Needs improvement". P037 and P096 changed from "Needs improvement" to "Not proven yet". 71 of 271 stories are done.

**What broke:** a P199 draft said we had looked on both startups' sites for what their AI does when a caller smells gas, and found nothing. Avoca covers it on three pages.

**First diagnosis:** a gap in what the company says, worth pointing out to readers.

**What settled it:** the fact checker read the company's pages for each trade and its sample call logs, not only its main product page. One log shows "Gas smell from furnace", sent to a technician.

**Lesson:** "we didn't find it" is a claim about our search. Before printing it, search the whole site.

## 2026-12-30: last story in Chips & quantum

P133 is written, which finishes the field. It changed from "Not proven yet" to "Needs improvement". 72 of 271 stories are done.

**What broke:** a P133 draft said eight small circuits written with ChatGPT were made into a chip "and they worked". Three of the eight had not met their instructions.

**First diagnosis:** a fair summary, because the paper says each circuit "behaved in hardware as expected from the simulations".

**What settled it:** the paper's results table. Two of the eight are marked as failed, and the text calls a third, the dice roller, non-compliant. The chip matched the simulations, mistakes included.

**Lesson:** matching a simulation isn't the same as doing the job. Look up each item in the results table.

## 2026-12-30: last five stories in Government

P059, P060, P061, P062 and P064 are written, which finishes the field. P059 changed from "Not proven yet" to "Needs improvement". 77 of 271 stories are done.

**What broke:** a P059 draft said the calls that staff had to answer rose 25% in the month a 911 center's bot was switched off, and offered it as the best clue that the bot works.

**First diagnosis:** a clean on/off test. The second rater, the writer and the main session all read the 25% in the center's report and accepted it.

**What settled it:** the fact checker redid the sum from the table in the same report. Calls went from 26,800 in August to 30,000 in September, which is 16% more a day. The report never says what the 25% is compared with.

**Lesson:** three people reading the same sentence isn't three checks. Redo the number from the table.

## 2026-12-30: batch of five in Defense & space

P042, P197, P198, P278 and P289 are written. P042 and P198 changed from "Not proven yet" to "Needs improvement". P287 was skipped, because a safety filter stopped its second rater. 82 of 271 stories are done.

**What broke:** a P197 draft called an airport test from 2021 the closest public test of drone radars. A newer government test, with results for a radar that uses AI, was in a slide deck the same story already linked.

**First diagnosis:** no newer test had been published, since the writer and the second rater had each searched and found none.

**What settled it:** the fact checker read the whole deck instead of the one slide the story used. The results were a few slides further on.

**Lesson:** two separate searches can miss the same thing. Read a linked document to the end before saying what doesn't exist.

## 2026-12-30: last batch in Defense & space

P154, P279, P280 and P288 are written. P279 and P280 changed from "Not proven yet" to "Needs improvement". Field 11 is finished, apart from the skipped P196 and P287. 86 of 271 stories are done.

**What broke:** the P154 draft said a tool caught 86% of the real faults with six readings, then "87% of them" with 58. The 87% counts harmless events too, so the two numbers looked comparable and weren't.

**First diagnosis:** none. The editor had just added the 86% to make the paragraph fairer, and checked that number in the source's table.

**What settled it:** the fact checker compared both numbers with their own tables. For real faults alone, the second one is 91%.

**Lesson:** a correct number can make the sentence after it wrong. Reread the paragraph after every edit.

## 2026-12-31: first batch in Cybersecurity & AI safety

P034, P043, P089, P093, P185 and P188 are written. P089, P185 and P188 changed from "Not proven yet" to "Needs improvement". 92 of 271 stories are done.

**What broke:** the P043 draft said researchers took about 40% less time with their AI helper. The study's own table gives 36%.

**First diagnosis:** none. The writer copied "approximately 40%" from the paper, and the main session read past it.

**What settled it:** the fact checker added up the eight times in the table: 105 minutes by hand and 68 with AI. Leaving out the one alert where AI was slower gives about 41%.

**Lesson:** a paper can round its own result in its favor. Redo every percentage from the table, even when the text states one.

## 2026-12-31: first batch in Robotics & physical AI

P003, P217, P228, P232, P249 and P266 are written. P266 changed from "Not proven yet" to "Needs improvement". 98 of 271 stories are done.

**What broke:** the P266 draft said a store's sales rose about 11% after its stock was counted by hand. Sales had fallen.

**First diagnosis:** none. The writer took the 11% from the paper, and the main session read past it.

**What settled it:** the fact checker opened the paper's results table. Sales fell at both stores, and the counted store did about 11% better than the other store's trend predicted.

**Lesson:** a gain measured against a forecast isn't a rise. Look for the plain before and after numbers before writing "rose".

## 2026-12-31: first batch in Consumer & media

P117, P119, P157, P182, P193 and P194 are written. P182 and P194 changed from "Not proven yet" to "Needs improvement". 104 of 271 stories are done.

**What broke:** the P119 draft ended by saying a soccer team that followed an AI's advice would "still have had 17 injuries left" out of 22. That counted the 5 injuries the AI flagged as prevented.

**First diagnosis:** none. The 5 and the 22 were both right, and the main session read the ending twice without objecting.

**What settled it:** the fact checker compared the ending with the sentence before it, which said nobody was rested, so nobody can tell what resting would have changed.

**Lesson:** a flagged case isn't a prevented one. Check that the last line doesn't assume what the story says is unknown.

## 2026-12-31: first batch in AI models & infrastructure

P125, P126, P127, P129, P130 and P203 are written. P125 changed from "Not proven yet" to "Needs improvement". 110 of 271 stories are done.

**What broke:** the P126 draft said an AI checker "caught 140 of 197 bad answers and wrongly flagged 73 of 207 good ones". It was the other way around: 207 answers were bad and 197 were good. It caught 134 bad ones and wrongly flagged 57 good ones.

**First diagnosis:** none. The second rater read the table that way, the main session passed the numbers to the writer, and the writer agreed after opening the source.

**What settled it:** the fact checker read the thesis's definition. Its "positive" cases are the good answers, and its charts are labelled "Hallucinated (n=207)" and "Faithful (n=197)".

**Lesson:** two people reading the same table aren't two checks if one of them was told the answer first. Send a second reader the source and the question, not the number.

## 2026-12-31: second batch in AI models & infrastructure

P128, P145, P165, P169, P171 and P173 are written. P145, P169, P171 and P173 changed from "Not proven yet" to "Needs improvement". 116 of 271 stories are done.

**What broke:** the P169 draft said a chatbot "worked the fact into an ordinary reply" 22.2% of the time, and that Mem0 raised this to 58.3%. That score only counts replies that showed the bot remembered the topic. The facts themselves got into 7.9% of replies with the whole history and 7.3% with Mem0, so Mem0 didn't help there at all.

**First diagnosis:** none. The numbers were copied correctly, and the main session read past the description.

**What settled it:** the fact checker read how the paper defines each score. "Natural Integration" is about the topic, and a separate score, "Reference", counts the facts.

**Lesson:** a right number with the wrong name is still a wrong fact. Read the definition of a score before saying what it measures.

## 2026-12-31: third batch in AI models & infrastructure

P167, P170, P174, P176, P255 and P259 are written. All but P167 changed from "Not proven yet" to "Needs improvement". 122 of 271 stories are done.

**What broke:** the P255 draft said data scientists with IBM's automatic tool finished in 3.6 minutes, and those without it took 29. Both numbers describe the same group: its average was 29.0 minutes, and 3.6 was the standard deviation. The fair comparison is 4.3 minutes to set up and run the tool against 15 minutes to a first model by hand.

**First diagnosis:** none. The writer's saved rating had the same mistake, and the fact checker marked the IBM numbers as right.

**What settled it:** the fixer opened the paper's Table 2 to fix something else and read the column headings, which are mean and standard deviation. The second rater had the right figures all along, so the label didn't depend on the mistake.

**Lesson:** two numbers side by side in a table aren't always two groups. Read the column headings. And compare the two raters' numbers for the same study, because here they disagreed and nobody looked.

## 2026-12-31: fourth batch in AI models & infrastructure

P166, P172, P175, P177, P231 and P262 are written, which finishes the field. P172 changed from "Not proven yet" to "Not working yet", and P175 from "Needs improvement" to "Not working yet". P177, P231 and P262 changed from "Not proven yet" to "Needs improvement". P166 stays "Needs improvement". 128 of 271 stories are done.

**What broke:** the P262 draft said Runtime Verification tried Harmonic's Aristotle and another prover on cryptography code, and that "the AI closed the more routine steps". Both proofs the paper documents came from the other tool, Logical Intelligence's Aleph. The paper names no finished proof from Aristotle, the tool the story is about.

**First diagnosis:** the writer had noticed. Its report said the two proofs were Aleph's, but the draft still said only "the AI".

**What settled it:** the fact checker opened the paper's results section, and a search of its full text for both names showed the same thing.

**Lesson:** when a study tests a story's product beside a rival, name which one did the work. A warning in a writer's report does nothing until the sentence changes, so check each one against the draft.

## 2026-12-31: last batch in consumer & media

P118, P144, P156 and P195 are written, which finishes the field. P144 and P156 changed from "Not proven yet" to "Needs improvement". 132 of 271 stories are done.

## 2026-12-31: last batch in Cybersecurity & AI safety

P033, P090, P091, P092, P186 and P296 are written, which finishes the field. P090 and P186 changed from "Not proven yet" to "Needs improvement". The other four labels stay the same. 138 of 271 stories are done.

**What broke:** the P186 draft ended on Character.AI's October 2025 promise to end open-ended chat for under-18s, as if that were the latest news. The company had filed for bankruptcy in October 2026, and a court had approved its sale in December.

**First diagnosis:** none. The editor read the draft and passed it to the fact checker as good.

**What settled it:** the fact checker read the company's later blog posts, and the editor opened the same three posts to confirm the dates and the plan for under-18 users.

**Lesson:** writers search for news about the startups. Do the same for any other company the ending depends on.

## 2026-12-31: first Sonnet batch in Education & jobs

P290, P088, P056, P054, P142 and P086 are written. P290, P088 and P086 changed from "Not proven yet" to "Needs improvement", and P142 changed from "Needs improvement" to "Not proven yet". 144 of 271 stories are done.

## 2026-12-31: fourth batch in Health & biotech

P021, P069, P076, P079, P247 and P269 are written. No labels changed. 150 of 271 stories are done.

**What broke:** the P247 draft used a pig test (0.58% against 6.54% of a dose reaching the blood) as its best evidence about swallowed drugs. The pigs hadn't swallowed anything. They were sedated, and the drug was put straight into the small intestine.

**First diagnosis:** the fact checker saw that the pigs got a liquid and not a pill, and asked only for that word to be added.

**What settled it:** the fixer went to the paper's methods to check that word and found "directly delivered to the duodenum". The editor confirmed it in the paper.

**Lesson:** a paper's summary says "oral" for more than one thing. For any test of a drug, read how the dose was given before comparing numbers.

## 2026-12-31: second batch in Robotics & physical AI

P002, P004, P041, P225, P226 and P229 are written. No labels changed. 156 of 271 stories are done.

## 2026-12-31: first batch of two in Finance & insurance

P012, P014, P293, P047, P083 and P211 are written. P014 and P083 changed from "Not proven yet" to "Needs improvement", and P012 changed from "Needs improvement" to "Not proven yet". 162 of 271 stories are done.

## 2026-12-31: a batch in Energy, climate & materials

P137, P201, P018, P183, P112 and P281 are written. All six labels changed, with both raters agreeing on each. P137, P201, P183 and P281 went from "Not proven yet" to "Needs improvement". P018 and P112 went from "Needs improvement" to "Not proven yet". 168 of 271 stories are done.

**What broke:** the P112 draft said a sorting robot near Barcelona picked with 97% purity but recovered only 13% of the textiles. The 97% was an average, and the 13% was the first of five tests. Average recovery was 67%.

**First diagnosis:** none. The editor read the paragraph and passed it, and the fact checker confirmed it on the first pass.

**What settled it:** the checker's second look went back to the paper's charts, which show recovery test by test.

**Lesson:** when a paper ran several tests, find out which one a number belongs to before setting it beside another.

## 2026-12-31: second batch in Finance & insurance

P046, P015, P240, P049, P258 and P257 are written. P046 and P258 changed from "Not proven yet" to "Needs improvement". 174 of 271 stories are done.

## 2026-12-31: second batch in Energy, climate & materials

P180, P017, P202, P152, P143 and P114 are written. P180 and P202 changed from "Not proven yet" to "Needs improvement", and P017 changed from "Needs improvement" to "Not proven yet". 180 of 271 stories are done.

**What broke:** the P180 draft said an AI matched experts' labels more than 91% of the time "when naming symptoms" in repair orders for backup power systems.

**First diagnosis:** the draft read the paper's phrase "classifying symptomatic work orders" as putting a name to each symptom.

**What settled it:** the checker read the paper's results and the caption of its chart. The test was a yes or no: did the order come from a real fault, or from something like routine maintenance or training?

**Lesson:** before writing what an accuracy number measures, find the list of answers the AI could give.

## 2026-12-31: another batch in Education & jobs

P291, P087, P191 and P055 are written. P191 changed from "Not proven yet" to "Needs improvement". 184 of 271 stories are done.

**What broke:** the P191 draft said we had seen no study of whether the Speak app improves speaking.

**First diagnosis:** the writer and the second rater had both searched and found none, so it looked safe.

**What settled it:** the checker searched Korean sources and found a 2022 trial of an AI speaking app with 50 university students. Its summary doesn't name the app, so the story now says we found no study we could confirm tested Speak.

**Lesson:** before writing "no study", search in the country and language where the product is most used.

## 2026-12-31: first batch in AI agents & business software

P149, P256, P121, P135, P285 and P160 are written. P256 and P160 changed from "Not proven yet" to "Needs improvement". 190 of 271 stories are done.

**What broke:** the P285 draft opened by saying "Nobody felt anything was missing" about lawyers who found only about 20% of the documents they needed.

**First diagnosis:** they had said they were at least 75% done, so it seemed to follow that they noticed no gap.

**What settled it:** the checker read the researcher's own later account. The lawyers sometimes remembered more documents than the search had found, and still finished believing they had 75%.

**Lesson:** a wrong estimate doesn't show what people felt. Look for what they said.

## 2026-12-31: first new batch in Construction, real estate & logistics

P038, P103, P237, P030, P159 and P094 are written. P030 changed from "Not proven yet" to "Needs improvement". 196 of 271 stories are done.

**What broke:** the P094 draft said simulation training cut a self-driving car's estimated crash rate by 90.1% "compared with the same car's software before training".

**First diagnosis:** the draft took the paper's with-and-without comparison as before-and-after training of the car's own software.

**What settled it:** the checker read the paper's methods. The car's own software never changed. The team trained a separate add-on that takes over only near danger, and compared the same car with it and without it.

**Lesson:** before writing what a test shows, write down what was trained, what was added and what the two sides of the comparison were.

## 2026-12-31: fifth batch in Health & biotech

P006, P022, P068, P073, P223 and P235 are written. Three labels changed: P073 and P235 up to Needs improvement, and P068 down to Not proven yet. 202 of 271 stories are done.

**What broke:** the P006 draft said AI picked drug targets that worked in 2 of 3 tries, and gave no comparison with people.

**First diagnosis:** the second rater said the same paper tested a scientist's two picks and both failed. The writer looked, couldn't find it, and recorded that the paper didn't say so.

**What settled it:** the checker opened the paper and found "inhibitors of the scientist selected targets ... did not reduce fibrosis". The editor confirmed it there.

**Lesson:** "I couldn't find it" from one reader isn't proof that it's missing. When two agents disagree about what a page says, search the page for the words.

## 2026-12-31: last batch in Education & jobs

P292, P221, P052, P190, P110 and P181 are written. P292, P190 and P181 changed from "Not proven yet" to "Needs improvement". 208 of 271 stories are done.

**What broke:** the P052 draft said nobody had timed the teachers in a Gallup poll, then set that poll against two English trials with "measured" savings.

**First diagnosis:** the writer took the trials' minutes as timed, because they were randomized trials with exact figures.

**What settled it:** the checker looked for how each trial recorded time. In both, teachers wrote down their own time in weekly diaries. What the trials add is a comparison group picked by chance.

**Lesson:** a randomized trial can still rest on people's own reports. Say how each number was recorded before comparing two of them.

## 2026-12-31: second batch in AI agents & business software

P234, P164, P158, P213, P284 and P162 are written. All but P162 changed from "Not proven yet" to "Needs improvement". P285 now links RAND's own report. 214 of 271 stories are done.

**What broke:** the P284 draft said Rogers "won on the comma" in its contract fight with Aliant, and ended on that line.

**First diagnosis:** a law firm's article said Rogers won the battle over the comma, so the draft looked well sourced.

**What settled it:** the checker read the regulator's 2007 decision. It used the French version of the contract and said it didn't need to decide on punctuation at all.

**Lesson:** for who won and why, read the decision itself. Accounts of a famous case keep the famous detail.

## 2026-12-31: sixth batch in Health & biotech

P007, P023, P070, P074, P236 and P270 are written. One label changed: P270 went up from Not proven yet to Needs improvement. Two stories from the batch before, P006 and P068, got short updates. 220 of 271 stories are done.

**What broke:** the P007 draft compared three scores for a liver-safety model, and the comparison didn't add up.

**First diagnosis:** the checker said the chemical-structure score belonged to a different measure, and gave 0.57 from the paper's table as the right one.

**What settled it:** the fixer opened the paper. Its table says 0.57 and its text says 0.54 for the same measure, so the paper disagrees with itself. The editor confirmed both. The story now says only that this version "did worse", which is true either way.

**Lesson:** a checker's replacement number needs the same check as the draft's. When a paper contradicts itself, use wording that holds under both.

## 2026-12-31: second new batch in Construction, real estate & logistics

P050, P105, P238, P095, P032 and P250 are written. P238 changed from "Not proven yet" to "Needs improvement". 226 of 271 stories are done.

**What broke:** the P238 draft used early slides from a Nevada agency as the only outside check of Derq's near-miss software.

**First diagnosis:** the writer's search found nothing newer, so the draft said "the one outside check of Derq that we found".

**What settled it:** the slides themselves said a final report was coming. The checker searched the federal transport library and found a 2025 record of the same agency's next project, with 97.6% of flags right. It doesn't name the vendor or the method, and it points the other way from the Seattle and Pennsylvania results, so the story now gives both.

**Lesson:** when a source says more results are coming, search for them by the agency's name, not only the company's.

## 2026-12-31: search box covered field names in the city

**What broke:** on a wide, short window (1440 by 667), the search box covered the names of Cybersecurity & AI safety and Health & biotech.

**First diagnosis:** the Cybersecurity district was in the wrong place, hidden behind the search box.

**What settled it:** measuring the gap between the search box and the names under it. At 1440 by 667 they overlapped by 34 px. At 1920 by 950 and 2560 by 1300 the same layout was clear. The city scales with the window's height, but the words above it didn't shrink enough.

**Fix:** on wide windows up to 860 px tall, the headline, its spacing and the search box take less room (`index.astro`). The gap at 1440 by 667 is now 43 px. The first version also applied to squarer windows and made the box touch "AI agents & business software" at 1024 by 768, so it only applies from a 3:2 shape up.

## 2026-12-31: the last story in Robotics & physical AI

P265 is written, and its label stays "Not proven yet". 227 of 271 stories are done.

## 2027-01-01: a figure for the busiest fifth, given to everybody

**What broke:** the data for P216 said the average office worker is interrupted about every two minutes. The headline says the same about office workers in general.

**First diagnosis:** none. The line had passed every earlier check, because Microsoft's own report says "employees are interrupted every two minutes".

**What settled it:** the method note at the end of that report. The figure covers the top 20% of users by messages received, in an eight-hour day.

**Fix:** "Who has it", the key finding and the source note now say so. The headline sets the web address, so it waits for the final review.

**Lesson:** read a report's method note before using its headline number.

233 of 271 stories are done.

## 2027-01-01: a mixed batch from Finance, Construction and Energy

P098, P184, P282, P044, P294 and P241 are written. P184, P044 and P241 changed from "Not proven yet" to "Needs improvement". 239 of 271 stories are done.

**What broke:** the P282 draft said a Flint model missed 27% of dangerous pipes, and both raters had used the same number.

**First diagnosis:** a plain reading of the paper, which prints "a false-negative rate of 27%".

**What settled it:** the paper also gives 91.6% accuracy, a 97% true positive rate and 81% of homes flagged. Those agree only if about 3% of dangerous lines were missed and about 27% of safe ones were wrongly flagged. Read as printed, only about 19% of homes would have been flagged.

**Lesson:** work a study's error rates through against its own accuracy and counts before quoting one. Two raters agreeing doesn't help when they read the same line.

## 2027-01-01: the last three stories in AI agents & business software

P163, P286 and P161 are written, and all three labels went from "Not proven yet" to "Needs improvement". 242 of 271 stories are done.

## 2027-01-01: the last batch from Health & biotech

P009, P010, P048, P075, P072 and P274 are written, and the field is finished. P009 and P048 changed from "Not proven yet" to "Needs improvement". P010 and P274 changed from "Needs improvement" to "Not proven yet". 248 of 271 stories are done.

**What broke:** the P075 draft ended on trial monitors who "missed" four patients who shouldn't have been in a cancer trial, as proof that checking doesn't catch every copying mistake.

**First diagnosis:** a plain reading of the paper, which says the check "failed to identify" the four.

**What settled it:** the sentence before it. The original data had already marked all four as not eligible. The check didn't miss a copying mistake. It lost something that was right.

**Lesson:** when a source says a check failed to find something, look at what the unchecked version said.

## 2027-01-01: the last batch from Finance & insurance

P222, P218, P210, P242, P251 and P252 are written, and the field is finished. P222, P242 and P252 changed from "Not proven yet" to "Needs improvement". P210 changed from "Needs improvement" to "Not proven yet". 254 of 271 stories are done.

**What broke:** the P251 draft used a Delft University test of Chainalysis as its best evidence on AI that groups crypto wallets, and both raters had relied on the same test.

**First diagnosis:** a fair outside test of a listed product, limited only because it "didn't isolate the AI parts".

**What settled it:** Chainalysis's own blog, which the same batch's P242 already quoted. It says the company groups wallets with fixed rules, not machine learning. So the test had no AI in it. The label now rests on a different study, which its own builders ran.

**Lesson:** before using a test as evidence for AI, check that the part tested is the part that uses AI. One checker reading both stories is what caught it.

## 2027-01-01: the last batch from Construction, real estate & logistics

P039, P140, P104, P031, P200 and P260 are written, and the field is finished. P039 changed from "Not proven yet" to "Needs improvement". 260 of 271 stories are done.

**What broke:** the P140 draft said new workers trained in 30 days tend Hadrian's cutting machines, right beside its claim that one person runs four to six machines.

**First diagnosis:** the draft's own source says the floor crew loads and watches the machines, so new hires were taken to be that crew.

**What settled it:** the same article, further on. Entry technicians don't run the cutting machines. The next job up takes a year as a technician plus six months on computer-controlled machines.

**Lesson:** before putting two claims about workers side by side, check that they're about the same workers.

## 2027-01-01: six more stories from Energy, climate & materials

P246, P016, P273, P115, P141 and P283 are written. P273 and P283 changed from "Not proven yet" to "Needs improvement". P016 changed from "Needs improvement" to "Not proven yet". 266 of 271 stories are done.

**What broke:** the P273 draft gave National Grid's 30% drop in customers losing power and then said nothing we read compares AI-guided trimming with an ordinary schedule.

**First diagnosis:** a fair reading, since the article calls the sample small and no separate test turned up in the search.

**What settled it:** the sentence before the 30% in the same article. Trimming on a schedule usually brought an 8 to 11% drop, measured the same way. The utility had made the comparison, though it's small and uncontrolled.

**Lesson:** before writing "nothing compares", reread the sources already in the story for the other half of the comparison.

**Also fixed:** `blind_entry.py` refused P283 because a source's web address contains the word "supports". It now looks for field names only, and it still stops a real leak.

## 2027-01-01: the last three stories from Energy, climate & materials

P019, P153 and P138 are written. P138 changed from "Not proven yet" to "Needs improvement". 269 of 271 stories are done, and the other two (P196 and P287) were skipped earlier.

**What broke:** the P138 draft opened on a PG&E email about sparking the day before the Camp Fire, and left the utility's denial standing as one side's word.

**First diagnosis:** a fair account of a dispute, since the first-day reports had both sides.

**What settled it:** a newspaper report from days later that had the email itself. It was about a different line from the one linked to the fire, as PG&E had said.

**Lesson:** when a story rests on a disputed claim, search for later reporting before presenting it as open.

## 2027-01-01: P196, one of the two skipped stories

P196 (drones near airports) is written. Its label stays "Not proven yet". 270 of 271 stories are done. P287 was tried once more, and a safety filter stopped its second rater again, so it stays skipped.

**What broke:** the P196 draft ended by wondering what a good sensor might have shown at Gatwick Airport in 2018.

**First diagnosis:** a fair closing thought, since the story had no mention of a detector there.

**What settled it:** the newspaper article the story opens with. A military system was working by about 10 p.m. on the second evening and picked up nothing, though an official report lists sightings after that.

**Lesson:** before a story asks "what if", check whether its own sources already say what happened.

## 2027-01-01: P287 removed, 270 stories, all written

Not a defect. A safety filter stopped P287's second rater twice, so it never got a full story, and Arya had it removed. `REMOVED` in `tools/build_data.py` keeps it out of every rebuild, and its workbook rows are kept. The site now has 270 solutions, each with a full story. Its old address no longer works.

## 2027-01-01: 14 page titles changed before launch

Arya approved new titles for P009, P018, P039, P045, P046, P102, P107, P127, P152, P163, P207, P235, P236 and P246. Their page addresses changed, and the old ones no longer work.

**What broke:** P163's title said AI plans were "checked by experts", but some answers go out with no professional check first. The others overstated something or fit only one of their startups.

**First diagnosis:** the review notes said the problem lines ("headlines") set the web addresses, so those were left alone as locked.

**What settled it:** `slugOf` in `src/lib/site.js` uses only `titles.json`. The problem lines can be changed at any time.

## 2027-01-01: two labels lowered, six kept

Arya settled the last eight label questions. P107 and P199 went from "Needs improvement" to "Not proven yet". P024, P027, P133, P177 and P231 stay "Needs improvement", and P236 stays "Not proven yet".

**What broke:** P107 and P199 had the higher label because their raters disagreed, but neither deciding test was a fair comparison. P107's had 4 of 19 people working without the AI. P199's came from a call-tracking company's co-founder, and staff and AI may have been sent different calls.

**First diagnosis:** the higher-label rule settled both.

**What settled it:** `RATING.md` asks first whether a fair outside test exists. P236 had already been kept down for the same reason, so the three are now treated alike.

## 2027-01-01: two startups removed, and a replacement that didn't hold up

On Arya's go, Onyx came out of P125 (Zoom bought it) and Patronus AI out of P126 (it retired its AI judges). Each story now has one startup. P165 now says Patronus AI sold testing tools "at the time". The site lists 481 startups.

**What broke:** Zadar Labs was picked to replace both startups in P098, because its site says a "neural algorithm" finds real objects in radar signals and lists driver assistance as a use.

**First diagnosis:** a good match on AI, cars and bad weather.

**What settled it:** the fact check. A Zadar patent for a detector with the same name uses two cutoffs and needs no training, and in April 2026 the company published a video on why it walked away from cars. P098 was left unchanged.

**Lesson:** "neural" on a product page isn't proof of AI. Check patents and the company's own videos before suggesting a startup.

## 2027-01-01: two startups shown under their new names

Not a defect. On Arya's go, P123 now lists "Current (formerly Crete Professionals Alliance)" and P222 lists "Hyphenate (formerly Maximor)". Both renamed themselves in 2026, and their stories already used the new names. Hyphenate was added to the list in `tools/build_data.py` of startups found on the maps under another name.

## 2027-01-01: six sensitive details settled

Not a defect. Arya decided all six. P234 no longer links the GitHub profile of the person whose code had a security hole, though it still links the public code page. P185 now warns in its first paragraph that some linked news reports describe disturbing content. Four stories didn't change: P067 gets no crisis line note, P274 and P138 keep the names of people who spoke to reporters, including the son's name in P274, and P278 still leaves out the charges against Govini's founder.

## 2027-01-01: the About page names Claude

Not a defect. On Arya's go, the About page now says the AI used for research and writing was mainly Claude, that Anthropic makes it, and that some of the studies tested Claude models or had Anthropic staff among their authors. The stories stay as they are.

## 2027-01-01: four source questions settled

Not a defect. Arya decided all four. P083 now says its April 2026 news about Live Oak Bank comes from an American Banker article that Casca reposted. P283 keeps the Dibble test page that Copilot helped draft, which the story already said. P201 still leaves out the reported funding talks. Open-access papers may be read through Europe PMC when PubMed Central refuses a script, as was done for P235.

## 2027-01-01: no market map entries

Not a defect. Arya dropped the idea of short entries about the Dealroom market maps. The credit on the About page stays as it is.

## 2027-01-01: P266 lowered to "Not proven yet"

On Arya's go, P266 went from "Needs improvement" to "Not proven yet", and its story now describes the test.

**What broke:** the label rested on one speed test, a shelf robot eight times faster than a person, that we had read only in summaries.

**First diagnosis:** a test by the robot's own makers still counts with a warning, so the higher label held.

**What settled it:** the results pages of the team's free 2023 paper. One worker in one supermarket took just under an hour, the robot took about 7 minutes, and the comparison doesn't say how many gaps each one found. Their 2026 paper is behind a human check, so it's still read only as a summary.

**Lesson:** look for an earlier free paper by the same team before resting a label on a summary.

## 2027-01-01: four stories corrected after opening their source pages

On Arya's go, P238, P237, P223 and P001 were updated. No label changed.

**What broke:** P238 said the Las Vegas report didn't name its vendor or say how events were checked. P001's data used a NIOSH study of loading cabinets at one factory without saying so.

**First diagnosis:** the facts weren't published (P238), and the PDF couldn't be read (P001).

**What settled it:** opening the full documents in Chrome. The agency's full report names Derq and says people checked recorded video. NIOSH's report describes workers loading trailers at a cabinet company.

**Also changed:** P237 now uses the road safety agency's own 2024 phone count (437 of 3,208 deaths), and P223 says who funded its testing study.

**Lesson:** "the summary doesn't say" is a reason to look for the full report, not a finding.

## 2027-01-01: court news checked, two stories updated

On Arya's go, P071 and P145 were updated. No label changed.

**What broke:** P071 said only that lawsuits over the Medicaid work rules were still open. Judges had struck down parts of the rules on October 29 and December 28, 2026. P145 said a union "sued" when it had filed an objection in a bankruptcy case.

**First diagnosis:** the launch list named nine stories with court cases to recheck, and neither of these was on it.

**What settled it:** searching every story for court words found 40 that mention a case. News searches on the 28 that could still move turned up the rulings. Court dockets weren't opened.

**Lesson:** build a recheck list by searching the stories, not from notes.
