/**
 * Human-readable explanations. Deliberately templated (not AI-generated):
 * instant, free, deterministic, and never wrong on stage.
 */

const LEVEL_NAMES = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced', 4: 'Expert' };
export const levelName = (l) => LEVEL_NAMES[l] ?? 'Unknown';

const SOURCE_NAMES = {
  certificate: 'a certificate',
  project: 'a project',
  manager: 'a manager review',
  cv: 'the CV',
  self: 'self-report',
};
export const sourceName = (s) => SOURCE_NAMES[s] ?? 'self-report';

const AVAILABILITY_PHRASE = {
  available_now: 'Available now.',
  available_4_weeks: 'Available in about 4 weeks.',
  available_8_weeks: 'Available in about 8 weeks.',
  fully_allocated: 'Currently fully allocated.',
};

export function buildRationale(result, project, requirements) {
  const { employee, matched_skills: matched, missing_skills: missing, score, coverage } = result;
  const parts = [];

  const total = requirements.length;
  const matchedCount = matched.length;
  parts.push(
    `Matches ${matchedCount} of ${total} required skills (weighted coverage ${Math.round(coverage * 100)}%), giving a ${score.toFixed(0)}% overall fit for ${project.name}.`
  );

  // strongest evidence
  const strongest = [...matched].sort((a, b) => b.evidence_score * b.required_level - a.evidence_score * a.required_level)[0];
  if (strongest) {
    parts.push(
      `Strongest signal: ${strongest.skill} at ${levelName(strongest.employee_level)} (required ${levelName(strongest.required_level)}), backed by ${sourceName(strongest.source_type)}${strongest.verified ? ' (verified)' : ''}${strongest.evidence ? `: "${trim(strongest.evidence, 150)}"` : '.'}`
    );
  }

  // over/under level
  const below = matched.filter((m) => !m.meets_level);
  if (below.length) {
    parts.push(
      `Below the required level on ${below.map((m) => `${m.skill} (${levelName(m.employee_level)} vs ${levelName(m.required_level)})`).join(', ')}.`
    );
  }

  if (missing.length) {
    const musts = missing.filter((m) => m.priority === 'must');
    parts.push(
      `Missing ${missing.length} skill${missing.length > 1 ? 's' : ''}: ${missing.map((m) => `${m.skill} (${levelName(m.required_level)}${m.priority === 'nice' ? ', nice-to-have' : ''})`).join(', ')}${musts.length ? '' : ' — only nice-to-haves remain'}.\n`
    );
  } else {
    parts.push('No skill gaps against the requirements.');
  }

  parts.push(AVAILABILITY_PHRASE[employee.availability] ?? '');

  if (result.is_hidden_talent) {
    parts.push(`Hidden talent: ${result.hidden_reason}`);
  }

  const unverified = matched.filter((m) => m.source_type === 'self').length;
  if (unverified) parts.push(`${unverified} matched skill${unverified > 1 ? 's are' : ' is'} self-reported and should be verified in interview.`);

  return parts.filter(Boolean).join(' ');
}

export function buildHiddenReason(employee, hiddenSkills, expectedCategories) {
  const skills = hiddenSkills.slice(0, 3).map((h) => `${h.skill} (${sourceName(h.source_type)})`).join(', ');
  return (
    `${skills} proven outside the normal scope of the ${employee.designation} role in ${employee.department}. ` +
    `The department's usual skill profile covers ${expectedCategories.length ? expectedCategories.join(', ') : 'general skills'}, so these come from evidence rather than the job title.`
  );
}

function trim(str, n) {
  const s = String(str ?? '').replace(/\s+/g, ' ').trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}
