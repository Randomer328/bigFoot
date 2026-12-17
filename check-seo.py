"""Check built main-site metadata, image attributes and local links (no dependencies)."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / 'dist'
SITE = PUBLIC / 'BigFootGroup'


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.links = []
        self.images = []
        self.canonicals = []
        self.descriptions = []
        self.noindex = False
        self.redirect = False
        self.h1 = 0
        self.in_title = False
        self.title = ''
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        if tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])
        if tag == 'img':
            self.images.append(attrs)
        if tag == 'h1':
            self.h1 += 1
        if tag == 'title':
            self.in_title = True
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href', ''))
        if tag == 'meta':
            if attrs.get('http-equiv', '').lower() == 'refresh':
                self.redirect = True
            name = attrs.get('name', '').lower()
            if name == 'description':
                self.descriptions.append(attrs.get('content', ''))
            if name in ('robots', 'googlebot') and 'noindex' in attrs.get('content', '').lower():
                self.noindex = True

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def audit():
    if not SITE.is_dir():
        raise SystemExit('Run python prepare-publish.py first.')
    from site_seo import canonical_url
    config = json.loads((ROOT / 'seo-config.json').read_text(encoding='utf-8'))
    pages = {path.resolve(): Page(path) for path in sorted(SITE.glob('*.html'))}
    errors = []
    warnings = []
    for name in config.get('archived_pages', []):
        for path in (PUBLIC / name, SITE / name, PUBLIC / 'phase5' / name):
            if path.exists():
                errors.append(f'Archived page is still published: {path.relative_to(PUBLIC)}')
    if (PUBLIC / 'archive').exists():
        errors.append('Offline archive must not be copied into the published site.')
    expected = set()
    for path, page in pages.items():
        def error(message):
            errors.append(f'{path.name}: {message}')
        if not page.title.strip():
            error('missing title')
        if not page.redirect and (len(page.descriptions) != 1 or not page.descriptions[0].strip()):
            error('expected one nonempty meta description')
        if page.h1 != 1:
            error(f'expected one h1; found {page.h1}')
        destination = config.get('redirects', {}).get(path.name, path.name)
        canonical = canonical_url(urlsplit(destination).path, config['site_url'])
        if page.canonicals != [canonical]:
            error('canonical does not match the configured public URL')
        if not page.noindex and not page.redirect:
            expected.add(canonical)
        for image in page.images:
            if 'alt' not in image:
                error(f'missing alt attribute: {image.get("src")}')
            if not all(image.get(key, '').isdigit() and int(image[key]) > 0 for key in ('width', 'height')):
                error(f'missing positive image dimensions: {image.get("src")}')
            if image.get('loading') not in ('lazy', 'eager'):
                error(f'missing loading strategy: {image.get("src")}')
            parsed = urlsplit(image.get('src', ''))
            if not parsed.scheme and not parsed.netloc and not (path.parent / unquote(parsed.path)).is_file():
                error(f'missing image: {image.get("src")}')
        for href in page.links:
            parsed = urlsplit(href)
            if parsed.scheme or parsed.netloc:
                continue
            if parsed.path.startswith('/'):
                # Root URLs depend on the host/project prefix and need a live check.
                warnings.append(f'{path.name}: root-relative link needs live check: {href}')
                continue
            target = (path.parent / unquote(parsed.path)).resolve() if parsed.path else path
            if target.is_dir():
                target /= 'index.html'
            if not target.is_file():
                error(f'broken local link: {href}')
            elif parsed.fragment and target.suffix == '.html':
                if target not in pages:
                    pages_target = Page(target)
                else:
                    pages_target = pages[target]
                if unquote(parsed.fragment) not in pages_target.ids:
                    error(f'missing destination anchor: {href}')
    for label, values in [('title', [p.title for p in pages.values() if not p.redirect]),
                          ('description', [p.descriptions[0] for p in pages.values() if p.descriptions and not p.redirect])]:
        for value, count in Counter(values).items():
            if count > 1:
                errors.append(f'Duplicate {label}: {value}')
    sitemap = ET.parse(PUBLIC / 'sitemap.xml')
    locations = [node.text for node in sitemap.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    if len(locations) != len(set(locations)) or set(locations) != expected:
        errors.append('Sitemap URLs must match the indexable main-site canonical URLs exactly.')
    for error in errors:
        print('ERROR:', error)
    for warning in sorted(set(warnings)):
        print('NOTE:', warning)
    print(f'Checked {len(pages)} pages, {sum(len(p.images) for p in pages.values())} images and {len(locations)} sitemap URLs; {len(errors)} errors.')
    print('This checks crawlability inputs; Google indexing and sitemap submission require Search Console access.')
    return bool(errors)


if __name__ == '__main__':
    sys.exit(audit())
