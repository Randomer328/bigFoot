"""Copy only the website's live files to the static hosting directory."""
from pathlib import Path
import shutil
from html.parser import HTMLParser
from urllib.parse import urlsplit

root=Path(__file__).parent
sites=root/'sites'
public=root/'dist'
# Start from an empty build so nothing archived or deleted lingers online.
if public.is_dir():
    shutil.rmtree(public)
public.mkdir()

# The original website is published at the site root.
original=sites/'original'
pages=['Index.html','about-us.html','services.html','clients.html','career.html','request-a-quote.html','contact-us.html','land-transit.html','freight-forwarding.html','custom-clearance.html','warehousing.html','packers-and-movers.html','other-expertise.html']
for name in pages:
    content=(original/name).read_text(encoding='utf-8').replace('Index.html','index.html')
    (public/('index.html' if name=='Index.html' else name)).write_text(content,encoding='utf-8')
for name in ['site.css','site.js']:
    (public/name).write_bytes((original/name).read_bytes())
shutil.copytree(original/'assets',public/'assets')

# Every other website is published under its own folder name, e.g. sites/phase5 -> /phase5/.
for folder in ['phase5','medicare','india','Meats','Australia','mockup']:
    shutil.copytree(sites/folder,public/folder)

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
