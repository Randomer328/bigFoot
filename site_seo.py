"""Generate main-site SEO metadata at publish time, using only the standard library."""
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import quote, urljoin, urlsplit
import xml.etree.ElementTree as ET

BLOCK = re.compile(r'<!-- bigfoot-seo:start -->.*?<!-- bigfoot-seo:end -->', re.S)
CANONICAL = re.compile(r'''<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>''', re.I)


def canonical_url(page_name, site_url):
    parsed = urlsplit(site_url)
    if parsed.scheme != 'https' or not parsed.netloc or parsed.query or parsed.fragment or parsed.username:
        raise ValueError('site_url must be an absolute HTTPS URL without a query or fragment')
    base = site_url.rstrip('/') + '/'
    return base if page_name == 'index.html' else base + quote(page_name)


def render_site_redirect(target, page_name, config):
    """Render a static-host redirect, resolving retired pages without a second hop."""
    destination = config.get('redirects', {}).get(page_name)
    if destination:
        target = target.rsplit('/', 1)[0] + '/' + destination if '/' in target else destination
    canonical_page = urlsplit(destination or page_name).path
    canonical = canonical_url(canonical_page, config['site_url'])
    script_target = json.dumps(target).replace('<', '\\u003c')
    # A fixed destination section takes precedence over obsolete source-page anchors.
    hash_suffix = '' if urlsplit(target).fragment else '+location.hash'
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<meta http-equiv="refresh" content="0;url={escape(target, quote=True)}">'
            f'<link rel="canonical" href="{escape(canonical, quote=True)}">'
            '<title>Page moved | Bigfoot Group</title>'
            f'<script>location.replace({script_target}{hash_suffix})</script>'
            '</head><body><h1>This page has moved.</h1>'
            f'<p><a href="{escape(target, quote=True)}">Continue to Bigfoot Group</a></p>'
            '</body></html>')


def render_seo(source, canonical, sitemap_url, organization=None):
    """Replace only canonical/our generated tags; keep all other page content intact."""
    source = CANONICAL.sub('', BLOCK.sub('', source))
    tags = [
        '<!-- bigfoot-seo:start -->',
        f'<link rel="canonical" href="{escape(canonical, quote=True)}">',
        f'<link rel="sitemap" type="application/xml" href="{escape(sitemap_url, quote=True)}">',
    ]
    if organization is not None:
        payload = json.dumps(organization, ensure_ascii=False).replace('<', '\\u003c')
        tags.append(f'<script type="application/ld+json" id="bigfoot-organization">{payload}</script>')
    tags.append('<!-- bigfoot-seo:end -->')
    if len(re.findall(r'</head\s*>', source, re.I)) != 1:
        raise ValueError('Each published main-site page must have exactly one closing head tag')
    return re.sub(r'</head\s*>', lambda m: ''.join(tags) + m.group(), source, count=1, flags=re.I)


class PageDirectives(HTMLParser):
    def __init__(self):
        super().__init__()
        self.noindex = False
        self.redirect = False

    def handle_starttag(self, tag, attrs):
        if tag != 'meta':
            return
        attrs = dict(attrs)
        name = (attrs.get('name') or '').lower()
        content = (attrs.get('content') or '').lower()
        if name in ('robots', 'googlebot') and 'noindex' in re.split(r'[\s,]+', content):
            self.noindex = True
        if (attrs.get('http-equiv') or '').lower() == 'refresh':
            self.redirect = True


def apply_site_seo(site_dir, public_dir, config):
    """Add canonical URLs to generated HTML and publish a sitemap of main-site pages."""
    site_dir, public_dir = Path(site_dir), Path(public_dir)
    site_url = canonical_url('index.html', config['site_url'])
    sitemap_url = urljoin(site_url, '../sitemap.xml')
    organization = dict(config['organization'])
    organization.update({'@context': 'https://schema.org', '@type': 'Organization',
                         '@id': site_url + '#organization', 'url': site_url})
    organization['logo'] = urljoin(site_url, organization['logo'])
    urls = []
    for page in sorted(site_dir.glob('*.html')):
        if page.name in config.get('archived_pages', []):
            raise ValueError('Archived page must not be in published sources: ' + page.name)
        if page.name in config.get('redirects', {}):
            page.write_bytes(render_site_redirect(page.name, page.name, config).encode('utf-8'))
            continue
        source = page.read_bytes().decode('utf-8')
        directives = PageDirectives()
        directives.feed(source)
        # Redirect aliases retain their destination canonical rather than self-canonicalizing.
        if directives.redirect:
            continue
        url = canonical_url(page.name, site_url)
        output = render_seo(source, url, sitemap_url, organization if page.name == 'index.html' else None)
        page.write_bytes(output.encode('utf-8'))
        if not directives.noindex:
            urls.append(url)
    namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9'
    ET.register_namespace('', namespace)
    sitemap = ET.Element(f'{{{namespace}}}urlset')
    for url in urls:
        entry = ET.SubElement(sitemap, f'{{{namespace}}}url')
        ET.SubElement(entry, f'{{{namespace}}}loc').text = url
    ET.ElementTree(sitemap).write(public_dir / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    return urls
