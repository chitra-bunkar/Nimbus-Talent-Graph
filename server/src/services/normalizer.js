import { all } from '../db/connection.js';

/**
 * Skill normalisation.
 *
 *  Tier 1: exact alias lookup (case-insensitive)  -> "ReactJS" = "React"
 *  Tier 2: punctuation/whitespace-insensitive lookup -> "react.js" = "React"
 *  Tier 3: fuzzy match (Levenshtein <= 2) on tokens >= 5 chars, same first letter
 *
 * Everything is driven by the skill_aliases table, so adding a new synonym is
 * a data change, not a code change.
 */

let cache = null;

export function loadDictionary() {
  if (cache) return cache;
  const rows = all('SELECT a.alias, a.skill_id, s.canonical_name, s.category FROM skill_aliases a JOIN skills s ON s.id = a.skill_id');
  const skills = all('SELECT id, canonical_name, category, description FROM skills');
  const exact = new Map();
  const loose = new Map();
  for (const r of rows) {
    exact.set(r.alias.toLowerCase(), r);
    const key = looseKey(r.alias);
    if (!loose.has(key)) loose.set(key, r);
  }
  cache = { rows, skills, byId: new Map(skills.map((s) => [s.id, s])), exact, loose };
  return cache;
}

export function invalidateDictionary() {
  cache = null;
}

export function looseKey(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function levenshtein(a, b) {
  a = a.toLowerCase();
  b = b.toLowerCase();
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/**
 * Resolve one free-text skill name to a canonical skill.
 * Returns { skill_id, canonical_name, category, match: 'exact'|'loose'|'fuzzy'|null, alias }
 */
export function normalizeSkill(text) {
  const dict = loadDictionary();
  const raw = String(text ?? '').trim();
  if (!raw) return { skill_id: null, canonical_name: null, category: null, match: null, alias: raw };

  const lower = raw.toLowerCase();
  if (dict.exact.has(lower)) {
    const r = dict.exact.get(lower);
    return { skill_id: r.skill_id, canonical_name: r.canonical_name, category: r.category, match: 'exact', alias: r.alias };
  }

  const lk = looseKey(raw);
  if (lk && dict.loose.has(lk)) {
    const r = dict.loose.get(lk);
    return { skill_id: r.skill_id, canonical_name: r.canonical_name, category: r.category, match: 'loose', alias: r.alias };
  }

  // fuzzy: only for reasonably long tokens, and require the same first letter
  if (lk.length >= 5) {
    let best = null;
    let bestDist = 3;
    for (const [alias, r] of dict.exact) {
      const ak = looseKey(alias);
      if (!ak || ak[0] !== lk[0]) continue;
      if (Math.abs(ak.length - lk.length) > 2) continue;
      const d = levenshtein(lk, ak);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    if (best) {
      return { skill_id: best.skill_id, canonical_name: best.canonical_name, category: best.category, match: 'fuzzy', alias: best.alias };
    }
  }

  return { skill_id: null, canonical_name: null, category: null, match: null, alias: raw };
}

/** Canonical skill list used by the AI prompt as an allow-list. */
export function allowedSkills() {
  return loadDictionary().skills.map((s) => ({ id: s.id, name: s.canonical_name, category: s.category }));
}
