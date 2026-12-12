/**
 * Learning catalogue. `skillKey` maps to a skill in skills.js.
 * Providers are real, well-known free/audit resources so the links are useful.
 */
export const LEARNING_RESOURCES = [
  // data engineering / pipelines
  { title: 'Data Engineering Zoomcamp', provider: 'DataTalks.Club', url: 'https://github.com/DataTalksClub/data-engineering-zoomcamp', skillKey: 'dataeng', level: 2, hours: 40, costType: 'free', description: 'End-to-end pipelines: ingestion, warehousing, orchestration and analytics.' },
  { title: 'Apache Airflow Fundamentals', provider: 'Astronomer Academy', url: 'https://academy.astronomer.io/', skillKey: 'airflow', level: 2, hours: 12, costType: 'free', description: 'Author, schedule and monitor DAGs.' },
  { title: 'dbt Fundamentals', provider: 'dbt Labs', url: 'https://learn.getdbt.com/', skillKey: 'dbt', level: 2, hours: 8, costType: 'free', description: 'Models, tests, documentation and lineage in the analytics warehouse.' },
  { title: 'Introduction to Data Engineering on AWS', provider: 'AWS Skill Builder', url: 'https://explore.skillbuilder.aws/', skillKey: 'aws', level: 2, hours: 10, costType: 'free', description: 'Core AWS data services and pipeline patterns.' },
  { title: 'Snowflake Hands-On Essentials', provider: 'Snowflake', url: 'https://learn.snowflake.com/', skillKey: 'snowflake', level: 1, hours: 6, costType: 'free', description: 'Warehouses, stages and SQL worksheets.' },
  { title: 'Kafka 101', provider: 'Confluent Developer', url: 'https://developer.confluent.io/courses/', skillKey: 'kafka', level: 1, hours: 5, costType: 'free', description: 'Topics, producers, consumers and streaming basics.' },

  // SQL / data
  { title: 'SQL for Data Analysis', provider: 'Mode Analytics', url: 'https://mode.com/sql-tutorial/', skillKey: 'sql', level: 2, hours: 10, costType: 'free', description: 'Joins, windows, aggregation and analytics SQL.' },
  { title: 'Advanced SQL: Window Functions', provider: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/', skillKey: 'sql', level: 3, hours: 6, costType: 'free', description: 'Partitioning, ranking and running totals.' },
  { title: 'Pandas 101', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/pandas', skillKey: 'pandas', level: 2, hours: 4, costType: 'free', description: 'DataFrames, cleaning and grouping.' },
  { title: 'Python for Data Science', provider: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/', skillKey: 'python', level: 2, hours: 25, costType: 'free', description: 'Python fundamentals applied to data analysis.' },

  // forecasting / stats / ML
  { title: 'Time Series Forecasting', provider: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/time-series', skillKey: 'forecasting', level: 2, hours: 5, costType: 'free', description: 'Trends, seasonality, lag features and validation.' },
  { title: 'Demand Forecasting in Retail', provider: 'Coursera (audit)', url: 'https://www.coursera.org/', skillKey: 'forecasting', level: 3, hours: 12, costType: 'freemium', description: 'Seasonality, promotions and forecast accuracy metrics.' },
  { title: 'Statistics Fundamentals', provider: 'Khan Academy', url: 'https://www.khanacademy.org/math/statistics-probability', skillKey: 'stats', level: 2, hours: 15, costType: 'free', description: 'Distributions, hypothesis testing and confidence intervals.' },
  { title: 'Machine Learning Crash Course', provider: 'Google', url: 'https://developers.google.com/machine-learning/crash-course', skillKey: 'ml', level: 2, hours: 15, costType: 'free', description: 'Supervised learning, feature engineering and evaluation.' },
  { title: 'Intro to Time Series with ARIMA', provider: 'Statsmodels Docs', url: 'https://www.statsmodels.org/stable/index.html', skillKey: 'forecasting', level: 3, hours: 6, costType: 'free', description: 'ARIMA, stationarity and diagnostics in Python.' },

  // frontend
  { title: 'Learn React', provider: 'Scrimba', url: 'https://scrimba.com/learn/learnreact', skillKey: 'react', level: 2, hours: 10, costType: 'freemium', description: 'Components, state, hooks and effects.' },
  { title: 'React Foundations', provider: 'Next.js Learn', url: 'https://nextjs.org/learn/react-foundations', skillKey: 'react', level: 2, hours: 6, costType: 'free', description: 'The React mental model behind modern web apps.' },
  { title: 'TypeScript for Beginners', provider: 'Total TypeScript', url: 'https://www.totaltypescript.com/tutorials', skillKey: 'typescript', level: 2, hours: 8, costType: 'freemium', description: 'Types, generics and narrowing.' },
  { title: 'Tailwind CSS Docs & Tutorials', provider: 'Tailwind Labs', url: 'https://tailwindcss.com/docs', skillKey: 'tailwind', level: 2, hours: 5, costType: 'free', description: 'Utility-first styling and responsive design.' },
  { title: 'MDN Web Docs: HTML & CSS', provider: 'MDN', url: 'https://developer.mozilla.org/', skillKey: 'html_css', level: 1, hours: 12, costType: 'free', description: 'The reference for the web platform.' },
  { title: 'Data Visualization with Recharts', provider: 'Recharts Docs', url: 'https://recharts.org/en-US/', skillKey: 'dataviz', level: 2, hours: 4, costType: 'free', description: 'Composable charts for React dashboards.' },
  { title: 'Storytelling with Data', provider: 'Storytelling with Data', url: 'https://www.storytellingwithdata.com/', skillKey: 'dataviz', level: 3, hours: 8, costType: 'freemium', description: 'Turning charts into decisions people act on.' },

  // backend / cloud
  { title: 'Node.js Learn', provider: 'Node.js', url: 'https://nodejs.org/en/learn', skillKey: 'nodejs', level: 2, hours: 8, costType: 'free', description: 'Modules, HTTP, streams and the event loop.' },
  { title: 'Build REST APIs with Express', provider: 'MDN', url: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs', skillKey: 'rest', level: 2, hours: 10, costType: 'free', description: 'REST design, routing and validation in Express.' },
  { title: 'Docker Getting Started', provider: 'Docker', url: 'https://docs.docker.com/get-started/', skillKey: 'docker', level: 1, hours: 4, costType: 'free', description: 'Images, containers and compose.' },
  { title: 'Kubernetes Basics', provider: 'Kubernetes', url: 'https://kubernetes.io/docs/tutorials/', skillKey: 'k8s', level: 1, hours: 6, costType: 'free', description: 'Pods, deployments and services.' },
  { title: 'Git & GitHub Essentials', provider: 'GitHub Skills', url: 'https://skills.github.com/', skillKey: 'git', level: 1, hours: 3, costType: 'free', description: 'Branches, pull requests and collaboration.' },

  // BI tools
  { title: 'Power BI Learning Path', provider: 'Microsoft Learn', url: 'https://learn.microsoft.com/power-bi/', skillKey: 'powerbi', level: 2, hours: 12, costType: 'free', description: 'Modelling, DAX and report design.' },
  { title: 'Tableau Training Videos', provider: 'Tableau', url: 'https://www.tableau.com/learn/training', skillKey: 'tableau', level: 2, hours: 10, costType: 'free', description: 'Workbooks, calculated fields and dashboards.' },
  { title: 'Excel for Data Analysis', provider: 'Exceljet', url: 'https://exceljet.net/', skillKey: 'excel', level: 2, hours: 6, costType: 'free', description: 'Formulas, lookups, pivots and modelling habits.' },

  // domain
  { title: 'Retail Analytics Essentials', provider: 'Coursera (audit)', url: 'https://www.coursera.org/', skillKey: 'retail', level: 2, hours: 10, costType: 'freemium', description: 'Retail KPIs, assortment, pricing and promotions.' },
  { title: 'Demand Planning & S&OP', provider: 'ASCM Insights', url: 'https://www.ascm.org/', skillKey: 'demand', level: 3, hours: 12, costType: 'freemium', description: 'Forecast reviews, consensus planning and S&OP cycles.' },
  { title: 'Inventory Management Fundamentals', provider: 'Coursera (audit)', url: 'https://www.coursera.org/', skillKey: 'inventory', level: 2, hours: 9, costType: 'freemium', description: 'Safety stock, reorder points and turns.' },
  { title: 'Supply Chain Fundamentals', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/', skillKey: 'supplychain', level: 2, hours: 15, costType: 'free', description: 'Planning, sourcing and logistics fundamentals.' },

  // soft
  { title: 'Communicating with Stakeholders', provider: 'Google Career Certificates', url: 'https://www.coursera.org/professional-certificates/google-project-management', skillKey: 'comms', level: 2, hours: 6, costType: 'freemium', description: 'Structured updates, expectations and escalation.' },
  { title: 'Agile Project Delivery', provider: 'Atlassian', url: 'https://www.atlassian.com/agile', skillKey: 'agile', level: 2, hours: 5, costType: 'free', description: 'Scrum, kanban and healthy delivery habits.' },
  { title: 'Mentoring Skills for Senior Staff', provider: 'Harvard Business Review', url: 'https://hbr.org/', skillKey: 'mentoring', level: 3, hours: 4, costType: 'freemium', description: 'Feedback, sponsorship and growing others.' },
];
