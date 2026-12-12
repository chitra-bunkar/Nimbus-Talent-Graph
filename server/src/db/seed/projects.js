/**
 * Projects used for the demo. The first one is the hackathon scenario.
 * skill keys refer to skills.js
 */

const req = (skillKey, roleName, requiredLevel, weight, priority = 'must') => ({
  skillKey,
  roleName,
  requiredLevel,
  weight,
  priority,
});

export const PROJECTS = [
  {
    name: 'Demand Forecasting Dashboard',
    client: 'Nimbus Retail — Merchandising & Supply Chain',
    status: 'open',
    durationWeeks: 12,
    startDate: '2026-01-12',
    createdBy: 'Ananya Krishnan (Programme Manager)',
    description:
      'Build a demand forecasting dashboard for Nimbus Retail to predict product demand, analyse historical sales, and display insights through an interactive dashboard. The dashboard will be used by merchandising planners across 240 stores to plan seasonal stock, compare forecast vs actuals and flag store-level outliers. We need data engineering to consolidate sales history, a time-series forecasting approach validated by back-testing, and a React frontend with clear visualisations. Retail domain knowledge is essential to interpret seasonality and promotion effects.',
    roles: [
      { roleName: 'Data Engineer', headcount: 2, description: 'Consolidate 3 years of sales history into an analytics-ready model.' },
      { roleName: 'Time-Series Forecasting Expert', headcount: 2, description: 'Own the forecasting approach, back-testing and accuracy reporting.' },
      { roleName: 'Frontend Developer', headcount: 1, description: 'Build the interactive React dashboard.' },
      { roleName: 'Retail Domain Expert', headcount: 2, description: 'Translate retail seasonality and promotions into model features.' },
    ],
    requirements: [
      req('dataeng', 'Data Engineer', 3, 1.0),
      req('python', 'Data Engineer', 3, 1.0),
      req('sql', 'Data Engineer', 3, 0.9),
      req('databricks', 'Data Engineer', 3, 0.6),
      req('forecasting', 'Time-Series Forecasting Expert', 3, 1.0),
      req('stats', 'Time-Series Forecasting Expert', 2, 0.6),
      req('python', 'Time-Series Forecasting Expert', 2, 0.5, 'nice'),
      req('react', 'Frontend Developer', 3, 1.0),
      req('frontend', 'Frontend Developer', 3, 0.9),
      req('dataviz', 'Frontend Developer', 2, 0.5),
      req('retail', 'Retail Domain Expert', 3, 1.0),
      req('demand', 'Retail Domain Expert', 3, 0.7),
      req('comms', 'Retail Domain Expert', 2, 0.3, 'nice'),
    ],
  },
  {
    name: 'Loyalty Programme Analytics',
    client: 'Nimbus Retail — Marketing',
    status: 'in_progress',
    durationWeeks: 10,
    startDate: '2025-10-06',
    createdBy: 'Marketing Leadership',
    description:
      'Analyse loyalty programme behaviour across 1.2M members and build a self-serve analytics layer so the CRM team can segment members without writing SQL.',
    roles: [
      { roleName: 'Data Analyst', headcount: 1, description: 'Member segmentation and analysis.' },
      { roleName: 'Analytics Engineer', headcount: 1, description: 'Self-serve semantic layer.' },
      { roleName: 'Product Manager', headcount: 1, description: 'Own the roadmap and stakeholder alignment.' },
    ],
    requirements: [
      req('sql', 'Data Analyst', 3, 1.0),
      req('dataviz', 'Data Analyst', 3, 0.8),
      req('python', 'Data Analyst', 2, 0.6),
      req('dbt', 'Analytics Engineer', 2, 0.9),
      req('warehouse', 'Analytics Engineer', 2, 0.4, 'nice'),
      req('comms', 'Product Manager', 3, 0.8),
      req('ba', 'Product Manager', 2, 0.6),
    ],
  },
  {
    name: 'Supplier Risk Radar',
    client: 'Nimbus Retail — Supply Chain',
    status: 'staffed',
    durationWeeks: 8,
    startDate: '2025-11-17',
    createdBy: 'Supply Chain Leadership',
    description:
      'Build a supplier risk scoring model using lead-time variance, on-time-in-full performance and financial signals, surfaced in a weekly risk radar for category managers.',
    roles: [
      { roleName: 'Data Engineer', headcount: 1, description: 'Risk data model and pipelines.' },
      { roleName: 'Business Analyst', headcount: 1, description: 'Define risk indicators with category teams.' },
    ],
    requirements: [
      req('dataeng', 'Data Engineer', 3, 1.0),
      req('python', 'Data Engineer', 3, 0.8),
      req('sql', 'Data Engineer', 3, 0.9),
      req('supplychain', 'Business Analyst', 3, 0.9),
      req('comms', 'Business Analyst', 2, 0.4, 'nice'),
    ],
  },
  {
    name: 'Store Workforce Scheduler',
    client: 'Nimbus Retail — Store Operations',
    status: 'closed',
    durationWeeks: 14,
    startDate: '2025-05-05',
    createdBy: 'Store Operations',
    description:
      'Forecast store footfall and auto-generate shift schedules for 240 stores, with a manager-friendly interface for overrides.',
    roles: [
      { roleName: 'Frontend Developer', headcount: 1, description: 'Scheduling UI.' },
      { roleName: 'Data Analyst', headcount: 1, description: 'Footfall forecasting inputs.' },
    ],
    requirements: [
      req('react', 'Frontend Developer', 3, 1.0),
      req('frontend', 'Frontend Developer', 3, 0.8),
      req('sql', 'Data Analyst', 2, 0.7),
      req('dataviz', 'Data Analyst', 2, 0.6),
      req('stats', 'Data Analyst', 2, 0.5),
    ],
  },
];

export const INTERESTS = [
  { empCode: 'EMP-0002', projectName: 'Demand Forecasting Dashboard', level: 'interested', note: 'I built a store-level forecast last year and would like to work on this again.' },
  { empCode: 'EMP-0006', projectName: 'Demand Forecasting Dashboard', level: 'interested', note: 'Happy to support the data engineering side while I learn Python properly.' },
  { empCode: 'EMP-0010', projectName: 'Demand Forecasting Dashboard', level: 'exploring', note: 'Interested but currently fully allocated until March.' },
];
