import importlib.util
import json
from pathlib import Path
import re
import tempfile
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://randomer328.github.io/bigFoot/BigFootGroup/'
SITEMAP = 'https://randomer328.github.io/bigFoot/sitemap.xml'
SPEC = importlib.util.spec_from_file_location('site_seo', ROOT / 'site_seo.py')
seo = importlib.util.module_from_spec(SPEC) if SPEC and SPEC.loader and (ROOT / 'site_seo.py').exists() else None
if seo:
    SPEC.loader.exec_module(seo)


class SeoTests(unittest.TestCase):
    def setUp(self):
        self.assertIsNotNone(seo, 'SEO generation has not been implemented')

    def test_home_alias_and_detail_urls_are_absolute(self):
        self.assertEqual(seo.canonical_url('index.html', SITE), SITE)
        self.assertEqual(seo.canonical_url('contact.html', SITE), SITE + 'contact.html')

    def test_metadata_is_preserved_and_injection_is_idempotent(self):
        source = '<!doctype html><html><head><title>A &amp; B</title><meta name="description" content="Keep this."><link href="https://old.example/" rel="canonical"></head><body><h1>Keep every word.</h1></body></html>'
        result = seo.render_seo(source, SITE, SITEMAP)
        self.assertIn('<title>A &amp; B</title><meta name="description" content="Keep this.">', result)
        self.assertIn('<body><h1>Keep every word.</h1></body>', result)
        self.assertNotIn('https://old.example/', result)
        self.assertEqual(result.count('rel="canonical"'), 1)
        self.assertIn('href="' + SITE + '"', result)
        self.assertEqual(seo.render_seo(result, SITE, SITEMAP), result)

    def test_organization_json_is_parseable_and_cannot_close_its_script(self):
        org = {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'A </script> & B'}
        result = seo.render_seo('<html><head></head><body></body></html>', SITE, SITEMAP, org)
        payload = re.search(r'<script type="application/ld\+json" id="bigfoot-organization">(.*?)</script>', result, re.S).group(1)
        self.assertEqual(json.loads(payload), org)
        self.assertNotIn('</script>', payload)
        self.assertEqual(seo.render_seo(result, SITE, SITEMAP, org), result)

    def test_sitemap_uses_canonical_urls_and_excludes_noindex_and_redirects(self):
        with tempfile.TemporaryDirectory() as tmp:
            public = Path(tmp)
            site = public / 'BigFootGroup'
            site.mkdir()
            for name, meta in [('index.html', ''), ('contact.html', ''), ('private.html', '<meta content="noindex, follow" name="robots">'), ('old.html', '<meta http-equiv="refresh" content="0;url=contact.html">')]:
                (site / name).write_text('<html><head>' + meta + '</head><body>Retain me.</body></html>', encoding='utf-8')
            config = {'site_url': SITE, 'organization': {'name': 'Bigfoot Group', 'logo': 'assets/logo.png'}}
            seo.apply_site_seo(site, public, config)
            urls = [node.text for node in ET.parse(public / 'sitemap.xml').findall('{*}url/{*}loc')]
            self.assertEqual(sorted(urls), sorted([SITE, SITE + 'contact.html']))
            self.assertIn('Retain me.', (site / 'contact.html').read_text())
            home = (site / 'index.html').read_text()
            self.assertIn('"@type": "Organization"', home)
            self.assertIn('"url": "' + SITE + '"', home)
            self.assertIn('"logo": "' + SITE + 'assets/logo.png"', home)
            self.assertNotIn('application/ld+json', (site / 'contact.html').read_text())

    def test_invalid_site_url_fails_instead_of_generating_wrong_canonicals(self):
        for value in ['http://example.com/', '/relative/', 'https://example.com/?preview=1', 'https://example.com/#preview']:
            with self.assertRaises(ValueError):
                seo.canonical_url('index.html', value)


if __name__ == '__main__':
    unittest.main()
