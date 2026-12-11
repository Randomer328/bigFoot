# Main-site search metadata

Run `python prepare-publish.py` to generate the published site. The build reads `seo-config.json` and uses `site_seo.py` to add the following to the generated output:

- One absolute HTTPS canonical URL per main-site page. The homepage uses `https://randomer328.github.io/bigFoot/BigFootGroup/`; the `index.html` alias points to that same preferred URL.
- An XML sitemap at `dist/sitemap.xml`, published as `https://randomer328.github.io/bigFoot/sitemap.xml`, listing the canonical main-site URLs. Redirect aliases, pages with a meta robots/googlebot noindex directive, sibling websites and mockups are excluded. Modification dates are omitted because the build does not establish when page content actually changed.
- A sitemap link in the generated main-site page heads.
- Organization JSON-LD on the homepage, with the published name, logo, contact information, postal address, LinkedIn and Facebook URLs. Contact details come from the existing main-site homepage/contact page; profile URLs come from `socials.html`. No prices, ratings, certifications or registration details are invented.

Existing root, legacy-page and `/phase5/` redirects retain their navigation targets and have absolute canonicals pointing to the corresponding preferred main-site page. Other group websites keep their own metadata.

## Editing

`seo-config.json` is the single configuration for the main-site URL and business details. If the main website moves to a custom domain, update `site_url` to its actual final public address before publishing. Rebuild to update canonicals, organization URLs and the sitemap together. Other hardcoded site/navigation URLs are outside this configuration and should be reviewed as part of any domain migration.

Page titles, descriptions, visible text and existing scripts remain in the source HTML. SEO tags are injected into the copied build output, so source-only previews do not show the generated tags. To inspect the full published output locally:

```powershell
python prepare-publish.py
python -m http.server 8767 --directory dist
```

Open `http://localhost:8767/BigFootGroup/` and inspect the document head. Preview canonical URLs deliberately point at the configured public site, not localhost.

Verify the generator and existing functionality:

```powershell
python -m unittest discover -s tests -p "test_*.py"
node --test tests/*.test.cjs
python prepare-publish.py
```

## After publishing

Submit the sitemap URL in Google Search Console for the property covering this site, then inspect the homepage and a service URL. Validate the homepage Organization markup with Google's Rich Results Test. Those account actions are separate from generating the website files; no sitemap has been submitted by this implementation. A project-subfolder `robots.txt` would not control this GitHub Pages host, so this change does not add one.

References: [Google canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization).
