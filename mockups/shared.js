// Shared helpers for the direction mock-ups. Static: nothing here is wired to the real store.
window.el = function el(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'style') node.style.cssText = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) node.append(kid);
  return node;
};

// Mock copy: one line per stage, to be written properly if a direction is chosen.
window.STAGE_NOTES = {
  'Get it in': 'How data reaches the platform.',
  'Store it': 'Where tables live and how people find them.',
  'Keep it fresh': 'How tables stay up to date.',
  'Prepare it': 'Checking and shaping data before use.',
  'Query and protect it': 'Running queries, with safety nets and limits on who sees what.',
  'Use it': 'Dashboards, questions, apps and sharing.',
  'Watch it': 'Spend and pipeline health.',
};

// Capabilities in a stage, in order, without repeats.
window.stageCaps = function stageCaps(stage) {
  const seen = new Map();
  for (const q of stage.questions) for (const a of q.answers) for (const c of a.capabilities) seen.set(c.capabilityId, c);
  return [...seen.values()];
};

window.countLabel = (n) => `${n} ${n === 1 ? 'capability' : 'capabilities'}`;

// The question being answered now, as the real panel shows it.
window.currentQuestion = function currentQuestion() {
  const q = window.MOCK.current;
  const number = window.MOCK.stages.reduce((n, s) => n + s.questions.filter((x) => !x.current).length, 0) + 1;
  return { ...q, number };
};

// Platform marker: a filled dot when the platform has an entry, hollow when not.
window.platformDots = function platformDots(c, cls = 'dots') {
  return el('span', { class: cls, 'aria-label': [c.sf && 'Snowflake', c.db && 'Databricks'].filter(Boolean).join(' and ') },
    el('i', { class: `dot sf${c.sf ? '' : ' off'}`, title: 'Snowflake' }),
    el('i', { class: `dot db${c.db ? '' : ' off'}`, title: 'Databricks' }));
};

// The deep dive's rows, shared by every direction so the comparison is like for like.
window.deepDiveRows = function deepDiveRows() {
  const w = window.MOCK.warehouse;
  const side = (p) => ({
    product: p.products.join(', '),
    how: p.summary,
    note: p.note ?? '',
    links: p.links.map((l) => l.label).join(' · '),
  });
  return { name: w.name, summary: w.summary, sf: side(w.snowflake), db: side(w.databricks) };
};
