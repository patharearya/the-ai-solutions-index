"""Checks blog posts before they go on the site.

    python tools/check_posts.py path/to/posts            check every .md file in a folder
    python tools/check_posts.py path/to/posts --links    also test every link (slower)

It can't tell whether a post reads well or whether a story is true. A person still has to read each one.
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROBLEMS = {p["id"]: p for p in json.loads((ROOT / "website-data/problems.json").read_text(encoding="utf-8"))}
SECTIONS = ["is it working", "what it would take to work on this", "what's still unsolved"]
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
    meta, body = split(path.read_text(encoding="utf-8"))
    p = PROBLEMS.get(meta.get("id", ""))
    if not p: return [f"id '{meta.get('id')}' is not in problems.json"], []
    for k in ("title", "quickProblem", "isItWorking", "lastChecked"):
        if not meta.get(k): bad.append(f"missing '{k}' at the top")
    if meta.get("isItWorking") and meta["isItWorking"] != p["isItWorking"]:
        bad.append(f"isItWorking should be '{p['isItWorking']}'")
    words = len(plain(body).replace("#", " ").replace("*", " ").split())
    if not 1000 <= words <= 1500: bad.append(f"{words} words (needs 1,000 to 1,500)")
    low = body.lower().replace("\u2019", "'")
    for s in SECTIONS:
        if not re.search(r"^## .*" + re.escape(s), low, re.M): bad.append(f"missing section: {s}")
    if "our view" not in low: bad.append("'What it would take' is not marked as our view")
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
        with ThreadPoolExecutor(8) as pool:
            unique = list(dict.fromkeys(links))
            for l, why in zip(unique, pool.map(link_problem, unique)):
                if why: look.append(f"link did not open for the script, click it by hand: {l} ({why})")
    return bad, look

def link_problem(link):
    """None if the page opens. Uses curl because Python on this computer rejects good certificates as expired."""
    r = subprocess.run(["curl", "-sSL", "-m", "25", "-A", "Mozilla/5.0", "-o", "-", "-w", "%{stderr}%{http_code}", "--", link],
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
