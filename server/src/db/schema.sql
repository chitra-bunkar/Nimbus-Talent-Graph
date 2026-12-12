-- ============================================================================
--  Nimbus Talent Graph — schema
--  Design rule: NO protected attributes exist anywhere in this schema.
--  (no gender, age, date of birth, religion, caste, disability, marital status,
--   nationality, photo or health data). Matching therefore cannot use them.
-- ============================================================================

CREATE TABLE IF NOT EXISTS employees (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  emp_code        TEXT    NOT NULL UNIQUE,
  full_name       TEXT    NOT NULL,
  email           TEXT    NOT NULL UNIQUE,
  department      TEXT    NOT NULL,
  designation     TEXT    NOT NULL,
  location        TEXT    NOT NULL DEFAULT 'Bengaluru HQ',
  availability    TEXT    NOT NULL DEFAULT 'available_now'
                  CHECK (availability IN ('available_now','available_4_weeks','available_8_weeks','fully_allocated')),
  available_from  TEXT,
  capacity_pct    INTEGER NOT NULL DEFAULT 100,
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS skills (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  canonical_name TEXT    NOT NULL UNIQUE,
  category       TEXT    NOT NULL
                 CHECK (category IN ('language','data','frontend','backend','cloud','devops','tool','domain','design','soft')),
  description    TEXT
);

-- Skill normalisation lives in data, not in code.
CREATE TABLE IF NOT EXISTS skill_aliases (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  alias    TEXT    NOT NULL UNIQUE,
  skill_id INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS employee_skills (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id   INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  skill_id      INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  proficiency   INTEGER NOT NULL CHECK (proficiency BETWEEN 1 AND 4), -- 1 Beginner .. 4 Expert
  source_type   TEXT    NOT NULL DEFAULT 'self'
                CHECK (source_type IN ('self','cv','certificate','project','manager')),
  evidence_text TEXT    NOT NULL,
  evidence_ref  TEXT,
  verified      INTEGER NOT NULL DEFAULT 0,
  confidence    REAL    NOT NULL DEFAULT 0.45,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS employee_projects (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id  INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  role         TEXT,
  description  TEXT,
  technologies TEXT,
  start_date   TEXT,
  end_date     TEXT,
  outcome      TEXT
);

CREATE TABLE IF NOT EXISTS certificates (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id    INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  name           TEXT    NOT NULL,
  issuer         TEXT,
  issued_on      TEXT,
  credential_url TEXT,
  skills_covered TEXT
);

CREATE TABLE IF NOT EXISTS projects (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  name           TEXT    NOT NULL,
  description    TEXT,
  client         TEXT,
  status         TEXT    NOT NULL DEFAULT 'open'
                 CHECK (status IN ('open','staffed','in_progress','closed')),
  duration_weeks INTEGER NOT NULL DEFAULT 12,
  start_date     TEXT,
  created_by     TEXT    NOT NULL DEFAULT 'HR Manager',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS project_roles (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  role_name   TEXT    NOT NULL,
  headcount   INTEGER NOT NULL DEFAULT 1,
  description TEXT
);

CREATE TABLE IF NOT EXISTS project_requirements (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id     INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  skill_id       INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  required_level INTEGER NOT NULL CHECK (required_level BETWEEN 1 AND 4),
  weight         REAL    NOT NULL DEFAULT 1.0,
  priority       TEXT    NOT NULL DEFAULT 'must' CHECK (priority IN ('must','nice')),
  role_name      TEXT
);

CREATE TABLE IF NOT EXISTS match_runs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id        INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  algorithm_version TEXT NOT NULL,
  engine            TEXT NOT NULL DEFAULT 'rules',
  created_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS match_results (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id            INTEGER NOT NULL REFERENCES match_runs(id) ON DELETE CASCADE,
  project_id        INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id       INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  score             REAL NOT NULL,
  rank              INTEGER NOT NULL,
  coverage          REAL NOT NULL,
  proficiency_fit   REAL NOT NULL,
  evidence_quality  REAL NOT NULL,
  availability_score REAL NOT NULL,
  domain_fit        REAL NOT NULL,
  best_role         TEXT,
  role_score        REAL,
  matched_skills    TEXT,
  missing_skills    TEXT,
  is_hidden_talent  INTEGER NOT NULL DEFAULT 0,
  hidden_reason     TEXT,
  rationale         TEXT,
  created_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assignments (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id     INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id    INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  role_name      TEXT    NOT NULL,
  fill_type      TEXT    NOT NULL DEFAULT 'ready'
                 CHECK (fill_type IN ('ready','move','train','hire')),
  match_score    REAL,
  status         TEXT    NOT NULL DEFAULT 'proposed'
                 CHECK (status IN ('proposed','approved','rejected')),
  note           TEXT,
  approved_by    TEXT,
  approved_at    TEXT,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS interests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  level       TEXT    NOT NULL DEFAULT 'interested',
  note        TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (project_id, employee_id)
);

CREATE TABLE IF NOT EXISTS skill_gap_actions (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id             INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  skill_id               INTEGER NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  recommendation         TEXT    NOT NULL CHECK (recommendation IN ('train','move','hire','covered')),
  suggested_employee_ids TEXT,
  rationale              TEXT,
  options_json           TEXT,
  est_weeks              INTEGER,
  created_at             TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS extraction_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
  source_type TEXT    NOT NULL DEFAULT 'text',
  raw_text    TEXT    NOT NULL,
  engine      TEXT    NOT NULL DEFAULT 'rules',
  model       TEXT,
  parsed_json TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_es_employee  ON employee_skills(employee_id);
CREATE INDEX IF NOT EXISTS idx_es_skill     ON employee_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_ep_employee  ON employee_projects(employee_id);
CREATE INDEX IF NOT EXISTS idx_req_project  ON project_requirements(project_id);
CREATE INDEX IF NOT EXISTS idx_role_project ON project_roles(project_id);
CREATE INDEX IF NOT EXISTS idx_match_project ON match_results(project_id);
CREATE INDEX IF NOT EXISTS idx_assign_project ON assignments(project_id);
CREATE INDEX IF NOT EXISTS idx_alias_skill  ON skill_aliases(skill_id);

-- ============================================================================
--  Talent Exchange upgrade (additive; safe on existing databases)
-- ============================================================================

-- Contribution tracking: what a person actually delivered on a project,
-- with the impact and how it was recognised.
CREATE TABLE IF NOT EXISTS contributions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id  INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  role         TEXT,
  project_ref  TEXT,
  description  TEXT,
  impact_metric TEXT,
  impact_value TEXT,
  hours        INTEGER,
  recognition  TEXT CHECK (recognition IN ('peer','manager','award','client')),
  start_date   TEXT,
  end_date     TEXT,
  artifact_url TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Catalogue of learning content, one row per course/certification.
CREATE TABLE IF NOT EXISTS learning_resources (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  provider    TEXT,
  url         TEXT,
  skill_id    INTEGER REFERENCES skills(id) ON DELETE CASCADE,
  level       INTEGER CHECK (level BETWEEN 1 AND 4),
  hours       INTEGER,
  cost_type   TEXT    NOT NULL DEFAULT 'free' CHECK (cost_type IN ('free','freemium','paid')),
  description TEXT
);

-- An employee's progress on a learning resource.
CREATE TABLE IF NOT EXISTS learning_enrollments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  resource_id INTEGER NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
  status      TEXT    NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','in_progress','completed')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (employee_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_contrib_employee ON contributions(employee_id);
CREATE INDEX IF NOT EXISTS idx_lr_skill         ON learning_resources(skill_id);
CREATE INDEX IF NOT EXISTS idx_le_employee      ON learning_enrollments(employee_id);
