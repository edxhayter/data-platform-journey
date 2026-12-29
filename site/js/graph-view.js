// Journey graph view: draws buildGraph() output with Cytoscape and the dagre layout.
// Updates by diffing element ids, so the graph grows and prunes instead of redrawing.
import { buildGraph, nextQuestion, stageNodeId } from './engine.js';

import { overviewGrid } from './overview-layout.js';

// Colours and the font come from the CSS tokens in styles.css (design Decision 1),
// read once when the graph starts.
function readTokens() {
  const css = getComputedStyle(document.documentElement);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    panel: v('--panel', '#ffffff'),
    stageFill: v('--stage-fill', '#f1f4f9'),
    onInk: v('--on-ink', '#ffffff'),
    ink: v('--ink', '#262b3a'),
    inkHover: v('--ink-hover', '#3b4257'),
    muted: v('--muted', '#5f6779'),
    line: v('--line', '#dfe4ec'),
    lineStrong: v('--line-strong', '#8b93a3'),
    wire: v('--wire', '#8b93a3'),
    font: v('--font', 'Lexend, system-ui, sans-serif'),
  };
}

// Readers who ask for reduced motion get every new view straight away.
const REDUCED_MOTION = typeof window !== 'undefined'
  && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const DURATION = REDUCED_MOTION ? 0 : 300;

const LAYOUT = {
  name: 'dagre',
  rankDir: 'LR',
  nodeSep: 28,
  rankSep: 130, // room for each answer's label on its own run into its set
  edgeSep: 14,
  animate: !REDUCED_MOTION,
  animationDuration: 350,
  animationEasing: 'ease-out',
  fit: false,
  // An answer that goes straight on skips the set column, so give it two ranks
  // of length: every answer label then gets the same room.
  // An edge into or out of a folded stage carries no label, so it needs no extra room.
  minLen: (edge) => (edge.data('skip') && edge.data('label') && !edge.connectedNodes('.folded').length ? 2 : 1),
};

const AUTO_ZOOM_MAX = 1.1; // don't zoom in past this when following the journey
const AUTO_ZOOM_MIN = 0.72;
const UPCOMING_H = 36; // a stage still ahead: a slim placeholder, not a tile
const UPCOMING_PAD = 14;
const BAND_ZOOM_MIN = 0.75; // the least zoom the graph takes in the band over the deep dive
const FOCUS_MS = 240; // into and out of focus mode: quicker than a layout, as the panel waits on it
const FOCUS_ROW_H = 150; // a focused stage's height at zoom 1: one question, padded
const STAGE_GAP = 90; // space between neighbouring stage boxes
const SET_GAP = 28; // space between stacked answer sets
const SKIP_SLOT = 36; // room kept on the centre line for an answer that goes straight on
const TAXI_TURN = 22; // how far after its source an edge turns // below this, follow the newest nodes instead of fitting everything
const PADDING = 30;
const STAGE_PAD = 32; // room inside a stage region; its top strip holds the name and count
const STAGE_INSET = 16; // where the name and count sit in from the region's sides

// Below this zoom, 14 px node text is under about 9 px on screen, too small to read
// comfortably. Zooming out past it collapses the graph into the stage overview;
// zooming back in past OVERVIEW_EXIT opens the stages again (the gap stops it
// flipping back and forth).
const READABLE_ZOOM = 0.65;
const OVERVIEW_EXIT = 0.9;
// Size of a folded stage box, used to predict how wide the graph will be after folding.
const FOLDED_SIZE = { w: 200, h: 110 };
const OVERVIEW_SIZE = { w: 240, h: 150 };
const OVERVIEW_GAP = { x: 60, y: 70 };
const UNMEASURED_STAGE = { w: 600, h: 400 }; // a guess for a stage not yet laid out
const DEFAULT_STAGE_GAP = 150;

const capabilityCount = (n) => `${n} ${n === 1 ? 'capability' : 'capabilities'}`;

// A folded stage shows its name above its capability count. Cytoscape draws one
// label at one size and weight, so the tile's
// text is drawn once onto a canvas in the page's (loaded) font and used as the node's
// image. Drawn at 3x so it stays sharp when zoomed in.
const tileCache = new Map();
function tileImage(t, name, count, size, large) {
  const key = `${name}|${count}|${size.w}|${size.h}|${large}`;
  if (tileCache.has(key)) return tileCache.get(key);
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = size.w * scale;
  canvas.height = size.h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';
  const family = t.font;
  // The name, with its count in words under it: a step in the journey, not a figure.
  const pad = large ? 18 : 14;
  const nameSize = large ? 20 : 15;
  const countSize = large ? 15 : 13;
  const gap = large ? 8 : 6;
  const top = (size.h - nameSize - gap - countSize) / 2;
  ctx.fillStyle = t.ink;
  ctx.font = `500 ${nameSize}px ${family}`;
  ctx.fillText(name, pad, top + nameSize * 0.8, size.w - 2 * pad);
  ctx.fillStyle = t.muted;
  ctx.font = `400 ${countSize}px ${family}`;
  ctx.fillText(capabilityCount(count), pad, top + nameSize + gap + countSize * 0.8, size.w - 2 * pad);
  const url = canvas.toDataURL('image/png');
  tileCache.set(key, url);
  return url;
}

// Text measured in the page's font, for labels Cytoscape cannot place by itself.
let measureCtx = null;
function textWidth(text, font) {
  measureCtx ??= document.createElement('canvas').getContext('2d');
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

// Lines a label wraps to at a given width (greedy, by words, as Cytoscape wraps).
function lineCount(text, font, maxWidth) {
  let lines = 1;
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, font) > maxWidth) { lines += 1; line = word; } else line = next;
  }
  return lines;
}

// A stage's count ("2 capabilities", "answering now"), set muted at the right of the
// region's top strip, opposite its name. Drawn at 3x as an image, like the tiles.
const COUNT_SIZE = { w: 220, h: STAGE_PAD };
const countCache = new Map();
function countImage(t, text) {
  if (countCache.has(text)) return countCache.get(text);
  const scale = 3;
  const canvas = document.createElement('canvas');
  canvas.width = COUNT_SIZE.w * scale;
  canvas.height = COUNT_SIZE.h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.font = `400 13px ${t.font}`;
  ctx.fillStyle = t.muted;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, COUNT_SIZE.w - STAGE_INSET, 22);
  const url = canvas.toDataURL('image/png');
  countCache.set(text, url);
  return url;
}

// The navy bar down a capability's left edge (Cytoscape has no per-side border).
const leftBar = (color) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="4" height="8"><rect width="4" height="8" fill="${color}"/></svg>`);

function capabilityLabel(ele) {
  const sf = ele.data('snowflake');
  const db = ele.data('databricks');
  const only = sf && !db ? 'Snowflake only' : db && !sf ? 'Databricks only' : '';
  return only ? `${ele.data('label')}\n${only}` : ele.data('label');
}

function buildStyle(t) {
  return [
    {
      selector: 'node',
      style: {
        label: 'data(label)',
        'font-family': t.font,
        'font-size': 14,
        'font-weight': 400,
        'text-wrap': 'wrap',
        'text-valign': 'center',
        'text-halign': 'center',
        color: t.ink,
        shape: 'rectangle',
        // No drawn edges: a stage is a pale region, a tile is white with a navy bar.
        // Only a state (the question being asked or changed) earns an outline.
        'border-width': 0,
        'border-color': t.ink,
        'background-color': t.panel,
      },
    },
    {
      selector: 'node.question',
      style: {
        width: 210,
        // A question that wraps to three lines gets the room for them.
        height: (ele) => (lineCount(ele.data('label') ?? '', `400 14px ${t.font}`, 190) > 2 ? 76 : 58),
        'text-max-width': 190,
        'background-color': t.ink,
        color: t.onInk,
        'line-height': 1.3,
      },
    },
    {
      // The question being asked: white, with a dashed navy outline.
      selector: 'node.question.current',
      style: { 'background-color': t.panel, color: t.ink, 'border-color': t.ink, 'border-width': 1.5, 'border-style': 'dashed' },
    },
    {
      // A question being re-answered: white, with a solid navy outline.
      selector: 'node.question.editing',
      style: { 'background-color': t.panel, color: t.ink, 'border-color': t.ink, 'border-width': 2.5, 'border-style': 'solid' },
    },
    {
      // An open lifecycle stage: a pale region behind its questions and capabilities
      // (white tiles on it, as white panels sit on the page). Its top strip carries
      // the name at the left and the count, muted, at the right.
      selector: 'node.stage',
      style: {
        'background-color': t.stageFill,
        padding: STAGE_PAD,
        label: 'data(label)',
        'text-valign': 'top',
        'text-halign': 'center',
        'text-margin-y': 27,
        // Set after each layout, so the name starts at the region's left inset.
        'text-margin-x': (ele) => ele.data('labelShift') ?? 0,
        'background-image': (ele) => countImage(t, ele.data('answering') ? 'answering now' : capabilityCount(ele.data('openCount') ?? 0)),
        'background-width': COUNT_SIZE.w,
        'background-height': COUNT_SIZE.h,
        'background-position-x': '100%',
        'background-position-y': '0%',
        'background-fit': 'none',
        'background-repeat': 'no-repeat',
        'text-events': 'yes', // the title can be clicked
        'font-size': 15,
        'font-weight': 500,
        color: t.ink,
      },
    },
    {
      selector: 'node.stage.folded',
      style: {
        width: FOLDED_SIZE.w,
        height: FOLDED_SIZE.h,
        padding: 0,
        label: '',
        'background-position-x': '0%',
        'background-color': t.stageFill,
        'background-image': (ele) => tileImage(t, ele.data('label'), ele.data('capabilityCount') ?? 0, FOLDED_SIZE, false),
        'background-width': '100%',
        'background-height': '100%',
        'background-fit': 'none',
      },
    },
    // The stages still ahead: the folded tile's shape, half as strong, with only a
    // name. They lead nowhere yet, so they take no clicks.
    // An empty, dashed placeholder (dashed, like the question being answered, means
    // "not filled in yet"): only the stage's name, muted, and no fill or count.
    {
      selector: 'node.stage.upcoming',
      style: {
        width: (ele) => textWidth(ele.data('label'), `400 13px ${t.font}`) + 2 * UPCOMING_PAD,
        height: UPCOMING_H,
        'background-opacity': 0,
        'background-image': 'none',
        'border-width': 1,
        'border-style': 'dashed',
        'border-color': t.wire,
        label: 'data(label)',
        'font-family': t.font,
        'font-size': 13,
        color: t.muted,
        'text-valign': 'center',
        'text-halign': 'center',
        'text-margin-x': 0,
        'text-margin-y': 0,
        padding: 0,
      },
    },
    // Stage overview (zoomed out): every stage is a larger tile; edges carry no text.
    {
      selector: 'node.stage.folded.overview',
      style: {
        width: OVERVIEW_SIZE.w,
        height: OVERVIEW_SIZE.h,
        'background-image': (ele) => tileImage(t, ele.data('label'), ele.data('capabilityCount') ?? 0, OVERVIEW_SIZE, true),
      },
    },
    { selector: 'edge.overview', style: { 'text-opacity': 0 } },
    {
      // A capability set: an invisible container, so the answer's line runs straight
      // to its capabilities.
      selector: 'node.set',
      style: { 'background-opacity': 0, 'border-width': 0, padding: 4, label: '' },
    },
    {
      selector: 'node.end',
      style: {
        width: 70,
        height: 34,
        'background-color': t.ink,
        color: t.onInk,
        'font-weight': 500,
      },
    },
    {
      selector: 'node.capability',
      style: {
        label: capabilityLabel,
        width: 200,
        height: (ele) => (ele.data('snowflake') && ele.data('databricks') ? 42 : 56),
        'text-max-width': 176,
        'text-halign': 'center',
        'line-height': 1.35,
        'background-image': leftBar(t.ink),
        'background-width': 4,
        'background-height': '100%',
        'background-position-x': '0%',
        'background-position-y': '0%',
        'background-fit': 'none',
        'background-repeat': 'no-repeat',
      },
    },
    { selector: 'node.capability.selected', style: { 'background-color': t.ink, color: t.onInk } },
    {
      // Lines run only across and down: out of the source, down a short trunk, then
      // along their own run into the target.
      selector: 'edge',
      style: {
        width: 1.4,
        'curve-style': 'taxi',
        'taxi-direction': 'rightward',
        'taxi-turn': TAXI_TURN,
        'taxi-turn-min-distance': 8,
        'line-color': t.wire,
        'target-arrow-shape': 'none',
      },
    },
    {
      // Answer edges carry the answer text on the run into their set.
      selector: 'edge.answer',
      style: {
        // A target label sits on the edge's own run into its set, clear of the shared trunk.
        'target-label': 'data(label)',
        'font-family': t.font,
        'font-size': 12.5,
        color: t.muted,
        'text-wrap': 'wrap',
        'text-max-width': 104,
        // Answer labels sit on their stage's region, so they take its colour.
        'text-background-color': t.stageFill,
        'text-background-opacity': 1,
        'text-background-padding': 3,
        'text-background-shape': 'rectangle',
        // Set after each layout so the label sits halfway along its own run.
        'target-text-offset': (ele) => ele.data('labelOffset') ?? 60,
      },
    },
    { selector: 'edge.upcoming', style: { 'line-style': 'dotted', 'line-opacity': 0.6 } },
    // In a wrapped overview, a line to the next row drops through the gap between rows.
    { selector: 'edge.wrap', style: { 'taxi-direction': 'downward', 'taxi-turn': '50%' } },
    // Hover cues for clickable nodes, now that no node has an edge to darken:
    // a capability's bar widens, an answered question lightens, a folded stage turns white.
    { selector: 'node.capability.hover', style: { 'background-width': 8 } },
    { selector: 'node.capability.selected.hover', style: { 'background-width': 4 } },
    { selector: 'node.question.clickable.hover', style: { 'background-color': t.inkHover } },
    { selector: 'node.stage.folded.hover', style: { 'background-color': t.panel } },
  ];
}

function classesFor(node, state) {
  const c = [node.type];
  // node.type is one of: stage, question, set, capability, end
  if (node.type === 'stage' && node.folded) c.push('folded', node.upcoming ? 'upcoming' : 'clickable');
  if (node.type === 'question') {
    if (node.current) c.push('current');
    if (state.editing === node.questionId) c.push('editing');
    if (!node.current) c.push('clickable');
  }
  if (node.type === 'capability') {
    c.push('clickable');
    if (state.deepDive === node.capabilityId) c.push('selected');
  }
  return c.join(' ');
}

export function mountGraphView(container, store, { fitButton, zoomIn, zoomOut, zoomLevel } = {}) {
  const tokens = readTokens();
  // On a phone the diagram sits in a scrolling page: one finger scrolls the page past
  // it, two fingers pan and zoom the diagram. Cytoscape cancels the browser's scroll
  // for any touch that starts on a node (stage regions included), so for one-finger
  // touches that start on the diagram its preventDefault is made a no-op. It still
  // sees the movement, so a swipe is never taken for a tap. Registered before
  // Cytoscape starts, so these listeners run ahead of its own.
  const touchPage = window.matchMedia('(max-width: 700px) and (pointer: coarse)');
  let touchOnGraph = false;
  const letPageScroll = (e) => {
    if (e.type === 'touchstart') touchOnGraph = container.contains(e.target);
    if (!touchPage.matches || !touchOnGraph) return;
    if (e.touches.length <= 1) Object.defineProperty(e, 'preventDefault', { value: () => {} });
    if (cy) cy.userPanningEnabled(e.touches.length > 1);
  };
  let cy = null;
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    window.addEventListener(type, letPageScroll, { capture: true, passive: false });
  }
  cy = window.cytoscape({
    container,
    style: buildStyle(tokens),
    minZoom: 0.05, // low enough for "Zoom to fit" to show the busiest journey
    maxZoom: 2.5,
    wheelSensitivity: 0.3,
    boxSelectionEnabled: false,
    autoungrabify: true, // nodes aren't draggable; the layout owns their positions
    autounselectify: true,
  });
  const onePanMode = () => cy.userPanningEnabled(!touchPage.matches);
  onePanMode();
  touchPage.addEventListener('change', onePanMode);

  let layout = null;
  let folded = []; // stages folded in the graph as drawn
  let correcting = false; // one correction pass is allowed after a layout
  const stageSizes = new Map(); // stage -> { w, h } measured while open
  let stageGap = DEFAULT_STAGE_GAP;
  let overview = false; // zoomed out: every stage folded into one box
  let anchor = null; // after the next layout, where to put the view (see setOverview)
  let wrapped = false; // the overview is drawn in more than one row
  let layouts = 0; // how many layouts have run: a saved view is stale after one
  let savedView = null; // the view before the deep dive made room, to go back to
  // Focus mode, while the deep dive is open under the graph: { id, stage, layouts }.
  // The capability's stage shows only the path to it; every other stage is folded.
  let focus = null;
  // Where the view goes during the next layout, moving with it (not after it):
  //   { pin: node id, x, y, zoom }  that node ends at (x, y) on the canvas
  //   { viewport: { zoom, pan } }   the view ends there
  // plus done(), called once the layout and the view are still.
  let viewTarget = null;
  let graphOrder = new Map(); // element id -> its place in the last buildGraph output
  let pendingStage = null; // a stage clicked in the band: open it once the panel has gone

  // The stages that must stay open: the current question's (the last stage once the
  // journey is complete) and the stage of a question being re-answered.
  function protectedStages(state) {
    const { content, journey } = state;
    const stageOf = (id) => content.questions.find((q) => q.id === id)?.stage;
    const keep = new Set();
    const current = nextQuestion(content, journey);
    if (current) keep.add(current.stage);
    // The stage just answered stays open too, so its new capabilities stay in view.
    if (journey.steps.length) keep.add(stageOf(journey.steps.at(-1).questionId));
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
    // Focused: every stage but the capability's own is folded to its overview tile,
    // except the stage being answered, which keeps its question in view.
    if (focus) {
      const answering = nextQuestion(state.content, state.journey)?.stage;
      return stages.filter((st) => st !== focus.stage && st !== answering);
    }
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

  // Mark overview elements, and give each open stage the count its title shows.
  const markOverview = () => cy.batch(() => {
    cy.elements().toggleClass('overview', overview);
    cy.nodes('.stage').forEach((n) => {
      if (n.data('folded')) return;
      // Focused, a stage draws one capability but still counts them all.
      const count = n.data('focusCount') ?? n.descendants('.capability').length;
      n.data({ openCount: count, answering: count === 0 && n.descendants('.question.current').nonempty() });
    });
  });

  // The stage box nearest the middle of the canvas: the one the reader is looking at.
  function stageInView() {
    const mid = { x: cy.width() / 2, y: cy.height() / 2 };
    let best = null;
    let bestDist = Infinity;
    cy.nodes('.stage').not('.upcoming').forEach((n) => {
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
    // A wrapped overview moves the stages onto new rows, so there is no old spot to
    // keep: show the whole overview instead.
    if (a.focus === 'fit' || (overview && wrapped)) return fitAll();
    if (a.focus !== 'keep') {
      const node = cy.getElementById(stageNodeId(a.focus));
      if (node.empty()) return fitAll();
      const bb = node.boundingBox();
      const w = cy.width();
      const h = cy.height();
      let zoom = Math.min((w - 2 * PADDING) / bb.w, (h - 2 * PADDING) / bb.h, AUTO_ZOOM_MAX);
      zoom = Math.max(zoom, READABLE_ZOOM);
      cy.animate({ zoom, center: { eles: node } }, { duration: DURATION, easing: 'ease-out' });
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
    // The stages ahead are shown except in the overview, which is the journey so far.
    const graph = buildGraph(state.content, state.journey, { folded, upcoming: !overview, focus: focus?.id });
    graphOrder = new Map([...graph.nodes, ...graph.edges].map((x, i) => [x.id, i]));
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
    // Updating a node's data drops keys the content does not supply, the name's
    // offset among them: place the names again (a layout refines them).
    placeStageNames();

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
    layouts += 1;
    // Focused and nothing else asked for: the capability's tile stays where it is.
    if (focus && !viewTarget) {
      const tile = cy.getElementById(`c:${focus.id}`);
      if (tile.nonempty()) viewTarget = { pin: tile.id(), ...tile.renderedPosition(), zoom: cy.zoom() };
    }
    const target = viewTarget;
    viewTarget = null;
    // Switching the overview is instant: the view is then moved to keep the
    // reader's place, which an animation would fight.
    const animate = LAYOUT.animate && !anchor;
    layout?.stop();
    // dagre stacks a question's answers bottom to top in the order it receives
    // them, but keeps the cards inside a set in order. So feed it the top-level
    // elements in reverse and each set's cards forwards, next to their set: both
    // then read top to bottom in content order.
    // In journey order (as buildGraph lists them), not the order elements were added:
    // a branch that comes back after focus mode then lands where it was before.
    const index = new Map(cy.elements().map((ele, i) => [ele.id(), graphOrder.get(ele.id()) ?? 1e5 + i]));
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
    alignSpine();
    closeStageGaps();
    centreAnswerLabels();
    const after = new Map(cy.nodes().filter((n) => !n.isParent()).map((n) => [n.id(), { ...n.position() }]));
    placeStageNames();
    cy.edges('.wrap').removeClass('wrap');
    if (overview) wrapOverview(after);
    cy.nodes().forEach((n) => { if (!n.isParent() && before.has(n.id())) n.position(before.get(n.id())); });
    // The view to end on, if one was asked for. It moves with the nodes, with the same
    // timing and easing, so a pinned node stays put on screen the whole way.
    let view = null;
    if (target?.viewport) view = target.viewport;
    else if (target?.pin && after.has(target.pin)) {
      const p = after.get(target.pin);
      view = { zoom: target.zoom, pan: { x: target.x - target.zoom * p.x, y: target.y - target.zoom * p.y } };
    }
    const duration = target?.duration ?? LAYOUT.animationDuration;
    layout = cy.layout({
      name: 'preset',
      positions: (n) => after.get(n.id()),
      animate,
      animationDuration: duration,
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
      if (view) {
        if (!animate) cy.viewport(view);
        target.done?.();
      } else if (anchor) applyAnchor();
      else follow(newNodes);
    });
    if (view && animate) {
      cy.stop();
      cy.animate(view, { duration, easing: LAYOUT.animationEasing });
    }
    layout.run();
  }

  // dagre puts each question at its own height, and not always in the middle of its
  // answers. Put the questions, folded stages and End on one line, and stack each
  // question's answer sets evenly above and below it. An answer that goes straight
  // on keeps the middle slot, so its line runs straight.
  function alignSpine() {
    const Y = 0;
    cy.nodes('.question, .end, .stage.folded').forEach((n) => { if (!n.isParent()) n.position('y', Y); });
    cy.nodes('.question').forEach((q) => {
      const out = q.outgoers('edge.answer');
      const sets = out.targets('.set').sort((a, b) => a.position('y') - b.position('y'));
      if (sets.empty()) return;
      const items = sets.map((set) => ({ set, h: set.boundingBox({ includeLabels: false }).h }));
      if (out.some((e) => e.data('skip'))) items.splice(Math.floor(items.length / 2), 0, { h: SKIP_SLOT });
      const total = items.reduce((sum, it) => sum + it.h, 0) + SET_GAP * (items.length - 1);
      let top = Y - total / 2;
      for (const it of items) {
        if (it.set) {
          const dy = top + it.h / 2 - it.set.position('y');
          it.set.children().forEach((c) => c.position('y', c.position('y') + dy));
        }
        top += it.h + SET_GAP;
      }
    });
  }

  // Cytoscape centres a stage's label: shift it so the name starts at the region's
  // left inset. Measured at the final positions, before the move animates.
  function placeStageNames() {
    const font = `500 15px ${tokens.font}`;
    cy.nodes('.stage').forEach((n) => {
      if (n.data('folded')) return;
      const w = n.boundingBox({ includeLabels: false }).w;
      n.data('labelShift', -w / 2 + textWidth(n.data('label'), font) / 2 + STAGE_INSET);
    });
  }

  // Each answer label sits halfway along its own run: from the trunk the edge turns
  // down at, to the target.
  function centreAnswerLabels() {
    cy.edges('.answer').forEach((e) => {
      const from = e.source().boundingBox({ includeLabels: false }).x2 + TAXI_TURN;
      const to = e.target().boundingBox({ includeLabels: false }).x1;
      e.data('labelOffset', Math.max(24, (to - from) / 2));
    });
  }

  // dagre gives the step into a new stage box an extra rank, so the gap between
  // stages comes out about twice the gap inside one. Lines between stages carry no
  // label, so close each gap to STAGE_GAP by sliding everything after it left.
  function closeStageGaps() {
    // Order by the boxes alone: a stage's name is offset to its left inset, and an
    // offset from an earlier layout must not change the order.
    const box = (n) => n.boundingBox({ includeLabels: false });
    const stages = cy.nodes('.stage').sort((a, b) => box(a).x1 - box(b).x1);
    if (stages.length < 2) return;
    const leaves = cy.nodes().filter((n) => !n.isParent());
    let shift = 0;
    let prevRight = null;
    const moves = new Map();
    stages.forEach((st) => {
      const bb = st.boundingBox({ includeLabels: false });
      if (prevRight !== null) shift += Math.max(0, bb.x1 - prevRight - STAGE_GAP);
      prevRight = bb.x2;
      // A folded stage is one tile with nothing inside: move the tile itself.
      const members = st.isParent() ? st.descendants().filter((n) => !n.isParent()) : st;
      if (shift) members.forEach((n) => moves.set(n.id(), shift));
    });
    // Nodes outside the stages (the End node) follow the last stage.
    leaves.filter((n) => !n.is('.stage') && !n.ancestors('.stage').nonempty()).forEach((n) => {
      if (n.position('x') > prevRight) moves.set(n.id(), shift);
    });
    leaves.forEach((n) => { const d = moves.get(n.id()); if (d) n.position('x', n.position('x') - d); });
  }

  // In the overview every stage is one box. When one row would be too small to read,
  // put the boxes in rows instead, in journey order (design Decision 5).
  function wrapOverview(positions) {
    const order = journeyStages(store.get()).map(stageNodeId);
    const boxes = order.map((id) => cy.getElementById(id)).filter((n) => n.nonempty());
    wrapped = false;
    if (boxes.length < 2) return;
    // The End node, once shown, takes the cell after the last stage.
    const end = cy.nodes('.end');
    const cells = boxes.length + (end.nonempty() ? 1 : 0);
    const grid = overviewGrid(cells, OVERVIEW_SIZE,
      { w: Math.max(cy.width() - 2 * PADDING, 1), h: Math.max(cy.height() - 2 * PADDING, 1) }, OVERVIEW_GAP);
    if (grid.rows <= 1) return;
    wrapped = true;
    boxes.forEach((n, i) => positions.set(n.id(), grid.positions[i]));
    if (end.nonempty()) positions.set(end.id(), grid.positions[boxes.length]);
    // A line that runs from the end of one row to the start of the next drops down
    // through the gap between the rows.
    const cellNodes = [...boxes, ...(end.nonempty() ? [end] : [])];
    cellNodes.forEach((n, i) => {
      const next = cellNodes[i + 1];
      if (next && grid.positions[i + 1].y !== grid.positions[i].y) n.edgesTo(next).addClass('wrap');
    });
  }

  // Keep the newest nodes in view: fit the whole graph if it stays readable,
  // otherwise centre on the newest nodes and the nodes leading to them.
  function follow(newNodes) {
    const w = cy.width();
    const h = cy.height();
    if (!w || !h || cy.nodes().empty()) return;

    // The journey is finished, just now or before the diagram was shown: show all
    // of it (or the stage overview, when all of it would be too small to read), not
    // only its last stage.
    const complete = cy.nodes('.end').nonempty() && cy.nodes('.question.current, .question.editing').empty();
    const nothingNew = !newNodes || newNodes.empty();
    if (complete && (nothingNew || newNodes.some((n) => n.is('.end')))) {
      fitAll();
      return;
    }

    // A short journey sits towards the left, where it grows from, rather than
    // centred in an empty canvas; it reaches the centre as it fills the width.
    const lead = Math.max(PADDING, w * 0.06);
    const viewportFor = (eles) => {
      const bb = eles.boundingBox();
      let zoom = Math.min((w - 2 * PADDING) / bb.w, (h - 2 * PADDING) / bb.h);
      zoom = Math.min(zoom, AUTO_ZOOM_MAX);
      const left = Math.min((w - zoom * bb.w) / 2, lead);
      return { zoom, pan: { x: left - zoom * bb.x1, y: h / 2 - zoom * (bb.y1 + bb.h / 2) } };
    };

    // The stages ahead trail off to the right: they never set the zoom or the focus.
    const reached = cy.elements().not('.upcoming');
    let target = viewportFor(reached);
    // With nothing new to show (a re-layout), follow the question being asked, or
    // the last stage once the journey is complete.
    const newReached = newNodes ? newNodes.not('.upcoming') : cy.collection();
    const fresh = newReached.nonempty() ? newReached
      : cy.nodes('.question.current, .question.editing').union(cy.nodes('.end'));
    if (target.zoom < AUTO_ZOOM_MIN && fresh.nonempty()) {
      let focus = fresh.union(fresh.incomers('node')).not('.upcoming');
      // Take in the stage boxes too, so their headings stay in view.
      focus = focus.union(focus.ancestors('.stage'));
      target = viewportFor(focus);
      target.zoom = Math.max(Math.min(target.zoom, AUTO_ZOOM_MAX), AUTO_ZOOM_MIN);
      const bb = focus.boundingBox();
      target.pan = { x: w / 2 - target.zoom * (bb.x1 + bb.w / 2), y: h / 2 - target.zoom * (bb.y1 + bb.h / 2) };
      // If that much doesn't fit, keep the newest nodes (the question being asked)
      // on screen: centre on them across, and slide along so they sit inside the
      // right-hand edge, giving up the older left-hand side of the view.
      const nb = fresh.boundingBox();
      const z = target.zoom;
      if (z * bb.h > h - 2 * PADDING) target.pan.y = h / 2 - z * (nb.y1 + nb.h / 2);
      if (z * bb.w > w - 2 * PADDING) {
        const rightEdge = w - 2 * PADDING;
        if (target.pan.x + z * nb.x2 > rightEdge) target.pan.x = rightEdge - z * nb.x2;
        if (target.pan.x + z * nb.x1 < PADDING) target.pan.x = PADDING - z * nb.x1;
      }
      target.pan.x = wholeStages(target, fresh, w);
    }
    cy.animate({ zoom: target.zoom, pan: target.pan }, { duration: DURATION, easing: 'ease-out' });
  }

  // No stage cut by the left edge: a sliver of a stage reads as a glitch. Slide right
  // to show it whole if the newest nodes still fit, or left to take it out of view if
  // they stay in view; otherwise leave the view as it is. Returns the new pan.x.
  function wholeStages(target, fresh, w) {
    const z = target.zoom;
    const x = (modelX) => target.pan.x + z * modelX;
    const nb = fresh.boundingBox();
    const cut = cy.nodes('.stage').not('.upcoming').filter((n) => {
      const bb = n.boundingBox();
      return x(bb.x1) < 0 && x(bb.x2) > 0;
    })[0];
    if (!cut) return target.pan.x;
    const bb = cut.boundingBox();
    const right = PADDING - x(bb.x1); // slide right by this to show it whole
    if (x(nb.x2) + right <= w - PADDING) return target.pan.x + right;
    const left = x(bb.x2) + 1; // slide left by this to take it out of view
    if (x(nb.x1) - left >= PADDING) return target.pan.x - left;
    return target.pan.x;
  }

  // When the deep dive opens under the graph, the canvas becomes a short band. The deep
  // dive calls this once it has landed (never while it moves): bring the chosen
  // capability back into view if the band has cut it off.
  function revealCapability(capabilityId) {
    if (!capabilityId || store.get().deepDive !== capabilityId) return;
    cy.resize();
    const node = cy.getElementById(`c:${capabilityId}`);
    if (node.empty() || !container.offsetWidth) return;
    const bb = node.renderedBoundingBox();
    const inside = bb.x1 >= 0 && bb.y1 >= 0 && bb.x2 <= cy.width() && bb.y2 <= cy.height();
    if (!inside) cy.animate({ center: { eles: node } }, { duration: DURATION, easing: 'ease-out' });
  }

  // The stage a capability's tile sits in when nothing is folded: its name, null when
  // the journey has no stages, or undefined when the tile is not in the journey at all.
  function stageOfCapability(capabilityId) {
    const state = store.get();
    const { nodes } = buildGraph(state.content, state.journey, { upcoming: !overview });
    const byId = new Map(nodes.map((n) => [n.id, n]));
    let n = byId.get(`c:${capabilityId}`);
    if (!n) return undefined;
    while (n && n.type !== 'stage') n = byId.get(n.parent);
    return n ? n.stage : null;
  }

  // Focus mode. Called as the deep dive opens under the graph, whose top edge will be
  // at window y `bottom`: the capability's stage narrows to the path to it, every
  // other stage folds, and the tile comes to the middle of the band left above the
  // panel. If the tile is already there it stays put, and this resolves at once (the
  // panel grows while the graph changes around it); otherwise it resolves, with true,
  // once the tile has arrived.
  function focusOn(capabilityId, bottom) {
    // Kept with the canvas's top edge, which moves as the question panel folds back.
    savedView = { zoom: cy.zoom(), pan: { ...cy.pan() }, top: container.getBoundingClientRect().top, layouts };
    const node = cy.getElementById(`c:${capabilityId}`);
    const rect = container.getBoundingClientRect();
    const bandH = bottom - rect.top;
    if (overview || bandH < 60 || bottom >= rect.bottom - 1) return Promise.resolve(false);
    // The tile may be out of sight inside a folded stage (opened from the list, or
    // its stage folded while the reader went on): focus mode unfolds that stage, so
    // find the stage from the unfolded graph and bring the tile in once it is laid out.
    const shown = node.nonempty() && node.visible();
    const stage = shown ? node.ancestors('.stage').data('stage') : stageOfCapability(capabilityId);
    if (!shown && stage === undefined) return Promise.resolve(false);
    focus = { id: capabilityId, stage: stage ?? null };
    // The focused row is one question tall: about FOCUS_ROW_H at zoom 1. Zoom out only
    // as far as the band needs, and never below BAND_ZOOM_MIN, even when the graph
    // was zoomed further out than that: whatever does not fit is cropped.
    const zoom = Math.max(BAND_ZOOM_MIN, Math.min(cy.zoom(), (bandH - 24) / FOCUS_ROW_H));
    const at = shown ? node.renderedPosition() : { x: -1, y: -1 };
    const x = at.x >= 0 && at.x <= cy.width() ? at.x : cy.width() / 2;
    const y = bandH / 2;
    const still = shown && zoom === cy.zoom() && Math.abs(at.y - y) < 4 && x === at.x;
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (!settled) { settled = true; resolve(!still); }
      };
      viewTarget = { pin: `c:${capabilityId}`, x, y, zoom, done, duration: FOCUS_MS };
      sync(store.get(), { relayout: true });
      if (still) { settled = true; resolve(false); }
      // Another animation can stop this one before it completes: never hold the panel.
      setTimeout(done, FOCUS_MS + 120);
    });
  }

  // Out of focus mode, once the deep dive has shrunk away and before the question panel
  // opens out: the graph unfolds and goes back to the view it had before the panel
  // opened. If the journey changed meanwhile, the tile stays put instead (or, if it is
  // gone, the graph follows the journey). A stage clicked in the band opens instead.
  function unfocus() {
    const saved = savedView;
    const was = focus;
    savedView = null;
    focus = null;
    if (store.get().deepDive || !container.offsetWidth) return Promise.resolve();
    cy.resize();
    if (pendingStage) {
      const stage = pendingStage;
      pendingStage = null;
      anchor = { focus: stage };
      if (store.get().stageOverrides[stage] === 'open') sync(store.get(), { relayout: true });
      else store.setStageFold(stage, 'open');
      return Promise.resolve();
    }
    const dy = saved ? saved.top - container.getBoundingClientRect().top : 0;
    const back = saved && { zoom: saved.zoom, pan: { x: saved.pan.x, y: saved.pan.y + dy } };
    if (!was) {
      // Nothing was folded: only the view moved.
      if (!saved || saved.layouts !== layouts) { follow(null); return Promise.resolve(); }
      if (!DURATION) { cy.viewport(back); return Promise.resolve(); }
      return new Promise((resolve) => {
        cy.animate(back, { duration: DURATION, easing: 'ease-out', complete: resolve });
        setTimeout(resolve, DURATION + 80); // never hold the question panel back
      });
    }
    return new Promise((resolve) => {
      const tile = cy.getElementById(`c:${was.id}`);
      // The fold into focus is one layout. Count from before it, as an Escape can arrive
      // while the fold is still running, before it has recorded its own count.
      if (back && layouts === saved.layouts + 1) viewTarget = { viewport: back, done: resolve, duration: FOCUS_MS };
      else if (tile.nonempty()) viewTarget = { pin: tile.id(), ...tile.renderedPosition(), zoom: cy.zoom(), done: resolve, duration: FOCUS_MS };
      sync(store.get(), { relayout: true });
      setTimeout(resolve, FOCUS_MS + 120);
    });
  }

  // Fit the whole graph. If it would be too small to read, show the stage overview instead.
  function fitAll() {
    // The journey so far: the stages ahead are not part of it.
    const eles = cy.elements().not('.upcoming');
    const bb = eles.boundingBox();
    const zoom = Math.min((cy.width() - 2 * PADDING) / bb.w, (cy.height() - 2 * PADDING) / bb.h);
    if (!overview && zoom < READABLE_ZOOM && cy.nodes('.stage').nonempty()) {
      setOverview(true, 'fit');
      return;
    }
    cy.animate({ fit: { eles, padding: PADDING } }, { duration: DURATION, easing: 'ease-out' });
  }

  // Clicks
  cy.on('tap', 'node.question', (evt) => {
    const node = evt.target;
    if (node.data('current')) store.cancelReanswer();
    else store.openForReanswer(node.data('questionId'));
  });
  cy.on('tap', 'node.capability', (evt) => store.openDeepDive(evt.target.data('capabilityId')));
  // A folded stage unfolds when clicked; an open stage folds when its title is clicked.
  // A stage folded or unfolded by a click stays where it was on screen, at the same zoom.
  function keepInPlace(node) {
    anchor = { focus: 'keep', stage: node.data('stage'), rendered: { ...node.renderedPosition() }, zoom: cy.zoom() };
  }

  cy.on('tap', 'node.stage', (evt) => {
    const node = evt.target;
    if (node.data('upcoming')) return;
    // In the band over the deep dive, a folded stage closes the panel and opens there.
    if (focus && node.data('folded')) {
      pendingStage = node.data('stage');
      store.closeDeepDive();
      return;
    }
    const stage = node.data('stage');
    if (node.data('folded')) {
      if (overview) {
        // Leave the overview and open this stage, fitted to the canvas.
        overview = false;
        anchor = { focus: stage };
        if (store.get().stageOverrides[stage] === 'open') sync(store.get(), { relayout: true });
        else store.setStageFold(stage, 'open');
      } else if (cy.zoom() < AUTO_ZOOM_MIN) {
        // Too far out to read the stage once it opens: open it fitted to the canvas.
        anchor = { focus: stage };
        store.setStageFold(stage, 'open');
      } else {
        keepInPlace(node);
        store.setStageFold(stage, 'open');
      }
    } else if (evt.position.y < node.boundingBox({ includeLabels: false }).y1 + STAGE_PAD) {
      if (protectedStages(store.get()).has(stage)) return;
      keepInPlace(node);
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

  // Hovering a capability tile shows the first sentence of its summary under it, so a
  // term like "Semantic layer" means something before it is opened. Mouse only; the
  // deep dive says the same for everyone.
  const tip = document.createElement('p');
  tip.className = 'graph-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  container.parentElement?.append(tip);
  // A sentence ends at . ! or ? before a capital (so "etc.)" and "e.g." don't end it).
  // A summary that opens with a question also takes the sentence that answers it.
  const firstSentence = (text) => {
    const m = text.match(/^(.*?[.!?])(?=\s+[A-Z(]|$)/);
    if (!m) return text;
    if (!m[1].endsWith('?')) return m[1];
    return text.match(/^(.*?\?\s+.*?[.!])(?=\s+[A-Z(]|$)/)?.[1] ?? m[1];
  };
  function showTip(node) {
    const capability = store.get().content.capabilities.find((c) => c.id === node.data('capabilityId'));
    if (!capability?.summary || store.get().deepDive) return;
    tip.textContent = firstSentence(capability.summary);
    tip.hidden = false;
    const bb = node.renderedBoundingBox({ includeLabels: false });
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const left = Math.min(Math.max(bb.x1, 8), cy.width() - w - 8);
    const below = bb.y2 + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${below + h <= cy.height() - 8 ? below : Math.max(bb.y1 - h - 8, 8)}px`;
  }
  const hideTip = () => { tip.hidden = true; };
  cy.on('mouseover', 'node.capability', (evt) => showTip(evt.target));
  cy.on('mouseout', 'node.capability', hideTip);
  cy.on('tap viewport', hideTip);

  fitButton?.addEventListener('click', fitAll);

  // Zoom buttons: zoom about the middle of the canvas. Crossing the readable
  // threshold switches the stage overview, as the wheel does.
  function zoomBy(factor) {
    const zoom = Math.min(Math.max(cy.zoom() * factor, cy.minZoom()), cy.maxZoom());
    if (!overview && zoom < READABLE_ZOOM && cy.nodes('.stage').nonempty()) {
      cy.zoom({ level: zoom, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      setOverview(true);
      return;
    }
    if (overview && zoom > OVERVIEW_EXIT) {
      cy.zoom({ level: zoom, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      setOverview(false);
      return;
    }
    cy.animate({ zoom: { level: zoom, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } } },
      { duration: REDUCED_MOTION ? 0 : 150, easing: 'ease-out' });
  }
  zoomIn?.addEventListener('click', () => zoomBy(1.25));
  zoomOut?.addEventListener('click', () => zoomBy(0.8));
  // Written only when the text changes, so an animated zoom does not rewrite it
  // dozens of times (it is not a live region: nothing is announced).
  const showLevel = () => {
    if (!zoomLevel) return;
    const text = overview ? 'Stage overview' : `${Math.round(cy.zoom() * 100)}%`;
    if (zoomLevel.textContent !== text) zoomLevel.textContent = text;
  };
  cy.on('zoom', showLevel);
  cy.on('layoutstop', showLevel);

  // Keep the canvas sized to its container (e.g. when the panel layout changes). When
  // the canvas's top edge moves (the question panel above it grows or collapses), pan
  // by the same amount, so the graph stays still on screen.
  // With keepStill false, the graph moves with its canvas instead (the band over the
  // deep dive keeps its height when the question panel above it opens out, so holding
  // the graph still would crop its top).
  let lastTop = null;
  function settle(keepStill = true) {
    const visible = container.offsetWidth > 0 && container.offsetHeight > 0;
    const top = visible ? container.getBoundingClientRect().top + window.scrollY : null;
    cy.resize();
    if (keepStill && top !== null && lastTop !== null && top !== lastTop) cy.panBy({ x: 0, y: lastTop - top });
    lastTop = top;
    // A resize clears the canvas until the next frame's draw: draw now, so a change of
    // layout never shows an empty diagram for a frame.
    try { cy.renderer()?.render?.(); } catch { /* the next frame draws anyway */ }
  }
  new ResizeObserver(() => settle()).observe(container);

  // A capability's tile on screen, or null when it is folded away, hidden, or scrolled
  // out of the canvas or the window.
  function capabilityRect(capabilityId) {
    const node = cy.getElementById(`c:${capabilityId}`);
    if (node.empty() || !container.offsetWidth) return null;
    const box = container.getBoundingClientRect();
    const bb = node.renderedBoundingBox({ includeLabels: false });
    const rect = { left: box.left + bb.x1, top: box.top + bb.y1, width: bb.w, height: bb.h };
    const right = rect.left + rect.width;
    const bottom = rect.top + rect.height;
    const inCanvas = bb.x1 >= 0 && bb.y1 >= 0 && bb.x2 <= box.width && bb.y2 <= box.height;
    const inWindow = rect.left >= 0 && rect.top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight;
    return inCanvas && inWindow ? rect : null;
  }

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey || state.stageOverrides !== prev.stageOverrides || state.editing !== prev.editing) {
      // Answering, re-answering or folding a stage leaves the overview.
      overview = false;
      sync(state, { relayout: false });
    } else if (state.deepDive !== prev.deepDive) {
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

  return { cy, fitAll, show, settle, capabilityRect, revealCapability, focusOn, unfocus };
}
