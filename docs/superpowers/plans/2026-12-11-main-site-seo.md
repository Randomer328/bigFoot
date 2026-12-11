# Main-site SEO Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add absolute canonical URLs, a main-site XML sitemap and accurate Organization JSON-LD without changing page content or sibling websites.

**Architecture:** A dependency-free Python helper runs in the existing publish build, updating only generated main-site HTML. An editable JSON configuration holds the current live site URL and existing business details. Homepage canonical uses the directory URL; other pages use their actual filenames. Existing redirect destinations stay unchanged and receive the matching absolute canonical URL.

**Tech stack:** Python standard library, HTML, XML, JSON-LD.

**Constraints:** Preserve other developers' changes; use `https://randomer328.github.io/bigFoot/BigFootGroup/`; no invented business facts; do not publish unrelated sites or preview/legacy URLs in the sitemap; do not add unreliable last-modified dates. Follow the ongoing SEO update workflow: fetch, compare, verify and push to main without force-pushing.

## Review Focus

- Homepage directory and index aliases must share one canonical.
- Existing metadata and visible content must remain intact.
- Repeated builds must not duplicate canonical tags or JSON-LD.
- Noindex pages and redirect aliases must stay out of the sitemap.
- Sibling website metadata must remain untouched.

### Task 1: Implement and test SEO build generation

**Files:** Create `site_seo.py`, `seo-config.json`, `tests/test_seo.py`; modify `prepare-publish.py` and `README.md`.

- [x] Write and run failing tests for canonical normalization, metadata preservation/idempotence, valid organization JSON-LD and sitemap exclusions. Verify all real redirect targets in the generated output.
- [x] Implement `canonical_url(page_name, site_url)`, `render_seo(source, canonical, sitemap_url, organization=None)` and `apply_site_seo(site_dir, public_dir, config)`.
- [x] Add existing business details to configuration; integrate generation into publishing and give existing aliases absolute canonical targets.
- [x] Run Python and Node suites, full publish checks, and inspect generated HTML/XML against source and the other sites.
- [x] Obtain a focused review and document the configuration. Review found no important issues; checks verified 21 main pages, 34 aliases and 13 unchanged sibling pages.
