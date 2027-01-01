"""Turns the research workbook into the website's data files.

Run it again whenever the workbook changes:
    python tools/build_data.py
Needs: pip install openpyxl

Writes:
  website-data/solutions.json                safe to publish
  website-data/fields.json                  safe to publish
  private-do-not-publish/writer-notes.json  PRIVATE, only for writing posts
"""
import json, re
from pathlib import Path
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / "private-do-not-publish"
OUT = ROOT / "website-data"
BOOK = PRIVATE / "Startup_Problems_Research_v3.xlsx"
FIELD_ORDER = ["Health & biotech", "Finance & insurance", "Construction, real estate & logistics",
    "Energy, climate & materials", "AI models & infrastructure", "AI agents & business software",
    "Education & jobs", "Robotics & physical AI", "Consumer & media", "Cybersecurity & AI safety",
    "Defense & space", "Government", "Chips & quantum"]

wb = load_workbook(BOOK)

def rows(name):
    ws = wb[name]
    head = [c.value for c in ws[1]]
    for r in ws.iter_rows(min_row=2):
        if r[0].value is not None:
            yield {h: c.value for h, c in zip(head, r)}, {h: c for h, c in zip(head, r)}

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("&", "and")).strip("-")

# Headlines corrected after the web address was set. Arya decided addresses stay as they are.
KEEP_SLUG = {
    "P132": "most-new-chips-have-bugs-that-force-a-costly-redesign-and-hunting-for-them-takes",
    "P134": "about-half-of-doctor-referrals-to-specialists-are-never-completed",
    "P139": "honey-bee-colonies-are-dying-at-record-rates-putting-crops-at-risk",
}

# Taken off the site by Arya. Their rows stay in the workbook.
REMOVED = {"P287"}

def expand(text):
    """'P009, P011-P013' -> P009, P011, P012, P013"""
    out = []
    for a, b in re.findall(r"P(\d{3})(?:\s*-\s*P(\d{3}))?", text):
        out += [f"P{n:03d}" for n in range(int(a), int(b or a) + 1)]
    return out

def clean(v):
    return None if v in (None, "", "None", "Not disclosed", "No date shown") else v

field_of = {r["Topic"]: r["Field"] for r, _ in rows("Topics")}
norm = lambda s: re.sub(r"[^a-z0-9]", "", re.sub(r"\(.*?\)", "", str(s).lower()))
ON_A_MAP = {norm(r["Company"]) for r, _ in rows("Companies")}
# Listed on the maps under a slightly different name
ON_A_MAP |= {norm(s) for s in ("Antaris", "Avallon", "GetReal Security", "Hyphenate", "Ottonomy", "Prodigal", "Stuut")}
funding = {r["Startup"]: r for r, _ in rows("Funding")}
maps = {}
for r, c in rows("Maps"):
    h = c["Link"].hyperlink
    maps[r["Map ID"]] = {"title": r["Title"], "creator": r["Creator"], "date": r["Date"],
                         "link": h.target if h else None}

sources, rivals, findings, weak = {}, {}, {}, {}
RIVAL = re.compile(r"\brivals?\b|competitor|alternatives", re.I)
for r, _ in rows("Sources"):
    item = {"supports": r["What it supports"], "publisher": r["Publisher"], "link": r["Link"],
            "date": clean(r["Date"]), "type": r["Source type"]}
    # Lists of rivals come from weaker sites, so they stay in the private notes.
    (rivals if RIVAL.search(str(r["What it supports"])) else sources).setdefault(r["Problem ID"], []).append(item)
for r, _ in rows("Findings"):
    findings.setdefault(r["Problem ID"], []).append(
        {"finding": r["Finding"], "publisher": r["Publisher"], "link": r["Link"]})
for r, _ in rows("Weak points"):
    for pid in expand(str(r["Problem ID"])) or ["ALL"]:
        weak.setdefault(pid, []).append({"note": r["Weak point"], "howToHandle": r["How to handle it"], "type": r["Type"]})

needed = {r["Problem ID"]: r["Next step"] for r, _ in rows("Startups needed")}

take = {}
for r, _ in rows("Demo picks (private)"):
    why = str(r["Why these answers"])
    m = re.search(r"Replicable:\s*(.*?)(?=\s*Demo:|\s*Money|$)", why, re.S)
    d = re.search(r"Demo:\s*(.*?)(?=\s*Money|$)", why, re.S)
    take[r["Problem ID"]] = {"whatARivalWouldNeed": m.group(1).strip() if m else None,
                             "smallProjectIdea": d.group(1).strip() if d else None}

NOT_A_DESCRIPTION = re.compile(r"(source (for|on)\b|raised\b|\$|its (newest|only) listed)", re.I)

problems, notes = [], {}
for r, _ in rows("Problems"):
    pid = r["Problem ID"]
    if pid in REMOVED: continue
    startups = []
    for name in [s.strip() for s in re.split(r",\s*(?![^()]*\))", str(r["Startups"]))]:
        f = funding.get(name)
        # First "Name: ..." note that describes the company. Notes that point to a
        # funding source, a funding amount or a company page are skipped.
        desc = next((d for d in (s["supports"].split(":", 1)[1].strip() for s in sources.get(pid, [])
                     if s["supports"].lower().startswith(name.lower() + ":"))
                     if not NOT_A_DESCRIPTION.match(d)), None)
        startups.append({"name": name, "whatItDoes": desc, "foundOnDealroomMap": norm(name) in ON_A_MAP, "latestKnownRound": None if not f else {
            "amountUSD": f["Latest known round (USD)"] if isinstance(f["Latest known round (USD)"], (int, float)) else None,
            "round": clean(f["Round"]), "leadInvestor": clean(f["Lead investor"]),
            "otherInvestors": clean(f["Other investors"]), "date": clean(f["Date announced"]),
            "source": f["Source link"], "whatTheFigureIs": f["What the figure is"]}})
    ids = re.findall(r"M\d{3}", str(r["Map IDs"]))
    problems.append({"id": pid, "slug": KEEP_SLUG.get(pid) or slug(r["Problem"])[:80].strip("-"), "field": field_of[r["Topic"]],
        "topic": r["Topic"], "rankInTopic": r["Rank in topic"], "problem": r["Problem"],
        "whoHasIt": r["Who has it"], "rootCause": r["Root cause"], "currentSolutions": r["Current solutions"],
        "whyTheyFallShort": r["Why they fall short"], "whyNow": r["Why now"], "whatsUnsolved": r["What's unsolved"],
        "howAIIsUsed": r["How AI is used"], "isItWorking": r["Is it working?"], "whyThatAnswer": r["Why this rating"],
        "startups": startups, "keyFindings": findings.get(pid, []), "sources": sources.get(pid, []),
        "dealroomMaps": [maps[i] for i in ids if i in maps]})
    notes[pid] = {"weakPoints": weak.get(pid, []), "whatItWouldTake": take.get(pid),
                  "onlyOneStartup": needed.get(pid), "rivalSources": rivals.get(pid, [])}

notes["ALL"] = {"weakPoints": weak.get("ALL", [])}

problems.sort(key=lambda p: (FIELD_ORDER.index(p["field"]), p["topic"], p["rankInTopic"]))
fields = []
for f in FIELD_ORDER:
    mine = [p for p in problems if p["field"] == f]
    topics = []
    for t in dict.fromkeys(p["topic"] for p in mine):
        topics.append({"name": t, "slug": slug(t), "problems": [p["id"] for p in mine if p["topic"] == t]})
    fields.append({"name": f, "slug": slug(f), "problemCount": len(mine), "topics": topics})

slugs = [p["slug"] for p in problems]
assert len(set(slugs)) == len(slugs), "two problems share a web address"
OUT.mkdir(exist_ok=True)
dump = lambda path, data: path.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
dump(OUT / "solutions.json", problems)
dump(OUT / "fields.json", fields)
dump(PRIVATE / "writer-notes.json", notes)
print(len(problems), "problems,", sum(len(f["topics"]) for f in fields), "topics,",
      len({s["name"] for p in problems for s in p["startups"]}), "startups")
print("startups with no funding row:", [s["name"] for p in problems for s in p["startups"] if not s["latestKnownRound"]])
for f in fields: print(f'  {f["name"]}: {f["problemCount"]} problems, {len(f["topics"])} topics')
