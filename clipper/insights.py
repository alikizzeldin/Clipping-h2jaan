"""Which reels worked, and why.

Every reel's numbers on Instagram and YouTube, next to what the reel was
(format, hook, length, look, posting hour), and a short report the Reels
studio reads before it picks the next topic (`python -m clipper insights`).

Buffer reads the numbers from each network about once a day. For Instagram
Reels they include the average watch time, which tells how much of a reel
people really watch: the strongest signal both apps use to decide whether to
show a reel to more people.
"""

from __future__ import annotations

import json
import re
import statistics
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


# Buffer's normalized metric names -> the short names kept in the records.
IG_FIELDS = {
    "views": "views", "reach": "reach", "reactions": "likes", "comments": "comments",
    "shares": "shares", "saves": "saves", "averageTimeWatched": "avg_watch",
    "totalTimeWatched": "watch_minutes", "impressions": "impressions",
}

MIN_GROUP = 3  # reels a group needs before it is compared with the rest


def apply_instagram(published: dict[str, dict], numbers: dict[str, dict[str, Any]]) -> int:
    """Store Instagram's numbers on each published entry (under "ig"); returns how many."""
    by_post = {entry.get("instagram"): key for key, entry in published.items() if entry.get("instagram")}
    count = 0
    for post_id, got in numbers.items():
        key = by_post.get(post_id)
        if not key:
            continue
        values = got["metrics"]
        record = {short: _num(values.get(name)) for name, short in IG_FIELDS.items() if name in values}
        record["at"] = got["updated_at"]
        if got.get("link"):
            published[key]["instagram_link"] = got["link"]
        published[key]["ig"] = record
        count += 1
    return count


def _num(value) -> float | int:
    try:
        number = float(value or 0)
    except (TypeError, ValueError):
        return 0
    return int(number) if number.is_integer() else round(number, 2)


# --- what each reel was -----------------------------------------------------

HOOK_SHAPES = [
    ("warning", r"\b(stop|don'?t|never|before|lose|missable|warning|mistake|avoid)\b"),
    ("news", r"\b(breaking|just (announced|dropped|confirmed|revealed|released)|rockstar (just|confirms|announced)|update|patch)\b"),
    ("money", r"(\$|\bmoney\b|\bcash\b|\bmillion|\brich\b|\bpayout\b|\bfree\b)"),
    ("rarity", r"\b(rarest|only \d|only a few|nobody|no one|99%|almost nobody|most players)\b"),
    ("hidden", r"\b(hid|hidden|secret|easter egg|found)\b"),
]


def hook_shape(line: str) -> str:
    text = (line or "").lower()
    for name, pattern in HOOK_SHAPES:
        if re.search(pattern, text):
            return name
    return "other"


def length_bucket(seconds: float) -> str:
    if seconds < 20:
        return "under 20s"
    if seconds < 26:
        return "20–25s"
    if seconds < 31:
        return "26–30s"
    return "over 30s"


def slot_of(when: str) -> str:
    try:
        hour = datetime.fromisoformat(when).astimezone(timezone.utc).hour
    except ValueError:
        return "?"
    if hour < 3:
        return "00–03 UTC"
    if hour < 7:
        return "03–07 UTC"
    if hour < 11:
        return "07–11 UTC"
    if hour < 15:
        return "11–15 UTC"
    if hour < 20:
        return "15–20 UTC"
    return "20–24 UTC"


def novelty(rating: dict | None) -> str:
    """How original the idea was: its `edge` score (from Dec 7), or `fresh` for older reels."""
    rating = rating or {}
    value = rating.get("edge", rating.get("fresh"))
    if not isinstance(value, (int, float)):
        return ""
    return "special (9–10)" if value >= 9 else "useful (7–8)" if value >= 7 else "common (≤6)"


def _episode_folder(episodes: Path, number: int) -> Path | None:
    hits = sorted(episodes.glob(f"{number:03d}-*"))
    return hits[0] if hits else None


def _voice_of(folder: Path) -> str:
    """Which narrator: voice.json says so; older episodes are told apart by their
    timings file (ElevenLabs gives letters, Kokoro's come from Whisper as words)."""
    try:
        return str(json.loads((folder / "voice.json").read_text(encoding="utf-8")).get("engine") or "")
    except (OSError, ValueError):
        pass
    try:
        timing = json.loads((folder / "alignment.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return ""
    return "elevenlabs" if "characters" in timing else "kokoro" if "words" in timing else ""


def reel_rows(published: dict[str, dict], episodes: Path) -> list[dict[str, Any]]:
    """One row per published reel: what it was and how it did."""
    rows = []
    for key, entry in published.items():
        if entry.get("kind") != "reel":
            continue
        number = int(entry.get("episode") or 0)
        folder = _episode_folder(episodes, number)
        plan, script = {}, ""
        if folder:
            try:
                plan = json.loads((folder / "plan.json").read_text(encoding="utf-8"))
            except (OSError, ValueError):
                plan = {}
            try:
                script = (folder / "script.txt").read_text(encoding="utf-8")
            except OSError:
                script = ""
        voice = _voice_of(folder) if folder else ""
        lines = [l.strip() for l in script.splitlines() if l.strip()]
        hook = lines[0] if lines else ""
        reel = plan.get("reel") or {}
        duration = float(reel.get("duration") or entry.get("duration") or 0)
        ig = entry.get("ig") or {}
        views = ig.get("views") or 0
        avg = float(ig.get("avg_watch") or 0)
        experiment = plan.get("experiment") or {}
        rows.append({
            "id": key,
            "episode": number,
            "folder": folder.name if folder else "",
            "posted": entry.get("instagram_at") or entry.get("uploaded_at") or "",
            "title": entry.get("instagram_title") or entry.get("title") or "",
            "series": reel.get("series") or "",
            "kind": plan.get("kind") or "",
            "look": reel.get("style") or "",
            "novelty": novelty(plan.get("rating")),
            "voice": voice,
            "hook": hook,
            "hook_words": len(hook.split()),
            "hook_shape": hook_shape(hook),
            "words": len(script.split()),
            "duration": round(duration, 1),
            "length": length_bucket(duration),
            "slot": slot_of(entry.get("instagram_at") or entry.get("uploaded_at") or ""),
            "rating": entry.get("rating"),
            "experiment": experiment,
            "yt_views": entry.get("views") if entry.get("link") else None,
            "yt_likes": entry.get("likes") if entry.get("link") else None,
            "ig_measured": bool(ig),
            "ig_views": views if ig else None,
            "ig_reach": (ig.get("reach") or 0) if ig else None,
            "ig_likes": (ig.get("likes") or 0) if ig else None,
            "ig_comments": (ig.get("comments") or 0) if ig else None,
            "ig_shares": (ig.get("shares") or 0) if ig else None,
            "ig_saves": (ig.get("saves") or 0) if ig else None,
            "ig_avg_watch": round(avg, 1) if ig else None,
            # share of the reel the average viewer watched (over 100% = rewatched)
            "watched_pct": round(100 * avg / duration) if duration and avg else None,
            # likes, comments, shares and saves per 1,000 views
            "actions_per_k": round(1000 * sum(ig.get(k) or 0 for k in ("likes", "comments", "shares", "saves")) / views, 1)
            if views else None,
        })
    rows.sort(key=lambda r: r["posted"])
    return rows


# --- the report -------------------------------------------------------------

def _median(values) -> float | None:
    values = [v for v in values if v is not None]
    return round(statistics.median(values), 1) if values else None


def compare(rows: list[dict], field: str, metric: str) -> list[dict]:
    """The median of `metric` for each value of `field`, best first, with how it
    compares with the median of all the other measured reels."""
    measured = [r for r in rows if r.get(metric) is not None]
    groups: dict[str, list[dict]] = {}
    for r in measured:
        label = r.get(field)
        if isinstance(label, dict):
            continue
        groups.setdefault(str(label or "?"), []).append(r)
    out = []
    for label, members in groups.items():
        rest = [r[metric] for r in measured if r not in members]
        mine = _median(r[metric] for r in members)
        base = _median(rest)
        out.append({"group": label, "reels": len(members), "median": mine,
                    "vs_rest": round(mine / base, 2) if mine is not None and base else None})
    out.sort(key=lambda g: (g["reels"] >= MIN_GROUP, g["median"] or 0), reverse=True)
    return out


def experiments(rows: list[dict]) -> list[dict]:
    """Every experiment's arms: median views and watch share for each."""
    found: dict[tuple[str, str], list[dict]] = {}
    for r in rows:
        for name, arm in (r.get("experiment") or {}).items():
            found.setdefault((name, str(arm)), []).append(r)
    out = []
    for (name, arm), members in sorted(found.items()):
        measured = [m for m in members if m["ig_measured"]]
        out.append({"experiment": name, "arm": arm, "reels": len(members), "measured": len(measured),
                    "ig_views": _median(m["ig_views"] for m in measured),
                    "watched_pct": _median(m["watched_pct"] for m in measured),
                    "actions_per_k": _median(m["actions_per_k"] for m in measured)})
    return out


def summarize(rows: list[dict], now: datetime | None = None) -> dict[str, Any]:
    now = now or datetime.now(timezone.utc)
    measured = [r for r in rows if r["ig_measured"]]
    weeks: dict[str, list[dict]] = {}
    for r in measured:
        try:
            year, week, _ = datetime.fromisoformat(r["posted"]).isocalendar()
        except ValueError:
            continue
        weeks.setdefault(f"{year}-W{week:02d}", []).append(r)
    # The narrator outweighs everything else, so the other tables compare narrated
    # reels only (once there are enough of them) and the voice can't hide the rest.
    narrated = [r for r in rows if r["voice"] == "elevenlabs"]
    fair = narrated if sum(r["ig_measured"] for r in narrated) >= 10 else rows
    return {
        "updated_at": now.isoformat(timespec="seconds"),
        "fair": "narrated" if fair is narrated else "all",
        "reels": len(rows),
        "measured": len(measured),
        "median": {
            "ig_views": _median(r["ig_views"] for r in measured),
            "ig_reach": _median(r["ig_reach"] for r in measured),
            "watched_pct": _median(r["watched_pct"] for r in measured),
            "actions_per_k": _median(r["actions_per_k"] for r in measured),
            "yt_views": _median(r["yt_views"] for r in rows),
        },
        "weeks": [{"week": w, "reels": len(m), "ig_views": _median(r["ig_views"] for r in m),
                   "watched_pct": _median(r["watched_pct"] for r in m)} for w, m in sorted(weeks.items())],
        "by": {field: compare(rows if field == "voice" else fair, field, "ig_views")
               for field in ("voice", "novelty", "series", "hook_shape", "length", "slot", "look")},
        "watch_by": {field: compare(rows if field == "voice" else fair, field, "watched_pct")
                     for field in ("voice", "novelty", "series", "hook_shape", "length")},
        "yt_by": {field: compare(rows, field, "yt_views") for field in ("series", "hook_shape", "length", "slot")},
        "experiments": experiments(rows),
        "top": sorted(measured, key=lambda r: r["ig_views"], reverse=True)[:5],
        "bottom": sorted(measured, key=lambda r: r["ig_views"])[:5],
        "best_watched": sorted([r for r in measured if r["watched_pct"]], key=lambda r: r["watched_pct"], reverse=True)[:5],
    }


def markdown(summary: dict[str, Any], rows: list[dict]) -> str:
    m = summary["median"]
    out = [
        "# What worked (Instagram and YouTube numbers per reel)",
        "",
        f"Updated {summary['updated_at'][:16].replace('T', ' ')} UTC · {summary['measured']} of "
        f"{summary['reels']} reels measured on Instagram (Buffer reads them about once a day).",
        "",
        f"**Typical reel:** {m['ig_views']} Instagram views · watched {m['watched_pct']}% on average · "
        f"{m['actions_per_k']} likes+comments+shares+saves per 1,000 views · YouTube {m['yt_views']} views.",
        "",
        "Watched % = the average watch time as a share of the reel's length. Instagram and YouTube push a reel",
        "to more people when viewers watch most of it (over 70% is good, over 100% means people rewatch) and",
        "when they share and save it.",
        "",
    ]
    if summary.get("fair") == "narrated":
        out += ["Every table but Narrator compares narrated (ElevenLabs) reels only: the voice outweighs everything",
                "else, so mixing voices would hide what the rest changes.", ""]
    if summary["weeks"]:
        out += ["## By week", "", "| Week | Reels | Median IG views | Watched % |", "|---|---|---|---|"]
        out += [f"| {w['week']} | {w['reels']} | {w['ig_views']} | {w['watched_pct']} |" for w in summary["weeks"]]
        out.append("")
    names = {"voice": "Narrator", "novelty": "Originality", "series": "Format", "hook_shape": "Hook shape", "length": "Length", "slot": "Posting time", "look": "Look"}
    for field, groups in summary["by"].items():
        shown = [g for g in groups if g["reels"] >= MIN_GROUP]
        if not shown:
            continue
        out += [f"## {names[field]}: median Instagram views", "", "| | Reels | Median | vs the rest |", "|---|---|---|---|"]
        out += [f"| {g['group']} | {g['reels']} | {g['median']} | {'×' + str(g['vs_rest']) if g['vs_rest'] else '–'} |"
                for g in shown]
        out.append("")
    for field, groups in summary["watch_by"].items():
        shown = [g for g in groups if g["reels"] >= MIN_GROUP]
        if not shown:
            continue
        out += [f"## {names[field]}: median watched %", "", "| | Reels | Watched % |", "|---|---|---|"]
        out += [f"| {g['group']} | {g['reels']} | {g['median']} |" for g in shown]
        out.append("")
    for field, groups in summary["yt_by"].items():
        shown = [g for g in groups if g["reels"] >= MIN_GROUP]
        if not shown:
            continue
        out += [f"## {names[field]}: median YouTube views", "", "| | Reels | Median | vs the rest |", "|---|---|---|---|"]
        out += [f"| {g['group']} | {g['reels']} | {g['median']} | {'×' + str(g['vs_rest']) if g['vs_rest'] else '–'} |"
                for g in shown]
        out.append("")
    if summary["experiments"]:
        out += ["## Experiments", "", "| Experiment | Arm | Reels (measured) | IG views | Watched % | Actions/1k |",
                "|---|---|---|---|---|---|"]
        out += [f"| {e['experiment']} | {e['arm']} | {e['reels']} ({e['measured']}) | {e['ig_views']} | "
                f"{e['watched_pct']} | {e['actions_per_k']} |" for e in summary["experiments"]]
        out.append("")

    def table(title: str, items: list[dict]) -> None:
        if not items:
            return
        out.extend([f"## {title}", "", "| Reel | Hook | Length | IG views | Watched % | Shares | Saves | YT views |",
                    "|---|---|---|---|---|---|---|---|"])
        for r in items:
            out.append(f"| {r['folder'] or r['id']} | {r['hook'][:60]} | {r['duration']}s | {r['ig_views']} | "
                       f"{r['watched_pct']} | {r['ig_shares']} | {r['ig_saves']} | {r['yt_views'] if r['yt_views'] is not None else '–'} |")
        out.append("")

    table("Most viewed on Instagram", summary["top"])
    table("Best watched (share of the reel watched)", summary["best_watched"])
    table("Least viewed on Instagram", summary["bottom"])
    recent = [r for r in rows if r["ig_measured"]][-8:]
    table("Latest measured reels", list(reversed(recent)))
    return "\n".join(out).rstrip() + "\n"


def build_report(published: dict[str, dict], episodes: Path, now: datetime | None = None) -> tuple[dict, str]:
    rows = reel_rows(published, episodes)
    summary = summarize(rows, now)
    return {**summary, "rows": rows}, markdown(summary, rows)


# --- experiments --------------------------------------------------------------

def next_arms(rows: list[dict], config: dict) -> dict[str, Any]:
    """For each active experiment: the arm the next reel should take (the one with
    the fewest reels so far), each arm's results, and a verdict once every arm has
    enough measured reels."""
    need = int(config.get("decide_after", 5))
    margin = float(config.get("win_margin", 1.15))
    out: dict[str, Any] = {"use": {}, "experiments": []}
    for exp in config.get("active") or []:
        name, arms = exp["name"], list((exp.get("arms") or {}).keys())
        if not arms:
            continue
        # The voice outweighs everything else (Kokoro cut views by 87%), so judge an
        # experiment on the voice most of its measured reels have, not a mix.
        voices = Counter(r.get("voice") for r in rows if r["ig_measured"] and (r.get("experiment") or {}).get(name))
        judged = voices.most_common(1)[0][0] if voices else None
        stats = []
        for arm in arms:
            members = [r for r in rows if (r.get("experiment") or {}).get(name) == arm]
            measured = [r for r in members if r["ig_measured"] and r.get("voice") == judged]
            stats.append({"arm": arm, "reels": len(members), "measured": len(measured),
                          "ig_views": _median(r["ig_views"] for r in measured),
                          "watched_pct": _median(r["watched_pct"] for r in measured)})
        pick = min(stats, key=lambda a: (a["reels"], arms.index(a["arm"])))
        out["use"][name] = pick["arm"]
        verdict = f"collecting: needs {need} measured reels per arm"
        if all(a["measured"] >= need for a in stats):
            ranked = sorted(stats, key=lambda a: a["ig_views"] or 0, reverse=True)
            best, second = ranked[0], ranked[1] if len(ranked) > 1 else None
            beats = second is None or (best["ig_views"] or 0) >= margin * (second["ig_views"] or 0)
            holds = all((best["watched_pct"] or 0) >= (a["watched_pct"] or 0) - 2 for a in stats)
            if beats and holds:
                verdict = f"DECIDED: {best['arm']} wins ({best['ig_views']} median views vs {second['ig_views'] if second else '-'})"
            elif all(a["measured"] >= 2 * need for a in stats):
                verdict = f"NO CLEAR WINNER after {2 * need} each: keep the simplest arm and move on"
            else:
                verdict = "no clear winner yet: keep collecting"
        out["experiments"].append({"name": name, "question": exp.get("question", ""), "arms": stats,
                                   "verdict": verdict, "judged_voice": judged or ""})
    return out


def next_text(plan: dict[str, Any], config: dict) -> str:
    lines = ["# Experiments: what the next reel takes", "",
             "Put this in plan.json: \"experiment\": " + json.dumps(plan["use"]), ""]
    for exp in plan["experiments"]:
        lines.append(f"## {exp['name']}: {exp['question']}")
        lines.append(f"Next reel: **{plan['use'][exp['name']]}** · {exp['verdict']}"
                     + (f" (judged on {exp['judged_voice']} reels only)" if exp.get("judged_voice") else ""))
        for a in exp["arms"]:
            how = ((next(e for e in config["active"] if e["name"] == exp["name"]).get("arms") or {}).get(a["arm"]) or "")
            lines.append(f"- {a['arm']}: {a['reels']} reels ({a['measured']} measured) · median views {a['ig_views']} · "
                         f"watched {a['watched_pct']}% — {how}")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"

