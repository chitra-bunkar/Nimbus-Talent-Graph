import { Router } from 'express';
import { wrap, badRequest } from '../lib/http.js';
import { extractSkillsFromText } from '../services/extractor.rule.js';
import { extractSkills, aiStatus } from '../services/extractor.ai.js';
import { recordExtraction } from '../services/matcher.js';

const router = Router();

/**
 * POST /api/extract
 * body: { text, defaultSource?: 'cv'|'project'|'text', employeeId?, save?: boolean }
 * Returns proposed skills WITH evidence. Never auto-saves unless save=true.
 */
router.post(
  '/',
  wrap(async (req, res) => {
    const { text, defaultSource = 'cv', employeeId = null, save = false } = req.body ?? {};
    if (!text || String(text).trim().length < 20) {
      throw badRequest('Please provide at least 20 characters of text (a CV, project summary or work description).');
    }

    const ruleSkills = extractSkillsFromText(String(text), { defaultSource });
    const merged = await extractSkills(String(text), ruleSkills);

    if (save) {
      recordExtraction({
        employeeId,
        sourceType: defaultSource,
        rawText: String(text),
        engine: merged.engine,
        model: merged.model,
        parsed: merged.skills,
      });
    }

    res.json({
      engine: merged.engine,
      engine_label:
        merged.engine === 'gemini'
          ? `AI-assisted (${merged.model}) + rule engine`
          : 'Rule-based extraction (no AI key configured)',
      ai_configured: aiStatus().configured,
      count: merged.skills.length,
      skills: merged.skills
        .map((s) => ({ ...s }))
        .sort((a, b) => (b.proficiency_hint ?? 0) - (a.proficiency_hint ?? 0)),
      note: 'Extracted skills are proposals. A human must accept them, and they are unverified until backed by a certificate or manager review.',
    });
  })
);

router.get('/status', wrap((req, res) => res.json(aiStatus())));

export default router;
