"""Generate /about/, /journey/, ... from index.html so each section has its own
crawlable URL (own title, description, canonical), and refresh sitemap.xml.
Re-run after editing index.html: python3 build_routes.py
"""
import datetime
import json
import os
import re

SITE = "https://arahulc91.github.io"
ROOT = os.path.dirname(os.path.abspath(__file__))
SUFFIX = "Alvin Rahul Chauhan - Senior Software Engineer"

ROUTES = [
    ("about", "About", "About Alvin Rahul Chauhan, a Senior Software Engineer based in Fiji specialising in scalable applications, system architecture and technical leadership."),
    ("journey", "Journey", "Career journey and experience of Alvin Rahul Chauhan, Senior Software Engineer: roles, projects and technical leadership."),
    ("capabilities", "Capabilities", "Skills and capabilities of Alvin Rahul Chauhan: full stack development, system architecture, cloud and team leadership."),
    ("work", "Selected Work", "Selected projects and open source work by Alvin Rahul Chauhan."),
    ("blogs", "Blogs", "Articles and blog posts by Alvin Rahul Chauhan on software engineering, AI agents and architecture."),
    ("blogs/all", "All Blogs", "Browse all blog posts by Alvin Rahul Chauhan in one place, newest first, with a reading pane."),
    ("contact", "Contact", "Get in touch with Alvin Rahul Chauhan, Senior Software Engineer based in Fiji."),
]

with open(os.path.join(ROOT, "index.html"), encoding="utf-8") as f:
    src = f.read()


def sub(pattern, repl, text):
    return re.sub(pattern, lambda m: m.group(1) + repl + m.group(2), text, count=1)


for slug, name, desc in ROUTES:
    url = f"{SITE}/{slug}/"
    title = f"{name} | {SUFFIX}"
    html = re.sub(r"<title>[\s\S]*?</title>", f"<title>{title}</title>", src, count=1)
    html = sub(r'(<meta\s+name="description"\s+content=")[^"]*(")', desc, html)
    html = sub(r'(<link rel="canonical" href=")[^"]*(")', url, html)
    html = sub(r'(<meta property="og:url" content=")[^"]*(")', url, html)
    html = sub(r'(<meta\s+property="og:title"\s+content=")[^"]*(")', title, html)
    html = sub(r'(<meta\s+name="twitter:title"\s+content=")[^"]*(")', title, html)
    html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <base href="/" />', 1)
    html = html.replace('href="#main"', f'href="/{slug}/#main"', 1)
    os.makedirs(os.path.join(ROOT, slug), exist_ok=True)
    with open(os.path.join(ROOT, slug, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)

with open(os.path.join(ROOT, "blogs", "manifest.json"), encoding="utf-8") as f:
    posts = [f"/blog.html?post={n}" for n in json.load(f)["blogs"]]

urls = ["/"] + [f"/{s}/" for s, _, _ in ROUTES] + posts
today = datetime.date.today().isoformat()
entries = "\n".join(
    f"  <url>\n    <loc>{SITE}{u}</loc>\n    <lastmod>{today}</lastmod>\n"
    f"    <priority>{'1.0' if u == '/' else '0.8'}</priority>\n  </url>"
    for u in urls
)
with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}\n</urlset>\n"
    )
