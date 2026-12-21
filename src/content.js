// Loads the journey content in the browser.
// The full content check runs from the command line (npm run check). Here we only
// make sure the files load, parse and have the basic shape the engine needs, so a
// broken deploy shows a clear message instead of an empty graph.

export class ContentLoadError extends Error {}

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url, { cache: 'no-cache' });
  } catch (err) {
    throw new ContentLoadError(`Could not fetch ${url}: ${err.message}`);
  }
  if (!response.ok) throw new ContentLoadError(`Could not fetch ${url}: HTTP ${response.status}`);
  try {
    return await response.json();
  } catch {
    throw new ContentLoadError(`${url} is not valid JSON.`);
  }
}

/** @returns {Promise<{questions: object[], capabilities: object[]}>} */
export async function loadContent(baseUrl = 'content/') {
  const [q, c] = await Promise.all([
    fetchJson(`${baseUrl}questions.json`),
    fetchJson(`${baseUrl}capabilities.json`),
  ]);
  if (!Array.isArray(q?.questions) || q.questions.length === 0) {
    throw new ContentLoadError('questions.json has no "questions" list.');
  }
  if (!Array.isArray(c?.capabilities)) {
    throw new ContentLoadError('capabilities.json has no "capabilities" list.');
  }
  return { questions: q.questions, capabilities: c.capabilities };
}
