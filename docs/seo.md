# Main-site search metadata

Run `python prepare-publish.py` to generate the published site. The build reads `seo-config.json` and uses `site_seo.py` to add the following to the generated output:

- One absolute HTTPS canonical URL per main-site page. The homepage uses `https://randomer328.github.io/bigFoot/BigFootGroup/`; the `index.html` alias points to that same preferred URL.
- An XML sitemap at `dist/sitemap.xml`, published as `https://randomer328.github.io/bigFoot/sitemap.xml`, listing the canonical main-site URLs. Redirect aliases, pages with a meta robots/googlebot noindex directive, sibling websites and mockups are excluded. Modification dates are omitted because the build does not establish when page content actually changed.
- A sitemap link in the generated main-site page heads.
- Organization JSON-LD on the homepage, with the published name, logo, contact information, postal address, LinkedIn and Facebook URLs. Contact details come from the existing main-site homepage/contact page; profile URLs come from `socials.html`. No prices, ratings, certifications or registration details are invented.

Existing root, legacy-page and `/phase5/` redirects have absolute canonicals pointing to the corresponding preferred main-site page. Retired service URLs now lead directly to their replacement Solutions section. Other group websites keep their own metadata.

## Retired service URLs

`seo-config.json` defines six redirects:

| Old page | Destination |
| --- | --- |
| `land-transit.html` | `solutions.html#transportation` |
| `freight-forwarding.html` | `solutions.html#3pl` |
| `custom-clearance.html` | `solutions.html#3pl` |
| `warehousing.html` | `solutions.html#warehousing` |
| `packers-and-movers.html` | `solutions.html#supply-chain` |
| `other-expertise.html` | `solutions.html#supply-chain` |

The source files are small redirect pages, so source previews also work. The build regenerates them from the configuration, excludes them from the sitemap (15 active main-site URLs remain), and sends their root and `/phase5/` aliases directly to the same sections. Their canonical URL is the absolute Solutions page URL without a fragment. Obsolete incoming anchors such as `#service-detail` do not override the replacement section. Existing hash navigation on unrelated legacy redirects is retained.

GitHub Pages serves static files, so these are instant meta-refresh redirects with `location.replace` and a visible fallback link, rather than HTTP 301 response rules. [Google documents zero-second meta refresh as a permanent redirect signal](https://developers.google.com/search/docs/crawling-indexing/301-redirects). The chatbot's seven service links point directly to the appropriate Solutions sections, and loader versions are refreshed so cached pages can obtain the updated configuration.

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
python check-seo.py
```

## Images and service-page content

The main-site HTML includes intrinsic image dimensions and explicit loading attributes. Header logos and hero images load eagerly; the homepage hero has high fetch priority. Other images load lazily and decode asynchronously. Decorative images and repeated marquee logos retain empty alt text. Meaningful descriptions are kept, with specific improvements for the container-truck photograph and freight illustration.

`docs/image-optimisation.json` records the original and replacement paths for 22 lossless WebP assets and eight descriptive copies of numbered JPEG assets. The WebP files retain the original dimensions and decoded RGBA values, including transparency. The numbered JPEG copies retain the exact source bytes. Original files remain available for older links and other developers' work. Existing WebP assets, including the previously approved homepage banner, are unchanged. JPEG photos and the MyCareersFuture logo retain their original encoding where conversion increased size or affected colour handling.

The additional public quotation guides, FAQs and related-service link sentences introduced by commits c52a92d and f5addcf have been removed at the owner’s request. Existing service descriptions, topic accordions, navigation and shipping/engineering guidance remain. The department information in the chatbot is unchanged. Metadata, lossless image assets, image attributes and descriptive filenames remain in place.

After building, `python check-seo.py` checks all main-site titles, descriptions, H1s, canonicals, sitemap entries, image attributes, local links and destination anchors. It exits nonzero on errors. This is a technical audit of the generated files, not evidence that Google has indexed them.

## After publishing

Submit the sitemap URL in Google Search Console for the property covering this site, then inspect the homepage and a service URL. Validate the homepage Organization markup with Google's Rich Results Test. Those account actions are separate from generating the website files; no sitemap has been submitted by this implementation. A project-subfolder `robots.txt` would not control this GitHub Pages host, so this change does not add one.

References: [Google canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization).
