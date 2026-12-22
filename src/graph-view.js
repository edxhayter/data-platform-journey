// Journey graph view: draws buildGraph() output with Cytoscape and the dagre layout.
// Updates by diffing element ids, so the graph grows and prunes instead of redrawing.
import { buildGraph, nextQuestion, stageNodeId } from './engine.js';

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
  stageFill: '#eef2f6',
  stageBorder: '#c9d3dd',
  stageText: '#2f3a44',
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

// Below this zoom, 12 px node text is under about 5.5 px on screen. Zooming out past
// it collapses the graph into the stage overview; zooming back in past
// OVERVIEW_EXIT opens the stages again (the gap stops it flipping back and forth).
const READABLE_ZOOM = 0.45;
const OVERVIEW_EXIT = 0.7;
// Size of a folded stage box, used to predict how wide the graph will be after folding.
const FOLDED_SIZE = { w: 240, h: 90 };
const UNMEASURED_STAGE = { w: 600, h: 400 }; // a guess for a stage not yet laid out
const DEFAULT_STAGE_GAP = 150;

const capabilityCount = (n) => `${n} ${n === 1 ? 'capability' : 'capabilities'}`;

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
    // A lifecycle stage: a box around its questions and capability sets, titled above.
    selector: 'node.stage',
    style: {
      shape: 'round-rectangle',
      'background-color': COLORS.stageFill,
      'border-color': COLORS.stageBorder,
      'border-width': 1,
      padding: 24,
      label: 'data(label)',
      'text-valign': 'top',
      'text-halign': 'center',
      'text-margin-y': -8,
      'text-events': 'yes', // the title can be clicked
      'font-size': 16,
      'font-weight': 700,
      color: COLORS.stageText,
    },
  },
  {
    selector: 'node.stage.folded',
    style: {
      width: FOLDED_SIZE.w,
      height: FOLDED_SIZE.h,
      padding: 0,
      label: (ele) => `${ele.data('label')}\n${capabilityCount(ele.data('capabilityCount'))}`,
      'text-valign': 'center',
      'text-margin-y': 0,
      'text-max-width': FOLDED_SIZE.w - 20,
      'font-size': 18,
      'line-height': 1.4,
      'border-width': 2,
    },
  },
  // Stage overview (zoomed out): every stage is a box with large text; edges are unlabelled.
  {
    selector: 'node.stage.folded.overview',
    style: { height: 130, 'font-size': 28, 'line-height': 1.25, 'text-max-width': FOLDED_SIZE.w - 20 },
  },
  { selector: 'edge.overview', style: { 'text-opacity': 0 } },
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
  // node.type is one of: stage, question, set, capability, end
  if (node.type === 'stage' && node.folded) c.push('folded', 'clickable');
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
  let folded = []; // stages folded in the graph as drawn
  let correcting = false; // one correction pass is allowed after a layout
  const stageSizes = new Map(); // stage -> { w, h } measured while open
  let stageGap = DEFAULT_STAGE_GAP;
  let overview = false; // zoomed out: every stage folded into one box
  let anchor = null; // after the next layout, where to put the view (see setOverview)

  // The stages that must stay open: the current question's (the last stage once the
  // journey is complete) and the stage of a question being re-answered.
  function protectedStages(state) {
    const { content, journey } = state;
    const stageOf = (id) => content.questions.find((q) => q.id === id)?.stage;
    const keep = new Set();
    const current = nextQuestion(content, journey);
    if (current) keep.add(current.stage);
    else if (journey.steps.length) keep.add(stageOf(journey.steps.at(-1).questionId));
    if (state.editing) keep.add(stageOf(state.editing));
    return keep;
  }

  function journeyStages(state) {
    const { content, journey } = state;
    const ids = journey.steps.map((s) => s.questionId);
    const current = nextQuestion(content, journey);
    if (current) ids.push(current.id);
    const stages = [];
    for (const id of ids) {
      const stage = content.questions.find((q) => q.id === id)?.stage;
      if (stage && stages.at(-1) !== stage) stages.push(stage);
    }
    return stages;
  }

  // Fold the oldest stages until the graph is predicted to fit the canvas at a
  // readable zoom (design Decision 4). The reader's own choices always win.
  function chooseFolded(state) {
    const stages = journeyStages(state);
    if (overview) return stages;
    const overrides = state.stageOverrides ?? {};
    const keep = protectedStages(state);
    const result = new Set(stages.filter((st) => overrides[st] === 'folded' && !keep.has(st)));
    const w = cy.width();
    const h = cy.height();
    if (!w || !h) return [...result];

    const sizeOf = (st) => (result.has(st) ? FOLDED_SIZE : stageSizes.get(st) ?? UNMEASURED_STAGE);
    const fits = () => {
      const width = stages.reduce((sum, st) => sum + sizeOf(st).w, 0) + stageGap * Math.max(stages.length - 1, 0);
      const height = Math.max(...stages.map((st) => sizeOf(st).h));
      return Math.min((w - 2 * PADDING) / width, (h - 2 * PADDING) / height) >= READABLE_ZOOM;
    };
    for (const st of stages) {
      if (fits()) break;
      if (keep.has(st) || overrides[st]) continue;
      result.add(st);
    }
    return stages.filter((st) => result.has(st));
  }

  // After a layout: remember each open stage's size and the gap between stages.
  function measureStages() {
    const boxes = cy.nodes('.stage');
    if (boxes.empty()) return;
    let total = 0;
    boxes.forEach((n) => {
      const bb = n.boundingBox({ includeLabels: false });
      total += bb.w;
      if (!n.data('folded')) stageSizes.set(n.data('stage'), { w: bb.w, h: bb.h });
    });
    if (boxes.length > 1) {
      const all = boxes.boundingBox({ includeLabels: false });
      stageGap = Math.max(0, (all.w - total) / (boxes.length - 1));
    }
  }

  const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  const markOverview = () => cy.batch(() => cy.elements().toggleClass('overview', overview));

  // The stage box nearest the middle of the canvas: the one the reader is looking at.
  function stageInView() {
    const mid = { x: cy.width() / 2, y: cy.height() / 2 };
    let best = null;
    let bestDist = Infinity;
    cy.nodes('.stage').forEach((n) => {
      const bb = n.renderedBoundingBox({ includeLabels: false });
      const dx = Math.max(bb.x1 - mid.x, 0, mid.x - bb.x2);
      const dy = Math.max(bb.y1 - mid.y, 0, mid.y - bb.y2);
      const d = Math.hypot(dx, dy);
      if (d < bestDist) { bestDist = d; best = n; }
    });
    return best;
  }

  // Switch the stage overview on or off, then lay out again without animation.
  // `focus` says where the view goes afterwards:
  //   'keep'  the stage in view stays at the same spot on screen, at the same zoom
  //   'fit'   fit the whole graph
  //   a stage name: fit that stage
  function setOverview(on, focus = 'keep') {
    const node = focus === 'keep' ? stageInView() : null;
    anchor = {
      focus,
      stage: node?.data('stage'),
      rendered: node ? { ...node.renderedPosition() } : null,
      zoom: cy.zoom(),
    };
    overview = on;
    sync(store.get(), { relayout: true });
  }

  function applyAnchor() {
    const a = anchor;
    anchor = null;
    if (a.focus === 'fit') return fitAll();
    if (a.focus !== 'keep') {
      const node = cy.getElementById(stageNodeId(a.focus));
      if (node.empty()) return fitAll();
      const bb = node.boundingBox();
      const w = cy.width();
      const h = cy.height();
      let zoom = Math.min((w - 2 * PADDING) / bb.w, (h - 2 * PADDING) / bb.h, AUTO_ZOOM_MAX);
      zoom = Math.max(zoom, READABLE_ZOOM);
      cy.animate({ zoom, center: { eles: node } }, { duration: 300, easing: 'ease-out' });
      return;
    }
    const node = a.stage ? cy.getElementById(stageNodeId(a.stage)) : cy.collection();
    if (node.empty() || !a.rendered) return;
    const p = node.position();
    cy.viewport({ zoom: a.zoom, pan: { x: a.rendered.x - a.zoom * p.x, y: a.rendered.y - a.zoom * p.y } });
  }

  // Zooming with the wheel or a pinch crosses into and out of the overview.
  cy.on('scrollzoom pinchzoom', () => {
    if (anchor) return; // a switch is already under way
    const zoom = cy.zoom();
    if (!overview && zoom < READABLE_ZOOM && cy.nodes('.stage').nonempty()) setOverview(true);
    else if (overview && zoom > OVERVIEW_EXIT) setOverview(false);
  });

  // Structural fields can't be changed through ele.data(); handled separately below.
  const STRUCTURAL = new Set(['id', 'parent', 'source', 'target']);
  const plainData = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !STRUCTURAL.has(k)));

  function sync(state, { relayout }) {
    folded = chooseFolded(state);
    const graph = buildGraph(state.content, state.journey, { folded });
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
        // Replace the data, dropping keys the new node no longer has (such as folded).
        const stale = Object.keys(ele.data()).filter((k) => !STRUCTURAL.has(k) && !(k in n));
        if (stale.length) ele.removeData(stale.join(' '));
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
    markOverview();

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
    // Switching the overview is instant: the view is then moved to keep the
    // reader's place, which an animation would fight.
    const animate = LAYOUT.animate && !anchor;
    layout?.stop();
    // dagre stacks a question's answers bottom to top in the order it receives
    // them, but keeps the cards inside a set in order. So feed it the top-level
    // elements in reverse and each set's cards forwards, next to their set: both
    // then read top to bottom in content order.
    const index = new Map(cy.elements().map((ele, i) => [ele.id(), i]));
    const key = (ele) =>
      ele.isNode() && ele.isChild() ? -index.get(ele.parent().id()) + index.get(ele.id()) / 1e6 : -index.get(ele.id());
    // Lay out instantly, put each set's cards back in content order (dagre's crossing
    // heuristics can flip a stack), then animate from the old positions to the new ones.
    const before = new Map(cy.nodes().map((n) => [n.id(), { ...n.position() }]));
    cy.layout({ ...LAYOUT, animate: false, sort: (a, b) => key(a) - key(b) }).run();
    const capabilityOrder = new Map(store.get().content.capabilities.map((c, i) => [c.id, i]));
    cy.nodes('.set').forEach((set) => {
      const cards = set.children();
      if (cards.length < 2) return;
      const slots = cards.map((c) => ({ ...c.position() })).sort((a, b) => a.y - b.y);
      cards
        .sort((a, b) => capabilityOrder.get(a.data('capabilityId')) - capabilityOrder.get(b.data('capabilityId')))
        .forEach((c, i) => c.position(slots[i]));
    });
    const after = new Map(cy.nodes().filter((n) => !n.isParent()).map((n) => [n.id(), { ...n.position() }]));
    cy.nodes().forEach((n) => { if (!n.isParent() && before.has(n.id())) n.position(before.get(n.id())); });
    layout = cy.layout({
      name: 'preset',
      positions: (n) => after.get(n.id()),
      animate,
      animationDuration: LAYOUT.animationDuration,
      animationEasing: LAYOUT.animationEasing,
      fit: false,
    });
    layout.one('layoutstop', () => {
      measureStages();
      // If the prediction missed, fold or unfold once more, then settle.
      const state = store.get();
      if (!correcting && !sameList(chooseFolded(state), folded)) {
        correcting = true;
        sync(state, { relayout: true });
        correcting = false;
        return;
      }
      if (anchor) applyAnchor();
      else follow(newNodes);
    });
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

  // When the deep dive opens beside the graph, the canvas narrows: once it has,
  // bring the chosen capability back into view if it is now outside it.
  function keepSelectedInView(capabilityId) {
    if (!capabilityId) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      cy.resize();
      const node = cy.getElementById(`c:${capabilityId}`);
      if (node.empty() || !container.offsetWidth) return;
      const bb = node.renderedBoundingBox();
      const inside = bb.x1 >= 0 && bb.y1 >= 0 && bb.x2 <= cy.width() && bb.y2 <= cy.height();
      if (!inside) cy.animate({ center: { eles: node } }, { duration: 300, easing: 'ease-out' });
    }));
  }

  // Fit the whole graph. If it would be too small to read, show the stage overview instead.
  function fitAll() {
    const bb = cy.elements().boundingBox();
    const zoom = Math.min((cy.width() - 2 * PADDING) / bb.w, (cy.height() - 2 * PADDING) / bb.h);
    if (!overview && zoom < READABLE_ZOOM && cy.nodes('.stage').nonempty()) {
      setOverview(true, 'fit');
      return;
    }
    cy.animate({ fit: { eles: cy.elements(), padding: PADDING } }, { duration: 300, easing: 'ease-out' });
  }

  // Clicks
  cy.on('tap', 'node.question', (evt) => {
    const node = evt.target;
    if (node.data('current')) store.cancelReanswer();
    else store.openForReanswer(node.data('questionId'));
  });
  cy.on('tap', 'node.capability', (evt) => store.openDeepDive(evt.target.data('capabilityId')));
  // A folded stage unfolds when clicked; an open stage folds when its title is clicked.
  cy.on('tap', 'node.stage', (evt) => {
    const node = evt.target;
    const stage = node.data('stage');
    if (node.data('folded')) {
      if (overview) {
        // Leave the overview and open this stage, fitted to the canvas.
        overview = false;
        anchor = { focus: stage };
        if (store.get().stageOverrides[stage] === 'open') sync(store.get(), { relayout: true });
        else store.setStageFold(stage, 'open');
      } else {
        store.setStageFold(stage, 'open');
      }
    } else if (evt.position.y < node.boundingBox({ includeLabels: false }).y1) {
      if (protectedStages(store.get()).has(stage)) return;
      store.setStageFold(stage, 'folded');
    }
  });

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
    if (state.journey !== prev.journey || state.stageOverrides !== prev.stageOverrides || state.editing !== prev.editing) {
      // Answering, re-answering or folding a stage leaves the overview.
      overview = false;
      sync(state, { relayout: false });
    } else if (state.deepDive !== prev.deepDive) {
      keepSelectedInView(state.deepDive);
      // Only classes change: no layout needed.
      cy.nodes().forEach((ele) => {
        const n = ele.data();
        ele.classes(classesFor(n, state));
      });
      markOverview();
    }
  });

  sync(store.get(), { relayout: true });

  // Called when the diagram is shown again after the list: the canvas had no size
  // while hidden, so fold and lay out again for the space it has now.
  function show() {
    cy.resize();
    sync(store.get(), { relayout: true });
  }

  return { cy, fitAll, show };
}
