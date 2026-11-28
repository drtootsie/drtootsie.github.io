import json
import sys
import tempfile
import types
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))


def _install_stdlib_bs4_fallback_if_needed():
    """Allow offline regression execution on minimal hosts without pip packages.
    In GitHub Actions CI, real `requests` and `beautifulsoup4` are installed and used."""
    if "requests" not in sys.modules:
        try:
            import requests  # noqa: F401
        except ModuleNotFoundError:
            req_mod = types.ModuleType("requests")
            req_mod.get = None
            sys.modules["requests"] = req_mod

    try:
        import bs4  # noqa: F401
        return
    except ModuleNotFoundError:
        pass

    class _Node:
        def __init__(self, tag):
            self.tag = tag
            self.children = []
            self.text_parts = []

        @property
        def string(self):
            return "".join(self.text_parts) if self.text_parts else None

        def get_text(self, strip=False):
            parts = list(self.text_parts)
            for child in self.children:
                parts.append(child.get_text(strip=False))
            out = "".join(parts)
            return out.strip() if strip else out

        def find_all(self, tag_name):
            found = []
            for child in self.children:
                if child.tag == tag_name:
                    found.append(child)
                found.extend(child.find_all(tag_name))
            return found

    class _MiniParser(HTMLParser):
        def __init__(self):
            super().__init__()
            self.root = _Node("document")
            self.stack = [self.root]

        def handle_starttag(self, tag, attrs):
            node = _Node(tag.lower())
            self.stack[-1].children.append(node)
            self.stack.append(node)

        def handle_endtag(self, tag):
            if len(self.stack) > 1:
                self.stack.pop()

        def handle_data(self, data):
            self.stack[-1].text_parts.append(data)

    class _MiniSoup:
        def __init__(self, markup, parser="html.parser"):
            text = markup.decode("utf-8", errors="ignore") if isinstance(markup, bytes) else str(markup)
            p = _MiniParser()
            p.feed(text)
            self._root = p.root

        def find_all(self, tag_name):
            return self._root.find_all(tag_name.lower())

    bs4_mod = types.ModuleType("bs4")
    bs4_mod.BeautifulSoup = _MiniSoup
    sys.modules["bs4"] = bs4_mod


_install_stdlib_bs4_fallback_if_needed()
import sync_track_stats  # noqa: E402


class FakeResponse:
    def __init__(self, html: str, status_code: int = 200):
        self.content = html.encode("utf-8")
        self.status_code = status_code

    def raise_for_status(self):
        if self.status_code >= 400:
            raise RuntimeError(f"HTTP {self.status_code}")


class TestSyncTrackStats(unittest.TestCase):
    def test_parses_window_initial_state_deduplicates_and_caps_at_15(self):
        existing = {
            "recent_performances": [
                {
                    "athlete": f"Athlete {i}",
                    "grade": "11",
                    "event": "1600m",
                    "mark": f"4:{10 + i:02d}",
                    "meet": "Existing Meet",
                    "date": "May 01, 2026",
                    "rank": str(i + 1),
                }
                for i in range(15)
            ],
            "full_meet_archive": {},
            "meet_schedule": [],
            "championships": [],
        }

        state_blob = json.dumps({
            "team": {
                "results": [
                    {
                        "athleteName": "Athlete 0",
                        "grade": 11,
                        "eventName": "1600m",
                        "mark": "4:10",
                        "meetName": "Existing Meet",
                        "date": "May 01, 2026",
                        "place": "1",
                    },
                    {
                        "athleteName": "New Quaker Runner",
                        "grade": 12,
                        "eventName": "5000m",
                        "mark": "15:42.10",
                        "meetName": "RI State Meet",
                        "date": "Nov 02, 2026",
                        "place": "2",
                    },
                ]
            }
        })
        html = f"<html><body><script>window.initialState = {state_blob};</script></body></html>"

        with tempfile.TemporaryDirectory() as tmpdir:
            stats_file = Path(tmpdir) / "track_stats.json"
            stats_file.write_text(json.dumps(existing), encoding="utf-8")
            with mock.patch.object(sync_track_stats, "JSON_FILE_PATH", str(stats_file)), \
                 mock.patch.object(sync_track_stats.requests, "get", return_value=FakeResponse(html)):
                sync_track_stats.fetch_latest_results()

            updated = json.loads(stats_file.read_text(encoding="utf-8"))
            self.assertEqual(len(updated["recent_performances"]), 15)
            self.assertEqual(updated["recent_performances"][0]["athlete"], "New Quaker Runner")
            self.assertEqual(updated["recent_performances"][0]["mark"], "15:42.10")
            athlete0_matches = [
                p for p in updated["recent_performances"]
                if p["athlete"] == "Athlete 0" and p["mark"] == "4:10"
            ]
            self.assertEqual(len(athlete0_matches), 1)

    def test_falls_back_to_html_table_scraping_when_initial_state_missing(self):
        html = """
        <html><body>
          <table>
            <tr><th>Athlete</th><th>Event</th><th>Mark</th><th>Meet</th><th>Rank</th></tr>
            <tr><td>Jane Doe</td><td>800m</td><td>2:18.50</td><td>Dual Meet</td><td>1</td></tr>
          </table>
        </body></html>
        """
        with tempfile.TemporaryDirectory() as tmpdir:
            stats_file = Path(tmpdir) / "track_stats.json"
            with mock.patch.object(sync_track_stats, "JSON_FILE_PATH", str(stats_file)), \
                 mock.patch.object(sync_track_stats.requests, "get", return_value=FakeResponse(html)):
                sync_track_stats.fetch_latest_results()

            updated = json.loads(stats_file.read_text(encoding="utf-8"))
            self.assertEqual(len(updated["recent_performances"]), 1)
            self.assertEqual(updated["recent_performances"][0]["athlete"], "Jane Doe")
            self.assertEqual(updated["recent_performances"][0]["event"], "800m")
            self.assertEqual(updated["recent_performances"][0]["mark"], "2:18.50")

    def test_network_failure_preserves_existing_json_without_crashing(self):
        original = {"recent_performances": [{"athlete": "Keep Me", "event": "400m", "mark": "51.0"}]}
        with tempfile.TemporaryDirectory() as tmpdir:
            stats_file = Path(tmpdir) / "track_stats.json"
            stats_file.write_text(json.dumps(original), encoding="utf-8")
            with mock.patch.object(sync_track_stats, "JSON_FILE_PATH", str(stats_file)), \
                 mock.patch.object(sync_track_stats.requests, "get", side_effect=RuntimeError("network down")):
                sync_track_stats.fetch_latest_results()

            after = json.loads(stats_file.read_text(encoding="utf-8"))
            self.assertEqual(after, original)


if __name__ == "__main__":
    unittest.main()
