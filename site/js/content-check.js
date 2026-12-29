// Content check: validates journey content against the journey-content spec.
// Pure function with no DOM or file system access, so it runs in Node and in the browser.

const SELECTION_MODES = ['single', 'multi'];
const PLATFORMS = ['snowflake', 'databricks'];
const MAX_LINKS = 2;
const MAX_LABEL_CHARS = 30;
const MAX_SUMMARY_WORDS = 60;
const MAX_WRITEUP_WORDS = 40;
const MAX_NOTE_WORDS = 30;
const MAX_FITS_CHARS = 40;
const MAX_EXAMPLE_WORDS = 30;
// The example describes the capability, never a platform.
const PLATFORM_NAMES = /\b(snowflake|databricks)\b/i;

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const wordCount = (text) => text.trim().split(/\s+/).filter(Boolean).length;

/**
 * Check journey content.
 * @param {{questions: unknown, capabilities: unknown}} content
 * @returns {string[]} every problem found; an empty array means the content is valid
 */
export function checkContent(content) {
  const problems = [];
  const questions = content?.questions;
  const capabilities = content?.capabilities;

  if (!Array.isArray(questions)) problems.push('Questions: expected a "questions" array.');
  if (!Array.isArray(capabilities)) problems.push('Capabilities: expected a "capabilities" array.');
  if (problems.length) return problems;

  const producedTags = new Set();
  const ruleTagUses = []; // { questionId, tag }

  // Questions
  const questionIds = new Set();
  questions.forEach((q, i) => {
    const where = isNonEmptyString(q?.id) ? `Question "${q.id}"` : `Question #${i + 1}`;
    if (!isPlainObject(q)) {
      problems.push(`${where}: expected an object.`);
      return;
    }

    if (!isNonEmptyString(q.id)) {
      problems.push(`${where}: missing id.`);
    } else if (questionIds.has(q.id)) {
      problems.push(`Duplicate question id "${q.id}".`);
    } else {
      questionIds.add(q.id);
    }

    if (!isNonEmptyString(q.prompt)) problems.push(`${where}: missing prompt.`);
    if (!isNonEmptyString(q.stage)) problems.push(`${where}: missing stage.`);
    if (q.hint !== undefined && !isNonEmptyString(q.hint)) {
      problems.push(`${where}: hint must be a non-empty string if present.`);
    }
    // The key phrase is picked out in the question's headline, so it must be part of the prompt, once.
    if (q.keyPhrase !== undefined) {
      if (!isNonEmptyString(q.keyPhrase)) {
        problems.push(`${where}: keyPhrase must be a non-empty string if present.`);
      } else if (typeof q.prompt === 'string' && q.prompt.split(q.keyPhrase).length !== 2) {
        problems.push(`${where}: keyPhrase "${q.keyPhrase}" must appear exactly once in the prompt.`);
      }
    }

    if (!SELECTION_MODES.includes(q.selection)) {
      problems.push(`${where}: selection must be "single" or "multi".`);
    }

    if (!Array.isArray(q.answers) || q.answers.length < 2) {
      problems.push(`${where}: must have at least two answers.`);
    }

    const answerIds = new Set();
    (Array.isArray(q.answers) ? q.answers : []).forEach((a, j) => {
      const aWhere = `${where}, answer ${isNonEmptyString(a?.id) ? `"${a.id}"` : `#${j + 1}`}`;
      if (!isPlainObject(a)) {
        problems.push(`${aWhere}: expected an object.`);
        return;
      }
      if (!isNonEmptyString(a.id)) {
        problems.push(`${aWhere}: missing id.`);
      } else if (answerIds.has(a.id)) {
        problems.push(`${where}: duplicate answer id "${a.id}".`);
      } else {
        answerIds.add(a.id);
      }
      if (!isNonEmptyString(a.label)) {
        problems.push(`${aWhere}: missing label.`);
      } else if (a.label.length > MAX_LABEL_CHARS) {
        problems.push(`${aWhere}: label has ${a.label.length} characters; the limit is ${MAX_LABEL_CHARS}.`);
      }
      if (a.description !== undefined && !isNonEmptyString(a.description)) {
        problems.push(`${aWhere}: description must be a non-empty string if present.`);
      }
      if (a.exclusive !== undefined && a.exclusive !== true) {
        problems.push(`${aWhere}: exclusive must be true if present.`);
      } else if (a.exclusive === true && q.selection !== 'multi') {
        problems.push(`${aWhere}: only an answer in a multi question can be exclusive.`);
      }
      if (!Array.isArray(a.tags) || !a.tags.every(isNonEmptyString)) {
        problems.push(`${aWhere}: tags must be a list of non-empty strings (it can be empty).`);
      } else {
        a.tags.forEach((t) => producedTags.add(t));
      }
    });

    if (q.showIf !== undefined) {
      if (!isPlainObject(q.showIf)) {
        problems.push(`${where}: showIf must be an object with "any" and/or "all".`);
      } else {
        const keys = ['any', 'all'].filter((k) => q.showIf[k] !== undefined);
        if (keys.length === 0) problems.push(`${where}: showIf must contain "any" and/or "all".`);
        for (const k of keys) {
          const list = q.showIf[k];
          if (!Array.isArray(list) || list.length === 0 || !list.every(isNonEmptyString)) {
            problems.push(`${where}: showIf.${k} must be a non-empty list of tags.`);
          } else {
            list.forEach((tag) => ruleTagUses.push({ where, tag }));
          }
        }
      }
    }
  });

  // A stage's questions must be next to each other, or the graph would draw two boxes for it.
  const closedStages = new Set();
  let previousStage;
  for (const q of questions) {
    const stage = isNonEmptyString(q?.stage) ? q.stage : undefined;
    if (stage === previousStage) continue;
    if (previousStage !== undefined) closedStages.add(previousStage);
    if (stage !== undefined && closedStages.has(stage)) {
      problems.push(`Stage "${stage}": its questions must be next to each other.`);
    }
    previousStage = stage;
  }

  // Capabilities
  const capabilityIds = new Set();
  const capabilityTagUses = []; // { where, tags }
  capabilities.forEach((c, i) => {
    const where = isNonEmptyString(c?.id) ? `Capability "${c.id}"` : `Capability #${i + 1}`;
    if (!isPlainObject(c)) {
      problems.push(`${where}: expected an object.`);
      return;
    }

    if (!isNonEmptyString(c.id)) {
      problems.push(`${where}: missing id.`);
    } else if (capabilityIds.has(c.id)) {
      problems.push(`Duplicate capability id "${c.id}".`);
    } else {
      capabilityIds.add(c.id);
    }

    if (!isNonEmptyString(c.name)) problems.push(`${where}: missing name.`);
    if (!isNonEmptyString(c.summary)) {
      problems.push(`${where}: missing summary.`);
    } else {
      checkWords(c.summary, MAX_SUMMARY_WORDS, `${where}: summary`, problems);
    }

    checkFits(c.fits, where, problems);
    checkExample(c.example, where, problems);

    if (!Array.isArray(c.tags) || c.tags.length === 0 || !c.tags.every(isNonEmptyString)) {
      problems.push(`${where}: tags must be a non-empty list of tags.`);
    } else {
      capabilityTagUses.push({ where, tags: c.tags });
    }

    const present = PLATFORMS.filter((p) => c[p] !== undefined);
    if (present.length === 0) {
      problems.push(`${where}: needs a Snowflake entry, a Databricks entry, or both.`);
    }
    for (const platform of present) {
      checkPlatformEntry(c[platform], `${where}, ${platform}`, problems);
    }
  });

  // Tags
  for (const { where, tag } of ruleTagUses) {
    if (!producedTags.has(tag)) {
      problems.push(`${where}: showIf uses tag "${tag}", which no answer adds.`);
    }
  }
  for (const { where, tags } of capabilityTagUses) {
    const unknown = tags.filter((t) => !producedTags.has(t));
    unknown.forEach((t) => problems.push(`${where}: uses tag "${t}", which no answer adds.`));
    if (unknown.length === tags.length) {
      problems.push(`${where}: can never appear, because no answer adds any of its tags.`);
    }
  }

  return problems;
}

function checkPlatformEntry(entry, where, problems) {
  if (!isPlainObject(entry)) {
    problems.push(`${where}: expected an object.`);
    return;
  }
  if (!Array.isArray(entry.products) || entry.products.length === 0 || !entry.products.every(isNonEmptyString)) {
    problems.push(`${where}: products must be a non-empty list of names.`);
  }
  if (!isNonEmptyString(entry.summary)) {
    problems.push(`${where}: missing summary.`);
  } else {
    checkWords(entry.summary, MAX_WRITEUP_WORDS, `${where}: write-up`, problems);
  }
  if (entry.note !== undefined) {
    if (!isNonEmptyString(entry.note)) {
      problems.push(`${where}: note must be a non-empty string if present.`);
    } else {
      checkWords(entry.note, MAX_NOTE_WORDS, `${where}: note`, problems);
    }
  }
  if (!Array.isArray(entry.links) || entry.links.length < 1 || entry.links.length > MAX_LINKS) {
    problems.push(`${where}: must have 1 or ${MAX_LINKS} links.`);
    return;
  }
  entry.links.forEach((link, k) => {
    const lWhere = `${where}, link #${k + 1}`;
    if (!isPlainObject(link)) {
      problems.push(`${lWhere}: expected an object.`);
      return;
    }
    if (!isNonEmptyString(link.label)) problems.push(`${lWhere}: missing label.`);
    if (!isHttpsUrl(link.url)) problems.push(`${lWhere}: URL must start with https://.`);
  });
}

// "Where it fits": what goes into the capability and what comes out, for both platforms at once.
function checkFits(fits, where, problems) {
  if (!isPlainObject(fits)) {
    problems.push(`${where}: missing fits (an object with "in" and "out").`);
    return;
  }
  for (const side of ['in', 'out']) {
    const phrase = fits[side];
    if (!isNonEmptyString(phrase)) {
      problems.push(`${where}: fits.${side} must be a non-empty string.`);
    } else if (phrase.length > MAX_FITS_CHARS) {
      problems.push(`${where}: fits.${side} has ${phrase.length} characters; the limit is ${MAX_FITS_CHARS}.`);
    }
  }
}

function checkExample(example, where, problems) {
  if (!isNonEmptyString(example)) {
    problems.push(`${where}: missing example.`);
    return;
  }
  checkWords(example, MAX_EXAMPLE_WORDS, `${where}: example`, problems);
  const named = example.match(PLATFORM_NAMES);
  if (named) problems.push(`${where}: example names "${named[1]}"; describe the capability, not a platform.`);
}

function checkWords(text, limit, what, problems) {
  const n = wordCount(text);
  if (n > limit) problems.push(`${what} has ${n} words; the limit is ${limit}.`);
}

function isHttpsUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://')) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
