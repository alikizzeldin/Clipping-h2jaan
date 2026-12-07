import json

from clipper import insights


def episode(root, number, slug, *, script="GTA 6 hid a UFO.\nFollow.", series="SECRET FILE", duration=27.0,
            timing=None, voice=None, experiment=None):
    folder = root / f"{number:03d}-{slug}"
    folder.mkdir(parents=True)
    plan = {"episode": number, "kind": "secret", "reel": {"series": series, "duration": duration, "style": "look"}}
    if experiment:
        plan["experiment"] = experiment
    (folder / "plan.json").write_text(json.dumps(plan))
    (folder / "script.txt").write_text(script)
    if timing is not None:
        (folder / "alignment.json").write_text(json.dumps(timing))
    if voice:
        (folder / "voice.json").write_text(json.dumps({"engine": voice}))
    return folder


def entry(number, ig_post, posted="2026-12-01T09:00:00+00:00", **extra):
    return {"kind": "reel", "episode": number, "instagram": ig_post, "instagram_at": posted, "uploaded_at": posted,
            "title": f"reel {number}", **extra}


def test_instagram_numbers_land_on_the_right_reel():
    published = {"reel_001": entry(1, "ig1"), "reel_002": entry(2, "ig2")}
    numbers = {"ig2": {"metrics": {"views": 1400, "reach": 1200, "reactions": 30, "shares": 7, "saves": 12,
                                   "averageTimeWatched": 10.5}, "link": "https://instagram.com/reel/x", "updated_at": "t"},
               "other": {"metrics": {"views": 5}, "link": "", "updated_at": "t"}}
    assert insights.apply_instagram(published, numbers) == 1
    assert "ig" not in published["reel_001"]
    assert published["reel_002"]["ig"] == {"views": 1400, "reach": 1200, "likes": 30, "shares": 7, "saves": 12,
                                           "avg_watch": 10.5, "at": "t"}
    assert published["reel_002"]["instagram_link"] == "https://instagram.com/reel/x"


def test_rows_know_the_narrator_and_the_share_watched(tmp_path):
    episode(tmp_path, 1, "a", timing={"characters": ["G"]})
    episode(tmp_path, 2, "b", timing={"words": [{"text": "GTA"}]})
    episode(tmp_path, 3, "c", timing={"words": []}, voice="elevenlabs")  # voice.json wins
    published = {
        "reel_001": entry(1, "ig1", ig={"views": 1500, "avg_watch": 13.5, "likes": 10, "shares": 5}),
        "reel_002": entry(2, "ig2", ig={"views": 200, "avg_watch": 6.75}),
        "reel_003": entry(3, "ig3"),
    }
    rows = {r["episode"]: r for r in insights.reel_rows(published, tmp_path)}
    assert [rows[n]["voice"] for n in (1, 2, 3)] == ["elevenlabs", "kokoro", "elevenlabs"]
    assert rows[1]["watched_pct"] == 50 and rows[2]["watched_pct"] == 25
    assert rows[1]["actions_per_k"] == 10.0
    assert rows[3]["ig_measured"] is False and rows[3]["ig_views"] is None  # not measured is not zero
    assert rows[1]["hook"] == "GTA 6 hid a UFO." and rows[1]["hook_shape"] == "hidden"


def test_report_compares_groups_and_skips_unmeasured(tmp_path):
    published = {}
    for n in range(1, 9):
        voice = "elevenlabs" if n <= 4 else "kokoro"
        episode(tmp_path, n, f"e{n}", voice=voice)
        published[f"reel_{n:03d}"] = entry(n, f"ig{n}", ig={"views": 1400 if voice == "elevenlabs" else 180, "avg_watch": 9})
    episode(tmp_path, 9, "late", voice="kokoro")
    published["reel_009"] = entry(9, "ig9")  # posted, not measured yet
    data, text = insights.build_report(published, tmp_path)
    voices = {g["group"]: g for g in data["by"]["voice"]}
    assert voices["elevenlabs"]["median"] == 1400 and voices["kokoro"]["median"] == 180
    assert voices["kokoro"]["reels"] == 4  # the unmeasured reel does not count as zero views
    assert "## Narrator: median Instagram views" in text


def test_hook_shapes():
    assert insights.hook_shape("Never take Tyrone's cut bag in GTA 6.") == "warning"
    assert insights.hook_shape("BREAKING: Rockstar just patched GTA 6 again.") == "news"
    assert insights.hook_shape("One GTA 6 palm tree pays $25,000.") == "money"
    assert insights.hook_shape("Rockstar hid the Ninja Turtles in GTA 6.") == "hidden"
    assert insights.hook_shape("Steal a passenger jet.") == "other"


def _rows_for(arms_views):
    rows = []
    n = 0
    for arm, views in arms_views:
        for v in views:
            n += 1
            rows.append({"experiment": {"ending": arm}, "ig_measured": v is not None, "ig_views": v,
                         "watched_pct": 40 if v else None})
    return rows


CONFIG = {"decide_after": 3, "win_margin": 1.15,
          "active": [{"name": "ending", "question": "?", "arms": {"follow": "a", "question": "b", "loop": "c"}}]}


def test_next_arm_is_the_one_with_fewest_reels():
    plan = insights.next_arms(_rows_for([("follow", [100, 100]), ("question", [100]), ("loop", [100, 100])]), CONFIG)
    assert plan["use"] == {"ending": "question"}
    assert plan["experiments"][0]["verdict"].startswith("collecting")


def test_a_clear_winner_is_called_only_with_enough_measured_reels():
    rows = _rows_for([("follow", [1000, 1100, 1200]), ("question", [1500, 1600, 1700]), ("loop", [900, 1000, None])])
    assert insights.next_arms(rows, CONFIG)["experiments"][0]["verdict"].startswith("collecting")
    rows = _rows_for([("follow", [1000, 1100, 1200]), ("question", [1500, 1600, 1700]), ("loop", [900, 1000, 950])])
    verdict = insights.next_arms(rows, CONFIG)["experiments"][0]["verdict"]
    assert verdict.startswith("DECIDED: question")


def test_a_small_lead_is_not_a_win():
    rows = _rows_for([("follow", [1000, 1100, 1200]), ("question", [1100, 1150, 1250]), ("loop", [900, 1000, 950])])
    assert "no clear winner" in insights.next_arms(rows, CONFIG)["experiments"][0]["verdict"]


def test_originality_uses_edge_then_fresh():
    assert insights.novelty({"edge": 9, "fresh": 3}) == "special (9–10)"
    assert insights.novelty({"fresh": 7}) == "useful (7–8)"
    assert insights.novelty({"edge": 5}) == "common (≤6)"
    assert insights.novelty(None) == ""


def test_an_experiment_is_judged_on_one_voice():
    rows = _rows_for([("follow", [1000, 1100, 1200]), ("question", [1500, 1600, 1700]), ("loop", [900, 1000, 950])])
    for r in rows:
        r["voice"] = "elevenlabs"
    trial = [{"experiment": {"ending": "follow"}, "ig_measured": True, "ig_views": 5000, "watched_pct": 60,
              "voice": "chatterbox"}]
    exp = insights.next_arms(rows + trial, CONFIG)["experiments"][0]
    assert exp["verdict"].startswith("DECIDED: question") and exp["judged_voice"] == "elevenlabs"
    assert exp["arms"][0]["reels"] == 4 and exp["arms"][0]["measured"] == 3  # the trial reel counts, isn't judged
