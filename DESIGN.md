---
name: The AI Solutions Index
description: Real problems, and who's fixing them.
colors:
  forest: "#1f5a4c"
  action-green: "#14532d"
  action-green-hover: "#0d3b20"
  peach: "#e0a27c"
  focus-gold: "#ffca7a"
  status-not-proven: "#ffb347"
  status-needs-improvement: "#7cc4ff"
  status-not-working: "#ff5d4d"
  status-working-well: "#6dffb0"
  paper: "#fafbf6"
  panel: "#eef2e8"
  ink: "#0b2925"
  ink-soft: "#34524b"
  night: "#051a1a"
  night-surface: "#0a2826"
  night-row: "#17443d"
  night-text: "#f1f4e8"
  night-text-soft: "#b9cfc4"
typography:
  display:
    fontFamily: "Newsreader Variable, Georgia, serif"
    fontSize: "clamp(2.6rem, min(6.1vw, 11.5svh), 6rem)"
    fontWeight: 300
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Newsreader Variable, Georgia, serif"
    fontSize: "clamp(2.2rem, 4.2vw, 3.75rem)"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  headline-long:
    fontFamily: "Newsreader Variable, Georgia, serif"
    fontSize: "clamp(1.75rem, 3.1vw, 2.75rem)"
    fontWeight: 300
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Newsreader Variable, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.2
  story:
    fontFamily: "Instrument Sans Variable, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Instrument Sans Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Instrument Sans Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  mark: "1px"
  button: "0.35rem"
  surface: "0.45rem"
components:
  button-primary:
    backgroundColor: "{colors.action-green}"
    textColor: "#ffffff"
    rounded: "{rounded.button}"
    padding: "0.55rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.action-green-hover}"
  search-input:
    backgroundColor: "{colors.night-text}"
    textColor: "#0c2a26"
    rounded: "{rounded.surface}"
    height: "3.35rem"
  search-results:
    backgroundColor: "{colors.night-surface}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.surface}"
    padding: "0.9rem"
  problem-card:
    backgroundColor: "{colors.night-text}"
    textColor: "#0c2a26"
    rounded: "{rounded.surface}"
    width: "20rem"
  quick-look:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
  quick-look-header:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.night-text}"
    padding: "0.8rem 1.25rem"
  funding-item:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "0.9rem 1.25rem"
---

# Design System: The AI Solutions Index

The site's look, written down so new pages match the old ones. The values above come from the code. If you change one there, change it here too.

## Overview

**The idea: a city at night, and the problems are the lit windows.**

The site has two halves. The home page is a 3D city for exploring: 13 districts are fields, 270 lit windows are problems, and scrolling turns night into morning. Every other page is for reading: soft white, plain and quiet, under a header in the city's night colors.

It should feel modern, not like Wikipedia. The city can be rich. The reading pages stay simple, because the information has to be easy to read.

- Dark green throughout, with a little peach
- Large, light serif headlines and a clean sans-serif for everything else
- Open rows and thin lines instead of boxes
- Bright color only where it means something

## Colors

### Primary
- **Forest** (`forest`): topic headings, the Quick look header, diamond bullets, the dark end of the fading lines.
- **Action green** (`action-green`): the main button, link hover, and focus rings on light pages.

### Secondary
- **Peach** (`peach`): only as the light end of the fading lines.
- **Focus gold** (`focus-gold`): focus rings and hover on dark backgrounds.

### Status
These four answer "Is it working?" and match the city's windows.
- **Not proven yet** (`status-not-proven`): orange
- **Needs improvement** (`status-needs-improvement`): blue
- **Not working yet** (`status-not-working`): red
- **Working well** (`status-working-well`): green, and the only one with a beam of light in the city

### Neutral
- **Paper** (`paper`): the background of every reading page and the "Pick a field" list.
- **Panel** (`panel`): Quick look and funding boxes.
- **Ink** (`ink`) and **soft ink** (`ink-soft`): main text and small notes on light pages.
- **Night**, **night surface**, **night row**, **night text**, **soft night text**: the home page's background, search list, highlighted row and words.

### Named Rules
**The Status Rule.** The four status colors are only for "Is it working?". On cards and pages, always put the words next to the color. Search results show only the colored square, so the color key must stay visible below them.

**The Muted City Rule.** Moving parts in the city use dull colors, so the lit windows stand out. Trees and ground must be clearly different greens.

## Typography

**Headlines:** Newsreader, with Georgia as the backup. **Everything else:** Instrument Sans, with the system font as the backup. Both are hosted with the site.

- **Display:** the home page headline.
- **Headline:** the title of a problem page. Field titles are a little larger.
- **Long headline:** problem titles over 70 characters. The longest is 150.
- **Title:** topic headings and headings inside a story.
- **Story:** the text of a story or a fact.
- **Body:** other text.
- **Small:** notes, dates, funding details. Sources and the color key go down to 0.875rem.

**The Light Headline Rule.** Big headlines get their weight from size, not boldness. Use weight 300 for page titles and 400 for headings.

## Layout

- **Side margins:** `clamp(1.25rem, 4.5vw, 4.5rem)`.
- **Problem pages and About:** at most 66rem wide. The story is up to 42rem, with Quick look (19rem) on the right. Quick look stays in view while you scroll and stops above Sources.
- **Below 1000px:** one column, with Quick look above the story.
- **Field pages:** topic name on the left, its problems on the right. One column below 700px.
- **Problem page order:** story or eight facts, key findings (only without a story), funding, more problems, sources.
- **Sources:** small text in up to three columns, the full width of the page.
- **Links above a title:** 1.25rem of space before the title.

**The Outside-the-Grid Rule.** Sources sits below the two-column grid, not in it. Inside the grid, Quick look would slide over it.

## Elevation & Depth

Reading pages are flat, with no shadows. Panels stand out only by being slightly darker than the page.

On the home page, things that float over the city have soft shadows:
- **Search box:** `0 14px 34px -12px rgb(0 0 0 / 0.65)`
- **Search list:** `0 8px 18px -12px rgb(0 0 0 / 0.75)`. Keep it small, or it dims the color key below.
- **Problem card:** `0 22px 44px -14px rgb(0 0 0 / 0.7)`

Words over the city get a dark layer behind them. It must never cover the chosen window.

## Shapes

- **Corners:** slightly rounded. 0.45rem for boxes, 0.35rem for buttons.
- **Status mark:** a small upright rectangle, like a window (0.6rem by 0.8rem on reading pages).
- **Bullets:** a small forest diamond.
- **Fading line:** 2px, from forest to peach. It goes above each row, topic and fact.
- **Header:** the bottom edge of the dark header curves like a horizon.

## Components

- **Main button:** action green with white text. "Read the story" if the problem has one, "See the problem" if not. "Close" beside it is underlined text.
- **Search:** always on screen on the home page. Its list stays closed until clicked and ends above the color key. If nothing matches, it says so and shows the 13 fields.
- **Problem card:** status, title, startups, field, then the buttons. It sits beside the window on a computer and at the bottom of the screen on a phone.
- **Field names in the city:** all 13 on a computer. On a phone, the one nearest the middle comes first, then any that fit without overlapping. They hide while search is open.
- **Field rows:** green serif name on the left, count on the right, most problems first. Pointing at one underlines the name and slides it 0.75rem.
- **Quick look:** what the problem is, how AI is used, who's on it, and whether it's working. Without a story, the first label is "Why it happens".
- **Focus:** a 2px outline, 3px away from most items. Gold on dark, green on light.
- **Motion:** each district has its own moving detail. Everything eases out with `cubic-bezier(0.16, 1, 0.3, 1)`. When someone's device asks for less motion, the city holds still and the page effects turn off.

## Do's and Don'ts

### Do
- **Do** keep reading pages on `paper` with dark text.
- **Do** keep every lit window visible, never behind a building.
- **Do** make only the chosen field's windows respond.
- **Do** check new work at 1440 x 900, 1288 x 720, 390 x 844 and 390 x 667. Short screens have hidden bugs before.
- **Do** test with the longest title and the shortest field.

### Don't
- **Don't** put solid blocks behind lists. They looked too boxy.
- **Don't** add peach or blue glows, or lit-window bullets, to reading pages.
- **Don't** put a pale layer over the daytime city. It looked washed out.
- **Don't** add "Jump to" links, "Scroll for sunrise" text or a hint about the arrow keys.
- **Don't** use a status color for a heading or decoration.
- **Don't** credit Dealroom anywhere but the About page.
