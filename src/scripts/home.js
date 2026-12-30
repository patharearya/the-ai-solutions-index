import { STATUS_COLORS } from "../lib/site.js";

const { fields, problems, statuses, base } = JSON.parse(document.getElementById("city-data").textContent);
const $ = (id) => document.getElementById(id);
const stage = $("stage"), canvas = $("city"), form = $("search"), input = $("q"), results = $("results"), card = $("card"), panel = $("panel"), labels = $("labels");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 700px)");
let city = null, pinned = -1, hovered = -1, field = null;

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const listNames = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const dot = (s) => { const d = el("i", "dot"); d.style.setProperty("--c", STATUS_COLORS[s]); return d; };

// ---------- the card for one problem
function showCard(i) {
  const shown = pinned >= 0 ? pinned : i;
  card.hidden = shown < 0;
  city?.setActive(shown);
  if (shown < 0) return;
  if (card.dataset.i === String(shown) && card.dataset.pin === String(pinned >= 0)) return;
  card.dataset.i = shown; card.dataset.pin = pinned >= 0;
  const p = problems[shown];
  const status = el("p", "card-status"); status.append(dot(p.s), statuses[p.s]);
  card.replaceChildren(status, el("p", "card-title", p.t), el("p", "card-meta", `${listNames(p.w)} · ${fields[p.f].name}`));
  if (pinned >= 0) {
    const a = el("a", "card-link", p.story ? "Read the story" : "See how it works"); a.href = `${base}/solutions/${p.slug}/`; card.append(a);
    const x = el("button", "card-close", "Close"); x.type = "button"; x.onclick = closeProblem; card.append(x);
  }
}
function placeCard() {
  if (card.hidden || small.matches) { card.style.transform = ""; return; }
  const p = city.windowAt(+card.dataset.i), w = card.offsetWidth, h = card.offsetHeight;
  const left = panel.hidden ? 16 : panel.getBoundingClientRect().right + 16;
  const x = p.x + 26 + w > innerWidth - 16 ? p.x - 26 - w : p.x + 26;
  const y = Math.max(84, Math.min(innerHeight - h - 16, p.y - h / 2));
  card.style.transform = `translate(${Math.round(Math.max(left, x))}px, ${Math.round(y)}px)`;
}
function openProblem(i) {
  if (field !== problems[i].f) enterField(problems[i].f);
  pinned = i; closeResults(); markCurrent();
  city?.focusProblem(i); showCard(i);
}
function closeProblem() { pinned = -1; showCard(-1); markCurrent(); city?.focusField(field); }
const markCurrent = () => results.querySelectorAll("[data-i]").forEach((b) => (+b.dataset.i === pinned ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));

// ---------- one field: the search box moves into the panel and searches that field
function enterField(i) {
  field = i; pinned = -1; showCard(-1); input.value = "";
  $("panel-name").textContent = fields[i].name;
  $("panel-count").textContent = `${fields[i].count} AI solutions in ${fields[i].topics} ${fields[i].topics === 1 ? "topic" : "topics"}`;
  panel.append(form); panel.hidden = false; stage.dataset.view = "field";
  input.placeholder = "Search in this field"; $("q-label").textContent = `Search in ${fields[i].name}`;
  city?.setSide(small.matches ? 0 : panel.getBoundingClientRect().right);
  render(); closeResults(); hold(true);
}
function openField(i) { enterField(i); city?.focusField(i); $("back").focus({ preventScroll: true }); }
function wholeCity() {
  field = null; pinned = -1; showCard(-1); panel.hidden = true; stage.dataset.view = "city"; input.value = "";
  $("hero").append(form); input.placeholder = "Search AI solutions and startups"; $("q-label").textContent = "Search AI solutions, startups and topics";
  render(); closeResults(); hold(false); city?.focusField(null);
}
$("back").onclick = wholeCity;

// ---------- search
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const index = problems.map((p) => plain([p.t, p.problem, p.topic, fields[p.f].name, ...p.w].join(" | ")));
function openResults() {
  render(); results.hidden = false; fitResults(); input.setAttribute("aria-expanded", "true");
  const row = results.querySelector("[aria-current]"); // show where you are in the list
  if (row) results.scrollTop += row.getBoundingClientRect().top - results.getBoundingClientRect().top - 60;
}
// the list stops above the color key, which explains its colored squares. In a field on a wide screen the panel sizes it.
function fitResults() {
  const room = document.querySelector("footer").getBoundingClientRect().top - form.getBoundingClientRect().bottom - 8;
  results.style.maxHeight = field != null && !small.matches ? "" : `min(26rem, ${Math.round(room)}px)`;
}
function closeResults() { results.hidden = true; input.setAttribute("aria-expanded", "false"); }

function fieldButtons(title) {
  results.append(el("p", "results-title", title));
  const ul = el("ul", "results-fields");
  fields.map((f, i) => [f, i]).sort(([a], [b]) => b.count - a.count).forEach(([f, i]) => {
    const li = el("li"), b = el("button"); b.type = "button"; b.append(el("span", "", f.name), el("span", "n", f.count)); b.onclick = () => openField(i);
    li.append(b); ul.append(li);
  });
  results.append(ul);
}
function problemButtons(list) {
  const ul = el("ul", "results-problems");
  list.forEach((i) => {
    const p = problems[i], li = el("li"), b = el("button"), txt = el("span", "", p.t);
    txt.append(el("small", "", listNames(p.w))); b.type = "button"; b.dataset.i = i;
    const d = dot(p.s); d.title = statuses[p.s]; b.append(d, txt);
    b.onclick = () => openProblem(i);
    // pointing at a row lights its window
    b.onpointerenter = (e) => { if (e.pointerType === "mouse" && pinned < 0) city?.setActive(i); };
    b.onpointerleave = () => { if (pinned < 0) city?.setActive(-1); };
    li.append(b); ul.append(li);
  });
  results.append(ul);
}
function render() {
  const q = input.value.trim(), words = plain(q).split(/\s+/).filter(Boolean);
  const hits = words.length ? index.flatMap((t, i) => (words.every((w) => t.includes(w)) ? [i] : [])) : null;
  const count = (n) => (n === 1 ? "1 AI solution" : `${n} AI solutions`);
  results.replaceChildren(); results.scrollTop = 0;
  if (field == null) {
    city?.setMatches(hits && new Set(hits));
    if (!hits) fieldButtons("Pick a field");
    else if (!hits.length) fieldButtons(`Nothing matches “${q}”. Pick a field instead.`);
    else { results.append(el("p", "results-title", count(hits.length))); problemButtons(hits); }
    return;
  }
  const here = (hits ?? problems.map((_, i) => i)).filter((i) => problems[i].f === field);
  city?.setMatches(new Set(here));
  if (!hits) {
    for (const t of new Set(here.map((i) => problems[i].topic))) { results.append(el("h3", "", t)); problemButtons(here.filter((i) => problems[i].topic === t)); }
  } else if (here.length) { results.append(el("p", "results-title", count(here.length))); problemButtons(here); } else results.append(el("p", "results-title", `Nothing in this field matches “${q}”.`));
  const other = hits ? hits.length - here.length : 0;
  if (other) {
    const b = el("button", "more", `See ${count(other)} in other fields`); b.type = "button";
    b.onclick = () => { wholeCity(); input.value = q; input.focus(); openResults(); };
    results.append(b);
  }
  markCurrent();
}
input.addEventListener("input", () => { if (pinned >= 0) closeProblem(); openResults(); });
input.addEventListener("focus", () => { if (results.hidden) openResults(); });
input.addEventListener("click", () => { if (results.hidden) openResults(); });
form.addEventListener("submit", (e) => { e.preventDefault(); results.querySelector("button")?.click(); });
form.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const all = [input, ...results.querySelectorAll("button")], at = all.indexOf(document.activeElement);
  if (at < 0) return;
  e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))].focus();
});
document.addEventListener("pointerdown", (e) => {
  if (results.hidden || e.target.closest("#search")) return;
  closeResults(); input.value = ""; render();
});
// left and right step through the open problem's field, in the same order as its list, and wrap around
function stepProblem(by) {
  const here = problems.flatMap((p, i) => (p.f === field ? [i] : []));
  const order = [...new Set(here.map((i) => problems[i].topic))].flatMap((t) => here.filter((i) => problems[i].topic === t));
  const onCard = card.contains(document.activeElement);
  openProblem(order[(order.indexOf(pinned) + by + order.length) % order.length]);
  if (onCard) card.querySelector("button").focus({ preventScroll: true }); // the card was redrawn
}
document.addEventListener("keydown", (e) => {
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && pinned >= 0 && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !(e.target === input && input.value)) {
    e.preventDefault(); stepProblem(e.key === "ArrowRight" ? 1 : -1); return;
  }
  if (e.key !== "Escape") return;
  if (pinned >= 0) closeProblem();
  else if (input.value) { input.value = ""; render(); closeResults(); }
  else if (!results.hidden) { closeResults(); input.blur(); } else if (field != null) wholeCity();
});
small.addEventListener("change", () => { if (field != null) { city?.setSide(small.matches ? 0 : panel.getBoundingClientRect().right); closeResults(); } });

// ---------- scrolling is the time of day: night at the top, morning at the bottom
const journey = $("journey");
const dayEnd = () => journey.offsetHeight - stage.offsetHeight;
const readScroll = () => city?.setDay(dayEnd() > 0 ? scrollY / dayEnd() : 0);
addEventListener("scroll", readScroll, { passive: true });
addEventListener("resize", () => { if (field != null) fillView("instant"); readScroll(); if (!results.hidden) fitResults(); });
// while a field is open, the page and the time of day stay put. Scrolling is locked, so the city has to fill the view
// first, and nothing below it may take the focus and drag the page down.
const fillView = (behavior) => { if (scrollY > dayEnd()) scrollTo({ top: dayEnd(), behavior }); };
function hold(on) {
  document.documentElement.classList.toggle("held", on);
  $("fields").inert = on;
  if (on) fillView(reduced ? "instant" : "smooth");
}
const fade = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let shownDay = -1;
function showDay(day) {
  if (day === shownDay) return;
  shownDay = day;
  stage.style.setProperty("--day", day.toFixed(3));
  stage.style.setProperty("--night-text", (1 - fade(0.14, 0.32, day)).toFixed(3));
  stage.style.setProperty("--dawn-text", fade(0.66, 0.82, day).toFixed(3));
  stage.classList.toggle("dawn", day > 0.52);
}

// ---------- the scene
const marks = fields.map((f, i) => {
  const b = el("button", "label"); b.type = "button"; b.append(el("span", "", f.name), el("span", "n", f.count)); b.onclick = () => openField(i);
  labels.append(b); return b;
});
function onFrame(day) {
  showDay(day);
  if (stage.dataset.view === "city" && small.matches) {
    // a phone has no room for every name: the field nearest the middle gets its name first, then any that fit around it.
    // names already showing get a head start, so the city's slow sway doesn't make them flicker
    const set = [], top = form.getBoundingClientRect().bottom + 8, floor = document.querySelector("footer").getBoundingClientRect().top, mid = innerWidth / 2;
    marks.map((m, i) => ({ m, w: m.offsetWidth, h: m.offsetHeight, ...city.labelAt(i) }))
      .sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid) - 24 * (a.m.classList.contains("on") - b.m.classList.contains("on")))
      .forEach((l) => {
        l.y = Math.max(l.y, top + l.h);
        const fits = results.hidden && l.y < floor && l.x > l.w / 2 && l.x < innerWidth - l.w / 2 && !set.some((o) => Math.abs(l.x - o.x) < (l.w + o.w) / 2 && l.y > o.y - o.h && l.y - l.h < o.y);
        if (fits) set.push(l);
        l.m.classList.toggle("on", fits);
        l.m.style.transform = `translate(-50%, -100%) translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
      });
  } else if (stage.dataset.view === "city") {
    // front labels keep their place; ones behind move up until they clear
    const set = [];
    marks.map((m, i) => ({ m, w: m.offsetWidth, h: m.offsetHeight - 6, ...city.labelAt(i) })).sort((a, b) => b.y - a.y).forEach((l) => {
      for (const o of set) if (Math.abs(l.x - o.x) < (l.w + o.w) / 2 && l.y > o.y - o.h && l.y - l.h < o.y) l.y = o.y - o.h;
      set.push(l);
      l.m.style.transform = `translate(-50%, -100%) translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`;
    });
  }
  placeCard();
}
function wire() {
  let down = null, dragged = false;
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") city.setMouse((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (down != null) { const dx = e.clientX - down; if (dragged || Math.abs(dx) > 6) { dragged = true; city.panBy(dx); down = e.clientX; } return; }
    if (e.pointerType !== "mouse") return;
    const i = city.pick(e.offsetX, e.offsetY, 18);
    if (i !== hovered) { hovered = i; canvas.style.cursor = i >= 0 ? "pointer" : ""; showCard(i); }
  });
  canvas.addEventListener("pointerdown", (e) => { down = e.clientX; dragged = false; });
  addEventListener("pointerup", () => { down = null; });
  addEventListener("pointercancel", () => { down = null; });
  canvas.addEventListener("pointerleave", () => { hovered = -1; showCard(-1); });
  canvas.addEventListener("click", (e) => {
    if (dragged) return;
    const i = city.pick(e.offsetX, e.offsetY, 26);
    if (i >= 0) openProblem(i); else if (pinned >= 0) closeProblem();
  });
}
import("./city.js").then(({ createCity }) => {
  city = createCity(canvas, { fields, problems, reduced, onFrame });
  wire(); readScroll(); city.whenReady.then(() => stage.classList.add("ready"));
  if (import.meta.env.DEV) window.__city = city;
}).catch((err) => { console.warn("3D scene unavailable, showing the plain version", err); stage.classList.add("flat"); });
