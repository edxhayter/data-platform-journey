# Tasks

## 1. Publish

- [ ] 1.1 Create the public GitHub repo, then push `main` (and any open feature branches you want kept). Verify `git remote -v` shows the repo and `git ls-remote` lists `main`.
- [ ] 1.2 Add a GitHub Actions workflow (`.github/workflows/pages.yml`) that publishes the `site/` folder on every push to `main`, and set Pages to deploy from GitHub Actions. Verify the run succeeds, the live github.io URL loads, and nothing outside `site/` is served (for example `/README.md` gives 404). Verify a journey works there. (Moved from phase-1-walking-skeleton task 8.2.)
- [ ] 1.3 Make the `og:image` link-preview URL absolute, using the live github.io address (relative until now; see phase-3-visual-design design Decision 11). Verify LinkedIn's Post Inspector shows the cover image, title and description.

## 2. Live check

- [ ] 2.1 End-to-end check on the live site and inside a test iframe with a fixed height: run the full journey, multi-select fan-out and rejoin, an answer that unlocks nothing, re-answer, start over, deep dive and zoom to fit. Verify there are no console errors and every journey-graph scenario holds. (Moved from phase-1-walking-skeleton task 8.3.)
