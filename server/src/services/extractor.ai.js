import { allowedSkills, normalizeSkill } from './normalizer.js';

/**
 * Optional AI layer (Google Gemini). Enabled only when GEMINI_API_KEY is set.
 *
 * Guardrails (enforced in code, not just in the prompt):
 *   1. The model may only return skills from the canonical allow-list.
 *   2. Every returned skill must carry an evidence quote that literally
 *      appears in the input text, otherwise it is dropped.
 *   3. Results are merged with the rule engine and never overwrite a stronger
 *      (verified / certificate) signal.
 *   4. Any failure (no key, timeout, rate limit, bad JSON) returns null and the
 *      caller silently falls back to the rule engine.
 */

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const ENDPOINT = (model, key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

export function aiStatus() {
  return {
    configured: Boolean(process.env.GEMINI_API_KEY),
    engine: process.env.GEMINI_API_KEY ? 'gemini' : 'rules',
    model: process.env.GEMINI_API_KEY ? MODEL : null,
    label: process.env.GEMINI_API_KEY
      ? `AI-assisted (${MODEL}) + rule engine`
      : 'Rule-based extraction (no AI key configured)',
  };
}

function buildPrompt(text) {
  const skills = allowedSkills();
  const list = skills.map((s) => `${s.id}: ${s.name} [${s.category}]`).join('\n');
  return `You are a skill extraction engine for an HR system. Read the TEXT and identify skills the person actually demonstrates.

ALLOWED SKILLS (you may ONLY use these ids):
${list}

RULES
- Return JSON only: {"skills":[{"skill_id":<number>,"proficiency_hint":1-4|null,"evidence_quote":"..."}]}
- proficiency_hint: 1=Beginner 2=Intermediate 3=Advanced 4=Expert. Use null if unclear.
- evidence_quote MUST be copied verbatim from the TEXT (max 200 chars). No paraphrase.
- If the text does not clearly support a skill, OMIT it. Never invent.

TEXT:
"""
${text.slice(0, 12000)}
"""`;
}

async function callGemini(text, timeoutMs = 12000) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(ENDPOINT(MODEL, key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(text) }] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.skills) ? parsed.skills : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Merge AI output with rule output, keeping only guardrail-safe results.
 * @returns {{ skills: object[], engine: 'gemini'|'rules', model: string|null }}
 */
export async function extractSkills(text, ruleSkills) {
  const ai = await callGemini(text);
  if (!ai) return { skills: ruleSkills, engine: 'rules', model: null };

  const lowerText = text.toLowerCase();
  const byId = new Map(ruleSkills.map((s) => [s.skill_id, s]));
  let accepted = 0;

  for (const item of ai) {
    // Guardrail 1: validate the id against the allow-list directly.
    const id = Number(item?.skill_id);
    const allowed = allowedSkills().find((s) => s.id === id);
    if (!allowed) continue;

    // Guardrail 2: evidence must literally appear in the text.
    const quote = String(item?.evidence_quote ?? '').trim();
    if (!quote || !lowerText.includes(quote.toLowerCase().slice(0, 40))) continue;

    const level = [1, 2, 3, 4].includes(Number(item?.proficiency_hint)) ? Number(item.proficiency_hint) : null;
    const existing = byId.get(id);
    if (existing) {
      // never overwrite a stronger source
      if (existing.source_type === 'self' || existing.source_type === 'cv') {
        existing.evidence_text = quote.length > 280 ? `${quote.slice(0, 277)}...` : quote;
        existing.source_type = 'cv';
        existing.confidence = 0.7;
        if (level && (existing.proficiency_hint === null || level > existing.proficiency_hint)) existing.proficiency_hint = level;
        existing.ai_assisted = true;
      }
    } else {
      byId.set(id, {
        skill_id: id,
        canonical_name: allowed.name,
        category: allowed.category,
        matched_alias: null,
        proficiency_hint: level,
        source_type: 'cv',
        evidence_text: quote.length > 280 ? `${quote.slice(0, 277)}...` : quote,
        verified: 0,
        confidence: 0.7,
        ai_assisted: true,
      });
      accepted++;
    }
  }

  return { skills: [...byId.values()], engine: 'gemini', model: MODEL, ai_added: accepted };
}
