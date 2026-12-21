import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

ALLOWED_EMAILS = {
    "290066404+raybv-iv@users.noreply.github.com",
    "290066404+raybv-iv@users.noreply.github.com",
    "customer@example.com",
    "billing@acme-eng.io",
    "dev@rbviv.io",
}

EXPECTED_HTML_PAGES = [
    "index.html",
    "lemon-squeezy-migration.html",
    "udemy-to-skool-circle.html",
    "atlassian-connect-to-forge.html",
    "vacasa-str-exit.html",
]


class PageAuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables = 0
        self.json_ld = []
        self._in_ld = False
        self._buf = []

    def handle_starttag(self, tag, attrs):
        amap = dict(attrs)
        if tag == "table":
            self.tables += 1
        elif tag == "script" and amap.get("type") == "application/ld+json":
            self._in_ld = True
            self._buf = []

    def handle_data(self, data):
        if self._in_ld:
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.json_ld.append("".join(self._buf))


class TestArchive2Validation(unittest.TestCase):
    def test_all_five_pages_exist_with_json_ld_and_tables(self):
        for filename in EXPECTED_HTML_PAGES:
            page_path = PUBLIC / filename
            self.assertTrue(page_path.exists(), f"Missing required page: {filename}")
            p = PageAuditParser()
            p.feed(page_path.read_text("utf-8"))
            self.assertGreaterEqual(p.tables, 1, f"Page {filename} missing HTML <table>")
            self.assertGreaterEqual(len(p.json_ld), 1, f"Page {filename} missing JSON-LD")
            ld = json.loads(p.json_ld[0])
            types = {n.get("@type") for n in ld.get("@graph", [])}
            self.assertIn("WebApplication", types, f"{filename} missing WebApplication schema")
            self.assertIn("FAQPage", types, f"{filename} missing FAQPage schema")

    def test_dual_hosting_configs(self):
        wrangler = ROOT / "wrangler.jsonc"
        self.assertTrue(wrangler.exists())
        raw = re.sub(r"^\s*//.*$", "", wrangler.read_text("utf-8"), flags=re.MULTILINE)
        self.assertEqual(json.loads(raw)["pages_build_output_dir"], "./public")
        wf = (ROOT / ".github" / "workflows" / "pages.yml").read_text("utf-8")
        self.assertIn("./public", wf)
        self.assertIn("npm test", wf)

    def test_studio_identity_and_hygiene(self):
        email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
        for path in [x for x in ROOT.rglob("*") if ".git" not in x.parts]:
            if not path.is_file() or "__pycache__" in path.parts or path.suffix == ".pyc" or path.name == "validate_site.py":
                continue
            txt = path.read_text("utf-8", errors="ignore")
            for bad in (r"\[TBD\]", r"\[Insert\s+", r"Lorem\s+ipsum"):
                self.assertIsNone(re.search(bad, txt, re.I), f"Placeholder in {path}")
            for em in email_re.findall(txt):
                self.assertIn(em, ALLOWED_EMAILS, f"Disallowed email {em} in {path}")


if __name__ == "__main__":
    unittest.main()
