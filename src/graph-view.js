// Journey graph view: draws buildGraph() output with Cytoscape and the dagre layout.
// Updates by diffing element ids, so the graph grows and prunes instead of redrawing.
import { buildGraph } from './engine.js';

const COLORS = {
  question: '#2f5d8a',
  setFill: '#fbf9fd',
  setBorder: '#b49ac9',
  capabilityFill: '#f3ecf8',
  capabilityBorder: '#7a4fa0',
  current: '#e8a317',
  editing: '#d9534f',
  edge: '#9aa3ab',
  edgeLabelBg: '#f7f7f5',
  end: '#5c636a',
  text: '#1f2328',
  snowflake: '#29b5e8',
  databricks: '#ff3621',
};

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// Platform badges are drawn as SVG background images on capability nodes.
const badge = (text, fill) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="14" viewBox="0 0 26 14">` +
    `<rect width="26" height="14" rx="7" fill="${fill}"/>` +
    `<text x="13" y="10.5" font-family="Arial, sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">${text}</text>` +
    `</svg>`);
const SF_BADGE = badge('SF', COLORS.snowflake);
const DB_BADGE = badge('DB', COLORS.databricks);

function badgeStyle(images, xs) {
  const each = (v) => images.map(() => v);
  return {
    'background-image': images,
    'background-position-x': xs,
    'background-position-y': each('88%'),
    'background-width': each(26),
    'background-height': each(14),
    'background-fit': each('none'),
    'background-clip': each('none'),
    'background-image-containment': each('over'),
  };
}

const LAYOUT = {
  name: 'dagre',
  rankDir: 'LR',
  nodeSep: 40,
  rankSep: 90,
  edgeSep: 50,
  animate: true,
  animationDuration: 350,
  animationEasing: 'ease-out',
  fit: false,
  // An answer that goes straight on skips the set column, so give it two ranks
  // of length: every answer label then gets the same room.
  minLen: (edge) => (edge.data('skip') ? 2 : 1),
};

const AUTO_ZOOM_MAX = 1.1; // don't zoom in past this when following the journey
const AUTO_ZOOM_MIN = 0.65; // below this, follow the newest nodes instead of fitting everything
const PADDING = 30;

const style = [
  {
    selector: 'node',
    style: {
      label: 'data(label)',
      'font-family': FONT,
      'font-size': 12,
      'text-wrap': 'wrap',
      'text-valign': 'center',
      'text-halign': 'center',
      color: COLORS.text,
      'border-width': 1.5,
    },
  },
  {
    selector: 'node.question',
    style: {
      shape: 'round-rectangle',
      width: 200,
      height: 52,
      'text-max-width': 184,
      'background-color': COLORS.question,
      'border-color': COLORS.question,
      color: '#fff',
      'font-weight': 600,
    },
  },
  { selector: 'node.question.current', style: { 'border-color': COLORS.current, 'border-width': 4 } },
  { selector: 'node.question.editing', style: { 'border-color': COLORS.editing, 'border-width': 4 } },
  {
    // A capability set: a group box around the capabilities one answer unlocks.
    selector: 'node.set',
    style: {
      shape: 'round-rectangle',
      'background-color': COLORS.setFill,
      'border-color': COLORS.setBorder,
      'border-style': 'dashed',
      'border-width': 1.5,
      padding: 10,
      label: '',
    },
  },
  {
    selector: 'node.end',
    style: {
      shape: 'round-rectangle',
      'corner-radius': 14,
      width: 64,
      height: 28,
      'background-color': COLORS.end,
      'border-color': COLORS.end,
      color: '#fff',
      'font-size': 11,
      'font-weight': 600,
    },
  },
  {
    selector: 'node.capability',
    style: {
      shape: 'cut-rectangle',
      width: 180,
      height: 58,
      'text-max-width': 164,
      'text-margin-y': -7,
      'background-color': COLORS.capabilityFill,
      'border-color': COLORS.capabilityBorder,
      'font-weight': 600,
    },
  },
  // With several background images, every per-image property must be a list.
  { selector: 'node.capability.sf.db', style: badgeStyle([SF_BADGE, DB_BADGE], ['38%', '62%']) },
  { selector: 'node.capability.sf.no-db', style: badgeStyle([SF_BADGE], ['50%']) },
  { selector: 'node.capability.db.no-sf', style: badgeStyle([DB_BADGE], ['50%']) },
  { selector: 'node.capability.selected', style: { 'border-width': 4 } },
  {
    selector: 'edge',
    style: {
      width: 1.5,
      'curve-style': 'bezier',
      'line-color': COLORS.edge,
      'target-arrow-color': COLORS.edge,
      'target-arrow-shape': 'triangle',
      'arrow-scale': 0.9,
    },
  },
  {
    // Answer edges carry the answer text.
    selector: 'edge.answer',
    style: {
      label: 'data(label)',
      'font-family': FONT,
      'font-size': 10,
      color: COLORS.text,
      'text-wrap': 'wrap',
      'text-max-width': 120,
      'text-background-color': COLORS.edgeLabelBg,
      'text-background-opacity': 1,
      'text-background-padding': 2,
      'text-background-shape': 'round-rectangle',
    },
  },
  // Hover cue for clickable nodes.
  { selector: 'node.clickable.hover', style: { 'overlay-color': '#000', 'overlay-opacity': 0.06, 'overlay-padding': 4 } },
];

function classesFor(node, state) {
  const c = [node.type];
  // node.type is one of: question, set, capability, end
  if (node.type === 'question') {
    if (node.current) c.push('current');
    if (state.editing === node.questionId) c.push('editing');
    if (!node.current) c.push('clickable');
  }
  if (node.type === 'capability') {
    c.push('clickable');
    c.push(node.snowflake ? 'sf' : 'no-sf', node.databricks ? 'db' : 'no-db');
    if (state.deepDive === node.capabilityId) c.push('selected');
  }
  return c.join(' ');
}

export function mountGraphView(container, store, { fitButton } = {}) {
  const cy = window.cytoscape({
    container,
    style,
    minZoom: 0.05, // low enough for "Fit to view" to show the busiest journey
    maxZoom: 2.5,
    wheelSensitivity: 0.3,
    boxSelectionEnabled: false,
    autoungrabify: true, // nodes aren't draggable; the layout owns their positions
    autounselectify: true,
  });

  let layout = null;

  // Structural fields can't be changed through ele.data(); handled separately below.
  const STRUCTURAL = new Set(['id', 'parent', 'source', 'target']);
  const plainData = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !STRUCTURAL.has(k)));

  function sync(state, { relayout }) {
    const graph = buildGraph(state.content, state.journey);
    const wantedNodes = new Map(graph.nodes.map((n) => [n.id, n]));
    const wantedEdges = new Map(graph.edges.map((e) => [e.id, e]));
    let changed = false;

    let added = cy.collection();
    cy.batch(() => {
      // 1. Add new nodes. buildGraph lists each set before its capabilities.
      const toAdd = graph.nodes
        .filter((n) => cy.getElementById(n.id).empty())
        .map((n) => ({ group: 'nodes', data: { ...n }, classes: classesFor(n, state) }));
      added = cy.add(toAdd);

      // 2. Update existing nodes, moving a capability whose set has changed.
      for (const n of graph.nodes) {
        const ele = cy.getElementById(n.id);
        if (added.contains(ele)) continue;
        ele.data(plainData(n));
        ele.classes(classesFor(n, state));
        const parent = ele.parent();
        const currentParent = parent.nonempty() ? parent.id() : undefined;
        if (currentParent !== n.parent) {
          ele.move({ parent: n.parent ?? null });
          changed = true;
        }
      }

      // 3. Remove edges that are gone or whose ends have changed, then nodes that are gone.
      //    Moves happen first, so removing an old set never takes a moved capability with it.
      cy.edges().forEach((ele) => {
        const e = wantedEdges.get(ele.id());
        if (!e || e.source !== ele.source().id() || e.target !== ele.target().id()) {
          ele.remove();
          changed = true;
        }
      });
      cy.nodes().forEach((ele) => {
        if (!ele.removed() && !wantedNodes.has(ele.id())) {
          ele.remove();
          changed = true;
        }
      });

      // 4. Add new edges and refresh the labels of existing ones.
      const edgesToAdd = [];
      for (const e of graph.edges) {
        const ele = cy.getElementById(e.id);
        if (ele.empty()) edgesToAdd.push({ group: 'edges', data: { ...e }, classes: e.kind });
        else ele.data(plainData(e));
      }
      cy.add(edgesToAdd);
      if (edgesToAdd.length || added.length) changed = true;
    });
    const newNodes = added;

    if (!changed && !relayout) return;

    // New nodes start where the question leading to them is, so they grow out of the graph.
    newNodes.nodes().forEach((node) => {
      if (node.isParent()) return; // a set's position comes from its children
      const via = node.isChild() ? node.parent() : node;
      const from = via.incomers('node').first();
      if (from.nonempty()) node.position({ ...from.position() });
    });

    runLayout(newNodes.nodes());
  }

  function runLayout(newNodes) {
    layout?.stop();
    // dagre stacks a question's answers bottom to top in the order it receives
    // them, but keeps the cards inside a set in order. So feed it the top-level
    // elements in reverse and each set's cards forwards, next to their set: both
    // then read top to bottom in content order.
    const index = new Map(cy.elements().map((ele, i) => [ele.id(), i]));
    const key = (ele) =>
      ele.isNode() && ele.isChild() ? -index.get(ele.parent().id()) + index.get(ele.id()) / 1e6 : -index.get(ele.id());
    layout = cy.layout({ ...LAYOUT, sort: (a, b) => key(a) - key(b) });
    layout.one('layoutstop', () => follow(newNodes));
    layout.run();
  }

  // Keep the newest nodes in view: fit the whole graph if it stays readable,
  // otherwise centre on the newest nodes and the nodes leading to them.
  function follow(newNodes) {
    const w = cy.width();
    const h = cy.height();
    if (!w || !h || cy.nodes().empty()) return;

    const viewportFor = (eles) => {
      const bb = eles.boundingBox();
      let zoom = Math.min((w - 2 * PADDING) / bb.w, (h - 2 * PADDING) / bb.h);
      zoom = Math.min(zoom, AUTO_ZOOM_MAX);
      return { zoom, pan: { x: w / 2 - zoom * (bb.x1 + bb.w / 2), y: h / 2 - zoom * (bb.y1 + bb.h / 2) } };
    };

    let target = viewportFor(cy.elements());
    if (target.zoom < AUTO_ZOOM_MIN && newNodes && newNodes.nonempty()) {
      const focus = newNodes.union(newNodes.incomers('node'));
      target = viewportFor(focus);
      target.zoom = Math.max(Math.min(target.zoom, AUTO_ZOOM_MAX), AUTO_ZOOM_MIN);
      const bb = focus.boundingBox();
      target.pan = { x: w / 2 - target.zoom * (bb.x1 + bb.w / 2), y: h / 2 - target.zoom * (bb.y1 + bb.h / 2) };
    }
    cy.animate({ zoom: target.zoom, pan: target.pan }, { duration: 300, easing: 'ease-out' });
  }

  function fitAll() {
    cy.animate({ fit: { eles: cy.elements(), padding: PADDING } }, { duration: 300, easing: 'ease-out' });
  }

  // Clicks
  cy.on('tap', 'node.question', (evt) => {
    const node = evt.target;
    if (node.data('current')) store.cancelReanswer();
    else store.openForReanswer(node.data('questionId'));
  });
  cy.on('tap', 'node.capability', (evt) => store.openDeepDive(evt.target.data('capabilityId')));

  // Pointer cursor and hover cue on clickable nodes.
  cy.on('mouseover', 'node.clickable', (evt) => {
    evt.target.addClass('hover');
    container.style.cursor = 'pointer';
  });
  cy.on('mouseout', 'node', (evt) => {
    evt.target.removeClass('hover');
    container.style.cursor = '';
  });

  fitButton?.addEventListener('click', fitAll);

  // Keep the canvas sized to its container (e.g. when the panel layout changes).
  new ResizeObserver(() => cy.resize()).observe(container);

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey) {
      sync(state, { relayout: false });
    } else if (state.editing !== prev.editing || state.deepDive !== prev.deepDive) {
      // Only classes change: no layout needed.
      cy.nodes().forEach((ele) => {
        const n = ele.data();
        ele.classes(classesFor(n, state));
      });
    }
  });

  sync(store.get(), { relayout: true });
  return { cy, fitAll };
}
