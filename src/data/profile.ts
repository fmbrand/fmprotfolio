export const email = 'faizulislam837@gmail.com';
export const github = 'https://github.com/fmbrand';
export const linkedin = 'https://www.linkedin.com/in/faizul-islam-fahim/';
export const cv = "docs/CVResume/Faizul%20Islam%20Fahim%20-%20SQA%20Engineer's%20CV.pdf";

export const stats = [
  { icon: 'clock', value: '3.5+ years', text: 'in software testing' },
  { icon: 'play', value: '2,500+ cases', text: 'automated with Playwright for regression' },
  { icon: 'bug', value: '5,000+ defects', text: 'managed at 6amTech, 95% resolved before release' },
  { icon: 'layers', value: '4 platforms', text: 'tested at 6amTech' },
  { icon: 'paper', value: '2 papers', text: 'published with IEEE' }
] as const;

export const layers = [
  ['Design review', 'Gaps found in Figma and requirements, before any code'],
  ['Functional', 'Every role and every status, on web and mobile'],
  ['API', 'Requests called with the role that should use them'],
  ['Regression', 'Playwright scripts for the critical scenarios'],
  ['Performance', 'Load and response times measured with JMeter'],
  ['UAT', 'Support until the release decision is made'],
  ['Release', 'What reaches your users']
];

export const runs = [
  { name: 'Broken page finder', hint: 'Opens every page as each role', ask: 'Check every panel for broken pages', steps: ['Read the route list and the pages linked in the menus', 'Sign in as admin, vendor and customer, then open each page', 'Look for crashes, console errors, dead links and slow loads', 'List each problem with its page, role and evidence', 'I review the findings before anything is filed'] },
  { name: 'API route audit', hint: 'Calls the routes with real roles', ask: 'Audit the API for every role', steps: ['List every route from the code, with the role it needs', 'Sign in as each role and call the routes it may use', 'Sort replies into working, access denied, not found and server error', 'Point to the likely cause of each server error', 'I decide what gets fixed, then the agent calls it again'] },
  { name: 'Explore agent', hint: 'Drives a browser in a sandbox', ask: 'Explore the booking flow', steps: ['Choose a goal from the requirement', 'Drive a sandboxed browser through Playwright MCP, with allowed tools only', 'Compare what happens with what the requirement says', 'Keep a full log of every action', 'Sensitive steps wait for my approval'] },
  { name: 'Test case writer', hint: 'Turns requirements into drafts', ask: 'Write test cases for this requirement', steps: ['Find the related project documents', 'Draft cases with steps, types and priorities', 'Drop any case whose source quote cannot be found', 'Flag duplicates and missing details', 'Cases stay drafts until I review them'] }
];
export const stages = ['Plan', 'Act', 'Check', 'Report', 'Approve'];

export const screens = [
  ['requirements', 'Requirements', 'Requirements, each with a stable key, a version and a review status'],
  ['gaps', 'Gaps', 'Gaps: missing, conflicting and unclear requirements, by priority'],
  ['test-cases', 'Test cases', 'Test cases, generated or handwritten, then reviewed'],
  ['bugs', 'Bugs', 'Bug reports, with unconfirmed details flagged instead of guessed'],
  ['automation', 'Automation', 'A failed Playwright run, with its assertion, log and screenshot'],
  ['traceability', 'Traceability', 'Traceability from each requirement to its tests, bugs and runs']
];

export const repos = [
  { name: 'Performance audit, before and after', text: 'One command crawls a site, runs Lighthouse on every page, times every API and compares both runs in Excel.', stack: 'Node.js, Lighthouse, Postman', url: `${github}/Performance_audit_-Before-After-optimization-` },
  { name: 'OrangeHRM web suite', text: '21 scenarios covering login, admin, employee records, organisation and qualifications.', stack: 'Cypress, Cucumber, Docker', url: `${github}/WEB_Automation_On_OrangeHRM_Using_Cypress_Cucumber-main` },
  { name: 'Booking API suite', text: 'Token, create, read, update, partial update and delete, with Allure reports.', stack: 'REST Assured, TestNG, Java', url: `${github}/API-testing-with-Rest_Assured-master` },
  { name: 'Bikroy.com web tests', text: 'Browser tests for a large marketplace in Bangladesh, using page objects.', stack: 'Selenium, Cucumber, TestNG', url: `${github}/Selenium-Webtesting-Bikroy` }
];

export const pipeline = [
  ['Requirement', 'Read for gaps before any test is written.'],
  ['Test case', 'Steps, data and one clear expected result.'],
  ['Script', 'Playwright for the scenarios that matter most.'],
  ['Pipeline', 'Runs on every change, not only before a release.'],
  ['Report', 'A failure carries its log and screenshot.']
];

/** The star map: each group is a constellation, joined in order. A star is [name, x, y, side of its label] on a 1200 x 790 map */
type Side = 'right' | 'left' | 'above' | 'below';
export const sky: { group: string; at: [number, number]; loop?: boolean; stars: [string, number, number, Side][] }[] = [
  { group: 'Automation', at: [48, 30], loop: true, stars: [['Cypress', 90, 105, 'left'], ['Selenium', 235, 84, 'right'], ['Cucumber', 320, 155, 'left'], ['Playwright', 170, 212, 'below']] },
  { group: 'API and integration', at: [470, 30], loop: true, stars: [['REST', 480, 118, 'above'], ['Postman', 600, 84, 'right'], ['Newman', 720, 158, 'right'], ['Swagger', 650, 222, 'right'], ['REST Assured', 520, 210, 'left']] },
  { group: 'Performance', at: [880, 30], stars: [['Apache JMeter', 900, 105, 'right'], ['Lighthouse', 1070, 165, 'right'], ['Load and scalability testing', 930, 228, 'right']] },
  { group: 'AI and agentic testing', at: [48, 282], loop: true, stars: [['Claude skills for QA', 115, 358, 'above'], ['Claude', 275, 340, 'right'], ['ChatGPT', 350, 398, 'right'], ['GitHub Copilot', 325, 465, 'right'], ['Prompt engineering', 265, 526, 'below'], ['Test case generation', 190, 478, 'left'], ['Playwright MCP', 130, 415, 'right']] },
  { group: 'Access and security', at: [500, 282], stars: [['Role-based access', 520, 350, 'right'], ['Authentication and authorization checks', 570, 420, 'right']] },
  { group: 'Data', at: [880, 282], stars: [['MySQL', 910, 350, 'below'], ['SQL', 1050, 335, 'right'], ['Data validation and integrity', 965, 425, 'right']] },
  { group: 'Test management', at: [48, 582], loop: true, stars: [['Test strategy', 85, 656, 'above'], ['Regression suites', 240, 632, 'right'], ['UAT', 350, 690, 'right'], ['Defect reporting', 250, 742, 'below'], ['Release testing', 100, 708, 'right']] },
  { group: 'Languages', at: [500, 502], loop: true, stars: [['JavaScript', 520, 570, 'left'], ['TypeScript', 680, 556, 'right'], ['Python', 720, 650, 'right'], ['Java', 565, 670, 'left']] },
  { group: 'Delivery', at: [880, 502], loop: true, stars: [['GitHub Actions', 905, 578, 'above'], ['Jenkins', 1070, 585, 'right'], ['Docker', 1110, 655, 'right'], ['Jira', 1040, 725, 'right'], ['Azure Boards', 910, 718, 'below'], ['Agile/Scrum', 895, 645, 'right']] }
];

/** The skills each piece of work used, in the order its line is drawn */
export const works = {
  '6amTech products': ['Playwright', 'REST', 'Apache JMeter', 'Load and scalability testing', 'Role-based access', 'Authentication and authorization checks', 'Regression suites', 'UAT', 'Defect reporting', 'Release testing'],
  'AI QA Studio': ['Playwright', 'Playwright MCP', 'Test case generation', 'Prompt engineering', 'Defect reporting', 'Python'],
  'Web suites': ['Cypress', 'Selenium', 'Cucumber', 'JavaScript', 'Java', 'Docker'],
  'API and performance suites': ['Lighthouse', 'Postman', 'REST', 'REST Assured', 'Authentication and authorization checks', 'JavaScript', 'Java']
};

export const jobs = [
  { company: '6amTech', role: 'SQA Engineer, Grade 1', when: 'January 2026 to present', lead: 'I own QA from design review to release for 6amMart, 6Valley, DriveMond and Demandium.', points: ['Review Figma designs, requirements and workflows to catch gaps before development starts.', 'Run functional, integration, regression, API, usability and end-to-end testing on web and mobile.', 'Build and maintain Playwright scripts for critical regression scenarios.', 'Test load and performance with JMeter.', 'Validate multi-user, role-based and real-time workflows, and support UAT and release decisions.'] },
  { company: 'Apple Gadgets', role: 'SQA Engineer', when: 'December 2024 to December 2025', lead: "I was the only QA engineer for the company's ERP systems, mobile apps and e-commerce platforms.", points: ['Automated 150+ regression cases with Cypress, cutting manual effort by 40%.', 'Managed 2,000+ defects in Jira, with 95% resolved before release.', 'Validated role-based access across ERP modules, and data integrity with SQL.', 'Tested across web, Android and iOS.'] },
  { company: 'Quality UP Service (QUPS)', role: 'Jr. SQA Engineer', when: 'March 2023 to November 2024', lead: 'I tested ERP and content platforms for local and international clients, including ERP work with Hishabee Limited.', points: ['Automated 100+ regression cases with Cypress.', 'Automated 90+ API requests with Postman and Newman.', 'Tracked 200+ issues in Jira, with 95% fixed before deployment.'] }
];

export const papers = [
  { name: 'Computer Vision-based Interactive Autism Detection System using Deep Learning', where: 'COMPAS 2024, IEEE', url: 'https://ieeexplore.ieee.org/document/10796046' },
  { name: 'An Intelligent Traffic Pattern Analysis and Optimization Using Machine Learning in SDN Enable Network Infrastructure', where: 'STI 2023, IEEE', url: 'https://ieeexplore.ieee.org/document/10464623' },
  { name: 'BSc in Computer Science and Engineering, major in Machine Learning', where: 'Green University of Bangladesh, 2020 to 2023' }
];
