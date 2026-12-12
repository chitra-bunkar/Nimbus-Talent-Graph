# Nimbus Talent Graph

**Internal talent intelligence for the Human Capital Exchange track.**
Discover the skills your company already has, prove them with evidence, and match them to new projects before you hire.

> _"LinkedIn finds people outside your company. Nimbus finds the ones already inside it."_

---

## The problem

Companies hire for job titles, not skills. A Finance Analyst who built a Python forecasting model is invisible to a data project because the search only looks at designations. Meanwhile the company pays a recruiter for a "Time-Series Expert" who already works on floor 3.

Nimbus fixes four things:

| Problem | What Nimbus does |
| --- | --- |
| Skills are buried in CVs, certificates and old project docs | Extracts and stores them as structured, searchable records |
| Job titles hide people | Matches on **skills only**, then flags when a match is surprising ("hidden talent") |
| Self-reported skills are untrustworthy | Every skill carries **evidence + source + verified flag** |
| Gap reports sit unread | Turns each gap into **Train / Move / Hire** with a named internal candidate |

## What makes it different (USP)

1. **Evidence graph, not checkboxes.** Every skill row stores the source (certificate, project, CV, self-report, manager) and the exact supporting sentence. Matching weights evidence quality at 20% of the score.
2. **Hidden Talent Radar.** The matcher never looks at job titles. A badge explains *why* a result is surprising, but adds **no points**.
3. **Explainable match score.** Every percentage expands into five weighted components plus a written rationale.
4. **Train / Move / Hire engine.** Gap analysis recommends the cheapest internal option first, and only suggests hiring when the company genuinely lacks the skill.
5. **Human in the loop.** AI recommends; a manager approves. Assignments move `proposed → approved / rejected`.

### Talent Exchange upgrade

In addition to the core modules, the app now ships:

- **Compatibility bands** on every match (Excellent / Strong / Good / Stretch).
- **Employee skill intelligence** (`/employees/:id` → Intelligence): capability radar, evidence quality, hidden categories, growth areas, live demand coverage.
- **Project portfolio & contribution tracking**: impact metrics, hours and recognition per contribution, logged per employee.
- **Personalised learning recommendations**: derived from open project requirements, current levels, interests and hidden-talent signals, with a real catalogue you can enrol in and complete.
- **Advanced talent search**: filter by skill category, minimum proficiency, verified-only, evidence source, and sort by skills/verified/availability.
- **Workforce analytics** (`/analytics`): capacity, capability heatmap, supply vs demand per skill, scarce skills, evidence mix, hidden talent by department.
- **Demo login** (`/login`) with HR and employee views.

---

## Tech stack

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend | **React 18 + Vite** | Fast dev server, simple structure |
| Styling | **Tailwind CSS v4** | No config file, utility classes |
| Routing | react-router-dom | Standard |
| Charts | **Recharts** | React-native chart components |
| Icons | lucide-react | Clean enterprise icons |
| Backend | **Node.js + Express** | ~20 lines to start |
| Database | **SQLite via built-in `node:sqlite`** | Zero native compilation, no Windows build tools |
| AI | **Google Gemini (optional)** + **rule engine fallback** | Free tier; the demo never depends on it |

> `node:sqlite` ships inside Node 22+ so there is nothing to compile. That is why this project runs anywhere Node runs.

---

## Quick start

**Requirements:** Node.js **22 or newer** (checked with `node -v`).

```bash
# 1. install everything
npm run setup

# 2. start the API + the React app together
npm run dev
```

Then open:

- App: **http://localhost:5173**
- API: http://localhost:4000/api/health

The app opens on a **demo login screen**: sign in as the HR Manager, or continue as any employee to see the Employee Portal. There are no real passwords and no real authentication.

`npm run setup` installs the root, server and client dependencies and seeds the database with the 60-employee Nimbus Retail dataset.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API (port 4000) + Vite (port 5173) together |
| `npm run seed` | Rebuild the database from scratch |
| `npm test` | Run the engine test suite (10 tests) |
| `npm run eval` | Print extraction precision / recall / F1 |
| `npm run build` | Production build of the React app |

> **Windows note:** if PowerShell blocks `npm` with a script error, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `npm.cmd`.

---

## Environment variables

Everything works with **no configuration**. To enable the optional AI layer:

```bash
cd server
copy .env.example .env
```

then set `GEMINI_API_KEY` (free key from https://aistudio.google.com/apikey).

| Variable | Where | Default | Meaning |
| --- | --- | --- | --- |
| `PORT` | server | `4000` | API port |
| `GEMINI_API_KEY` | server | *(empty)* | Enables AI-assisted extraction |
| `GEMINI_MODEL` | server | `gemini-2.0-flash` | Model override |
| `DATABASE_PATH` | server | `server/data/nimbus.db` | SQLite file |
| `VITE_API_URL` | client | `/api` | API base URL (set in production) |

Secrets live only in `server/.env`, which is gitignored. The API key is **never** sent to the browser.

---

## How it works

### Architecture

```
Browser (React)  ──fetch /api──►  Express API  ──►  SQLite (nimbus.db)
                                     │
                                     ├─► rule extractor (always)
                                     └─► Gemini (only if a key is set)
```

### Matching algorithm (summary)

```
score = 100 × ( 0.40·coverage + 0.25·proficiency + 0.20·evidence
              + 0.10·availability + 0.05·domain )
```

- **Coverage** is mostly measured against the role the person would actually fill, blended with whole-project coverage.
- **Evidence quality**: certificate 1.0 · project 0.85 · CV 0.6 · self-report 0.45.
- **Hidden talent** is a *label*, not a bonus: a must-have skill, strongly evidenced, outside the department's expected categories.
- **Protected attributes** (gender, age, caste, religion, disability…) do not exist in the database schema, so they cannot enter the score.

Full details: [`docs/matching-algorithm.md`](docs/matching-algorithm.md).

### Project structure

```
nimbus-talent/
├─ client/                     # React + Vite + Tailwind
│  └─ src/
│     ├─ pages/                # 11 screens
│     ├─ components/           # layout, ui, charts, skills, matching, employees
│     ├─ context/              # demo role switcher
│     └─ lib/                  # api client, useApi hook, formatting
├─ server/
│  ├─ src/
│  │  ├─ db/                   # schema.sql, connection, migrate, seed data
│  │  ├─ routes/               # employees, skills, extract, projects, assignments…
│  │  └─ services/             # normalizer, extractor, matcher, gapAnalyzer, rationale
│  └─ test/engine.test.js      # 10 engine tests
├─ scripts/eval-extraction.mjs
└─ docs/                       # algorithm, metrics, demo script
```

---

## The demo scenario

Nimbus Retail · 60 synthetic employees · 55 canonical skills · 220+ aliases.

**Project:** _Demand Forecasting Dashboard_ with 4 roles (Data Engineer ×2, Time-Series Forecasting Expert ×2, Frontend Developer, Retail Domain Expert) and 13 required skill lines.

**The hidden talent:** **Priya Raghavan**, Finance Analyst. Her profile shows Python and Time-Series Forecasting at Advanced, both backed by the project _"Store-Level Sales Forecasting Model"_ (accuracy 71% → 92% across 14 stores). When you match the project she appears in the recommendations with a **Hidden Talent** badge, even though her job title has nothing to do with forecasting.

**The result:** ~71% internal fill. Databricks → **Hire**, Time-Series → **Move**, Data Engineering → **Train**, and 5 positions filled internally.

---

## API reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status + AI mode |
| GET | `/api/dashboard` | KPIs, charts, hidden-talent feed |
| GET | `/api/employees` | List/search/filter employees |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees/:id` | Full profile |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| POST | `/api/employees/:id/skills` | Add skill **with evidence** |
| PATCH | `/api/employees/skills/:rowId` | Correct a skill |
| DELETE | `/api/employees/skills/:rowId` | Remove a skill |
| POST | `/api/employees/:id/projects` | Add project experience |
| POST | `/api/employees/:id/certificates` | Add certificate |
| GET | `/api/employees/:id/opportunities` | Suitable projects |
| POST | `/api/employees/:id/interests` | Express interest |
| GET | `/api/skills` | Skill catalogue |
| POST | `/api/skills/normalize` | Normalise free-text skills |
| POST | `/api/extract` | Extract skills from CV/project text |
| GET/POST | `/api/projects` | List / create projects |
| POST | `/api/projects/extract-requirements` | AI/rule extraction of requirements |
| GET | `/api/projects/:id/match` | Ranked matches + rationale |
| GET | `/api/projects/:id/gaps` | Gap analysis + Train/Move/Hire |
| GET | `/api/projects/:id/staffing` | Fill rate, roles, assignments |
| POST/PATCH | `/api/assignments` | Propose / approve / reject |
| GET | `/api/metrics` | Measured + computed success metrics |
| GET | `/api/analytics/workforce` | Workforce analytics: capacity, supply vs demand, heatmap |
| GET | `/api/learning/resources` | Learning catalogue |
| POST/PATCH/DELETE | `/api/learning/enrollments` | Track learning progress |
| GET | `/api/employees/:id/intelligence` | Per-employee skill intelligence |
| GET | `/api/employees/:id/learning` | Personalised learning recommendations |
| GET/POST | `/api/employees/:id/contributions` | Project contribution log |

Advanced talent search uses `GET /api/employees` with `q, department, availability, skill, category, min_level, verified, source, sort`.

---

## Testing

```bash
npm test      # 10 engine tests
npm run eval  # extraction precision / recall / F1
```

The tests cover seeding, the no-protected-attributes check, normalisation, extraction evidence integrity, weight distribution, hidden-talent discovery, title-independence, gap recommendations and employee CRUD.

> All employee data is **synthetic**. Matching never uses protected attributes. AI output is a recommendation that a manager must approve.

---

## Upload to GitHub

```bash
# from the project root
git init
git add .
git commit -m "Nimbus Talent Graph - human capital exchange"
git branch -M main
git remote add origin https://github.com/<your-username>/nimbus-talent.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, the SQLite database and `.env`.

## Deploy to Vercel (single project, live at nimbus-talent.vercel.app)

The whole app deploys as **one Vercel project** from the repository root:

- `client/` is built to static files (`vercel.json` build).
- `api/index.js` runs the Express API as a serverless function.
- `vercel.json` sends `/api/*` to the function and everything else to the SPA.
- The API auto-creates its schema and seeds an empty database on cold start,
  using `DATABASE_PATH=/tmp/nimbus.db` (the only writable location on serverless).

```bash
npm i -g vercel
vercel login
vercel link            # create/link the project
vercel env add DATABASE_PATH production     # value: /tmp/nimbus.db
vercel --prod
```

Or deploy from the dashboard: import the repo, leave the root directory as the
repo root (no framework preset needed), add `DATABASE_PATH=/tmp/nimbus.db`, deploy.

> **Serverless caveat:** SQLite in `/tmp` is per-instance, so reads always work
> (the seed runs automatically) but writes such as approving an assignment can
> reset when the function restarts. For fully persistent writes, host the API on a
> long-lived server instead (Render free web service: Root Directory `server`,
> build `npm install`, start `npm start`) and point `VITE_API_URL` at it.

---

## Hackathon demo flow (5 minutes)

See [`docs/demo-script.md`](docs/demo-script.md) for click-by-click detail.

1. **Dashboard** (30s) — 60 employees, hidden talents, 71% internal fill.
2. **Discovery** (60s) — paste Priya's CV → evidence-backed extraction → accept.
3. **New project** (45s) — demand forecasting description → Extract skills.
4. **Matching** (90s) ⭐ — expand Priya's card: score breakdown, rationale, evidence.
5. **Skill gaps** (60s) — Train / Move / Hire cards.
6. **Staffing** (30s) — propose, then approve as manager → fill rate updates.
7. **Metrics** (30s) — measured F1, labelled honestly.

**Closing line:** _"Every recommendation carries its evidence, its math and a human approval step. That's how you make AI trustworthy in HR."_

---

## Known limitations

- PDF upload is not supported; paste text or upload `.txt`.
- No real authentication (demo role switcher, as agreed in the plan).
- The extraction accuracy figure is a **small labelled sample**, not production accuracy.
- Free-tier hosting resets the SQLite file on restart (it re-seeds automatically).

## Business value

- **Avoids external hiring:** one senior data hire ≈ ₹18–25 L + 60–90 days; an internal fill ≈ 2 weeks.
- **Finds hidden talent:** every discovered internal placement avoids one requisition.
- **Retention:** employees see project paths and can express interest.
- **Planning:** managers see shortages before they become delivery risks.
