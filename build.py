#!/usr/bin/env python3
"""يبني theme.xml من src/theme.tpl + assets/app.css + assets/app.js
Builds theme.xml from the template and the shared assets, so the demo and
the Blogger theme always use the same CSS/JS.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
css = (ROOT / "assets/app.css").read_text(encoding="utf-8")
js = (ROOT / "assets/app.js").read_text(encoding="utf-8")
tpl = (ROOT / "src/theme.tpl").read_text(encoding="utf-8")

# ربط ألوان CSS بمتغيرات مصمم قوالب بلوجر
VARS = {
    "--wz-accent:#0f7b6c;": "--wz-accent:$(accentColor);",
    "--wz-accent-2:#12a594;": "--wz-accent-2:$(accentColor2);",
    "--wz-bg:#f6f7f9;": "--wz-bg:$(pageBg);",
    "--wz-card:#ffffff;": "--wz-card:$(cardBg);",
    "--wz-text:#111827;": "--wz-text:$(textColor);",
    "--wz-muted:#6b7280;": "--wz-muted:$(mutedColor);",
    "--wz-line:#e5e7eb;": "--wz-line:$(lineColor);",
    "--wz-radius:16px;": "--wz-radius:$(cardRadius);",
}
for a, b in VARS.items():
    if a not in css:
        print("WARN: not found in css:", a, file=sys.stderr)
    css = css.replace(a, b, 1)

for token, value in (("/*@@CSS@@*/", css), ("/*@@JS@@*/", js)):
    if token not in tpl:
        sys.exit("missing token " + token)
    tpl = tpl.replace(token, value)

if "]]>" in css or "]]>" in js:
    sys.exit("CDATA terminator found in assets; cannot inline safely")

(ROOT / "theme.xml").write_text(tpl, encoding="utf-8")
print("theme.xml written:", len(tpl), "bytes")
