# Vendored libraries

These library files are committed to the repo at pinned versions, so the site never depends on a CDN being up. Don't edit them by hand. To upgrade, download the new version, replace the file and update this table.

| File | Package | Version | Source | SHA-256 | License |
|---|---|---|---|---|---|
| `cytoscape.min.js` | cytoscape | 3.35.1 | https://cdn.jsdelivr.net/npm/cytoscape@3.35.1/dist/cytoscape.min.js | `01f8eb13651e2ab576d59b3757006707a916e460828707de37a34b40b7a0ff06` | MIT |
| `cytoscape-dagre.js` | cytoscape-dagre | 4.1.0 | https://cdn.jsdelivr.net/npm/cytoscape-dagre@4.1.0/dist/cytoscape-dagre.js | `c51d059c0df5fa5b7dc307e84afda96f402791305b0fcfbf08bddf0128c06924` | MIT |
| `cytoscape-dagre.js.map` | cytoscape-dagre | 4.1.0 | https://cdn.jsdelivr.net/npm/cytoscape-dagre@4.1.0/dist/cytoscape-dagre.js.map | (source map; only the browser dev tools use it) | MIT |

## Notes

- **cytoscape-dagre 4.x includes its own copy of dagre**, so there is no separate `dagre` file. When it loads after `cytoscape.min.js`, it registers the `dagre` layout with `window.cytoscape` automatically.
- Load order in `index.html`: `cytoscape.min.js` first, then `cytoscape-dagre.js`.

To check a file against its recorded hash:

```sh
shasum -a 256 site/vendor/*.js
```
