/**
 * Synthetic employee data for Nimbus Retail (fictional company, fictional people).
 * No real personal data. No protected attributes are stored anywhere.
 *
 * 60 employees = 8 curated story profiles + 3 signal profiles + 49 generated.
 */

const EMAIL_DOMAIN = 'nimbus-retail.example';

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------
const s = (key, level, source, evidence, opts = {}) => ({
  key,
  level,
  source,
  evidence,
  verified: opts.verified ?? (source === 'certificate' || source === 'manager' ? 1 : 0),
  confidence: opts.confidence ?? ({ certificate: 0.95, manager: 0.9, project: 0.8, cv: 0.55, self: 0.4 }[source] ?? 0.4),
});

const AVAILABILITY_CAPACITY = {
  available_now: 100,
  available_4_weeks: 50,
  available_8_weeks: 20,
  fully_allocated: 0,
};

// ---------------------------------------------------------------------------
// CURATED — the people the demo story depends on
// ---------------------------------------------------------------------------
const curated = [
  {
    empCode: 'EMP-0001',
    fullName: 'Arjun Mehta',
    department: 'Data & Analytics',
    designation: 'Senior Data Engineer',
    location: 'Bengaluru HQ',
    availability: 'available_now',
    availableFrom: '2025-11-01',
    skills: [
      s('dataeng', 4, 'project', 'Retail Data Platform Migration — designed and owned 40+ production pipelines feeding the merchandising warehouse.'),
      s('python', 4, 'project', 'Retail Data Platform Migration — wrote production Python for ingestion, validation and orchestration of 40+ pipelines.'),
      s('sql', 4, 'project', 'Retail Data Platform Migration — authored warehouse SQL models consumed by 60+ weekly reports.'),
      s('etl', 4, 'project', 'Retail Data Platform Migration — replaced nightly shell scripts with tested ETL jobs; runtime cut from 6h to 55m.'),
      s('airflow', 3, 'certificate', 'Verified by certificate: Astronomer Certification for Apache Airflow Fundamentals.'),
      s('dbt', 3, 'project', 'Retail Data Platform Migration — introduced dbt models with tests for the merchandising layer.'),
      s('snowflake', 3, 'project', 'Retail Data Platform Migration — migrated 12TB of legacy warehouse data to Snowflake.'),
      s('warehouse', 3, 'project', 'Retail Data Platform Migration — designed the star schema used by the demand planning team.'),
      s('kafka', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('comms', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle) — runs the weekly data platform demo for merchandising.'),
      s('agile', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
      s('git', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Retail Data Platform Migration',
        role: 'Lead Data Engineer',
        description:
          'Moved 40+ legacy pipelines from cron + shell scripts to Airflow and dbt on Snowflake. Designed the star schema that the demand planning team uses for weekly store-level reporting.',
        technologies: 'Python, SQL, Airflow, dbt, Snowflake, Kafka',
        startDate: '2024-04-01',
        endDate: '2025-09-30',
        outcome: 'Pipeline runtime 6h to 55m; 40+ pipelines owned; 12TB migrated',
      },
    ],
    certificates: [
      { name: 'Astronomer Certification for Apache Airflow Fundamentals', issuer: 'Astronomer', issuedOn: '2024-08-14', skillsCovered: 'Apache Airflow, Python, ETL Pipelines' },
      { name: 'SnowPro Core Certification', issuer: 'Snowflake', issuedOn: '2025-01-22', skillsCovered: 'Snowflake, Data Warehousing' },
    ],
  },
  {
    empCode: 'EMP-0002',
    fullName: 'Priya Raghavan',
    department: 'Finance',
    designation: 'Finance Analyst',
    location: 'Bengaluru HQ',
    availability: 'available_now',
    availableFrom: '2025-10-15',
    skills: [
      // The hidden talent: forecasting + Python, proven by a past project, not by her title.
      s('forecasting', 3, 'project', 'Store-Level Sales Forecasting Model — built a Python + Prophet forecasting model for 14 stores; forecast accuracy improved from 71% to 92%.'),
      s('python', 3, 'project', 'Store-Level Sales Forecasting Model — wrote the Python/Pandas pipeline that prepared 3 years of store-level demand history.'),
      s('sql', 3, 'project', 'Store-Level Sales Forecasting Model — pulled 3 years of store transactions and promotion calendars directly from the warehouse using SQL.'),
      s('stats', 3, 'project', 'Store-Level Sales Forecasting Model — applied seasonality decomposition and back-testing to validate the model.'),
      s('excel', 4, 'certificate', 'Verified by certificate: Microsoft Excel Expert (MOS 2019).'),
      s('powerbi', 3, 'project', 'Store-Level Sales Forecasting Model — published the weekly forecast vs actual dashboard used by merchandising planners.'),
      s('demand', 2, 'project', 'Store-Level Sales Forecasting Model — worked with merchandising planners on weekly demand review cycles.'),
      s('storytelling', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle) — presents forecast reviews to the merchandising leadership team.'),
      s('comms', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
      s('excel', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Store-Level Sales Forecasting Model',
        role: 'Analyst (sole owner)',
        description:
          'Built a Python + Prophet forecasting model for 14 stores to support seasonal stock planning. Improved forecast accuracy from 71% to 92% and reduced stock-outs by 18% over one festive season. Presented weekly results to the merchandising leadership team.',
        technologies: 'Python, Pandas, Prophet, SQL, Power BI',
        startDate: '2024-03-01',
        endDate: '2024-11-30',
        outcome: 'Forecast accuracy 71% to 92%; stock-outs -18%; adopted by 14 stores',
      },
    ],
    certificates: [
      { name: 'Google Data Analytics Professional Certificate', issuer: 'Google', issuedOn: '2024-02-10', skillsCovered: 'SQL, Data Visualization, Statistical Analysis' },
      { name: 'Microsoft Excel Expert (MOS 2019)', issuer: 'Microsoft', issuedOn: '2023-06-18', skillsCovered: 'Excel Modelling' },
    ],
  },
  {
    empCode: 'EMP-0003',
    fullName: 'Meera Nair',
    department: 'Digital Products',
    designation: 'Frontend Developer',
    location: 'Hyderabad Hub',
    availability: 'available_4_weeks',
    availableFrom: '2026-01-05',
    skills: [
      s('react', 4, 'certificate', 'Verified by certificate: Meta Front-End Developer Professional Certificate.'),
      s('frontend', 4, 'project', 'Nimbus Loyalty Rewards Dashboard — built the responsive dashboard used by 1.2M loyalty members.'),
      s('typescript', 3, 'project', 'Nimbus Loyalty Rewards Dashboard — typed component library shared across three product teams.'),
      s('tailwind', 3, 'project', 'Nimbus Loyalty Rewards Dashboard — delivered the design system in Tailwind CSS.'),
      s('dataviz', 3, 'project', 'Nimbus Loyalty Rewards Dashboard — implemented the points and tier charts with Recharts.'),
      s('html_css', 4, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('uiux', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('git', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('comms', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
    ],
    projects: [
      {
        title: 'Nimbus Loyalty Rewards Dashboard',
        role: 'Frontend Lead',
        description:
          'Built a React + TypeScript rewards dashboard for 1.2M loyalty members, including tier progress charts, points history and a store-level offer carousel. Lifted weekly active usage by 23%.',
        technologies: 'React, TypeScript, Tailwind CSS, Recharts, REST APIs',
        startDate: '2024-06-01',
        endDate: '2025-08-15',
        outcome: 'Weekly active usage +23%; 1.2M members served',
      },
    ],
    certificates: [
      { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Meta', issuedOn: '2023-11-02', skillsCovered: 'React, JavaScript, HTML/CSS' },
    ],
  },
  {
    empCode: 'EMP-0004',
    fullName: 'Rohan Iyer',
    department: 'Store Operations',
    designation: 'Regional Store Operations Manager',
    location: 'Mumbai Office',
    availability: 'available_now',
    availableFrom: '2025-11-10',
    skills: [
      s('retail', 4, 'project', 'Seasonal Demand Planning Playbook — ran demand planning across 38 stores for three festive seasons.'),
      s('demand', 4, 'project', 'Seasonal Demand Planning Playbook — designed the store-level demand review cadence adopted by all regions.'),
      s('inventory', 3, 'project', 'Seasonal Demand Planning Playbook — reduced overstock on seasonal lines by 21%.'),
      s('category', 3, 'project', 'Seasonal Demand Planning Playbook — partnered with category teams on assortment depth per store cluster.'),
      s('comms', 4, 'manager', 'Confirmed by manager review (FY25 performance cycle) — presents to the retail leadership team monthly.'),
      s('pm', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
      s('excel', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('supplychain', 2, 'cv', 'Mentioned in CV under core competencies; reinforced by Seasonal Demand Planning Playbook.'),
    ],
    projects: [
      {
        title: 'Seasonal Demand Planning Playbook',
        role: 'Regional Lead',
        description:
          'Wrote and rolled out a store-level demand planning playbook across 38 stores: cluster-level demand reviews, seasonal depth guidelines and a weekly forecast-vs-actual review with merchandising.',
        technologies: 'Excel, Power BI, Demand Planning frameworks',
        startDate: '2023-01-01',
        endDate: '2025-03-31',
        outcome: 'Overstock -21% on seasonal lines; adopted by 38 stores',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0005',
    fullName: 'Zara Khan',
    department: 'Marketing',
    designation: 'Marketing Analyst',
    location: 'Gurugram Office',
    availability: 'available_4_weeks',
    availableFrom: '2026-01-12',
    skills: [
      s('powerbi', 3, 'project', 'Festive Campaign Analytics — built the campaign performance dashboard for the festive quarter.'),
      s('sql', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('excel', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('stats', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('forecasting', 1, 'self', 'Self-reported in the Q4 2025 skills self-assessment — "basic, from a Coursera course".'),
      s('storytelling', 3, 'project', 'Festive Campaign Analytics — presented incrementality findings to the CMO office.'),
      s('dataviz', 3, 'project', 'Festive Campaign Analytics — designed the campaign scorecard used across marketing.'),
      s('comms', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Festive Campaign Analytics',
        role: 'Analyst',
        description:
          'Measured festive campaign performance across email, app and in-store channels; built the scorecard leadership uses for media reallocation.',
        technologies: 'Power BI, SQL, Excel',
        startDate: '2024-09-01',
        endDate: '2024-12-31',
        outcome: 'Media spend reallocated on 3 campaigns mid-flight',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0006',
    fullName: 'Vikram Rao',
    department: 'Supply Chain',
    designation: 'Supply Chain Analyst',
    location: 'Bengaluru HQ',
    availability: 'available_now',
    availableFrom: '2025-11-20',
    skills: [
      s('sql', 3, 'project', 'DC Replenishment Tuning — wrote the replenishment queries used by 6 distribution centres.'),
      s('powerbi', 4, 'project', 'DC Replenishment Tuning — owned the replenishment health dashboard.'),
      s('demand', 3, 'project', 'DC Replenishment Tuning — set safety-stock rules per store cluster.'),
      s('excel', 4, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('python', 1, 'self', 'Self-reported in the Q4 2025 skills self-assessment — "beginner, learning on weekends".'),
      s('etl', 1, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('stats', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('comms', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'DC Replenishment Tuning',
        role: 'Analyst',
        description:
          'Rebalanced safety stock across 6 distribution centres and 120 stores, cutting stock cover variance by 14% without raising service failures.',
        technologies: 'SQL, Power BI, Excel',
        startDate: '2024-01-15',
        endDate: '2025-06-30',
        outcome: 'Stock cover variance -14%',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0007',
    fullName: 'Neha Sharma',
    department: 'HR & People',
    designation: 'HR Business Partner',
    location: 'Bengaluru HQ',
    availability: 'available_now',
    availableFrom: '2025-12-01',
    skills: [
      s('comms', 4, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
      s('mentoring', 4, 'manager', 'Confirmed by manager review (FY25 performance cycle) — mentors 8 analysts across two departments.'),
      s('pm', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('excel', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('python', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment — "completed a weekend Python workshop".', { confidence: 0.3 }),
      s('storytelling', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Skills Taxonomy Review',
        role: 'Project lead',
        description:
          'Reviewed the company skills taxonomy with department heads and consolidated 210 free-text skill entries into a standard list.',
        technologies: 'Excel, HRIS',
        startDate: '2025-02-01',
        endDate: '2025-07-31',
        outcome: '210 free-text skills consolidated',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0008',
    fullName: 'Kabir Menon',
    department: 'Engineering',
    designation: 'Backend Engineer',
    location: 'Remote - India',
    availability: 'fully_allocated',
    availableFrom: '2026-02-01',
    skills: [
      s('nodejs', 4, 'project', 'Checkout API v2 — designed and shipped the Node.js checkout service handling 4k requests/min.'),
      s('rest', 4, 'project', 'Checkout API v2 — designed the public REST contract consumed by web and mobile.'),
      s('python', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('react', 1, 'self', 'Self-reported in the Q4 2025 skills self-assessment — "can read React, cannot build a feature alone".'),
      s('docker', 3, 'project', 'Checkout API v2 — containerised services and standardised local environments.'),
      s('aws', 3, 'project', 'Checkout API v2 — ran the service on ECS with autoscaling.'),
      s('sql', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('git', 4, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Checkout API v2',
        role: 'Backend Engineer',
        description:
          'Rebuilt checkout as an independent Node.js service with a versioned REST contract; cut p95 latency from 480ms to 190ms.',
        technologies: 'Node.js, REST APIs, Docker, AWS, PostgreSQL',
        startDate: '2024-05-01',
        endDate: '2025-10-31',
        outcome: 'p95 latency 480ms to 190ms',
      },
    ],
    certificates: [],
  },
];

// ---------------------------------------------------------------------------
// SIGNAL profiles — deliberately shape the gap-analysis story
// ---------------------------------------------------------------------------
const signals = [
  {
    empCode: 'EMP-0009',
    fullName: 'Ananya Bose',
    department: 'Data & Analytics',
    designation: 'BI Analyst',
    location: 'Bengaluru HQ',
    availability: 'available_now',
    availableFrom: '2025-12-08',
    skills: [
      s('powerbi', 4, 'project', 'Store Performance Insights Pack — owned the BI layer for 240 stores.'),
      s('sql', 3, 'project', 'Store Performance Insights Pack — wrote the semantic-layer queries behind every store report.'),
      s('stats', 3, 'project', 'Store Performance Insights Pack — built the week-over-week significance testing used in store reviews.'),
      s('forecasting', 2, 'project', 'Store Performance Insights Pack — produced a 13-week rolling sales outlook for the operations team.'),
      s('python', 2, 'cv', 'Mentioned in CV under core competencies; used for small pandas clean-ups.'),
      s('dataviz', 4, 'project', 'Store Performance Insights Pack — designed the store scorecard used in regional reviews.'),
      s('comms', 3, 'manager', 'Confirmed by manager review (FY25 performance cycle).'),
    ],
    projects: [
      {
        title: 'Store Performance Insights Pack',
        role: 'BI Analyst',
        description:
          'Built the store performance pack across 240 stores, including a 13-week rolling sales outlook and significance-tested week-over-week comparisons.',
        technologies: 'Power BI, SQL, Python, Excel',
        startDate: '2024-02-01',
        endDate: '2025-05-31',
        outcome: 'Used in every monthly regional review',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0010',
    fullName: 'Nandini Shetty',
    department: 'Merchandising',
    designation: 'Merchandise Planner',
    location: 'Mumbai Office',
    availability: 'fully_allocated',
    availableFrom: '2026-03-01',
    skills: [
      s('retail', 2, 'project', 'Seasonal Range Review — supported range sign-off for Home & Living.'),
      s('category', 3, 'project', 'Seasonal Range Review — owned the range plan for two categories.'),
      s('inventory', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('excel', 4, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('comms', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Seasonal Range Review',
        role: 'Planner',
        description: 'Ran the seasonal range review for Home & Living with the buying team.',
        technologies: 'Excel, Merchandise planning systems',
        startDate: '2025-01-01',
        endDate: '2025-08-31',
        outcome: '2 categories signed off',
      },
    ],
    certificates: [],
  },
  {
    empCode: 'EMP-0011',
    fullName: 'Rahul Desai',
    department: 'Merchandising',
    designation: 'Merchandise Planner',
    location: 'Mumbai Office',
    availability: 'fully_allocated',
    availableFrom: '2026-04-15',
    skills: [
      s('retail', 2, 'project', 'Planogram Optimisation — reworked planograms for 60 stores.'),
      s('merchandising', 3, 'project', 'Planogram Optimisation — owned the fixture strategy for the trial.'),
      s('category', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('excel', 3, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
      s('dataviz', 2, 'self', 'Self-reported in the Q4 2025 skills self-assessment.'),
    ],
    projects: [
      {
        title: 'Planogram Optimisation',
        role: 'Planner',
        description: 'Redesigned planograms for 60 stores to improve shelf productivity.',
        technologies: 'Excel, Space planning tools',
        startDate: '2024-07-01',
        endDate: '2025-09-30',
        outcome: 'Shelf productivity +9% in trial stores',
      },
    ],
    certificates: [],
  },
];

// ---------------------------------------------------------------------------
// GENERATED pool
// ---------------------------------------------------------------------------
const FIRST_NAMES = [
  'Aarav', 'Ishaan', 'Diya', 'Raghav', 'Tanvi', 'Siddharth', 'Kavya', 'Aditya', 'Nisha', 'Harsh',
  'Shreya', 'Devansh', 'Aisha', 'Manav', 'Pooja', 'Kunal', 'Sneha', 'Yash', 'Ritika', 'Farhan',
  'Tanya', 'Akshay', 'Divya', 'Nikhil', 'Sanya', 'Ravi', 'Prisha', 'Omkar', 'Leela', 'Vivek',
  'Ira', 'Karan', 'Meghna', 'Arnav', 'Trisha', 'Gaurav', 'Anika', 'Varun', 'Saira', 'Dhruv',
  'Naina', 'Rohit', 'Ayesha', 'Sahil', 'Kritika', 'Vikrant', 'Payal', 'Naveen', 'Ira', 'Amit',
];

const LAST_NAMES = [
  'Kulkarni', 'Banerjee', 'Chopra', 'Reddy', 'Pillai', 'Gupta', 'Malhotra', 'Verma', 'Joshi',
  'Chatterjee', 'Rathore', 'Nambiar', 'Sethi', 'Bhatt', 'Tiwari', 'Sengupta', 'Bhatia', 'Nair',
  'Kapoor', 'Sinha', 'Ahuja', 'Iyengar', 'Patel', 'Dutta',
];

const LOCATIONS = ['Bengaluru HQ', 'Mumbai Office', 'Hyderabad Hub', 'Gurugram Office', 'Remote - India'];

const DEPT_PLAN = [
  { name: 'Data & Analytics', count: 7, designations: ['Data Analyst', 'Senior Data Analyst', 'BI Analyst', 'Analytics Engineer', 'Data Scientist', 'Data Engineering Manager'] },
  { name: 'Engineering', count: 8, designations: ['Software Engineer', 'Senior Software Engineer', 'QA Engineer', 'DevOps Engineer', 'Engineering Manager', 'Staff Engineer'] },
  { name: 'Digital Products', count: 6, designations: ['Frontend Developer', 'Product Designer', 'Product Manager', 'UX Researcher', 'Full Stack Developer'] },
  { name: 'Finance', count: 6, designations: ['Finance Analyst', 'Senior Finance Analyst', 'Financial Controller', 'Commercial Analyst'] },
  { name: 'Merchandising', count: 5, designations: ['Merchandise Planner', 'Category Manager', 'Assistant Buyer', 'Head of Merchandising'] },
  { name: 'Supply Chain', count: 6, designations: ['Supply Chain Analyst', 'Demand Planner', 'Logistics Manager', 'Inventory Analyst'] },
  { name: 'Store Operations', count: 5, designations: ['Store Manager', 'Area Manager', 'Operations Analyst', 'Regional Operations Lead'] },
  { name: 'Marketing', count: 4, designations: ['Marketing Analyst', 'Campaign Manager', 'CRM Specialist', 'Brand Manager'] },
  { name: 'HR & People', count: 1, designations: ['Talent Partner'] },
  { name: 'Customer Care', count: 1, designations: ['Customer Experience Analyst'] },
];

const POOLS = {
  'Data & Analytics': {
    core: [['sql', 3, 4], ['python', 2, 4], ['powerbi', 2, 4], ['dataviz', 2, 4], ['stats', 2, 4]],
    extra: [['forecasting', 1, 4], ['etl', 2, 4], ['airflow', 1, 3], ['dbt', 1, 3], ['warehouse', 2, 4], ['snowflake', 1, 3], ['bigquery', 1, 3], ['tableau', 1, 3], ['excel', 2, 4], ['ml', 1, 3], ['dataeng', 2, 4], ['comms', 2, 4], ['storytelling', 2, 4], ['agile', 1, 3], ['git', 2, 4]],
  },
  Engineering: {
    core: [['nodejs', 2, 4], ['rest', 2, 4], ['sql', 2, 4], ['git', 3, 4], ['docker', 2, 4]],
    extra: [['python', 2, 4], ['aws', 1, 4], ['azure', 1, 3], ['cicd', 2, 4], ['k8s', 1, 3], ['typescript', 1, 3], ['java', 2, 4], ['react', 1, 3], ['kafka', 1, 3], ['comms', 2, 4], ['agile', 2, 4], ['mentoring', 1, 3]],
  },
  'Digital Products': {
    core: [['react', 2, 4], ['frontend', 2, 4], ['html_css', 3, 4], ['uiux', 2, 4], ['typescript', 1, 3]],
    extra: [['tailwind', 2, 4], ['figma', 2, 4], ['nextjs', 1, 3], ['dataviz', 2, 4], ['rest', 1, 3], ['ba', 1, 3], ['comms', 2, 4], ['agile', 2, 4], ['storytelling', 1, 3]],
  },
  Finance: {
    core: [['excel', 3, 4], ['sql', 1, 3], ['powerbi', 1, 4], ['ba', 2, 4], ['comms', 2, 4]],
    extra: [['python', 1, 2], ['forecasting', 1, 3], ['stats', 1, 3], ['demand', 1, 3], ['storytelling', 2, 4], ['pm', 1, 3], ['agile', 1, 2], ['tableau', 1, 3]],
  },
  Merchandising: {
    core: [['retail', 3, 4], ['category', 2, 4], ['inventory', 2, 4], ['excel', 3, 4], ['comms', 2, 4]],
    extra: [['demand', 2, 4], ['merchandising', 2, 4], ['pricing', 1, 3], ['supplychain', 1, 3], ['powerbi', 1, 3], ['sql', 1, 2], ['ba', 1, 3], ['storytelling', 1, 3]],
  },
  'Supply Chain': {
    core: [['supplychain', 3, 4], ['demand', 2, 4], ['inventory', 2, 4], ['excel', 3, 4], ['sql', 2, 3]],
    extra: [['powerbi', 2, 4], ['forecasting', 1, 3], ['python', 1, 2], ['retail', 1, 3], ['category', 1, 3], ['stats', 1, 3], ['comms', 2, 4], ['agile', 1, 3]],
  },
  'Store Operations': {
    core: [['retail', 3, 4], ['inventory', 2, 4], ['comms', 3, 4], ['pm', 2, 4], ['excel', 2, 4]],
    extra: [['demand', 1, 3], ['category', 1, 3], ['merchandising', 1, 3], ['ba', 1, 3], ['powerbi', 1, 3], ['sql', 1, 2], ['mentoring', 2, 4], ['agile', 1, 3]],
  },
  Marketing: {
    core: [['dataviz', 2, 4], ['excel', 2, 4], ['comms', 3, 4], ['storytelling', 2, 4], ['ba', 1, 3]],
    extra: [['sql', 1, 3], ['powerbi', 1, 3], ['tableau', 1, 3], ['stats', 1, 3], ['python', 1, 2], ['forecasting', 1, 2], ['pm', 1, 3], ['agile', 1, 3], ['uiux', 1, 2]],
  },
  'HR & People': {
    core: [['comms', 3, 4], ['mentoring', 2, 4], ['pm', 2, 4], ['ba', 2, 4], ['excel', 2, 3]],
    extra: [['storytelling', 1, 3], ['dataviz', 1, 2], ['agile', 1, 3], ['sql', 1, 2]],
  },
  'Customer Care': {
    core: [['comms', 3, 4], ['retail', 2, 4], ['ba', 2, 4], ['excel', 1, 3], ['pm', 1, 3]],
    extra: [['dataviz', 1, 3], ['sql', 1, 2], ['storytelling', 1, 3], ['agile', 1, 3]],
  },
};

const DEPT_PROJECTS = {
  'Data & Analytics': ['Weekly Sales Reporting Automation', 'Customer Churn Model', 'Inventory Data Mart Rebuild', 'Marketing Attribution Model'],
  Engineering: ['Payments Service Hardening', 'Loyalty Service Refactor', 'Supplier Portal Integration', 'Observability Rollout'],
  'Digital Products': ['Nimbus Web Revamp', 'Mobile App Design System', 'Store Locator Rebuild', 'Self-Checkout UI'],
  Finance: ['Month-End Close Automation', 'Store P&L Consolidation', 'Capex Tracker', 'Vendor Spend Analysis'],
  Merchandising: ['Seasonal Range Review', 'Private Label Launch', 'Category Deep-Dive: Home & Living', 'Stock Cover Redesign'],
  'Supply Chain': ['Supplier Lead-Time Study', 'Inbound Freight Optimisation', 'Returns Flow Redesign', 'Forecast Accuracy Improvement'],
  'Store Operations': ['Store Labour Scheduling Pilot', 'Shrink Reduction Programme', 'New Store Opening Playbook', 'Store Audit Digitisation'],
  Marketing: ['Festive Campaign Analytics', 'Loyalty Email Journeys', 'Media Mix Review', 'Customer Segmentation Refresh'],
  'HR & People': ['Onboarding Revamp', 'Skills Taxonomy Review'],
  'Customer Care': ['Contact Deflection Pilot', 'Voice of Customer Programme'],
};

const CERT_POOL = [
  { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', skills: ['aws'], category: 'cloud' },
  { name: 'Microsoft Certified: Power BI Data Analyst', issuer: 'Microsoft', skills: ['powerbi', 'datamodel'], category: 'tool' },
  { name: 'Google Data Analytics Professional Certificate', issuer: 'Google', skills: ['sql', 'dataviz', 'stats'], category: 'data' },
  { name: 'dbt Analytics Engineering Certification', issuer: 'dbt Labs', skills: ['dbt', 'sql'], category: 'tool' },
  { name: 'Professional Scrum Master I', issuer: 'Scrum.org', skills: ['agile'], category: 'soft' },
  { name: 'CIMA Certificate in Business Accounting', issuer: 'CIMA', skills: ['ba', 'excel'], category: 'soft' },
  { name: 'Certified Supply Chain Professional', issuer: 'ASCM', skills: ['supplychain', 'demand'], category: 'domain' },
  { name: 'Google Advanced Data Analytics', issuer: 'Google', skills: ['python', 'stats', 'ml'], category: 'data' },
  { name: 'Meta Front-End Developer', issuer: 'Meta', skills: ['react', 'javascript'], category: 'frontend' },
  { name: 'Salesforce Certified Administrator', issuer: 'Salesforce', skills: ['ba'], category: 'soft' },
];

const CROSS_SKILLS = [
  ['python', 2, 3], ['sql', 2, 3], ['dataviz', 2, 3], ['forecasting', 2, 3],
  ['react', 2, 3], ['dataeng', 2, 3], ['ml', 2, 2], ['stats', 2, 3],
];

const PROJECT_ROLES = ['Analyst', 'Senior Analyst', 'Project Lead', 'Workstream Owner', 'Specialist'];
const PROJECT_OUTCOMES = [
  'Adopted by 3 teams', 'Cycle time reduced 18%', 'Manual effort cut by 30%',
  'Used in weekly leadership review', 'Rolled out to 40 stores', 'Cost avoidance of 12%',
];

// deterministic PRNG (mulberry32)
function rngFactory(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

function buildGenerated() {
  const rng = rngFactory(20260214);
  const usedNames = new Set([...curated, ...signals].map((e) => e.fullName));
  const people = [];
  let seq = 12;

  DEPT_PLAN.forEach((dept) => {
    const pool = POOLS[dept.name];
    for (let i = 0; i < dept.count; i++) {
      // ---- unique name
      let fullName;
      let guard = 0;
      do {
        fullName = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
        guard++;
      } while (usedNames.has(fullName) && guard < 200);
      usedNames.add(fullName);

      const empCode = `EMP-${String(seq).padStart(4, '0')}`;
      seq++;

      // ---- availability: roughly 45% now, 25% 4w, 15% 8w, 15% fully allocated
      const roll = rng();
      const availability =
        roll < 0.45 ? 'available_now' : roll < 0.7 ? 'available_4_weeks' : roll < 0.85 ? 'available_8_weeks' : 'fully_allocated';
      const weeksOut = { available_now: 0, available_4_weeks: 4, available_8_weeks: 8, fully_allocated: 16 }[availability];
      const availableFrom = new Date(Date.UTC(2025, 11, 1) + weeksOut * 7 * 86400000).toISOString().slice(0, 10);

      // ---- projects (1-2)
      const projectTitles = DEPT_PROJECTS[dept.name];
      const projectCount = rng() < 0.45 ? 2 : 1;
      const projects = [];
      for (let p = 0; p < projectCount; p++) {
        const title = projectTitles[(i + p) % projectTitles.length];
        projects.push({
          title,
          role: pick(rng, PROJECT_ROLES),
          description: `${title} — delivered within the ${dept.name} team. Worked with cross-functional partners on scope, delivery and rollout.`,
          technologies: 'Internal tooling',
          startDate: `202${3 + (p % 2)}-0${randInt(rng, 1, 9)}-01`,
          endDate: `202${4 + (p % 2)}-${String(randInt(rng, 1, 12)).padStart(2, '0')}-28`,
          outcome: pick(rng, PROJECT_OUTCOMES),
        });
      }

      // ---- certificate (45%)
      const certificates = [];
      let cert = null;
      if (rng() < 0.45) {
        const template = pick(rng, CERT_POOL);
        cert = {
          name: template.name,
          issuer: template.issuer,
          issuedOn: `202${randInt(rng, 2, 5)}-${String(randInt(rng, 1, 12)).padStart(2, '0')}-${String(randInt(rng, 1, 28)).padStart(2, '0')}`,
          credentialUrl: '',
          skillsCovered: template.skills.join(', '),
        };
        certificates.push(cert);
      }

      // ---- skills: 3 core + 3-4 extra
      const chosen = new Map();
      const coreCount = 3;
      for (let c = 0; c < coreCount; c++) {
        const [key, lo, hi] = pool.core[c];
        chosen.set(key, randInt(rng, lo, hi));
      }
      const extraCount = randInt(rng, 3, 4);
      const shuffled = [...pool.extra].sort(() => rng() - 0.5);
      for (let e = 0; e < extraCount; e++) {
        const [key, lo, hi] = shuffled[e];
        if (!chosen.has(key)) chosen.set(key, randInt(rng, lo, hi));
      }

      const skills = [];
      chosen.forEach((level, key) => {
        // source mix: certificate if covered, else project / self / cv / manager
        let source = 'self';
        if (cert && cert.skillsCovered.split(', ').includes(key)) source = 'certificate';
        else {
          const r = rng();
          if (r < 0.38) source = 'project';
          else if (r < 0.72) source = 'self';
          else if (r < 0.9) source = 'cv';
          else source = 'manager';
        }
        const proj = projects[0];
        const evidence =
          source === 'project'
            ? `${proj.title} — applied ${key} while delivering ${proj.role?.toLowerCase() ?? 'project'} work.`
            : source === 'certificate'
              ? `Verified by certificate: ${cert.name} (${cert.issuer}).`
              : source === 'manager'
                ? 'Confirmed by manager review (FY25 performance cycle).'
                : source === 'cv'
                  ? `Mentioned in CV under core competencies; reinforced by ${proj.title}.`
                  : 'Self-reported in the Q4 2025 skills self-assessment.';
        skills.push(s(key, level, source, evidence));
      });

      // ---- hidden / transferable skill for non-technical departments
      const technicalDepts = ['Data & Analytics', 'Engineering', 'Digital Products'];
      if (!technicalDepts.includes(dept.name) && rng() < 0.5) {
        const [key, lo, hi] = pick(rng, CROSS_SKILLS);
        if (!chosen.has(key)) {
          const level = randInt(rng, lo, hi);
          const proj = projects[0];
          skills.push(
            s(key, level, 'project', `${proj.title} — self-built ${key} analysis to answer a business question outside the formal role.`)
          );
        }
      }

      people.push({
        empCode,
        fullName,
        department: dept.name,
        designation: pick(rng, dept.designations),
        location: pick(rng, LOCATIONS),
        availability,
        availableFrom,
        skills,
        projects,
        certificates,
      });
    }
  });

  return people;
}

const generated = buildGenerated();

export const EMPLOYEES = [...curated, ...signals, ...generated].map((e, idx) => ({
  ...e,
  id: idx + 1,
  email: `${e.fullName.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, '.')}@${EMAIL_DOMAIN}`,
  capacityPct: AVAILABILITY_CAPACITY[e.availability],
  isActive: 1,
}));

export const EMPLOYEE_COUNT = EMPLOYEES.length;
