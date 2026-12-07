import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from clipper import reels
from clipper.config import Publish
from clipper.models import Clip
from clipper.quota import plan
from clipper.state import State

ROOT = Path(__file__).resolve().parent.parent


def test_words_follow_the_character_timings():
    alignment = {
        "characters": list("Hi you."),
        "character_start_times_seconds": [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6],
        "character_end_times_seconds": [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7],
    }
    assert reels.words(alignment) == [
        {"text": "Hi", "start": 0.0, "end": 0.2},
        {"text": "you.", "start": 0.3, "end": 0.7},
    ]


def test_every_saved_episode_plan_is_complete():
    folders = sorted((ROOT / "reels" / "episodes").iterdir())
    assert folders
    for folder in folders:
        p = reels.load_plan(folder)
        assert (folder / "voice.mp3").exists() and (folder / "alignment.json").exists()
        shots = set(p.get("footage", {})) | set(p.get("stills", {}))
        for scene in p["reel"]["scenes"]:
            if scene.get("broll"):
                assert scene["broll"]["src"] in shots, (folder.name, scene["broll"]["src"])
        assert p["rating"]["score"] >= 7 and len(p["sources"]) >= 2
        script = folder / "script.txt"
        assert not reels.claim_problems(p, script.read_text() if script.exists() else ""), folder.name
        assert not reels.idea_problems(p), folder.name


def test_metadata_is_english_then_arabic_and_fits():
    p = reels.load_plan(ROOT / "reels" / "episodes" / "002-chapter-1-money")
    meta = reels.metadata(p, ["GTA6"])
    assert meta["title"].startswith("Your GTA 6 money") and " | " in meta["title"]
    assert len(meta["title"]) <= 100
    assert "kick.com/affiwillcarry" in meta["description"]
    assert len(meta["caption"]) <= 2200
    assert reels.reel_clip(p, 31).id == "reel_002"


def _clip(cid, channel="maherco"):
    return Clip(id=cid, source="kick", title="", channel_slug=channel, channel_name=channel, category_slug="gta",
                category_name="GTA", views=10, likes=0, duration=30, created_at=datetime.now(timezone.utc), media_url="")


def test_reels_do_not_use_up_the_clip_slots(tmp_path):
    state = State(tmp_path / "published.json")
    now = datetime.now(timezone.utc)
    state.add(_clip("c1"), "p1", "t", when=now - timedelta(hours=1), via="buffer")
    reel = reels.reel_clip({"episode": 3, "title": {"en": "x"}}, 30)
    state.add(reel, "p2", "t", when=now, via="buffer", extra={"kind": "reel"})
    state.update(reel.id, instagram="i1", instagram_at=now.isoformat())
    assert [ch for _, ch in state.recent(now - timedelta(hours=24))] == ["maherco"]
    assert state.instagram_since(now - timedelta(hours=24)) == 0


def test_without_reserved_slots_featured_streamers_still_compete():
    pub = Publish(max_per_day=2, featured_per_day=0, min_gap_hours=6)
    now = datetime.now(timezone.utc)
    chosen, why = plan([_clip("a", "xqc"), _clip("b", "someone")], {"xqc", "maherco"}, pub, [], now)
    assert [c.id for c in chosen] == ["a", "b"] and why == "an open slot"


def test_sample_reel_json_is_valid():
    data = json.loads((ROOT / "reels" / "public" / "sample" / "reel.json").read_text())
    assert data["scenes"][0]["type"] == "hook"


def test_youtube_slots_follow_buffers_calendar_day(tmp_path):
    state = State(tmp_path / "published.json")
    utc = timezone.utc
    now = datetime(2026, 11, 21, 3, 0, tzinfo=utc)
    assert state.youtube_free_at(now, 2, "19:00") is None
    state.add(_clip("a"), "p1", "t", when=datetime(2026, 11, 20, 19, 21, tzinfo=utc), via="buffer")
    state.add(_clip("b"), "p2", "t", when=datetime(2026, 11, 20, 21, 21, tzinfo=utc), via="buffer")
    state.add(_clip("c"), "p3", "t", when=datetime(2026, 11, 20, 23, 0, tzinfo=utc), via="buffer",
              extra={"status": "error", "error": "The daily posting limit for this channel has been reached!"})
    state.add(_clip("d"), "p4", "t", when=datetime(2026, 11, 21, 1, 0, tzinfo=utc), via="buffer",
              extra={"status": "instagram_only"})
    # Buffer's day began at 19:00 UTC on the 20th and already has its 2 posts.
    assert state.youtube_free_at(now, 2, "19:00") == datetime(2026, 11, 21, 19, 2, tzinfo=utc)
    assert state.youtube_free_at(now, 3, "19:00") is None  # refused and Instagram-only posts don't count
    assert state.youtube_free_at(now, 0, "19:00") is None  # no limit on a paid plan
    # A new Buffer day starts at 19:00 on the 21st: both slots are free again.
    assert state.youtube_free_at(datetime(2026, 11, 21, 19, 30, tzinfo=utc), 2, "19:00") is None
    assert state.youtube_free_at(datetime(2026, 11, 21, 18, 59, tzinfo=utc), 2, "19:00") is not None


def test_manual_reels_are_kept_apart_and_merge(tmp_path):
    from clipper.statesync import merge_manual

    plan = {"episode": 101, "manual": True, "title": {"en": "x"}}
    assert reels.is_manual(plan) and reels.episode_id(plan) == "manual_101"
    path = tmp_path / "manual.json"
    reels.add_manual(path, {"id": "manual_101", "created_at": "2026-11-21T10:00:00+00:00"})
    reels.add_manual(path, {"id": "manual_102", "created_at": "2026-11-21T11:00:00+00:00"})
    assert list(reels.load_manual(path)["items"]) == ["manual_101", "manual_102"]
    # Two runs side by side each add their own reel: both survive the merge.
    theirs = {"items": {"manual_101": {"id": "manual_101", "created_at": "1"}, "manual_103": {"id": "manual_103", "created_at": "3"}}}
    ours = {"items": {"manual_101": {"id": "manual_101", "created_at": "1"}, "manual_104": {"id": "manual_104", "created_at": "4"}}}
    assert list(merge_manual(theirs, ours)["items"]) == ["manual_101", "manual_103", "manual_104"]


def test_kept_manual_reels_survive_an_older_copy():
    from clipper.statesync import merge_manual

    theirs = {"items": {"manual_101": {"id": "manual_101", "created_at": "1", "hosted_until": "", "kept": True, "video_url": "new"}}}
    ours = {"items": {"manual_101": {"id": "manual_101", "created_at": "1", "hosted_until": "2026-11-25T00:00:00+00:00", "video_url": "old"}}}
    merged = merge_manual(theirs, ours)["items"]["manual_101"]
    assert merged["kept"] and merged["hosted_until"] == "" and merged["video_url"] == "new"


def _hook_plan(episode=62, kicker="3 CAR TRICKS", series="DON'T MISS", **extra):
    return {"episode": episode, "title": {"en": "3 car tricks"}, **extra,
            "reel": {"series": series, "scenes": [{"type": "hook", "kicker": kicker, "title": ["3 CAR", "TRICKS"]}]}}


def test_a_never_explains_hook_needs_every_item_checked():
    script = "GTA 6 never explains these 3 car tricks. Number three: press Square."
    assert reels.hook_claims(_hook_plan(), script) == ["never explains"]
    assert "claim_check" in reels.claim_problems(_hook_plan(), script)[0]
    assert reels.claim_problems(_hook_plan(episode=61), script) == []  # made before the rule
    item = {"item": "Car scanner", "taught_in_game": True, "checked": "searched the story missions", "sources": ["u"]}
    taught = reels.claim_problems(_hook_plan(claim_check={"items": [item]}), script)
    assert len(taught) == 1 and "is taught in the game" in taught[0]
    item["taught_in_game"] = False
    assert reels.claim_problems(_hook_plan(claim_check={"items": [item]}), script) == []
    del item["sources"]
    assert "sources" in reels.claim_problems(_hook_plan(claim_check={"items": [item]}), script)[0]


def test_soft_hooks_pass_but_the_hidden_feature_label_is_a_claim():
    script = "3 car tricks most players skip in GTA 6. Number three: press Square."
    assert reels.claim_problems(_hook_plan(), script) == []
    assert reels.claim_problems(_hook_plan(series="HIDDEN FEATURE"), script)
    assert reels.hook_claims(_hook_plan(kicker="NOBODY TELLS YOU")) == ["nobody"]
    assert reels.claim_problems(_hook_plan(episode=143, manual=True, series="HIDDEN FEATURE"), script) == []


def test_an_idea_everyone_has_covered_is_not_made():
    rating = {"demand": 9, "edge": 5, "payoff": 8, "retention": 8, "visual": 8, "confidence": 8}
    plan_ = {"episode": 62, "rating": rating, "angle": "three car tricks from the usual guides"}
    problems = reels.idea_problems(plan_)
    assert len(problems) == 1 and problems[0].startswith("edge 5")  # scores 7.4, but adds nothing new
    rating["edge"] = 8
    assert reels.idea_problems(plan_) == []
    assert reels.rating_score(dict.fromkeys(rating, 8)) == 8.0
    assert reels.idea_problems({**plan_, "rating": dict.fromkeys(rating, 7)}) == []
    assert reels.idea_problems({**plan_, "rating": {**dict.fromkeys(rating, 7), "edge": 8, "demand": 4}})[0] \
        .startswith("score 6.8")
    assert reels.idea_problems({**plan_, "angle": ""})[0].startswith("angle")
    assert reels.idea_problems({"episode": 62, "rating": {"score": 9}})[0].startswith("the rating has no demand, edge")
    assert reels.idea_problems({"episode": 61, "rating": {"score": 9}}) == []
