# Demo script (5 minutes)

Open http://localhost:5173. Stay in the **HR Manager** role (top-right switcher).

### 0 · Hook (15s)
> "Companies hire for job titles. This is Nimbus Retail: 60 employees. Somewhere inside this company is the forecasting expert they're about to spend ₹20 lakh hiring for. Nimbus finds them."

### 1 · Dashboard (30s)
Point at the KPI cards, then:
- **Hidden talents** and the feed on the right.
- **Internal vs external fill** ring: **71% internal** for the open project.

> "Every number is computed from the database, not hard-coded."

### 2 · Skill discovery (60s)
Go to **Skill Discovery**.
1. Click the sample **"Finance CV (hidden talent)"**.
2. Choose **Priya Raghavan** under "Add accepted skills to".
3. Press **Extract skills**.

Point out:
- each skill has a **verbatim evidence sentence**,
- a **confidence** and a **source**,
- the badge: **Rule-based** (or AI + rules if a key is configured).

> "No evidence, no skill. The AI doesn't get to invent anything."
4. Press **Accept** on Python and Time-Series Forecasting.

### 3 · Project intake (45s)
**Projects → New project → Load demo scenario → Extract skills from description.**
The requirements table fills in. Change one level to show it's editable, then **Create project & run matching**.

### 4 · Matching ⭐ (90s)
You land on the ranked list.
1. Point at the top candidate's ring and the **Matched / Missing** counts.
2. Filter role = **Time-Series Forecasting Expert**.
3. Find **Priya Raghavan** and expand her card.

> "Finance Analyst. Wrong title, right skills. Python and forecasting are backed by a project that improved forecast accuracy from 71% to 92%. The hidden-talent badge is not bonus points — it's an explanation."

4. Read the **Missing skills** line: "she'd need Data Engineering and Retail domain support".
5. Open the **How the score works** panel at the bottom.

### 5 · Skill gaps (60s)
**Skill gaps** tab.
- Point at **Hire** (Databricks): nobody has it.
- **Move** (Time-Series): someone already has the level but is allocated elsewhere.
- **Train** (Data Engineering): one ready, two trainable.
- Expand one row to show the named people and their evidence.

> "This is the difference between a chart and a decision."

### 6 · Staffing (30s)
**Staffing** tab → **Propose** a candidate → then **Approve** as manager. The fill-rate ring and the approved count update.

> "The AI never makes the final call. A human approves."

### 7 · Metrics (30s)
**Success Metrics**: extraction F1 (measured), fill rate, hidden-talent rate, match quality — each with its label and methodology.

### Close (15s)
> "Every recommendation carries its evidence, its math and a human approval step. That's how you make AI trustworthy in HR."

---

## If something breaks

- **Backend down:** the error state has a retry button; restart with `npm run dev`.
- **No internet:** the app is fully functional offline in rule-based mode.
- **DB corrupted:** `npm run seed` rebuilds it in ~3 seconds.
- **Deep links 404 on the deployed site:** `vercel.json` rewrites handle it; if not, navigate from the home page.

## Judge questions and short answers

- *"Is this real AI?"* → The AI layer is optional and pluggable (Gemini). The rule engine is deterministic and always available, which is why the demo can't fail. Both are labelled in the UI.
- *"How do you prevent bias?"* → Protected attributes aren't in the schema, so they can't be features. Titles don't affect the score.
- *"Is the data real?"* → No, 100% synthetic, and the UI says so.
- *"What's the business value?"* → One avoided senior hire ≈ ₹18–25 L and 60–90 days; internal fills take ~2 weeks.
