/**
 * Small labelled evaluation set for the rule-based extractor.
 * Each snippet is synthetic CV text; `expected` lists the skill keys that
 * SHOULD be found. Used to compute a real precision / recall / F1 number
 * instead of inventing one.
 */
export const EVAL_FIXTURE = [
  {
    id: 'cv-01',
    text: 'Data analyst with 4 years of experience. Built dashboards in Power BI and wrote complex SQL queries against the warehouse. Used Python and Pandas for ad-hoc analysis.',
    expected: ['sql', 'powerbi', 'python', 'pandas', 'dataviz'],
  },
  {
    id: 'cv-02',
    text: 'Frontend engineer. Developed responsive interfaces with ReactJS and Tailwind CSS. Strong HTML and CSS fundamentals.',
    expected: ['react', 'tailwind', 'html_css', 'frontend'],
  },
  {
    id: 'cv-03',
    text: 'Certified AWS cloud practitioner. Containerised services with Docker and deployed to Kubernetes. Set up CI/CD with Jenkins pipelines.',
    expected: ['aws', 'docker', 'k8s', 'cicd'],
  },
  {
    id: 'cv-04',
    text: 'Demand planner for a retail chain. Owned weekly S&OP cycles, improved forecast accuracy with ARIMA models in Python, and managed inventory buffers across distribution centres.',
    expected: ['demand', 'retail', 'forecasting', 'python', 'inventory', 'supplychain'],
  },
  {
    id: 'cv-05',
    text: 'Finance analyst. Built Excel models, prepared monthly management reporting, and presented to the CFO. Started learning SQL on weekends.',
    expected: ['excel', 'sql', 'comms'],
  },
  {
    id: 'cv-06',
    text: 'Data engineer with deep experience in ETL pipelines, Apache Airflow orchestration and Snowflake warehousing. Writes production Python and T-SQL daily.',
    expected: ['dataeng', 'etl', 'airflow', 'snowflake', 'python', 'sql', 'warehouse'],
  },
  {
    id: 'cv-07',
    dir: 'cv',
    text: 'Product designer. Ran UX research, produced UI design in Figma, and partnered with developers on the design system.',
    expected: ['uiux', 'figma', 'design_adjacent', 'comms'].filter((k) => k !== 'design_adjacent'),
  },
  {
    id: 'cv-08',
    text: 'Machine learning engineer. Trained predictive models with scikit-learn, deployed REST APIs in Node.js, and monitored them in Azure.',
    expected: ['ml', 'rest', 'nodejs', 'azure', 'python'],
  },
  {
    id: 'cv-09',
    text: 'Category manager in merchandising. Owned assortment planning, pricing strategy and supplier negotiations for the home category.',
    expected: ['category', 'merchandising', 'pricing', 'comms'],
  },
  {
    id: 'cv-10',
    text: 'BI developer. Created Tableau dashboards, modelled data in dbt and maintained the BigQuery warehouse.',
    expected: ['tableau', 'dbt', 'bigquery', 'dataviz', 'datamodel'],
  },
  {
    id: 'cv-11',
    text: 'Store operations manager. Led 30 stores, ran shrink reduction programmes and mentored area managers.',
    expected: ['retail', 'mentoring', 'pm'],
  },
  {
    id: 'cv-12',
    text: 'Marketing analyst. Measured campaign performance, segmented customers, and used statistical testing to validate uplift. Proficient in Excel.',
    expected: ['stats', 'excel', 'dataviz'],
  },
];
