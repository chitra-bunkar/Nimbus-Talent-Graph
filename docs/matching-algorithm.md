# Matching algorithm

Version `1.0.0` · implemented in `server/src/services/matcher.js` · covered by `server/test/engine.test.js`.

## Principles

1. **Skills, not titles.** The employee's designation and department never enter the score. The title is used only afterwards to explain why a result is surprising.
2. **Evidence beats claims.** A self-declared "Expert" is worth less than a certificate or a delivered project.
3. **No protected attributes.** They do not exist in the schema, so they cannot be used. There is no proxy variable for them either (no name, no photo, no age, no location bonus).
4. **Explainable.** Every score decomposes into five numbers plus a templated rationale.
5. **Human decides.** Results are recommendations; assignments require manager approval.

## Formula

```
score = 100 × ( 0.40·coverage
              + 0.25·proficiency_fit
              + 0.20·evidence_quality
              + 0.10·availability
              + 0.05·domain_fit )
```

| Component | Weight | Definition |
| --- | --- | --- |
| Coverage | 40% | `0.75 × role_coverage + 0.25 × project_coverage` (requirement weights, `must` = 1.0) |
| Proficiency fit | 25% | `min(1, employee_level / required_level)` averaged over matched skills, weighted |
| Evidence quality | 20% | Mean evidence score over matched skills |
| Availability | 10% | now 1.0 · 4 weeks 0.7 · 8 weeks 0.4 · allocated 0.0 |
| Domain fit | 5% | Same department as the role's home 1.0 · same job family 0.5 · otherwise 0.0 |

Why coverage is role-weighted: a project needs four different roles, so comparing everyone against all 13 requirements would punish a perfect Data Engineer for not being a frontend developer. 75% of the coverage comes from the role they'd actually fill, 25% from the whole project.

### Evidence scores

| Source | Score |
| --- | --- |
| Certificate | 1.00 |
| Manager review | 1.00 |
| Previous project | 0.85 |
| CV / AI-extracted | 0.60 |
| Self-reported | 0.45 |

A row marked `verified = 1` gets at least 0.95.

## Hidden talent

Flagged when **all** of these are true:

- the skill is a `must` requirement with `required_level >= 3`,
- the evidence is a project, certificate or manager review,
- the employee's level is at least Intermediate,
- the category is not `soft`,
- the category is not in the department's expected categories (`DEPT_EXPECTED_CATEGORIES`).

**The flag adds zero points.** In the code it is computed *after* the score and only sets `is_hidden_talent` and a human-readable reason. A hidden-talent candidate can rank below a non-hidden candidate.

## Recommendation gate

Candidates with `coverage < 0.55` are moved to a collapsed "low fit" list. They are not deleted.

## Worked example (Demand Forecasting Dashboard)

| Candidate | Role fit | Evidence | Availability | Score | Note |
| --- | --- | --- | --- | --- | --- |
| Meera Nair (Frontend Developer) | Full for Frontend role | Certificate | 4 weeks | 88 | Best on the role she'd fill |
| Priya Raghavan (Finance Analyst) | Full for Forecasting role | Project | Now | 86 | **Hidden talent** |
| Vikram Rao (Supply Chain Analyst) | Partial | Self-report | Now | lower | Claimed, not proven |

## What would break it

- Weights are hand-tuned. The tests assert ordering and behaviour, not exact scores.
- Proficiency levels are 1–4, so "Expert frontend developer" has no extra weight over "Advanced" once the requirement is met.
- Department is used for a 5% domain component. It is a job attribute, not a personal one, but it is the closest thing to a title influence and is documented here on purpose.
