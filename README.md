# Bigfoot websites

Each website has its own folder in `sites/`. The live address follows the folder name.

| Folder | Website | Live address |
|---|---|---|
| `sites/phase5/` | Bigfoot Group main website | https://randomer328.github.io/bigFoot/phase5/ |
| `sites/medicare/` | Bigfoot Medicare | https://randomer328.github.io/bigFoot/medicare/ |
| `sites/india/` | Bigfoot India (cold storage and logistics) | https://randomer328.github.io/bigFoot/india/ |
| `sites/Meats/` | Bigfoot Meats SG | https://randomer328.github.io/bigFoot/Meats/ |
| `sites/Australia/` | Bigfoot Australia | https://randomer328.github.io/bigFoot/Australia/ |
| `sites/mockup/` | Medicare brand review preview | https://randomer328.github.io/bigFoot/mockup/ |
| `sites/original/` | Original Bigfoot website | https://randomer328.github.io/bigFoot/ |

`archive/` holds past work that is no longer published (`phase1/`, `public/`).

## Publishing

Every push to `main` runs `prepare-publish.py`, which copies the sites into `dist/` and fails if any page links to a missing file. Run it locally before pushing:

```
python prepare-publish.py
```

`dist/` is build output and is not committed.

To preview locally, serve the `sites/` folder, e.g. `python -m http.server 8766 --directory sites`, then open http://localhost:8766/phase5/.
