# Developing jbrowse-plugin-msaview

For launching views from URLs or code, see
[docs/launching.md](docs/launching.md). This page covers building, testing and
releasing the plugin itself.

## Running locally

Run jbrowse-web on port 3000, then in this repo:

```bash
pnpm install
pnpm start
```

`pnpm start` rebuilds on change and serves the repo on `http://localhost:9000`;
`config.json` loads the plugin from there, so open
http://localhost:3000/?config=http://localhost:9000/config.json.

The alignment viewer itself is
[react-msaview](https://github.com/GMOD/react-msaview); this plugin adds the
JBrowse view type, the launch dialog, the ortholog and search sources, and the
genome connection.

## Checks

| Command                 | What it checks                                                        |
| ----------------------- | --------------------------------------------------------------------- |
| `pnpm lint`             | oxlint with type information                                          |
| `pnpm lint:eslint`      | eslint, carrying display-kit's conformance rules                      |
| `pnpm test`             | Unit tests plus the e2e suite on a freshly fetched nightly JBrowse    |
| `pnpm host-compat`      | Boots `dist/` on hosted JBrowse `main`                                |
| `pnpm check-host-floor` | Builds against what JBrowse v5.0.0-beta.18 serves to plugins          |
| `pnpm autogen --check`  | `schema/` and `docs/models/` match the model's types and doc comments |

### Opt-in e2e suites

Suites that reach live services skip unless an environment variable is set:

| Variable               | Suite                                       | What it reaches                                                                                |
| ---------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `SCREENSHOT_DOMAINS=1` | `test/screenshotDomains.test.ts`            | NCBI efetch, CDD domains on the alignment                                                      |
| `SCREENSHOT_DOMAINS=1` | `test/domainsOnGenome.test.ts`              | NCBI efetch, the domains as a genome track                                                     |
| `SCREENSHOT_DOMAINS=1` | `test/domainContract.test.ts`               | hosted JBrowse `main`, the hg38 config, protein3d's `latest` store build, NCBI and RCSB (2HBS) |
| `SCREENSHOT_PHMMER=1`  | `test/screenshotPhmmer.test.ts`             | nothing: it seeds a recorded phmmer result and screenshots the view and the dialog             |
| `LIVE=1`               | `ebiBlastLive`, `phmmerLive`, `pantherLive` | EBI Job Dispatcher, PANTHER and UniProt                                                        |
| `NCBI_LIVE_TESTS=1`    | `test/ncbiDomains.test.ts`                  | NCBI efetch                                                                                    |

`domainContract` pins `connectedDomains`
([docs/linked-views.md](docs/linked-views.md#domains-connecteddomains-and-connectedmarks))
against the published protein3d build. It needs no `.test-jbrowse`: it builds
`dist/`, opens `https://jbrowse.org/code/jb2/main/`, and answers the store's
MsaView build from `dist/`, as `host-compat` does. Hosted `main` moves, so a red
there may be the host's; `main/version.txt` names the build it ran on.

```bash
SCREENSHOT_DOMAINS=1 pnpm vitest run test/domainContract.test.ts
```

`host-compat` exists because a published bundle reaches configs already in the
wild, and the failures that matter there pass tsc and lint. The build is an ES
module for JBrowse 5; v4 hosts keep the 3.10.0 UMD from pinned urls.

## Generated references

`schema/` holds a JSON Schema and a one-line-per-member markdown reference for
the MsaView view snapshot and the session spec, and `docs/models/` the state
model's members. `pnpm autogen` writes both from the source with
`@jbrowse/autogen`: the schema from the types and their doc comments, read
through `scripts/tsconfig.schema.json`, which points react-msaview at the source
its npm package ships, and the model pages from the `#property`, `#getter` and
`#action` doc comments. Rerun it after changing a model property or a launch
parameter.

`schema/jbrowse-plugin-msaview.manifest.json` lists the adapters and the `msa`
config slot for
`jbrowse validate config.json --plugin-manifest schema/jbrowse-plugin-msaview.manifest.json`.
It is read from the built bundle by jbrowse-components'
`scripts/generateConfigManifest.ts`, so `pnpm autogen` leaves it out:

```sh
pnpm build
JBROWSE_COMPONENTS=../jbrowse-components pnpm schema:manifest
```

## Screenshots

The E2E suites write reference PNGs under `test-screenshots/`. puppeteer
captures aren't pixel-deterministic (antialiasing, WebGL/canvas, font hinting),
so `scripts/pngSnapshot.mjs` normalizes each capture through `pngquant --nofs`
and only overwrites a committed PNG when more than ~1% of pixels differ, so
unrelated runs don't churn git. Tune the threshold with `SCREENSHOT_DIFF_RATIO`
(`0` always rewrites, `0.05` tolerates larger wobble). `pngquant` is optional;
without it the raw PNG is used.

### The README gallery

Each gallery figure in `docs/gallery/` is a capture of the demo link it wraps in
the README, not a hand-made screenshot. `pnpm readme-figure` loads each link on
the hosted `main` build with the local `dist/` answering for this plugin, drops
the ProteinView (protein3d's, and molstar gets no WebGL in headless Chrome),
hovers the column named in `hoverAt` and writes the figure through the same
tolerance as the test references. The `version` lifecycle runs it, so each
release commits figures of its own UI. When a capture fails there, the script
prints a warning and keeps the old figures, so a slow gmod.org or UCSC cannot
hold up a release.

Change a link and its figure follows at the next release. Run
`pnpm build && pnpm readme-figure` to see it sooner, or `--only <name>` for one.

## Publishing

```bash
pnpm version patch
```

`preversion` waits for green CI, checks the host dependency pins, lints, builds,
checks the build against the oldest supported host and boots the bundle on
hosted JBrowse `main`; `postversion` pushes the tag, and CI publishes to npm and
writes the GitHub release from `CHANGELOG.md`.
