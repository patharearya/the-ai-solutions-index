"""Checks blog posts before they go on the site.

    python tools/check_posts.py path/to/posts            check every .md file in a folder
    python tools/check_posts.py path/to/posts --links    also test every link (slower)

It can't tell whether a post reads well or whether a story is true. A person still has to read each one.
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROBLEMS = {p["id"]: p for p in json.loads((ROOT / "website-data/solutions.json").read_text(encoding="utf-8"))}
# TITLES holds the titles the site shows. The handoff copy of this tool has no titles file.
TITLES = ROOT / "website-data/titles.json"
TITLES = json.loads(TITLES.read_text(encoding="utf-8")) if TITLES.exists() else {}
SECTIONS = ["why it's happening now", "how ai is used", "is it working?", "what's still unsolved"]  # in this order
AI_AT_LEAST, BACKGROUND_AT_MOST = 35, 30  # percent of the words. Aim for 40 and 25.
PRIVATE_WORDS = ["Within 3 months", "Within 6 months", "Within 12 months", "Few others", "demo rating", "Startups needed", "Audit log"]
LABEL = {"Not proven yet", "Needs improvement", "Not working yet", "Working well"}

def split(text):
    m = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not m: return {}, text
    meta = dict(l.split(":", 1) for l in m.group(1).splitlines() if ":" in l)
    return {k.strip(): v.strip().strip('"') for k, v in meta.items()}, m.group(2)

def plain(body):
    return re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", body)

def number_set(text):
    return {n.replace(",", "").rstrip(".") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", text)}

def check(path, test_links):
    bad, look = [], []
    text = path.read_text(encoding="utf-8")
    meta, body = split(text)
    p = PROBLEMS.get(meta.get("id", ""))
    if not p: return [f"id '{meta.get('id')}' is not in solutions.json"], []
    for k in ("title", "quickProblem", "isItWorking", "lastChecked"):
        if not meta.get(k): bad.append(f"missing '{k}' at the top")
    if meta.get("isItWorking") and meta["isItWorking"] != p["isItWorking"]:
        bad.append(f"isItWorking should be '{p['isItWorking']}'")
    words = len(plain(body).replace("#", " ").replace("*", " ").split())
    if not 1000 <= words <= 1500: bad.append(f"{words} words (needs 1,000 to 1,500)")
    low = body.lower().replace("\u2019", "'")
    parts = re.split(r"^## +(.*?)\s*$", plain(low), flags=re.M)  # opening, heading, text, heading, text...
    heads, sizes = parts[1::2], [len(t.split()) for t in parts[::2]]
    for s in SECTIONS:
        if s not in heads: bad.append(f"missing section: {s}")
    if "what it would take to work on this" in heads: bad.append("remove 'What it would take to work on this'")
    if all(s in heads for s in SECTIONS):
        if [h for h in heads if h in SECTIONS] != SECTIONS: bad.append("sections out of order, should be: " + ", ".join(SECTIONS))
        at = heads.index("how ai is used")
        ai, before = (100 * n / sum(sizes) for n in (sizes[at + 1], sum(sizes[:at + 1])))
        if ai < AI_AT_LEAST: bad.append(f"'How AI is used' is {ai:.0f}% of the story (needs {AI_AT_LEAST}% or more)")
        if before > BACKGROUND_AT_MOST: bad.append(f"everything before 'How AI is used' is {before:.0f}% (needs {BACKGROUND_AT_MOST}% or less)")
    if meta.get("id") in TITLES and meta.get("title") != TITLES[meta["id"]]: bad.append(f"title should be '{TITLES[meta['id']]}'")
    for s in p["startups"]:
        name = re.sub(r"\s*\(.*?\)", "", s["name"])
        if name.lower() not in plain(low): bad.append(f"startup not mentioned: {name}")
    for w in PRIVATE_WORDS:
        if w.lower() in low: bad.append(f"private wording: {w}")
    links = re.findall(r"\]\((https?://[^)\s]+)\)", body)
    if len(links) < 4: bad.append(f"only {len(links)} links")
    known = json.dumps(p, ensure_ascii=False)
    for l in links:
        if l not in known: look.append(f"new source, open and read it: {l}")
    data_numbers = number_set(known)
    for s in p["startups"]:
        r = s["latestKnownRound"]
        if r and r["amountUSD"]:
            for d in (1e6, 1e9): data_numbers.add(f"{r['amountUSD'] / d:g}")
    for n in sorted(number_set(plain(body)) - data_numbers):
        look.append(f"number not in the data, check it against its source: {n}")
    if test_links:
        with ThreadPoolExecutor(2) as pool:
            listed = re.findall(r'link: *"(https?://[^"\s]+)"', text)  # the source list at the top
            unique = list(dict.fromkeys(links + listed))
            for l, why in zip(unique, pool.map(link_problem, unique)):
                if why: look.append(f"link did not open for the script, click it by hand: {l} ({why})")
    return bad, look

def link_problem(link):
    """None if the page opens. Curl gives its own name, because no script may pose as a browser. Uses curl because Python on this computer rejects good certificates as expired."""
    r = subprocess.run(["curl", "-sSL", "-m", "25", "-o", "-", "-w", "%{stderr}%{http_code}", "--", link],
                       stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, errors="replace")
    code = r.stderr.strip()[-3:]
    if r.returncode: return r.stderr.strip()[:120]
    return None if code.startswith("2") else f"HTTP {code}" + (", the site refuses scripts" if code == "403" else "")

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: sys.exit(__doc__)
    files = sorted(Path(args[0]).glob("**/*.md")) if Path(args[0]).is_dir() else [Path(args[0])]
    failed = 0
    for f in files:
        bad, look = check(f, "--links" in sys.argv)
        failed += bool(bad)
        print(f"{'FIX ' if bad else 'OK  '} {f.name}")
        for b in bad: print("      fix:  ", b)
        for l in look: print("      check:", l)
    print(f"\n{len(files)} posts, {failed} to fix. {len(PROBLEMS) - len(files)} problems have no post in this folder.")
    sys.exit(1 if failed else 0)

main()
