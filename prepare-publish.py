"""Copy only the website's live files to the static hosting directory."""
from pathlib import Path
import shutil
from html.parser import HTMLParser
from urllib.parse import urlsplit
from html import escape
import json
from site_seo import apply_site_seo, canonical_url

root=Path(__file__).parent
seo_config=json.loads((root/'seo-config.json').read_text(encoding='utf-8'))
sites=root/'sites'
public=root/'dist'
# Start from an empty build so nothing archived or deleted lingers online.
if public.is_dir():
    shutil.rmtree(public)
public.mkdir()

def redirect(target, page_name):
    """A tiny page that forwards old addresses to their new home."""
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            f'<meta http-equiv="refresh" content="0;url={target}"><link rel="canonical" href="{escape(canonical_url(page_name,seo_config["site_url"]),quote=True)}">'
            f'<title>Bigfoot Group</title></head><body><p><a href="{target}">Continue to Bigfoot Group</a></p>'
            f'<script>location.replace("{target}"+location.hash)</script></body></html>')

# Every website is published under its own folder name, e.g. sites/BigFootGroup -> /BigFootGroup/.
main='BigFootGroup'
for folder in [main,'medicare','india','Meats','Australia','mockup']:
    shutil.copytree(sites/folder,public/folder)

seo_urls=apply_site_seo(public/main,public,seo_config)

# The bare address opens the main website.
(public/'index.html').write_text(redirect(main+'/index.html','index.html'),encoding='utf-8')

# Old links keep working: /phase5/<page> -> /BigFootGroup/<page>.
(public/'phase5').mkdir()
for page in (sites/main).glob('*.html'):
    (public/'phase5'/page.name).write_text(redirect('../'+main+'/'+page.name,page.name),encoding='utf-8')

# Pages of the archived original site forward to their closest Bigfoot Group page.
for old,new in {'about-us.html':'about-us.html','services.html':'solutions.html','clients.html':'index.html',
                'career.html':'people.html','request-a-quote.html':'contact.html','contact-us.html':'contact.html',
                'land-transit.html':'land-transit.html','freight-forwarding.html':'freight-forwarding.html',
                'custom-clearance.html':'custom-clearance.html','warehousing.html':'warehousing.html',
                'packers-and-movers.html':'packers-and-movers.html','other-expertise.html':'other-expertise.html'}.items():
    (public/old).write_text(redirect(main+'/'+new,new),encoding='utf-8')

class Links(HTMLParser):
    def __init__(self,parent):
        super().__init__()
        self.parent=parent
    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key in ('href','src') and value:
                parsed=urlsplit(value)
                if not parsed.scheme and parsed.path:
                    assert (self.parent/parsed.path).is_file(),'Missing published file: '+value
for page in public.rglob('*.html'):
    Links(page.parent).feed(page.read_text(encoding='utf-8'))
print('Prepared and checked',len(list(public.rglob('*.html'))),'HTML files plus shared CSS, JavaScript and images for hosting.')
print('Added canonical URLs, Organization data and sitemap.xml with',len(seo_urls),'main-site URLs.')
