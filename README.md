# Bigfoot websites

Each website has its own folder in `sites/`. The live address follows the folder name.

| Folder | Website | Live address |
|---|---|---|
| `sites/BigFootGroup/` | Bigfoot Group main website | https://randomer328.github.io/bigFoot/BigFootGroup/ |
| `sites/medicare/` | Bigfoot Medicare | https://randomer328.github.io/bigFoot/medicare/ |
| `sites/india/` | Bigfoot India (cold storage and logistics) | https://randomer328.github.io/bigFoot/india/ |
| `sites/Meats/` | Bigfoot Meats SG | https://randomer328.github.io/bigFoot/Meats/ |
| `sites/Australia/` | Bigfoot Australia | https://randomer328.github.io/bigFoot/Australia/ |
| `sites/mockup/` | Medicare brand review preview | https://randomer328.github.io/bigFoot/mockup/ |
| `sites/RewordedMockUp/` | Medicare mockup, plain professional wording | https://randomer328.github.io/bigFoot/RewordedMockUp/ |

`archive/` holds past work that is no longer published (`original/`, `phase1/`, `public/`).

The bare address https://randomer328.github.io/bigFoot/ opens the Bigfoot Group site. Old `/phase5/` links and the original site's page addresses forward to their Bigfoot Group pages.

## Publishing

Every push to `main` runs `prepare-publish.py`, which copies the sites into `dist/` and fails if any page links to a missing file. Run it locally before pushing:

```
python prepare-publish.py
```

`dist/` is build output and is not committed.

To preview locally, serve the `sites/` folder, e.g. `python -m http.server 8766 --directory sites`, then open http://localhost:8766/BigFootGroup/.

## Main-site chat assistant

The Bigfoot Group pages include a lightweight, rule-based assistant for service questions, price ranges and preparing enquiries. Edit the empty price ranges and FAQs in `sites/BigFootGroup/chatbot-config.js`. No API or LLM is used. See [assistant editing and verification](docs/chatbot.md).

## Main-site search metadata

Publishing adds absolute canonical URLs to BigFootGroup pages, an XML sitemap at `/bigFoot/sitemap.xml`, and Organization JSON-LD on the homepage. Edit `seo-config.json` when the live domain or published business details change. Metadata is generated in `dist/`; source pages and sibling websites are preserved. See [SEO setup and verification](docs/seo.md).
