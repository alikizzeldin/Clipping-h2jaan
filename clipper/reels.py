"""Motion-graphics reels (GTA 6 secrets, tips and news): build, render, publish.

An episode is a folder under reels/episodes/ (see reels/PLAYBOOK.md):

    plan.json        the script, its rating and sources, title, the shots to cut
                     from Kick clips, stills, music settings and the scene data
    voice.mp3        the narration (ElevenLabs)
    alignment.json   ElevenLabs' character timings for the narration

`build` downloads the Kick clips the plan names, cuts its shots to vertical,
composes the music, and writes the props Remotion renders (reels/src). The
same plan renders the same video on any machine, so the plan is all that is
kept in git. `publish` posts the video through Buffer (YouTube, then
Instagram) and records it in the publish history as a reel.
"""

from __future__ import annotations

import copy
import hashlib
import json
import logging
import os
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

from .download import DownloadError, download
from .models import Clip

log = logging.getLogger(__name__)

REELS = Path(__file__).resolve().parent.parent / "reels"
FPS = 30
MAX_TITLE = 100
SHARED_PREFIXES = ("sfx/", "brand/", "fonts/", "shared/")


class ReelError(RuntimeError):
    pass


def words(alignment: dict) -> list[dict]:
    """Word timings: from ElevenLabs' character timings, or given directly ({"words": [...]})."""
    if "words" in alignment:
        return [{"text": w["text"], "start": round(float(w["start"]), 3), "end": round(float(w["end"]), 3)}
                for w in alignment["words"]]
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    out: list[dict] = []
    cur, first, last = "", None, None
    for ch, a, b in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                out.append({"text": cur, "start": round(first, 3), "end": round(last, 3)})
            cur, first = "", None
            continue
        if first is None:
            first = a
        cur += ch
        last = b
    if cur:
        out.append({"text": cur, "start": round(first, 3), "end": round(last, 3)})
    # ElevenLabs v3 emotion tags ("[softly, nostalgic]") are directions, not words: never caption them.
    spoken, in_tag = [], False
    for w in out:
        if w["text"].startswith("["):
            in_tag = True
        if not in_tag:
            spoken.append(w)
        if w["text"].endswith("]"):
            in_tag = False
    return spoken


def load_plan(folder: Path) -> dict:
    path = folder / "plan.json"
    if not path.exists():
        raise ReelError(f"no plan.json in {folder}")
    plan = json.loads(path.read_text(encoding="utf-8"))
    for key in ("episode", "title", "reel"):
        if key not in plan:
            raise ReelError(f"plan.json has no {key!r}")
    return plan


def is_manual(plan: dict) -> bool:
    """A reel the owner posts by hand (TikTok, Facebook…): saved with its texts, not posted."""
    return bool(plan.get("manual"))


def episode_id(plan: dict) -> str:
    return f"{'manual' if is_manual(plan) else 'reel'}_{int(plan['episode']):03d}"


# A hook that says the game hides something or never teaches it is a claim viewers check.
# Reel 061 said "GTA 6 never explains these 3 car tricks"; a story mission teaches one of
# them, and the top comment said so. From these episodes on, such a hook (and every
# HIDDEN FEATURE reel, whose label makes the same claim) needs a claim_check in plan.json.
CHECKS_FROM = {"reel": 62, "manual": 144}
ABSOLUTE_CLAIM = re.compile(
    r"\bnever (?:explains?|tells?|shows?|teach(?:es)?|mentions?)\b"
    r"|\b(?:doesn'?t|does not|won'?t|will not) (?:tell|explain|show|teach)\b"
    r"|\bnobody\b|\bno[- ]one\b|\b99 ?%|\bonly 1 ?%"
    r"|\bhidden (?:features?|controls?|mechanics?|settings?|tricks?|options?|menus?)\b",
    re.I,
)
SOFT_HOOKS = '"easy to miss", "most players skip", "you probably missed", "the game barely mentions"'


def hook_claims(plan: dict, script: str = "") -> list[str]:
    """The hook's words that claim the game hides something or never teaches it."""
    hook = next((s for s in plan.get("reel", {}).get("scenes", []) if s.get("type") == "hook"), {})
    title = hook.get("title", [])
    texts = [
        str((plan.get("title") or {}).get("en", "")),
        re.split(r"(?<=[.!?…])\s", script.strip(), maxsplit=1)[0] if script.strip() else "",
        str(hook.get("kicker", "")),
        " ".join(title) if isinstance(title, list) else str(title),
        str(hook.get("stamp", "")),
    ]
    return sorted({m.group(0).lower() for t in texts for m in ABSOLUTE_CLAIM.finditer(t)})


def claim_problems(plan: dict, script: str = "") -> list[str]:
    """Why the hook's "the game never tells you" claim is not proven yet (empty: fine to make).

    claim_check: {"claim": "...", "items": [{"item": "...", "taught_in_game": false,
    "checked": "what was searched and found", "sources": ["url", ...]}, ...]}
    """
    kind = "manual" if is_manual(plan) else "reel"
    if int(plan.get("episode", 0)) < CHECKS_FROM[kind]:
        return []
    claims = hook_claims(plan, script)
    hidden_series = str(plan.get("reel", {}).get("series", "")).upper() == "HIDDEN FEATURE"
    if not claims and not hidden_series:
        return []
    said = f"the hook says {', '.join(repr(c) for c in claims)}" if claims else "the HIDDEN FEATURE label says it"
    check = plan.get("claim_check")
    if not isinstance(check, dict) or not check.get("items"):
        return [f"{said}: the game hides this or never teaches it. Check every item (is it taught in a mission, "
                f"tutorial, help prompt or loading tip?) and add claim_check to plan.json, or soften the hook "
                f"({SOFT_HOOKS}) and use another series (DON'T MISS)."]
    problems = []
    for item in check["items"]:
        name = item.get("item") or "an item"
        taught = item.get("taught_in_game")
        if taught is True:
            problems.append(f"{name} is taught in the game, so {said} is false: soften the hook ({SOFT_HOOKS}), "
                            f"use DON'T MISS instead of HIDDEN FEATURE, or drop the item.")
        elif taught is not False:
            problems.append(f"{name}: set taught_in_game to true or false after checking.")
        if len(str(item.get("checked", ""))) < 20 or not item.get("sources"):
            problems.append(f"{name}: say what you searched and found (checked) and list the sources.")
    return problems


# How an idea is rated (PLAYBOOK step 3). `edge` is what the reel gives that the top
# search results and reels on the topic don't. Coverage used to count as demand, so the
# most-covered topics scored best and reels like 061 (three car tricks every guide lists)
# got made. The owner's rule: be special sometimes, or at least redo something useful.
RATING_WEIGHTS = {"demand": 0.15, "edge": 0.25, "payoff": 0.20, "retention": 0.15, "visual": 0.10, "confidence": 0.15}
MIN_EDGE = 7
MIN_SCORE = 7.0


def rating_score(rating: dict) -> float:
    return round(sum(weight * float(rating[key]) for key, weight in RATING_WEIGHTS.items()), 1)


def idea_problems(plan: dict) -> list[str]:
    """Why the idea is not good enough to make (empty: fine). Episodes before CHECKS_FROM are exempt."""
    kind = "manual" if is_manual(plan) else "reel"
    if int(plan.get("episode", 0)) < CHECKS_FROM[kind]:
        return []
    rating = plan.get("rating") or {}
    missing = [key for key in RATING_WEIGHTS if not isinstance(rating.get(key), (int, float))]
    if missing:
        return [f"the rating has no {', '.join(missing)}: rate it with PLAYBOOK step 3."]
    problems = []
    if rating["edge"] < MIN_EDGE:
        problems.append(f"edge {rating['edge']}: the top results already say this. Find what they miss (a deeper "
                        f"step, the catch, numbers, a ranking, a myth busted, a new find) or pick another idea.")
    if rating["confidence"] < 7:
        problems.append(f"confidence {rating['confidence']}: two sources must agree on every claim.")
    if rating_score(rating) < MIN_SCORE:
        problems.append(f"score {rating_score(rating)} (needs {MIN_SCORE}).")
    if len(str(plan.get("angle") or "").strip()) < 25:
        problems.append("angle: say in one line what this reel gives that the top results and reels on the topic don't.")
    return problems


def cover(video: Path, dest: Path, at: float = 2.2) -> Path:
    """A still from the hook (big title on screen) to show on the dashboard."""
    _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(at), "-i", str(video), "-frames:v", "1",
          "-vf", "scale=540:-2", "-q:v", "3", str(dest)])
    return dest


def load_manual(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        data = {}
    return {"version": 1, "items": dict(data.get("items") or {})}


def add_manual(path: Path, record: dict) -> None:
    data = load_manual(path)
    data["items"][record["id"]] = record
    # Keep the last 200; the videos themselves are hosted for a few days.
    items = sorted(data["items"].items(), key=lambda kv: kv[1].get("created_at", ""))[-200:]
    data["items"] = dict(items)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def manual_record(plan: dict, meta: dict, video_url: str, cover_url: str, duration: float, hosted_until: str) -> dict:
    """Everything the owner needs to post a reel by hand, for the dashboard's Manual publish page."""
    hashtags = " ".join(["#" + t for t in meta["tags"]] + ["#shorts", "#gaming"])
    return {
        "id": episode_id(plan),
        "episode": int(plan["episode"]),
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "hosted_until": hosted_until,
        "series": plan["reel"].get("series", "SECRET FILE"),
        "kind": plan.get("kind", ""),
        "topic": plan.get("topic", ""),
        "rating": (plan.get("rating") or {}).get("score"),
        "title": meta["title"],
        "title_en": plan["title"]["en"],
        "title_ar": plan["title"].get("ar", ""),
        "caption": meta["caption"],
        "description": meta["description"],
        "hashtags": hashtags,
        "video_url": video_url,
        "cover_url": cover_url,
        "duration": round(duration, 1),
        "sources": plan.get("sources", []),
    }


def _run(cmd: list[str], cwd: Path | None = None) -> None:
    done = subprocess.run(cmd, capture_output=True, text=True, cwd=cwd)
    if done.returncode != 0:
        raise ReelError(f"{cmd[0]} failed: {(done.stderr or done.stdout).strip()[-600:]}")


def _size(path: Path) -> tuple[int, int]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout.strip()
    try:  # TS files can list the stream more than once
        w, h = (int(v) for v in out.splitlines()[0].split(",")[:2])
    except (ValueError, IndexError) as exc:
        raise ReelError(f"could not read the size of {path.name}") from exc
    return w, h


def source(url: str, cache: Path) -> Path:
    """A Kick clip (by its playlist URL), downloaded once and kept in `cache`."""
    name = hashlib.sha1(url.encode()).hexdigest()[:16]
    for found in cache.glob(f"{name}.*"):
        if found.stat().st_size:
            return found
    try:
        return download(url, cache, name)
    except DownloadError as exc:
        raise ReelError(f"could not download {url}: {exc}") from exc


def cut_shot(parts: list[dict], dest: Path, cache: Path, preset: str = "medium") -> Path:
    """Cut one shot (one or more pieces back to back) to 1080x1920.

    Each part: {"url", "start", "dur", "x", "slow"?}. "x" is the left edge of
    the vertical crop in a 1920x1080 frame (scaled for smaller sources).
    """
    pieces = []
    for i, part in enumerate(parts):
        src = source(part["url"], cache)
        w, h = _size(src)
        cw = round(h * 9 / 16 / 2) * 2
        x = round(float(part.get("x", (1920 - 608) / 2)) * w / 1920)
        x = max(0, min(w - cw, x))
        vf = (f"crop={cw}:{h}:{x}:0,scale=1080:1920:flags=lanczos,fps={FPS},"
              "unsharp=5:5:0.6,eq=contrast=1.06:saturation=1.1")
        slow = float(part.get("slow", 1))
        if slow != 1:
            vf += f",setpts={slow}*PTS"
        piece = dest.with_name(f"{dest.stem}.part{i}.mp4")
        _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(part["start"]), "-i", str(src), "-t", str(part["dur"]),
              "-an", "-vf", vf, "-r", str(FPS), "-c:v", "libx264", "-preset", preset, "-crf", "16", "-pix_fmt", "yuv420p", str(piece)])
        pieces.append(piece)
    if len(pieces) == 1:
        pieces[0].replace(dest)
    else:
        listing = dest.with_name(f"{dest.stem}.txt")
        listing.write_text("".join(f"file '{p.name}'\n" for p in pieces))
        _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing.name, "-c", "copy", dest.name],
             cwd=dest.parent)
        listing.unlink()
        for p in pieces:
            p.unlink()
    return dest


def cut_still(spec: dict, dest: Path, cache: Path) -> Path:
    """One frame of a clip, cropped (in 1920x1080 coordinates) and enlarged: e.g. an in-game menu as proof."""
    src = source(spec["url"], cache)
    w, _ = _size(src)
    k = w / 1920
    cw, ch, x, y = (round(v * k) for v in spec["crop"])
    _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(spec["at"]), "-i", str(src), "-frames:v", "1",
          "-vf", f"crop={cw}:{ch}:{x}:{y},scale={int(spec.get('width', 1040))}:-2:flags=lanczos,unsharp=5:5:0.8", str(dest)])
    return dest


def cut_media(spec: dict, dest: Path, cache: Path, preset: str = "medium") -> Path:
    """Old-game footage or a photo from the web, trimmed and cropped for a card on screen.

    spec: {"url", "crop": [w, h, x, y] in the source's own pixels, "width", and for
    video "start" and "dur"}. A dest ending in .mp4 is cut as silent video; anything
    else is saved as one still image.
    """
    src = source(spec["url"], cache)
    vf = []
    if spec.get("crop"):
        cw, ch, x, y = (int(v) for v in spec["crop"])
        vf.append(f"crop={cw}:{ch}:{x}:{y}")
    vf.append(f"scale={int(spec.get('width', 960))}:-2:flags=lanczos")
    if dest.suffix == ".mp4":
        vf.append(f"fps={FPS}")
        _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(spec.get("start", 0)), "-i", str(src),
              "-t", str(spec["dur"]), "-vf", ",".join(vf), "-an", "-c:v", "libx264", "-preset", preset, "-crf", "18",
              "-pix_fmt", "yuv420p", str(dest)])
    else:
        _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-frames:v", "1",
              "-vf", ",".join(vf + ["unsharp=5:5:0.5"]), str(dest)])
    return dest


def _loudnorm(src: Path, dest: Path, target: float) -> None:
    _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-af",
          f"loudnorm=I={target}:TP=-1.5:LRA=11,aresample=44100", "-ar", "44100", str(dest)])


def build(folder: Path, cache: Path, preset: str = "medium") -> Path:
    """Prepare everything Remotion needs for an episode; returns the props file."""
    folder = folder.resolve()
    plan = load_plan(folder)
    eid = episode_id(plan)
    stage = REELS / "public" / "ep" / eid
    shutil.rmtree(stage, ignore_errors=True)
    stage.mkdir(parents=True)
    cache.mkdir(parents=True, exist_ok=True)

    for name, spec in (plan.get("footage") or {}).items():
        log.info("cutting shot %s", name)
        cut_shot(spec["parts"], stage / f"{name}.mp4", cache, preset)
    for name, spec in (plan.get("stills") or {}).items():
        cut_still(spec, stage / name, cache)
    for name, spec in (plan.get("media") or {}).items():
        log.info("preparing %s", name)
        cut_media(spec, stage / name, cache, preset)
    for extra in folder.glob("*.png"):
        shutil.copy(extra, stage / extra.name)

    _loudnorm(folder / "voice.mp3", stage / "voice.wav", -15)
    alignment = json.loads((folder / "alignment.json").read_text())
    said = words(alignment)
    reel = copy.deepcopy(plan["reel"])
    duration = float(reel.get("duration") or round(said[-1]["end"] + 1.4, 2))

    music = {"style": "mystery", "bpm": 100, "seed": 7, "drop": 3, "break": 15, "back": 16.3, "outro": duration - 4}
    music.update(plan.get("music") or {})
    raw = stage / "music.raw.wav"
    _run(["python3", str(REELS / "tools" / "music.py"), str(raw), "--length", str(duration), "--drop", str(music["drop"]),
          "--break", str(music["break"]), "--back", str(music["back"]), "--outro", str(music["outro"]),
          "--style", music["style"], "--bpm", str(music["bpm"]), "--seed", str(music["seed"])])
    _loudnorm(raw, stage / "music.wav", -16)
    raw.unlink()

    def local(src: str) -> str:
        if src.startswith(SHARED_PREFIXES):
            return src
        if (stage / f"{src}.mp4").exists():
            return f"ep/{eid}/{src}.mp4"
        if (stage / src).exists():
            return f"ep/{eid}/{src}"
        raise ReelError(f"the plan uses {src!r}, which is neither a shot, a still nor a shared file")

    for scene in reel["scenes"]:
        if scene.get("broll"):
            scene["broll"]["src"] = local(scene["broll"]["src"])
        if scene.get("proof"):
            scene["proof"]["src"] = local(scene["proof"]["src"])
        if isinstance(scene.get("shot"), str):
            scene["shot"] = local(scene["shot"])
        if isinstance(scene.get("image"), str):
            scene["image"] = local(scene["image"])
        if scene.get("type") == "photos":
            for item in scene.get("photos") or []:
                item["src"] = local(item["src"])
        if isinstance(scene.get("app"), dict) and scene["app"].get("src"):
            scene["app"]["src"] = local(scene["app"]["src"])
        for era in scene.get("eras") or []:
            for item in [*(era.get("media") or []), *(era.get("photos") or [])]:
                item["src"] = local(item["src"])
    for fx in reel.get("sfx", []):
        if not fx["src"].startswith(SHARED_PREFIXES):
            fx["src"] = f"sfx/{fx['src']}"
    reel.update({
        "series": reel.get("series", "SECRET FILE"), "episode": int(plan["episode"]), "duration": duration,
        "voice": f"ep/{eid}/voice.wav", "music": f"ep/{eid}/music.wav", "words": said,
    })
    props = stage / "reel.json"
    props.write_text(json.dumps(reel, ensure_ascii=False, indent=1), encoding="utf-8")
    return props


def _browser_args() -> list[str]:
    chrome = os.environ.get("REMOTION_BROWSER", "")
    return [f"--browser-executable={chrome}"] if chrome else []


def render(props: Path, out: Path, concurrency: int | None = None) -> Path:
    """Render the reel and set its loudness for Shorts and Reels (-14 LUFS)."""
    out.parent.mkdir(parents=True, exist_ok=True)
    raw = out.with_name(out.stem + ".raw.mp4")
    cmd = ["npx", "remotion", "render", "src/index.ts", "Reel", str(raw.resolve()), f"--props={props.resolve()}",
           "--log=error", *_browser_args()]
    if concurrency:
        cmd.append(f"--concurrency={concurrency}")
    _run(cmd, cwd=REELS)
    _run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(raw), "-c:v", "copy", "-af",
          "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)])
    raw.unlink()
    return out


def stills(props: Path, frames: list[int], sheet: Path) -> Path:
    """Render single frames and tile them into one image, to check the layout."""
    from PIL import Image

    sheet.parent.mkdir(parents=True, exist_ok=True)
    tiles = []
    for f in frames:
        png = sheet.with_name(f"{sheet.stem}-{f}.png")
        _run(["npx", "remotion", "still", "src/index.ts", "Reel", str(png.resolve()), f"--frame={f}",
              f"--props={props.resolve()}", "--log=error", *_browser_args()], cwd=REELS)
        tiles.append(Image.open(png).convert("RGB").resize((360, 640)))
        png.unlink()
    cols = min(6, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    board = Image.new("RGB", (360 * cols, 640 * rows))
    for i, tile in enumerate(tiles):
        board.paste(tile, ((i % cols) * 360, (i // cols) * 640))
    board.save(sheet, quality=88)
    return sheet


def _fit(text: str, limit: int) -> str:
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def metadata(plan: dict, keywords: list[str]) -> dict:
    """Title (English | Arabic), description and Instagram caption for a reel."""
    en, ar = plan["title"]["en"].strip(), plan["title"].get("ar", "").strip()
    title = f"{en} | {ar}" if ar else en
    if len(title) > MAX_TITLE and ar:
        title = f"{_fit(en, MAX_TITLE - len(ar) - 3)} | {ar}"
    title = _fit(title, MAX_TITLE)
    if len(title) + len(" #shorts") <= MAX_TITLE:
        title += " #shorts"
    tags = list(dict.fromkeys(["#" + re.sub(r"[^\w]", "", k) for k in [*plan.get("keywords", []), *keywords] if k]))[:10]
    credits = sorted({part["channel"] for shot in (plan.get("footage") or {}).values()
                      for part in shot["parts"] if part.get("channel")})
    lines = [plan.get("summary", en), ""]
    if plan.get("summary_ar"):
        lines += [plan["summary_ar"], ""]
    if credits:
        lines.append("Gameplay footage: " + ", ".join(f"kick.com/{c}" for c in credits))
    media_credits = list(dict.fromkeys(spec["credit"] for spec in (plan.get("media") or {}).values() if spec.get("credit")))
    if media_credits:
        lines.append("Also shown: " + "; ".join(media_credits))
    if plan.get("sources"):
        lines.append("Checked against: " + ", ".join(re.sub(r"^https?://(www\.)?", "", s).split("/")[0] for s in plan["sources"][:4]))
    lines += ["", "New GTA 6 secret every day. Follow for more!", "", " ".join(tags + ["#shorts"])]
    description = "\n".join(lines)[:4900]
    # Optional lines right under the title (e.g. "Save this for later 📌" and a question for the comments).
    extra = [str(line) for line in plan.get("caption_lines") or [] if str(line).strip()]
    caption = "\n".join([f"{en} | {ar}" if ar else en, *extra, "", plan.get("summary", ""), "",
                         "Follow for a new GTA 6 secret every day 🔥", "", " ".join(tags)])[:2200]
    return {"title": title, "description": description, "caption": caption, "tags": [t.lstrip("#") for t in tags],
            "clean_title": en, "hook": "reel"}


def reel_clip(plan: dict, duration: float) -> Clip:
    """The publish history stores posts as clips; a reel is recorded as one of the channel's own."""
    return Clip(id=episode_id(plan), source="reel", title=plan["title"]["en"], channel_slug="gta6fied",
                channel_name="GTA6Fied", category_slug="grand-theft-auto-vi", category_name="GTA 6", views=0, likes=0,
                duration=duration, created_at=datetime.now(timezone.utc), media_url="", origin="reel")
