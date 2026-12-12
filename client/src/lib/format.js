export const LEVEL_NAMES = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced', 4: 'Expert' };
export const levelName = (l) => LEVEL_NAMES[l] ?? 'Unknown';

export const SOURCE_LABELS = {
  certificate: 'Certificate',
  manager: 'Manager review',
  project: 'Project',
  cv: 'CV / extracted',
  self: 'Self-reported',
};

export const AVAILABILITY_LABELS = {
  available_now: 'Available now',
  available_4_weeks: 'In 4 weeks',
  available_8_weeks: 'In 8 weeks',
  fully_allocated: 'Fully allocated',
};

export const AVAILABILITY_TONE = {
  available_now: 'emerald',
  available_4_weeks: 'sky',
  available_8_weeks: 'amber',
  fully_allocated: 'rose',
};

export const FILL_TYPE = {
  ready: { label: 'Ready internally', tone: 'emerald' },
  move: { label: 'Move internally', tone: 'sky' },
  train: { label: 'Train to fill', tone: 'amber' },
  hire: { label: 'External hire', tone: 'rose' },
};

export const RECOMMENDATION = {
  covered: { label: 'Covered', tone: 'emerald' },
  train: { label: 'Train', tone: 'amber' },
  move: { label: 'Move', tone: 'sky' },
  hire: { label: 'Hire', tone: 'rose' },
};

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export const scoreTone = (score) => (score >= 80 ? 'emerald' : score >= 65 ? 'sky' : score >= 50 ? 'amber' : 'rose');

/** Badge tone for a 1-4 proficiency level. */
export const proficiencyTone = (level) => (level >= 4 ? 'emerald' : level >= 3 ? 'indigo' : level >= 2 ? 'sky' : 'amber');

/** Same bands as the API, so cached match rows render consistently. */
export const compatibilityBand = (score) => {
  const s = Number(score) || 0;
  if (s >= 85) return { label: 'Excellent', tone: 'emerald' };
  if (s >= 75) return { label: 'Strong', tone: 'sky' };
  if (s >= 65) return { label: 'Good', tone: 'indigo' };
  if (s >= 55) return { label: 'Stretch', tone: 'amber' };
  return { label: 'Low', tone: 'rose' };
};

export const shortDate = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return d;
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const pct = (n) => `${Math.round((n ?? 0) * 100)}%`;
