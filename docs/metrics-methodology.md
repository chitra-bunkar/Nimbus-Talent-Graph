# Metrics methodology

Every number in the app is labelled. There are three possible labels:

| Label | Meaning |
| --- | --- |
| **Measured** | Computed against a known-correct answer (extraction F1) |
| **Computed** | Derived from the live database with a stated formula |
| **Simulated** | Placeholder / modelled value, clearly marked |

## 1. Skill extraction accuracy (Measured)

`server/src/db/seed/evalFixture.js` holds 12 synthetic CV snippets with the skills that *should* be found.

- **True positive:** extracted and expected.
- **False positive:** extracted but not expected.
- **False negative:** expected but not extracted.

```
precision = TP / (TP + FP)     "of what we found, how much was right"
recall    = TP / (TP + FN)     "of what should be found, how much we found"
F1        = 2·P·R / (P + R)
```

Reproduce with `npm run eval`.

**Honest caveats:** 12 snippets is a small sample, the "expected" labels are the author's judgement, and the fixture is not an independent benchmark. Treat F1 as a sanity check, not a production claim.

## 2. Internal fill rate (Computed)

For the primary open project:

```
internal_fill_rate = (total_positions − hire_positions) / total_positions
```

A role contributes to `hire_positions` when at least one of its required skills has no ready internal holder and no realistic internal alternative (train/move).

## 3. Hidden talent discovery rate (Computed)

```
rate = employees with at least one strongly-evidenced skill
       outside their department's expected categories
       ÷ active headcount
```

"Strongly evidenced" = project, certificate or manager review, at Intermediate or above. Soft skills are excluded.

## 4. Match quality (Computed)

Average overall match score of the top-5 ranked candidates in the latest matching run, plus how many of those candidates have at least one non-self-reported skill match. It measures how strong and how *trustworthy* the top of the ranking is.
