/**
 * Canonical skill vocabulary for Nimbus Retail.
 * Skill normalisation is DATA, not code: every alias below maps to one skill id.
 * The extractor may only ever output a skill from this list.
 */
export const SKILLS = [
  // ---------------------------------------------------------------- languages
  { key: 'python', name: 'Python', category: 'language', description: 'General purpose programming, data and scripting work.', aliases: ['Python Programming', 'Python 3', 'Python3', 'py3', 'Python Development'] },
  { key: 'javascript', name: 'JavaScript', category: 'language', links: ['frontend'], aliases: ['JS', 'ECMAScript', 'Vanilla JS'] },
  { key: 'typescript', name: 'TypeScript', category: 'language', aliases: ['TS', 'Type Script'] },
  { key: 'java', name: 'Java', category: 'language', aliases: ['Core Java', 'Java 17'] },
  { key: 'scala', name: 'Scala', category: 'language', aliases: ['Scala 3'] },
  { key: 'r', name: 'R', category: 'language', aliases: ['R Programming', 'R Language', 'RStudio'] },

  // -------------------------------------------------------------------- data
  { key: 'sql', name: 'SQL', category: 'data', aliases: ['SQL Database', 'T-SQL', 'MSSQL', 'PostgreSQL', 'MySQL', 'SQL Server', 'SQL Queries', 'PL/SQL'] },
  { key: 'dataeng', name: 'Data Engineering', category: 'data', aliases: ['Data Pipeline Engineering', 'Data Platform Engineering'] },
  { key: 'etl', name: 'ETL Pipelines', category: 'data', aliases: ['ETL', 'ELT', 'ETL Development', 'Data Pipelines'] },
  { key: 'warehouse', name: 'Data Warehousing', category: 'data', aliases: ['Data Warehouse', 'DWH', 'Warehouse Modelling'] },
  { key: 'datamodel', name: 'Data Modeling', category: 'data', aliases: ['Data Modelling', 'Dimensional Modelling', 'Schema Design'] },
  { key: 'forecasting', name: 'Time-Series Forecasting', category: 'data', aliases: ['Time Series Forecasting', 'Time-Series Analysis', 'Time Series Analysis', 'Forecasting', 'Demand Forecasting', 'Sales Forecasting', 'Prophet', 'ARIMA'] },
  { key: 'stats', name: 'Statistical Analysis', category: 'data', aliases: ['Statistics', 'Statistical Modelling', 'Statistical Modeling', 'Hypothesis Testing'] },
  { key: 'ml', name: 'Machine Learning', category: 'data', aliases: ['ML', 'Predictive Modelling', 'Predictive Modeling', 'Scikit-learn', 'sklearn'] },
  { key: 'pandas', name: 'Pandas', category: 'data', aliases: ['Pandas DataFrame', 'Python Pandas'] },
  { key: 'dataviz', name: 'Data Visualization', category: 'data', aliases: ['Data Visualisation', 'Data Viz', 'Dashboarding', 'Dashboard Design'] },

  // ---------------------------------------------------------------- frontend
  { key: 'react', name: 'React', category: 'frontend', aliases: ['ReactJS', 'React.js', 'React JS', 'React 18', 'React 19', 'React Hooks'] },
  { key: 'frontend', name: 'Frontend Development', category: 'frontend', aliases: ['Front End Development', 'Front-end Development', 'Frontend Engineering', 'UI Development', 'Web Development'] },
  { key: 'html_css', name: 'HTML/CSS', category: 'frontend', aliases: ['HTML', 'CSS', 'HTML5', 'CSS3', 'SASS', 'SCSS'] },
  { key: 'tailwind', name: 'Tailwind CSS', category: 'frontend', aliases: ['TailwindCSS', 'Tailwind'] },
  { key: 'nextjs', name: 'Next.js', category: 'frontend', aliases: ['NextJS', 'Next JS'] },

  // ---------------------------------------------------------------- backend
  { key: 'nodejs', name: 'Node.js', category: 'backend', aliases: ['NodeJS', 'Node', 'Node JS'] },
  { key: 'rest', name: 'REST APIs', category: 'backend', aliases: ['REST API', 'RESTful APIs', 'API Development', 'RESTful Services'] },
  { key: 'graphql', name: 'GraphQL', category: 'backend', aliases: ['Graph QL'] },

  // ------------------------------------------------------------------ cloud
  { key: 'aws', name: 'AWS', category: 'cloud', aliases: ['Amazon Web Services', 'AWS Cloud'] },
  { key: 'azure', name: 'Azure', category: 'cloud', aliases: ['Microsoft Azure', 'Azure Cloud'] },
  { key: 'snowflake', name: 'Snowflake', category: 'cloud', aliases: ['Snowflake Data Cloud', 'Snowflake DW'] },
  { key: 'bigquery', name: 'BigQuery', category: 'cloud', aliases: ['Google BigQuery', 'BQ'] },
  { key: 'databricks', name: 'Databricks', category: 'cloud', aliases: ['Azure Databricks', 'Delta Lake', 'Databricks Platform'] },

  // ----------------------------------------------------------------- devops
  { key: 'docker', name: 'Docker', category: 'devops', aliases: ['Containerisation', 'Containerization'] },
  { key: 'k8s', name: 'Kubernetes', category: 'devops', aliases: ['K8s', 'EKS', 'AKS'] },
  { key: 'cicd', name: 'CI/CD', category: 'devops', aliases: ['Continuous Integration', 'Continuous Delivery', 'Jenkins Pipelines'] },

  // ------------------------------------------------------------------- tool
  { key: 'airflow', name: 'Apache Airflow', category: 'tool', aliases: ['Airflow', 'Apache AirFlow'] },
  { key: 'spark', name: 'Apache Spark', category: 'tool', aliases: ['Spark', 'PySpark'] },
  { key: 'dbt', name: 'dbt', category: 'tool', aliases: ['DBT', 'Data Build Tool'] },
  { key: 'kafka', name: 'Kafka', category: 'tool', aliases: ['Apache Kafka', 'Event Streaming'] },
  { key: 'powerbi', name: 'Power BI', category: 'tool', aliases: ['PowerBI', 'Power BI Desktop', 'Microsoft Power BI'] },
  { key: 'tableau', name: 'Tableau', category: 'tool', aliases: ['Tableau Desktop'] },
  { key: 'excel', name: 'Excel Modelling', category: 'tool', aliases: ['Excel', 'Advanced Excel', 'MS Excel', 'Spreadsheet Modelling', 'Spreadsheet Modeling'] },
  { key: 'git', name: 'Git', category: 'tool', aliases: ['GitHub', 'GitLab', 'Version Control'] },

  // ----------------------------------------------------------------- design
  { key: 'uiux', name: 'UI/UX Design', category: 'design', aliases: ['UI/UX', 'UX Design', 'UI Design', 'User Experience Design'] },
  { key: 'figma', name: 'Figma', category: 'design', aliases: ['Figma Design'] },

  // ----------------------------------------------------------------- domain
  { key: 'retail', name: 'Retail Domain Knowledge', category: 'domain', aliases: ['Retail Domain', 'Retail Knowledge', 'Retail Operations', 'Retail Industry'] },
  { key: 'demand', name: 'Demand Planning', category: 'domain', aliases: ['Demand Planning', 'S&OP', 'Demand Management'] },
  { key: 'category', name: 'Category Management', category: 'domain', aliases: ['Category Planning', 'Assortment Planning'] },
  { key: 'supplychain', name: 'Supply Chain Planning', category: 'domain', aliases: ['Supply Chain', 'Supply Chain Management', 'Logistics Planning'] },
  { key: 'merchandising', name: 'Merchandising', category: 'domain', aliases: ['Visual Merchandising', 'Merchandise Planning'] },
  { key: 'inventory', name: 'Inventory Optimisation', category: 'domain', aliases: ['Inventory Optimization', 'Stock Planning', 'Inventory Management'] },
  { key: 'pricing', name: 'Pricing Strategy', category: 'domain', aliases: ['Pricing Analytics', 'Price Optimisation', 'Price Optimization'] },

  // ------------------------------------------------------------------- soft
  { key: 'comms', name: 'Stakeholder Communication', category: 'soft', aliases: ['Stakeholder Communication', 'Stakeholder Management', 'Communication', 'Client Communication'] },
  { key: 'pm', name: 'Project Management', category: 'soft', aliases: ['Programme Management', 'Program Management', 'Delivery Management'] },
  { key: 'agile', name: 'Agile Delivery', category: 'soft', aliases: ['Agile', 'Scrum', 'Kanban', 'Agile Methodologies'] },
  { key: 'ba', name: 'Business Analysis', category: 'soft', aliases: ['Requirements Analysis', 'Business Requirements', 'Process Analysis'] },
  { key: 'storytelling', name: 'Data Storytelling', category: 'soft', aliases: ['Data Story Telling', 'Insight Communication', 'Data Presentation'] },
  { key: 'mentoring', name: 'Mentoring', category: 'soft', aliases: ['Coaching', 'Team Development', 'Mentorship'] },
];

export const CATEGORY_LABELS = {
  language: 'Programming',
  data: 'Data & Analytics',
  frontend: 'Frontend',
  backend: 'Backend',
  cloud: 'Cloud',
  devops: 'DevOps',
  tool: 'Tools',
  design: 'Design',
  domain: 'Domain',
  soft: 'Soft Skills',
};

/** Skills a department would normally be expected to hold.
 *  Anything outside this set, backed by project/certificate evidence,
 *  is treated as a *hidden* talent signal. */
export const DEPT_EXPECTED_CATEGORIES = {
  'Data & Analytics': ['language', 'data', 'tool', 'cloud'],
  Engineering: ['language', 'backend', 'frontend', 'cloud', 'devops', 'tool'],
  'Digital Products': ['frontend', 'design', 'language', 'data', 'tool'],
  Finance: ['tool', 'soft', 'domain'],
  Merchandising: ['domain', 'tool', 'soft'],
  'Supply Chain': ['domain', 'tool', 'data', 'soft'],
  'Store Operations': ['domain', 'soft', 'tool'],
  Marketing: ['tool', 'soft', 'data', 'design'],
  'HR & People': ['soft', 'tool'],
  'Customer Care': ['soft', 'tool', 'domain'],
};

/** Where each delivery role is normally sourced from. */
export const ROLE_HOME_DEPT = {
  'Data Engineer': 'Data & Analytics',
  'Time-Series Forecasting Expert': 'Data & Analytics',
  'Frontend Developer': 'Digital Products',
  'Retail Domain Expert': 'Merchandising',
  'Analytics Engineer': 'Data & Analytics',
  'Business Analyst': 'Merchandising',
  'Product Manager': 'Digital Products',
  'Data Analyst': 'Data & Analytics',
  'QA Engineer': 'Engineering',
  'Backend Developer': 'Engineering',
};

export const DEPARTMENTS = [
  { name: 'Data & Analytics', code: 'DA' },
  { name: 'Engineering', code: 'ENG' },
  { name: 'Digital Products', code: 'DP' },
  { name: 'Finance', code: 'FIN' },
  { name: 'Merchandising', code: 'MER' },
  { name: 'Supply Chain', code: 'SCM' },
  { name: 'Store Operations', code: 'OPS' },
  { name: 'Marketing', code: 'MKT' },
  { name: 'HR & People', code: 'HRP' },
  { name: 'Customer Care', code: 'CC' },
];
