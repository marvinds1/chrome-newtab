import datetime
import json
import re
import sys

text = open(sys.argv[1], encoding="utf-8").read()
lines = [l for l in text.splitlines() if not l.startswith("HTML →")]
d = {"generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), "empty": False,
     "phase": None, "phaseName": None, "week": None, "hours": None, "target": None, "mode": None,
     "streak": None, "anki": None, "overall": None, "gates": [], "warnings": [], "test": None, "next": None}
section = None
for l in lines:
    s = l.strip()
    if s.startswith("Log masih kosong"):
        d.update(empty=True, phase=0, phaseName="Diagnostik")
    elif s.startswith("Langkah pertama:"):
        d["next"] = s.split(":", 1)[1].strip()
    elif m := re.match(r"Fase (\d+) — (.+?) · minggu ke-(\d+)", s):
        d.update(phase=int(m[1]), phaseName=m[2], week=int(m[3]))
    elif m := re.match(r"Minggu ini: ([\d.]+) jam / target ([\d.]+) jam \(mode (\w+)\)", s):
        d.update(hours=float(m[1]), target=float(m[2]), mode=m[3])
    elif m := re.match(r"Streak: (\d+) hari · Total Anki dipelajari: (\d+)", s):
        d.update(streak=int(m[1]), anki=int(m[2]))
    elif m := re.match(r"Overall mock terakhir: ([\d.]+)", s):
        d["overall"] = float(m[1])
    elif m := re.match(r"Tes: (\S+) \((.+?)\) — (-?\d+) hari lagi", s):
        d["test"] = {"date": m[1], "status": m[2], "days": int(m[3])}
    elif s.startswith("Gate Fase"):
        section = "gates"
    elif s.startswith("Peringatan"):
        section = "warnings"
    elif section == "gates" and (m := re.match(r"\[(.)\] (.+)", s)):
        d["gates"].append({"state": {"x": "ok", "?": "unknown"}.get(m[1], "todo"), "label": m[2]})
    elif section == "warnings" and s.startswith("!"):
        d["warnings"].append(s[1:].strip())
    elif not s:
        section = None if section == "gates" else section
print("window.IELTS_DATA=" + json.dumps(d, ensure_ascii=False) + ";")
