// Entry point. Wires the content, the journey state and the views together.

if (typeof window.cytoscape !== 'function') {
  throw new Error('Cytoscape did not load. Check vendor/cytoscape.min.js.');
}
