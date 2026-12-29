# Development log

One entry per significant defect: what broke, what we first thought had broken, and the measurement that settled it. Newest at the bottom.

Three earlier entries (funding notes in the startup descriptions, the Tractian founder fact, cut-off phone screenshots) are in `../problem-site-handoff/DEVLOG.md`.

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
