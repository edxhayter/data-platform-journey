// Journey graph view: draws buildGraph() output with Cytoscape and the dagre layout.
// Updates by diffing element ids, so the graph grows and prunes instead of redrawing.
import { buildGraph } from './engine.js';

const COLORS = {
  question: '#2f5d8a',
  answerFill: '#eef2e3',
  answerBorder: '#6b7f3a',
  capabilityFill: '#f3ecf8',
  capabilityBorder: '#7a4fa0',
  current: '#e8a317',
  editing: '#d9534f',
  edge: '#9aa3ab',
  capabilityEdge: '#b49ac9',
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
  rankDir: 'TB',
  nodeSep: 30,
  rankSep: 45,
  edgeSep: 12,
  animate: true,
  animationDuration: 350,
  animationEasing: 'ease-out',
  fit: false,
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
    selector: 'node.answer',
    style: {
      shape: 'round-rectangle',
      'corner-radius': 16,
      width: 136,
      height: 32,
      'text-max-width': 124,
      'font-size': 11,
      'background-color': COLORS.answerFill,
      'border-color': COLORS.answerBorder,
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
    selector: 'edge.to-capability',
    style: { 'line-color': COLORS.capabilityEdge, 'target-arrow-color': COLORS.capabilityEdge, 'line-style': 'dashed' },
  },
  // Hover cue for clickable nodes.
  { selector: 'node.clickable.hover', style: { 'overlay-color': '#000', 'overlay-opacity': 0.06, 'overlay-padding': 4 } },
];

function classesFor(node, state) {
  const c = [node.type];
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
    minZoom: 0.2,
    maxZoom: 2.5,
    wheelSensitivity: 0.3,
    boxSelectionEnabled: false,
    autoungrabify: true, // nodes aren't draggable; the layout owns their positions
    autounselectify: true,
  });

  let layout = null;

  function sync(state, { relayout }) {
    const graph = buildGraph(state.content, state.journey);
    const wanted = new Map();
    graph.nodes.forEach((n) => wanted.set(n.id, n));
    graph.edges.forEach((e) => wanted.set(e.id, e));

    const added = [];
    cy.batch(() => {
      // Remove what's gone.
      cy.elements().forEach((ele) => { if (!wanted.has(ele.id())) ele.remove(); });

      // Add what's new; update what's there.
      for (const n of graph.nodes) {
        const existing = cy.getElementById(n.id);
        const classes = classesFor(n, state);
        if (existing.nonempty()) {
          existing.data(n);
          existing.classes(classes);
        } else {
          added.push({ group: 'nodes', data: { ...n }, classes });
        }
      }
      for (const e of graph.edges) {
        if (cy.getElementById(e.id).empty()) {
          const toCapability = e.target.startsWith('c:');
          added.push({ group: 'edges', data: { ...e }, classes: toCapability ? 'to-capability' : '' });
        }
      }
    });

    if (added.length === 0 && !relayout) return;

    const newEles = cy.add(added);
    // New nodes start at the node that leads to them, so they grow out of the graph.
    newEles.nodes().forEach((node) => {
      const parent = node.incomers('node').first();
      if (parent.nonempty()) node.position({ ...parent.position() });
    });

    runLayout(newEles.nodes());
  }

  function runLayout(newNodes) {
    layout?.stop();
    layout = cy.layout(LAYOUT);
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
