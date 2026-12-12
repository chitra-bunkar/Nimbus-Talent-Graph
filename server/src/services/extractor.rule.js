import { loadDictionary, normalizeSkill } from './normalizer.js';

/**
 * Rule-based skill extraction.
 *
 * Strategy: scan the text for every known alias (longest first, word-boundary
 * safe), keep the sentence that mentions it as EVIDENCE, and infer a
 * proficiency hint from nearby wording ("expert in", "3 years", "led", ...).
 *
 * Nothing is ever returned without an evidence span copied from the input.
 */

const LEVEL_WORDS = [
  { re: /\b(expert|architect(?:ed)?|principal|guru|mastery)\b/i, level: 4 },
  { re: /\b(advanced|senior|led|leading|owned|designed|architected|mentor(?:ed|ing)?)\b/i, level: 3 },
  { re: /\b(intermediate|built|developed|implemented|worked with|hands-on)\b/i, level: 2 },
  { re: /\b(beginner|basic|learning|familiar|exposure|coursework|workshop)\b/i, level: 1 },
];

const CERT_HINT = /\b(certif(?:ied|icate|ication)|credential|badge)\b/i;
const PROJECT_HINT = /\b(project|built|implemented|delivered|led|developed|designed|migrated|owned|launched)\b/i;
const SELF_HINT = /\b(self[- ]?reported|i know|i have used|familiar with)\b/i;

function splitSentences(text) {
  return String(text)
    .replace(/\r/g, '')
    .split(/(?<=[.!?;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Build one regex per alias: word-boundary safe, case-insensitive, allows
 *  "React.js" / "React JS" / "ReactJS" to be found by their own aliases. */
function buildAliasMatchers() {
  const dict = loadDictionary();
  const seen = new Set();
  const matchers = [];
  for (const r of dict.rows) {
    const key = `${r.skill_id}::${r.alias.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const body = escapeRegex(r.alias).replace(/\\?\s+/g, '[\\s._-]*');
    let re;
    try {
      re = new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, 'gi');
    } catch {
      continue;
    }
    matchers.push({ skill_id: r.skill_id, canonical_name: r.canonical_name, category: r.category, alias: r.alias, re, weight: r.alias.length });
  }
  // longest alias first so "Apache Airflow" wins over "Airflow"
  return matchers.sort((a, b) => b.weight - a.weight);
}

function levelFromSentence(sentence) {
  for (const { re, level } of LEVEL_WORDS) if (re.test(sentence)) return level;
  const years = sentence.match(/(\d{1,2})\+?\s*(?:years?|yrs?)/i);
  if (years) {
    const y = Number(years[1]);
    if (y >= 7) return 4;
    if (y >= 4) return 3;
    if (y >= 2) return 2;
    return 1;
  }
  return null;
}

function sourceFromSentence(sentence) {
  if (CERT_HINT.test(sentence)) return 'certificate';
  if (SELF_HINT.test(sentence)) return 'self';
  if (PROJECT_HINT.test(sentence)) return 'project';
  return 'cv';
}

/** Distance in characters between a skill mention and the nearest hint phrase. */
function nearestDistance(sentence, re, index, length) {
  const global = new RegExp(re.source, 'gi');
  let m;
  let best = Infinity;
  while ((m = global.exec(sentence))) {
    const start = m.index;
    const end = m.index + m[0].length;
    const d = Math.max(0, start - (index + length), index - end);
    if (d < best) best = d;
    if (global.lastIndex === m.index) global.lastIndex++;
  }
  return best;
}

/**
 * Source for ONE skill mention. A certificate keyword only applies to the
 * skill it sits next to, not to every skill in a long sentence.
 */
function sourceForMatch(sentence, index, length, defaultSource) {
  if (nearestDistance(sentence, CERT_HINT, index, length) <= 45) return 'certificate';
  if (nearestDistance(sentence, SELF_HINT, index, length) <= 45) return 'self';
  if (PROJECT_HINT.test(sentence)) return 'project';
  return defaultSource;
}

/**
 * @param {string} text
 * @param {object} opts
 * @param {string} [opts.defaultSource] 'cv' | 'project' | 'text'
 */
export function extractSkillsFromText(text, opts = {}) {
  const defaultSource = opts.defaultSource ?? 'cv';
  const sentences = splitSentences(text);
  const matchers = buildAliasMatchers();
  const found = new Map(); // skill_id -> result

  for (const sentence of sentences) {
    for (const m of matchers) {
      m.re.lastIndex = 0;
      const hit = m.re.exec(sentence);
      if (!hit) continue;
      const existing = found.get(m.skill_id);
      const level = levelFromSentence(sentence);
      const source = sourceForMatch(sentence, hit.index, hit[0].length, defaultSource);
      const candidate = {
        skill_id: m.skill_id,
        canonical_name: m.canonical_name,
        category: m.category,
        matched_alias: m.alias,
        proficiency_hint: level,
        source_type: source === 'cv' && defaultSource === 'project' ? 'project' : source,
        evidence_text: sentence.length > 280 ? `${sentence.slice(0, 277)}...` : sentence,
        offset: hit.index,
      };
      if (!existing) {
        found.set(m.skill_id, candidate);
      } else {
        // keep the strongest signal: higher proficiency, better source
        const betterLevel = level !== null && (existing.proficiency_hint === null || level > existing.proficiency_hint);
        if (betterLevel) {
          existing.proficiency_hint = level;
          existing.evidence_text = candidate.evidence_text;
          existing.source_type = candidate.source_type;
        }
      }
    }
  }

  return [...found.values()].map(({ offset, ...r }) => {
    void offset;
    return {
      ...r,
      verified: 0,
      confidence: confidenceFor(r.source_type, r.proficiency_hint),
    };
  });
}

export function confidenceFor(source, level) {
  const base = { certificate: 0.9, project: 0.75, manager: 0.85, cv: 0.55, self: 0.4 }[source] ?? 0.5;
  // a stated proficiency level slightly increases confidence in the signal
  return Math.min(0.95, Math.round((base + (level ? 0.05 : 0)) * 100) / 100);
}

/** Extract from structured employee-created material: project summaries. */
export function extractFromProject({ title, description, technologies }) {
  const text = [title, description, technologies].filter(Boolean).join('. ');
  const skills = extractSkillsFromText(text, { defaultSource: 'project' });
  return skills.map((s) => ({
    ...s,
    source_type: 'project',
    evidence_text: `${title}: ${s.evidence_text}`,
    confidence: confidenceFor('project', s.proficiency_hint),
  }));
}

export { normalizeSkill };
