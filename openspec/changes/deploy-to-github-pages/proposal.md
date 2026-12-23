# Proposal

## Why

Phase 1 built and tested the walking skeleton locally, but publishing it was deliberately put off until the tool has moved further along. This change holds the publishing work: putting the repo on GitHub, serving the site from GitHub Pages, and checking it works live and inside a fixed-height iframe like the company blog's.

## What Changes

- Create the GitHub repo and push `main` (with the merged feature work).
- Publish the `site/` folder to GitHub Pages with a GitHub Actions workflow on every push to `main`. Only `site/` is served; tools, reference material and plans are not.
- Run the end-to-end check against the live github.io URL, both on its own and inside a test iframe of fixed height.

This change moves tasks 8.2 and 8.3 out of `phase-1-walking-skeleton` so that change could be archived.

### Out of scope

- Embedding the tool in the company blog itself. That's the blog owners' step, once the live URL exists.
- Custom domains, analytics and CI.

## Capabilities

### New Capabilities

None. Publishing doesn't change what the tool does, so this change sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- **Systems:** a new GitHub repo and a GitHub Pages site. On a free personal account, Pages needs a **public** repo, so the source code becomes public too.
- **Code:** none expected. If the live check turns something up, it's fixed in this change.
- **When:** whenever Ed decides to publish. Until then, the tool is tested locally (`npm run serve`).
