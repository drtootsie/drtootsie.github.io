#!/usr/bin/env python3
"""
Automated public AI-DLC Game Studio progress sync for pepperpancoast.com.
Fetches sanitized feature roadmaps, issues, feature-level commit summaries,
.aidlc/ spec units, and CI build health via the public GitHub REST API.
Strictly excludes source code, file paths, commit hashes, PII, and time-of-day timestamps.
"""

import base64
import json
import os
import re
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_PATHS = [
    ROOT_DIR / "src" / "data" / "aidlc_progress.json",
    ROOT_DIR / "public" / "data" / "aidlc_progress.json",
]

GAMES = [
    {
        "slug": "lane-nexus-godot",
        "name": "Lane Nexus",
        "genre": "3-Lane MOBA",
        "inspiration": "League of Legends × Dota 2",
        "tagline": "Gamepad-first 3-lane MOBA in Godot 4 with jungle buffs, brush stealth, runes, and super minions.",
        "accent": "#005A9C",
        "repo": "drtootsie/lane-nexus-godot",
    },
    {
        "slug": "blitz-godot",
        "name": "Blitz Roguelite",
        "genre": "Arcade Football Roguelite",
        "inspiration": "Tape to Tape × NFL Blitz / NFL Street",
        "tagline": "5v5 no-penalty arcade football roguelite in Godot 4 with draftable relics, turbo meters, and couch co-op.",
        "accent": "#B45309",
        "repo": "drtootsie/blitz-godot",
    },
    {
        "slug": "jam-godot",
        "name": "Jam Roguelite",
        "genre": "Arcade Basketball Roguelite",
        "inspiration": "Tape to Tape × NBA Jam",
        "tagline": "2v2/3v3 high-flying basketball roguelite in Godot 4 with On-Fire streaks, shatterable backboards, and relics.",
        "accent": "#C2410C",
        "repo": "drtootsie/jam-godot",
    },
    {
        "slug": "strikers-godot",
        "name": "Strikers Roguelite",
        "genre": "Arcade Soccer Roguelite",
        "inspiration": "Tape to Tape × Mario Strikers",
        "tagline": "3v3 electrified cage soccer roguelite in Godot 4 with ricochet walls, Mega-Strikes, and power-up crates.",
        "accent": "#047857",
        "repo": "drtootsie/strikers-godot",
    },
    {
        "slug": "mall-outbreak-godot",
        "name": "Mall Outbreak",
        "genre": "72-Hour Mall Survival",
        "inspiration": "Dead Rising",
        "tagline": "Countdown survival sandbox in Godot 4 with combo weapon crafting, survivor escorts, and psychopath bosses.",
        "accent": "#991B1B",
        "repo": "drtootsie/mall-outbreak-godot",
    },
    {
        "slug": "populous-godot",
        "name": "Populous Redux",
        "genre": "Terrain & Disaster God-Game",
        "inspiration": "Populous",
        "tagline": "Stick-driven terrain sculpting in Godot 4 with mana-fueled miracles and rival tribe conversions.",
        "accent": "#0F766E",
        "repo": "drtootsie/populous-godot",
    },
    {
        "slug": "black-and-white-godot",
        "name": "Black & White Redux",
        "genre": "Creature & Alignment God-Game",
        "inspiration": "Black & White",
        "tagline": "Trainable AI creature companion in Godot 4 with moral alignment shifts and gesture-miracle casting.",
        "accent": "#4338CA",
        "repo": "drtootsie/black-and-white-godot",
    },
    {
        "slug": "chamberborn-godot",
        "name": "Chamberborn",
        "genre": "Twin-Stick Bullet-Hell Roguelite",
        "inspiration": "Enter the Gungeon × Hades",
        "tagline": "Gamepad-first twin-stick bullet-hell roguelite in Godot 4 with active reloads, patron boons, and keepsakes.",
        "accent": "#B91C1C",
        "repo": "drtootsie/chamberborn-godot",
    },
]


def gh_get(url):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "pepperpancoast-aidlc-sync",
    }
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            return None
        raise


def clean_markdown(text):
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"\*(.+?)\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    return re.sub(r"\s+", " ", text).strip()


def parse_roadmap_text(content):
    if not content:
        return {"shipped": [], "queued": [], "total": 0, "shipped_count": 0, "queued_count": 0, "completion_pct": 0}

    shipped = []
    queued = []
    current_section = "Core Features"

    for raw_line in content.splitlines():
        line = raw_line.strip()
        if line.startswith("## ") or line.startswith("### "):
            heading = clean_markdown(line.lstrip("#").strip())
            if heading.lower() not in ("implemented", "next up (in progress / planned)"):
                current_section = re.sub(r"^\d+\.\s*", "", heading)
            continue

        match = re.match(r"^- \[(x|X| )\]\s+(.+)$", line)
        if not match:
            continue
        is_done = match.group(1).lower() == "x"
        body = match.group(2).strip()

        title_match = re.match(r"^\*\*(.+?)\*\*:?\s*(.*)$", body)
        if title_match:
            title = clean_markdown(title_match.group(1).rstrip(":"))
            detail = clean_markdown(title_match.group(2).lstrip(": "))
        else:
            parts = body.split(":", 1)
            title = clean_markdown(parts[0])
            detail = clean_markdown(parts[1]) if len(parts) > 1 else ""

        item = {"title": title, "detail": detail, "category": current_section}
        if is_done:
            shipped.append(item)
        else:
            queued.append(item)

    total = len(shipped) + len(queued)
    pct = round((len(shipped) / total) * 100) if total else 0
    return {
        "shipped": shipped,
        "queued": queued,
        "total": total,
        "shipped_count": len(shipped),
        "queued_count": len(queued),
        "completion_pct": pct,
    }


def fetch_roadmap(repo):
    data = gh_get(f"https://api.github.com/repos/{repo}/contents/ROADMAP.md")
    if not data or "content" not in data:
        return parse_roadmap_text("")
    decoded = base64.b64decode(data["content"]).decode("utf-8")
    return parse_roadmap_text(decoded)


def fetch_issues(repo):
    raw = gh_get(f"https://api.github.com/repos/{repo}/issues?state=all&per_page=100")
    if not raw:
        return []
    issues = []
    for item in raw:
        if "pull_request" in item:
            continue
        labels = [lbl.get("name", "") for lbl in item.get("labels", [])]
        state = (item.get("state") or "open").upper()
        if state == "CLOSED":
            stage = "shipped"
        elif "aidlc:active" in labels:
            stage = "active"
        else:
            stage = "idea"
        issues.append({
            "number": item.get("number"),
            "title": clean_markdown(item.get("title", "")),
            "state": state,
            "stage": stage,
            "created_date": (item.get("created_at") or "")[:10],
            "closed_date": (item.get("closed_at") or "")[:10] or None,
        })
    issues.sort(key=lambda x: (x["state"] != "OPEN", x["number"] or 0))
    return issues


def classify_commit(subject):
    low = subject.lower()
    if any(k in low for k in ("remove", "drop ", "deprecate", "close ", "strip ")):
        return "Removed"
    if low.startswith(("feat", "add ", "scaffold", "initial")):
        return "Added"
    if low.startswith(("fix", "hotfix")):
        return "Fixed"
    if low.startswith(("ci", "build")):
        return "Platform & CI"
    if low.startswith(("docs", "chore", "refactor", "style")):
        return "Updated"
    return "Added"


def format_commit_summary(subject):
    cleaned = re.sub(r"^[a-zA-Z]+(?:\([^)]+\))?:\s*", "", subject).strip()
    cleaned = clean_markdown(cleaned)
    if cleaned:
        cleaned = cleaned[0].upper() + cleaned[1:]
    return cleaned


def fetch_changelog(repo):
    raw = gh_get(f"https://api.github.com/repos/{repo}/commits?per_page=25")
    if not raw:
        return []
    entries = []
    for item in raw:
        commit_obj = item.get("commit") or {}
        message = (commit_obj.get("message") or "").splitlines()[0]
        if message.startswith("Merge "):
            continue
        commit_date = ((commit_obj.get("author") or {}).get("date") or "")[:10]
        summary = format_commit_summary(message)
        if not summary:
            continue
        entries.append({
            "date": commit_date,
            "change_type": classify_commit(message),
            "summary": summary,
        })
    return entries


def fetch_aidlc_units(repo):
    raw = gh_get(f"https://api.github.com/repos/{repo}/contents/.aidlc")
    if not raw or not isinstance(raw, list):
        return []
    units = []
    for entry in raw:
        if entry.get("type") != "dir":
            continue
        slug = entry.get("name", "")
        sub_raw = gh_get(f"https://api.github.com/repos/{repo}/contents/.aidlc/{slug}")
        sub_names = {s.get("name") for s in (sub_raw or []) if isinstance(s, dict)}
        phase = "Operations" if "operations" in sub_names else ("Construction" if "construction" in sub_names else "Inception")
        units.append({
            "slug": slug,
            "title": slug.replace("-", " ").title(),
            "phase": phase,
        })
    return units


def fetch_builds(repo):
    raw = gh_get(f"https://api.github.com/repos/{repo}/actions/runs?per_page=1")
    runs = (raw or {}).get("workflow_runs", [])
    if not runs:
        return {"status": "unknown", "date": None, "targets": []}
    run = runs[0]
    run_id = run["id"]
    jobs_raw = gh_get(f"https://api.github.com/repos/{repo}/actions/runs/{run_id}/jobs")
    label_map = {
        "build-linux": "Linux x64",
        "build-linux-arm64": "ARM64 Handheld",
        "build-windows": "Windows x64",
        "build-xbox-uwp": "Xbox UWP (.appx)",
    }
    targets = []
    for job in (jobs_raw or {}).get("jobs", []):
        name = job.get("name", "")
        targets.append({
            "id": name,
            "label": label_map.get(name, name),
            "status": job.get("status", "unknown"),
            "conclusion": job.get("conclusion") or "in_progress",
        })
    return {
        "status": run.get("conclusion") or run.get("status") or "unknown",
        "date": (run.get("created_at") or "")[:10] or None,
        "targets": targets,
    }


def main():
    apps = []
    total_shipped = 0
    total_queued = 0
    total_open_issues = 0
    total_closed_issues = 0

    for meta in GAMES:
        repo = meta["repo"]
        roadmap = fetch_roadmap(repo)
        issues = fetch_issues(repo)
        changelog = fetch_changelog(repo)
        ai_dlc_units = fetch_aidlc_units(repo)
        builds = fetch_builds(repo)

        open_issues = [i for i in issues if i["state"] == "OPEN"]
        closed_issues = [i for i in issues if i["state"] == "CLOSED"]

        # Combine ROADMAP.md shipped items with remaining open GitHub issues
        # so 100% is never reported while open feature/ship issues remain.
        effective_total = roadmap["shipped_count"] + roadmap["queued_count"] + len(open_issues)
        ship_readiness_pct = (
            round((roadmap["shipped_count"] / effective_total) * 100)
            if effective_total
            else roadmap["completion_pct"]
        )
        roadmap["roadmap_only_pct"] = roadmap["completion_pct"]
        roadmap["completion_pct"] = ship_readiness_pct

        total_shipped += roadmap["shipped_count"]
        total_queued += roadmap["queued_count"]
        total_open_issues += len(open_issues)
        total_closed_issues += len(closed_issues)

        apps.append({
            **meta,
            "repo_url": f"https://github.com/{repo}",
            "input_mode": "100% Gamepad-First (SDL_GameController)",
            "roadmap": roadmap,
            "ship_readiness_pct": ship_readiness_pct,
            "issues": issues,
            "open_issues_count": len(open_issues),
            "closed_issues_count": len(closed_issues),
            "changelog": changelog,
            "ai_dlc_units": ai_dlc_units,
            "builds": builds,
        })

    payload = {
        "generated_date": date.today().isoformat(),
        "summary": {
            "total_games": len(apps),
            "total_features_shipped": total_shipped,
            "total_features_queued": total_queued,
            "total_open_issues": total_open_issues,
            "total_closed_issues": total_closed_issues,
        },
        "apps": apps,
    }

    for out_path in OUT_PATHS:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()
